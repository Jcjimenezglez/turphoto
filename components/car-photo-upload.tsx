"use client";

import { useState, useCallback, useMemo, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useUser } from "@clerk/nextjs";
import { BeforeAfterSlider } from "@/components/before-after-slider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Upload,
  Image as ImageIcon,
  Loader2,
  MapPin,
  Check,
  Download,
  ChevronRight,
  Camera,
  Sparkles,
  DollarSign,
  Clock,
  Zap,
  Sun,
  SunMoon,
  Lamp,
} from "lucide-react";
import {
  buildPreserveSummary,
  deriveInputQualityAssessment,
  type InputQualityAssessment,
  getPrimaryPhotoAnalysis,
  type PhotoAnalysis,
  type PhotoQa,
} from "@/lib/photo-analysis";
import type { EditPolicy } from "@/lib/brand-policies";
import type { OutputQualityAssessment } from "@/lib/output-qa";
import { cn } from "@/lib/utils";

const TURO_MIN_PHOTOS = 12;
const TURO_OUT_WIDTH = 5000;
const TURO_OUT_HEIGHT = 3000;
const MAX_CONCURRENT_ENHANCE = 1;

const TURO_SHOTS = [
  "front_3_4",
  "rear_3_4",
  "front",
  "passengerside",
  "rear",
  "driverside",
  "fromfrontdoor",
  "frontseats",
  "dashboardbackseat",
  "dashboardcloseup",
  "backseats",
  "trunk",
  "hero1",
  "hero2",
  "hero3",
  "hero4",
  "hero5",
];

// Miami FL - visual cards (gradient placeholders; add photos to /public/miami-locations/)
const BACKGROUND_OPTIONS = [
  { id: "none", label: "Keep same", desc: "Just improve", gradient: "from-slate-500 to-slate-600", icon: "📷" },
  { id: "south_beach", label: "South Beach", desc: "Art Deco, Ocean Dr", gradient: "from-pink-400 via-rose-300 to-amber-200", icon: "🏛️" },
  { id: "rickenbacker", label: "Rickenbacker", desc: "Skyline, water", gradient: "from-sky-500 to-blue-600", icon: "🌉" },
  { id: "brickell", label: "Brickell", desc: "Downtown towers", gradient: "from-indigo-600 to-slate-700", icon: "🏙️" },
  { id: "venetian", label: "Venetian", desc: "Waterfront", gradient: "from-cyan-400 to-teal-600", icon: "🌊" },
  { id: "old_cutler", label: "Old Cutler", desc: "Banyan trees", gradient: "from-emerald-600 to-green-800", icon: "🌳" },
  { id: "miami_beach", label: "Miami Beach", desc: "Palms, ocean", gradient: "from-amber-400 via-orange-300 to-rose-300", icon: "☀️" },
  { id: "studio", label: "Studio", desc: "White, clean", gradient: "from-neutral-200 to-neutral-300", icon: "⬜" },
];

const LIGHTING_OPTIONS = [
  { id: "sunset", label: "Sunset", icon: Sun },
  { id: "daytime", label: "Day", icon: Sun },
  { id: "studio", label: "Studio", icon: Lamp },
];

const STEPS = [
  { id: "upload", label: "Upload", icon: Upload },
  { id: "place", label: "Place", icon: MapPin },
  { id: "light", label: "Light", icon: SunMoon },
  { id: "make", label: "Make pro", icon: Sparkles },
  { id: "download", label: "Download", icon: Download },
];

type UploadedPhoto = {
  url: string;
  enhanced?: string;
  pending?: boolean;
  queued?: boolean;
  qaPending?: boolean;
  shotId: string;
  width?: number;
  height?: number;
  warnings?: string[];
  analysis?: PhotoAnalysis;
  qa?: PhotoQa;
  inputQuality?: InputQualityAssessment;
  outputQuality?: OutputQualityAssessment;
  policy?: EditPolicy;
  betterThanInput?: boolean;
  falRequestId?: string;
  falStatus?: string;
  error?: string;
};

async function readJsonResponse<T>(res: Response): Promise<T> {
  const text = await res.text();
  if (!text) return {} as T;

  try {
    return JSON.parse(text) as T;
  } catch {
    const plainText = text.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();

    if (
      plainText.includes("An error occurred") ||
      plainText.toLowerCase().includes("function invocation") ||
      plainText.toLowerCase().includes("timed out")
    ) {
      throw new Error("The edit finished too slowly and the server timed out. Try again.");
    }

    throw new Error(plainText || `Unexpected server response (${res.status})`);
  }
}

function validateImage(
  width: number,
  height: number
): { warnings: string[]; isPortrait: boolean } {
  const w: string[] = [];
  const isPortrait = height > width;
  if (isPortrait) w.push("Use horizontal");
  else if (width < 5000 || height < 3000) w.push(`${width}×${height}`);
  if (width < 3000 || height < 2000) w.push("Small");
  return { warnings: w, isPortrait };
}

export function CarPhotoUpload() {
  const router = useRouter();
  const { user } = useUser();
  const [photos, setPhotos] = useState<UploadedPhoto[]>([]);
  const [detectingCar, setDetectingCar] = useState(false);
  const [background, setBackground] = useState("miami_beach");
  const [lighting, setLighting] = useState("sunset");
  const style = "turo";
  const [uploading, setUploading] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [exportName, setExportName] = useState("");
  const [compareIndex, setCompareIndex] = useState<number | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const photosRef = useRef<UploadedPhoto[]>([]);
  const activeSetIdRef = useRef<string | null>(null);
  const persistQueueRef = useRef(Promise.resolve());
  const pollingRequestIdsRef = useRef(new Set<string>());
  const qaRunningRef = useRef(new Set<string>());

  useEffect(() => {
    photosRef.current = photos;
  }, [photos]);

  const primaryAnalysis = useMemo(
    () => getPrimaryPhotoAnalysis(photos.map((photo) => photo.analysis)),
    [photos]
  );
  const detectedCar = primaryAnalysis?.carLabel ?? null;
  const preserveSummary = buildPreserveSummary(primaryAnalysis);
  const getInputQuality = useCallback(
    (photo: UploadedPhoto) =>
      photo.inputQuality ??
      deriveInputQualityAssessment(photo.analysis, {
        width: photo.width,
        height: photo.height,
        warnings: photo.warnings,
      }),
    []
  );
  const strongInputCount = useMemo(
    () => photos.filter((photo) => getInputQuality(photo).isStrong).length,
    [getInputQuality, photos]
  );
  const backgroundBlockedCount = useMemo(
    () =>
      background === "none"
        ? 0
        : photos.filter((photo) => photo.policy && !photo.policy.allowBackgroundSwap).length,
    [background, photos]
  );

  const userName = exportName.trim() || user?.firstName || "user";
  const filePrefix =
    userName
      .split(/\s+/)
      .map((s) => s[0])
      .join("")
      .toLowerCase()
      .slice(0, 2) || "xx";

  const replacePhotos = useCallback((nextPhotos: UploadedPhoto[]) => {
    photosRef.current = nextPhotos;
    setPhotos(nextPhotos);
    return nextPhotos;
  }, []);

  const updatePhotoAt = useCallback(
    (index: number, updater: (photo: UploadedPhoto) => UploadedPhoto) => {
      const nextPhotos = photosRef.current.map((photo, photoIndex) =>
        photoIndex === index ? updater(photo) : photo
      );
      return replacePhotos(nextPhotos);
    },
    [replacePhotos]
  );

  const derivePhotoStatus = useCallback((photo: UploadedPhoto) => {
    if (photo.pending) return "processing";
    if (photo.qaPending) return "processing";
    if (photo.queued) return "queued";
    if (photo.error) return "error";
    if (photo.qa?.decision === "fail" || photo.qa?.decision === "retry") return "needs_review";
    if (photo.enhanced) return "done";
    return "queued";
  }, []);

  const deriveSetStatus = useCallback(
    (items: UploadedPhoto[]) => {
      const statuses = items.map(derivePhotoStatus);
      if (statuses.some((status) => status === "processing" || status === "queued")) {
        return "processing";
      }
      if (statuses.some((status) => status === "error" || status === "needs_review")) {
        return "error";
      }
      if (statuses.some((status) => status === "done")) {
        return "done";
      }
      return "draft";
    },
    [derivePhotoStatus]
  );

  const buildPhotosJson = useCallback(
    (items: UploadedPhoto[]) =>
      items.map((photo) => ({
        input_quality: getInputQuality(photo),
        output_quality: photo.outputQuality ?? null,
        fal_request_id: photo.falRequestId ?? null,
        fal_status: photo.falStatus ?? null,
        original_url: photo.url,
        enhanced_url: photo.enhanced ?? null,
        shot_id: photo.shotId,
        width: photo.width ?? null,
        height: photo.height ?? null,
        warnings: photo.warnings ?? [],
        analysis: photo.analysis ?? null,
        qa: photo.qa ?? null,
        policy: photo.policy ?? null,
        better_than_input: photo.betterThanInput ?? null,
        error: photo.error ?? null,
        status: derivePhotoStatus(photo),
        inputs: {
          background,
          lighting,
          style,
        },
      })),
    [background, derivePhotoStatus, getInputQuality, lighting, style]
  );

  const persistPhotoSet = useCallback(
    async (items: UploadedPhoto[], title?: string) => {
      const payload = {
        title: title ?? `Session ${new Date().toLocaleDateString()}`,
        original_urls: items.map((photo) => photo.url),
        enhanced_urls: items.filter((photo) => photo.enhanced).map((photo) => photo.enhanced!),
        background_preset: background,
        photos_json: buildPhotosJson(items),
        status: deriveSetStatus(items),
      };

      if (activeSetIdRef.current) {
        const res = await fetch(`/api/photo-sets/${activeSetIdRef.current}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        if (!res.ok) throw new Error("Failed to update session");
        return activeSetIdRef.current;
      }

      const res = await fetch("/api/photo-sets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await readJsonResponse<{ error?: string; set?: { id?: string } }>(res);
      if (!res.ok || !data.set?.id) throw new Error(data.error || "Failed to create session");
      activeSetIdRef.current = data.set.id;
      return data.set.id;
    },
    [background, buildPhotosJson, deriveSetStatus]
  );

  const queuePhotoSetPersist = useCallback(
    (items: UploadedPhoto[], title?: string) => {
      persistQueueRef.current = persistQueueRef.current
        .catch(() => undefined)
        .then(async () => {
          try {
            await persistPhotoSet(items, title);
          } catch (persistError) {
            console.error("Photo set sync failed:", persistError);
          }
        });
      return persistQueueRef.current;
    },
    [persistPhotoSet]
  );

  const getPhotosToProcess = useCallback(
    (items: UploadedPhoto[]) =>
      items
        .map((photo, index) => ({ photo, index }))
        .filter(
          ({ photo }) =>
            !photo.pending &&
            (
              !photo.enhanced ||
              Boolean(photo.error) ||
              photo.qa?.decision === "retry" ||
              photo.qa?.decision === "fail"
            )
        ),
    []
  );

  const submitEnhanceJob = useCallback(
    async (photo: UploadedPhoto) => {
      const res = await fetch("/api/enhance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "submit",
          imageUrl: photo.url,
          background,
          style,
          lighting,
          analysis: photo.analysis ?? primaryAnalysis,
          inputMeta: {
            width: photo.width,
            height: photo.height,
            warnings: photo.warnings ?? [],
          },
        }),
      });
      const data = await readJsonResponse<{
        error?: string;
        requestId?: string;
        status?: string;
        inputQuality?: InputQualityAssessment;
        policy?: EditPolicy;
      }>(res);
      if (!res.ok) {
        throw new Error(data.error || "Error");
      }
      if (!data.requestId) throw new Error("The edit was queued without a request ID.");
      return data;
    },
    [background, lighting, primaryAnalysis, style]
  );

  const pollEnhanceJob = useCallback(async (requestId: string) => {
    const res = await fetch("/api/enhance", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "status",
        requestId,
      }),
    });
    const data = await readJsonResponse<{
      error?: string;
      requestId?: string;
      status?: string;
      url?: string;
    }>(res);
    if (!res.ok) {
      throw new Error(data.error || "Failed to read edit status.");
    }
    return data;
  }, []);

  const runQaRequest = useCallback(
    async (photo: UploadedPhoto, enhancedUrl: string) => {
      const res = await fetch("/api/qa-photo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          originalUrl: photo.url,
          enhancedUrl,
          analysis: photo.analysis ?? primaryAnalysis,
          background,
          lighting,
          inputMeta: {
            width: photo.width,
            height: photo.height,
            warnings: photo.warnings ?? [],
          },
        }),
      });
      const data = await readJsonResponse<{
        error?: string;
        qa?: PhotoQa;
        outputQuality?: OutputQualityAssessment;
        betterThanInput?: boolean;
      }>(res);
      if (!res.ok) {
        const error = new Error(data.error || "QA failed") as Error & {
          partialQa?: PhotoQa;
          outputQuality?: OutputQualityAssessment;
          betterThanInput?: boolean;
        };
        error.partialQa = data.qa;
        error.outputQuality = data.outputQuality;
        error.betterThanInput = data.betterThanInput;
        throw error;
      }
      return data;
    },
    [background, lighting, primaryAnalysis]
  );

  const handleDrop = useCallback(
    async (files: FileList | null) => {
      if (!files?.length || uploading) return;
      setError(null);
      setUploading(true);
      try {
        const toAdd = Array.from(files).filter((f) => f.type.startsWith("image/"));
        if (toAdd.length === 0) {
          setError("Pick photos only");
          setUploading(false);
          return;
        }

        const formData = new FormData();
        toAdd.slice(0, 17 - photos.length).forEach((f) => formData.append("files", f));

        const res = await fetch("/api/upload", {
          method: "POST",
          body: formData,
        });
        if (!res.ok) {
          const j = await res.json().catch(() => ({}));
          throw new Error(j.error || `Error ${res.status}`);
        }
        const { urls } = await res.json();
        if (!urls?.length && toAdd.length > 0) {
          setError("No photos were added. Try JPG or PNG.");
          setUploading(false);
          return;
        }

        const newPhotos: UploadedPhoto[] = [];
        let skippedPortrait = 0;
        for (let i = 0; i < urls.length; i++) {
          const u = urls[i];
          const idx = photos.length + newPhotos.length;
          const shotId = TURO_SHOTS[Math.min(idx, TURO_SHOTS.length - 1)];
          let width = 0,
            height = 0,
            warnings: string[] = [];
          try {
            const img = new Image();
            img.crossOrigin = "anonymous";
            await new Promise<void>((res) => {
              const t = setTimeout(res, 3000);
              img.onload = () => {
                clearTimeout(t);
                width = img.naturalWidth;
                height = img.naturalHeight;
                res();
              };
              img.onerror = () => {
                clearTimeout(t);
                res();
              };
              img.src = u;
            });
            if (width && height) {
              const v = validateImage(width, height);
              if (v.isPortrait) {
                skippedPortrait++;
                continue;
              }
              warnings = v.warnings;
            }
          } catch {
            /* skip */
          }
          newPhotos.push({ url: u, shotId, width, height, warnings });
        }
        setPhotos((p) => [...p, ...newPhotos]);
        if (skippedPortrait > 0) {
          setError(`${skippedPortrait} vertical skipped. Use horizontal.`);
        }
        if (newPhotos.length > 0) {
          setDetectingCar(true);
          try {
            const detRes = await fetch("/api/detect-car", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ imageUrls: newPhotos.map((photo) => photo.url) }),
            });
            if (detRes.ok) {
              const { analyses } = (await detRes.json()) as { analyses?: PhotoAnalysis[] };
              if (analyses?.length) {
                const analysisByUrl = new Map(
                  newPhotos.map((photo, index) => [photo.url, analyses[index]])
                );
                setPhotos((prev) =>
                  prev.map((photo) =>
                    analysisByUrl.has(photo.url)
                      ? {
                          ...photo,
                          analysis: analysisByUrl.get(photo.url),
                          inputQuality: deriveInputQualityAssessment(analysisByUrl.get(photo.url), {
                            width: photo.width,
                            height: photo.height,
                            warnings: photo.warnings,
                          }),
                        }
                      : photo
                  )
                );
              }
            }
          } catch {
            /* ignore */
          } finally {
            setDetectingCar(false);
          }
        }
      } catch (e) {
        setError(e instanceof Error ? e.message : "Upload failed");
      } finally {
        setUploading(false);
      }
    },
    [photos.length, uploading]
  );

  const runQaForPhoto = useCallback(
    async (index: number, enhancedUrl: string) => {
      const current = photosRef.current[index];
      const qaKey = current?.falRequestId ?? `${index}:${enhancedUrl}`;
      if (!current || qaRunningRef.current.has(qaKey)) return;

      qaRunningRef.current.add(qaKey);
      const startedPhotos = updatePhotoAt(index, (photo) => ({
        ...photo,
        qaPending: true,
      }));
      void queuePhotoSetPersist(startedPhotos);

      try {
        const data = await runQaRequest(photosRef.current[index], enhancedUrl);
        const completedPhotos = updatePhotoAt(index, (photo) => ({
          ...photo,
          qa: data.qa,
          outputQuality: data.outputQuality,
          betterThanInput: data.betterThanInput,
          qaPending: false,
          error: undefined,
        }));
        void queuePhotoSetPersist(completedPhotos);
      } catch (qaError) {
        const partialQa =
          qaError instanceof Error && "partialQa" in qaError
            ? (qaError as Error & { partialQa?: PhotoQa }).partialQa
            : undefined;
        const outputQuality =
          qaError instanceof Error && "outputQuality" in qaError
            ? (qaError as Error & { outputQuality?: OutputQualityAssessment }).outputQuality
            : undefined;
        const betterThanInput =
          qaError instanceof Error && "betterThanInput" in qaError
            ? (qaError as Error & { betterThanInput?: boolean }).betterThanInput
            : undefined;
        const failedPhotos = updatePhotoAt(index, (photo) => ({
          ...photo,
          qa: partialQa ?? photo.qa,
          outputQuality: outputQuality ?? photo.outputQuality,
          betterThanInput,
          qaPending: false,
          error: qaError instanceof Error ? qaError.message : `Photo ${index + 1} needs review.`,
        }));
        void queuePhotoSetPersist(failedPhotos);
        setError(qaError instanceof Error ? qaError.message : `Photo ${index + 1} needs review.`);
      } finally {
        qaRunningRef.current.delete(qaKey);
      }
    },
    [queuePhotoSetPersist, runQaRequest, updatePhotoAt]
  );

  const startNextQueuedJob = useCallback(async () => {
    const snapshot = photosRef.current;
    const activeJobs = snapshot.filter((photo) => photo.pending).length;
    if (activeJobs >= MAX_CONCURRENT_ENHANCE) {
      setProcessing(true);
      return;
    }

    const nextIndex = snapshot.findIndex((photo) => photo.queued && !photo.pending && !photo.falRequestId);
    if (nextIndex === -1) {
      setProcessing(snapshot.some((photo) => photo.pending || photo.queued));
      return;
    }

    setProcessing(true);
    const startedPhotos = updatePhotoAt(nextIndex, (photo) => ({
      ...photo,
      queued: false,
      pending: true,
      qaPending: false,
      qa: undefined,
      outputQuality: undefined,
      betterThanInput: undefined,
      error: undefined,
      falStatus: "SUBMITTING",
      falRequestId: undefined,
    }));
    void queuePhotoSetPersist(startedPhotos);

    try {
      const data = await submitEnhanceJob(photosRef.current[nextIndex]);
      const submittedPhotos = updatePhotoAt(nextIndex, (photo) => ({
        ...photo,
        pending: true,
        queued: false,
        falRequestId: data.requestId,
        falStatus: data.status ?? "IN_QUEUE",
        inputQuality: data.inputQuality ?? photo.inputQuality,
        policy: data.policy ?? photo.policy,
        error: undefined,
      }));
      void queuePhotoSetPersist(submittedPhotos);
    } catch (submitError) {
      const failedPhotos = updatePhotoAt(nextIndex, (photo) => ({
        ...photo,
        queued: false,
        pending: false,
        falRequestId: undefined,
        falStatus: undefined,
        error:
          submitError instanceof Error
            ? submitError.message
            : `Photo ${nextIndex + 1} failed to start. Try again.`,
      }));
      void queuePhotoSetPersist(failedPhotos);
      setError(
        submitError instanceof Error
          ? submitError.message
          : `Photo ${nextIndex + 1} failed to start. Try again.`
      );
    }
  }, [queuePhotoSetPersist, submitEnhanceJob, updatePhotoAt]);

  useEffect(() => {
    const hasQueueCapacity =
      photos.some((photo) => photo.queued) &&
      photos.filter((photo) => photo.pending).length < MAX_CONCURRENT_ENHANCE;

    if (hasQueueCapacity) {
      void startNextQueuedJob();
      return;
    }

    setProcessing(photos.some((photo) => photo.pending || photo.queued));
  }, [photos, startNextQueuedJob]);

  useEffect(() => {
    const activeJobs = photos
      .map((photo, index) => ({ photo, index }))
      .filter(({ photo }) => photo.pending && photo.falRequestId);

    if (!activeJobs.length) return;

    const poll = async ({ photo, index }: { photo: UploadedPhoto; index: number }) => {
      if (!photo.falRequestId || pollingRequestIdsRef.current.has(photo.falRequestId)) return;

      pollingRequestIdsRef.current.add(photo.falRequestId);
      try {
        const data = await pollEnhanceJob(photo.falRequestId);
        if (data.status === "COMPLETED" && data.url) {
          const completedPhotos = updatePhotoAt(index, (currentPhoto) => ({
            ...currentPhoto,
            enhanced: data.url,
            pending: false,
            queued: false,
            qaPending: true,
            error: undefined,
            falStatus: "COMPLETED",
          }));
          void queuePhotoSetPersist(completedPhotos);
          void runQaForPhoto(index, data.url);
          return;
        }

        updatePhotoAt(index, (currentPhoto) =>
          currentPhoto.falStatus === data.status
            ? currentPhoto
            : {
                ...currentPhoto,
                falStatus: data.status ?? currentPhoto.falStatus,
              }
        );
      } catch (pollError) {
        const message =
          pollError instanceof Error
            ? pollError.message
            : `Photo ${index + 1} had a status check issue.`;
        const terminalError = /failed|not found|cancel|invalid/i.test(message);
        const failedPhotos = updatePhotoAt(index, (currentPhoto) => ({
          ...currentPhoto,
          pending: !terminalError,
          queued: false,
          falStatus: terminalError ? "ERROR" : currentPhoto.falStatus ?? "IN_PROGRESS",
          error: terminalError ? message : `${message} Still checking the existing Fal job.`,
        }));
        void queuePhotoSetPersist(failedPhotos);
        setError(terminalError ? message : `${message} Still checking the existing Fal job.`);
      } finally {
        if (photo.falRequestId) pollingRequestIdsRef.current.delete(photo.falRequestId);
      }
    };

    const interval = window.setInterval(() => {
      for (const activeJob of activeJobs) {
        void poll(activeJob);
      }
    }, 4000);

    for (const activeJob of activeJobs) {
      void poll(activeJob);
    }

    return () => {
      window.clearInterval(interval);
    };
  }, [photos, pollEnhanceJob, queuePhotoSetPersist, runQaForPhoto, updatePhotoAt]);

  const processOne = async (i: number) => {
    const current = photosRef.current[i];
    if (
      !current ||
      current.pending ||
      current.qaPending ||
      (Boolean(current.falRequestId) &&
        current.falStatus !== "COMPLETED" &&
        current.falStatus !== "ERROR") ||
      (!current.error &&
        current.qa?.decision !== "retry" &&
        current.qa?.decision !== "fail" &&
        current.enhanced)
    ) {
      return;
    }

    setError(null);
    const queuedPhotos = updatePhotoAt(i, (photo) => ({
      ...photo,
      queued: true,
      pending: false,
      qaPending: false,
      qa: undefined,
      outputQuality: undefined,
      betterThanInput: undefined,
      falRequestId: undefined,
      falStatus: undefined,
      error: undefined,
    }));
    void queuePhotoSetPersist(queuedPhotos);
  };

  const processAll = async () => {
    if (!photos.length) return;

    setError(null);
    const toProcess = getPhotosToProcess(photosRef.current);
    if (!toProcess.length) {
      setProcessing(photosRef.current.some((photo) => photo.pending || photo.queued));
      return;
    }

    setProcessing(true);
    const queuedSet = replacePhotos(
      photosRef.current.map((photo, index) =>
        toProcess.some((item) => item.index === index)
          ? {
              ...photo,
              queued: true,
              pending: false,
              qaPending: false,
              qa: undefined,
              outputQuality: undefined,
              betterThanInput: undefined,
              falRequestId: undefined,
              falStatus: undefined,
              error: undefined,
            }
          : photo
      )
    );
    await queuePhotoSetPersist(queuedSet);
  };

  const saveSet = async () => {
    const enhanced = photos.filter((p) => p.enhanced).map((p) => p.enhanced!);
    if (!enhanced.length && !photos.length) return;
    setSaving(true);
    setError(null);
    try {
      await persistPhotoSet(
        photosRef.current.map((photo) => ({ ...photo, queued: false })),
        `Session ${new Date().toLocaleDateString()}`
      );
      router.push("/history");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to save");
    } finally {
      setSaving(false);
    }
  };

  const downloadAll = async () => {
    const enhanced = photos.filter(
      (p) =>
        p.enhanced &&
        !p.qaPending &&
        p.qa &&
        p.betterThanInput !== false &&
        p.qa.decision !== "fail" &&
        p.qa.decision !== "retry"
    );
    if (!enhanced.length) return;
    setDownloading(true);
    setError(null);
    try {
      for (let i = 0; i < photos.length; i++) {
        const p = photos[i];
        if (!p.qa || p.qaPending || p.betterThanInput === false) continue;
        if (p.qa.decision === "fail" || p.qa.decision === "retry") continue;
        const url = p.enhanced || p.url;
        const shotId = TURO_SHOTS[Math.min(i, TURO_SHOTS.length - 1)];
        const fileName = `${filePrefix}_${shotId}.jpg`;

        const res = await fetch("/api/export-turo", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ imageUrl: url, fileName }),
        });
        if (!res.ok) {
          // Fallback: direct download if export fails
          const a = document.createElement("a");
          a.href = url;
          a.download = fileName;
          a.click();
          continue;
        }
        const blob = await res.blob();
        const a = document.createElement("a");
        a.href = URL.createObjectURL(blob);
        a.download = fileName;
        a.click();
        URL.revokeObjectURL(a.href);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Download failed");
    } finally {
      setDownloading(false);
    }
  };

  const hasAnyEnhanced = photos.some((p) => p.enhanced);
  const remainingToProcess = getPhotosToProcess(photos).length;
  const allDone = photos.length > 0 && remainingToProcess === 0;
  const needsMore = photos.length > 0 && photos.length < TURO_MIN_PHOTOS;
  const blockedQaCount = photos.filter(
    (photo) =>
      photo.qaPending ||
      photo.betterThanInput === false ||
      photo.qa?.decision === "fail" ||
      photo.qa?.decision === "retry"
  ).length;
  const readyToDownload = photos.filter(
    (photo) =>
      photo.enhanced &&
      photo.qa &&
      !photo.qaPending &&
      photo.betterThanInput !== false &&
      photo.qa?.decision !== "fail" &&
      photo.qa?.decision !== "retry"
  ).length;
  const comparePhoto =
    compareIndex !== null && photos[compareIndex]?.enhanced ? photos[compareIndex] : null;

  return (
    <div className="flex flex-1 flex-col min-h-0">
      <div className="px-4 py-4 sm:px-6 border-b border-border/60 space-y-3">
        <h1 className="text-lg font-semibold flex items-center gap-2">
          <Camera className="h-5 w-5" />
          Make your car photos pro
        </h1>
        {/* Step indicator */}
        <div className="flex items-center justify-center gap-1 sm:gap-2 flex-wrap">
          {STEPS.map((s, i) => {
            const Icon = s.icon;
            const active = photos.length > 0
              ? (s.id === "upload" && true) ||
                (s.id === "place" && photos.length > 0) ||
                (s.id === "light" && photos.length > 0) ||
                (s.id === "make" && photos.length > 0) ||
                (s.id === "download" && hasAnyEnhanced)
              : s.id === "upload";
            return (
              <div key={s.id} className="flex items-center gap-1">
                <div
                  className={cn(
                    "flex items-center gap-1 rounded-full px-2 py-1 text-xs font-medium transition-colors",
                    active ? "bg-foreground text-background" : "bg-muted/60 text-muted-foreground"
                  )}
                >
                  <Icon className="h-3 w-3" />
                  {s.label}
                </div>
                {i < STEPS.length - 1 && <ChevronRight className="h-3 w-3 text-muted-foreground/50" />}
              </div>
            );
          })}
        </div>

        {/* Requirements - always visible */}
        <div className="rounded-lg bg-muted/60 p-3 text-xs space-y-1">
          <p className="font-medium text-foreground">Turo needs:</p>
          <p className="text-muted-foreground">
            Min {TURO_MIN_PHOTOS} photos · Horizontal · We deliver {TURO_OUT_WIDTH}×{TURO_OUT_HEIGHT} · JPEG
          </p>
          {photos.length > 0 && (
            <>
              <p className="text-muted-foreground">
                You have {photos.length}. {needsMore ? `Add ${TURO_MIN_PHOTOS - photos.length} more for a full set.` : "Good."}
              </p>
              {(detectingCar || detectedCar) && (
                <p className="text-muted-foreground">
                  {detectingCar ? "Identifying vehicle…" : `Vehicle: ${detectedCar}`}
                </p>
              )}
              {preserveSummary.length > 0 && (
                <p className="text-muted-foreground">
                  Preserve: {preserveSummary.join(", ")}
                </p>
              )}
              {strongInputCount > 0 && (
                <p className="text-amber-700">
                  {strongInputCount} photo{strongInputCount > 1 ? "s are" : " is"} already scoring 90+ for Turo, so improvements may be limited.
                </p>
              )}
              {backgroundBlockedCount > 0 && (
                <p className="text-amber-700">
                  {backgroundBlockedCount} result{backgroundBlockedCount > 1 ? "s" : ""} fell back to cleanup-only because the crop or identity was too risky for a safe background swap.
                </p>
              )}
            </>
          )}
        </div>

        {/* Savings - always visible */}
        <div className="flex flex-wrap gap-4 text-xs">
          <span className="flex items-center gap-1.5 text-muted-foreground">
            <DollarSign className="h-3.5 w-3.5" />
            vs photographer: save $150–300
          </span>
          <span className="flex items-center gap-1.5 text-muted-foreground">
            <Clock className="h-3.5 w-3.5" />
            vs photographer: save 2–3 hours
          </span>
          <span className="flex items-center gap-1.5 text-muted-foreground">
            <Zap className="h-3.5 w-3.5" />
            No scheduling, no reshoots
          </span>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto scrollbar-hide p-4 sm:p-6 space-y-6">
        {/* Upload */}
        <section
          onDrop={(e) => {
            e.preventDefault();
            handleDrop(e.dataTransfer.files);
          }}
          onDragOver={(e) => e.preventDefault()}
          className={cn(
            "rounded-2xl border-2 border-dashed transition-colors",
            "border-muted-foreground/30 hover:border-muted-foreground/50",
            "bg-muted/30 p-8 flex flex-col items-center justify-center gap-3 min-h-[140px]",
            uploading && "opacity-60 pointer-events-none"
          )}
        >
          {uploading ? (
            <Loader2 className="h-10 w-10 animate-spin text-muted-foreground" />
          ) : (
            <Upload className="h-10 w-10 text-muted-foreground" />
          )}
          <p className="text-sm font-medium text-foreground">
            {uploading ? "Adding..." : "Drop photos here or click"}
          </p>
          <p className="text-xs text-muted-foreground">
            Horizontal · 1–17 photos
          </p>
          <div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/avif,.jpg,.jpeg,.png,.webp,.avif"
              multiple
              className="sr-only"
              onChange={(e) => {
                const files = e.target.files;
                if (files?.length) {
                  handleDrop(files);
                }
                // Delay reset to avoid macOS/Chrome quirk where dialog reopens
                setTimeout(() => {
                  e.target.value = "";
                }, 100);
              }}
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-2 rounded-xl border-2 border-border bg-background px-6 py-4 text-base font-medium hover:bg-muted transition-colors cursor-pointer min-h-[52px]"
            >
              <ImageIcon className="h-5 w-5" />
              Pick photos
            </button>
          </div>
        </section>

        {error && (
          <p className="text-sm text-destructive rounded-lg bg-destructive/10 px-4 py-2">
            {error}
          </p>
        )}

        {/* Miami locations - visual cards */}
        {photos.length > 0 && (
          <section>
            <h2 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
              <MapPin className="h-4 w-4" />
              Pick Miami background
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {BACKGROUND_OPTIONS.map((p) => (
                <button
                  key={p.id}
                  onClick={() => setBackground(p.id)}
                  className={cn(
                    "rounded-xl border-2 overflow-hidden transition-all text-left min-h-[80px]",
                    "flex flex-col justify-end p-3 bg-gradient-to-br",
                    p.gradient,
                    background === p.id
                      ? "border-foreground ring-2 ring-foreground/30"
                      : "border-border hover:border-muted-foreground/50",
                    p.id === "none" || p.id === "studio"
                      ? "text-foreground"
                      : "text-white [&_span:last-child]:text-white/90"
                  )}
                >
                  <span className="text-2xl mb-1">{p.icon}</span>
                  <span className="block font-semibold text-sm">{p.label}</span>
                  <span className="text-[11px]">{p.desc}</span>
                </button>
              ))}
            </div>
          </section>
        )}

        {/* Lighting */}
        {photos.length > 0 && (
          <section>
            <h2 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
              <SunMoon className="h-4 w-4" />
              Lighting
            </h2>
            <div className="flex flex-wrap gap-3">
              {LIGHTING_OPTIONS.map((p) => {
                const Icon = p.icon;
                return (
                  <button
                    key={p.id}
                    onClick={() => setLighting(p.id)}
                    className={cn(
                      "flex items-center gap-2 rounded-xl border-2 px-5 py-4 text-sm font-medium transition-all min-h-[52px]",
                      lighting === p.id
                        ? "border-foreground bg-foreground text-background"
                        : "border-border bg-muted/50 hover:bg-muted"
                    )}
                  >
                    <Icon className="h-5 w-5" />
                    {p.label}
                  </button>
                );
              })}
            </div>
          </section>
        )}

        {/* Photo grid */}
        {photos.length > 0 && (
          <section>
            <h2 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
              <Sparkles className="h-4 w-4" />
              Your photos ({photos.length})
            </h2>
            {comparePhoto && compareIndex !== null && (
              <div className="mb-4 space-y-2">
                <BeforeAfterSlider
                  beforeSrc={comparePhoto.url}
                  afterSrc={comparePhoto.enhanced!}
                  beforeLabel="Original"
                  afterLabel="Edited"
                  className="max-w-3xl"
                />
                <p className="text-xs text-muted-foreground text-center">
                  Reviewing photo {compareIndex + 1}
                </p>
              </div>
            )}
            <div className="flex gap-2 mb-3">
              <Input
                placeholder="Your initials (e.g. John = jh)"
                value={exportName}
                onChange={(e) => setExportName(e.target.value)}
                className="max-w-[200px]"
              />
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
              {photos.map((photo, i) => (
                <div
                  key={i}
                  onClick={() => setCompareIndex(i)}
                  className={cn(
                    "rounded-xl border overflow-hidden bg-muted/30 cursor-pointer transition-colors",
                    compareIndex === i && photo.enhanced ? "ring-2 ring-foreground/30" : "",
                    photo.qa?.decision === "fail"
                      ? "border-destructive/60"
                      : photo.warnings?.length
                        ? "border-amber-500/50"
                        : "border-border"
                  )}
                >
                  <div className="relative aspect-[3/2]">
                    <img
                      src={photo.enhanced || photo.url}
                      alt={`Photo ${i + 1}`}
                      className="w-full h-full object-cover"
                    />
                    {photo.queued && !photo.pending && (
                      <div className="absolute top-2 left-2 rounded-full bg-background/85 px-2 py-0.5 text-[10px] font-medium">
                        Queued
                      </div>
                    )}
                    {photo.pending && (
                      <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                        <Loader2 className="h-8 w-8 animate-spin text-white" />
                      </div>
                    )}
                    {photo.qaPending && !photo.pending && (
                      <div className="absolute top-2 left-2 rounded-full bg-background/85 px-2 py-0.5 text-[10px] font-medium">
                        Reviewing
                      </div>
                    )}
                    {photo.enhanced && !photo.pending && (
                      <div className="absolute top-2 right-2 rounded-full bg-emerald-500 p-1">
                        <Check className="h-3 w-3 text-white" />
                      </div>
                    )}
                  </div>
                  <div className="p-2 space-y-1">
                    <div className="flex flex-wrap gap-1">
                      {photo.analysis?.modelLabel && (
                        <span className="rounded-full bg-background/90 px-2 py-0.5 text-[10px] font-medium">
                          {photo.analysis.make} {photo.analysis.modelLabel}
                        </span>
                      )}
                      {photo.analysis?.viewAngle !== "unknown" && (
                        <span className="rounded-full bg-background/70 px-2 py-0.5 text-[10px] text-muted-foreground">
                          {photo.analysis?.viewAngle.replaceAll("_", " ")}
                        </span>
                      )}
                      {photo.analysis?.customFeatures
                        ?.filter((feature) => feature.severity !== "minor")
                        .slice(0, 2)
                        .map((feature) => (
                          <span
                            key={feature.tag}
                            className="rounded-full bg-background/70 px-2 py-0.5 text-[10px] text-muted-foreground"
                          >
                            {feature.label}
                          </span>
                        ))}
                    </div>
                    <p className="text-[10px] text-muted-foreground">
                      {photo.width && photo.height
                        ? `${photo.width}×${photo.height} input · download ${TURO_OUT_WIDTH}×${TURO_OUT_HEIGHT}`
                        : "Download " + TURO_OUT_WIDTH + "×" + TURO_OUT_HEIGHT}
                      {photo.warnings?.length ? " · ⚠" : ""}
                    </p>
                    {photo.falStatus && (
                      <p className="text-[10px] text-muted-foreground">
                        Fal job: {photo.falStatus.toLowerCase().replaceAll("_", " ")}
                      </p>
                    )}
                    <p className="text-[10px] text-muted-foreground">
                      Input score: {getInputQuality(photo).score}/100
                    </p>
                    {photo.outputQuality && (
                      <p
                        className={cn(
                          "text-[10px]",
                          photo.betterThanInput === false ? "text-amber-700" : "text-muted-foreground"
                        )}
                      >
                        Output score: {photo.outputQuality.score}/100
                      </p>
                    )}
                    {getInputQuality(photo).isStrong && (
                      <p className="text-[10px] text-amber-700">
                        Strong upload: this photo is already near the practical quality ceiling.
                      </p>
                    )}
                    {photo.policy && (
                      <p
                        className={cn(
                          "text-[10px]",
                          photo.policy.allowBackgroundSwap ? "text-muted-foreground" : "text-amber-700"
                        )}
                      >
                        Policy: {photo.policy.allowBackgroundSwap ? "background swap applied" : "cleanup only"}.
                      </p>
                    )}
                    {photo.qa && (
                      <p
                        className={cn(
                          "text-[10px] font-medium",
                          photo.qa.decision === "pass"
                            ? "text-emerald-600"
                            : photo.qa.decision === "pass_with_warning"
                              ? "text-amber-600"
                              : photo.qa.decision === "retry"
                                ? "text-sky-600"
                                : "text-destructive"
                        )}
                      >
                        QA: {photo.qa.decision.replaceAll("_", " ")}
                      </p>
                    )}
                    {photo.qaPending && (
                      <p className="text-[10px] text-muted-foreground">
                        QA: reviewing output in background.
                      </p>
                    )}
                    {photo.outputQuality && (
                      <p
                        className={cn(
                          "text-[10px]",
                          photo.outputQuality.backgroundRequestMet && photo.outputQuality.lightingRequestMet
                            ? "text-muted-foreground"
                            : "text-amber-700"
                        )}
                      >
                        Scene request:{" "}
                        {photo.outputQuality.backgroundRequestMet ? "background ok" : "background weak"}
                        {" · "}
                        {photo.outputQuality.lightingRequestMet ? "lighting ok" : "lighting weak"}
                      </p>
                    )}
                    {photo.error && (
                      <p className="text-[10px] text-destructive">
                        {photo.error}
                      </p>
                    )}
                    {!photo.pending &&
                      !photo.qaPending &&
                      (photo.error || photo.qa?.decision === "retry" || photo.qa?.decision === "fail") && (
                      <button
                        type="button"
                        onClick={(event) => {
                          event.stopPropagation();
                          void processOne(i);
                        }}
                        className="text-[10px] font-medium text-foreground underline underline-offset-2"
                      >
                        Retry photo
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Actions - one big Make pro CTA */}
        {photos.length > 0 && (
          <div className="flex flex-col sm:flex-row flex-wrap gap-4">
            {!allDone && (
              <Button
                onClick={processAll}
                disabled={processing}
                className="gap-3 h-14 px-8 text-base font-semibold"
                size="lg"
              >
                {processing ? (
                  <Loader2 className="h-6 w-6 animate-spin" />
                ) : (
                  <Sparkles className="h-6 w-6" />
                )}
                {processing ? "Making your photos pro..." : "Make pro"}
              </Button>
            )}
            {hasAnyEnhanced && (
              <Button
                onClick={downloadAll}
                variant="outline"
                className="gap-3 h-14 px-6 text-base font-medium"
                size="lg"
                disabled={downloading || readyToDownload === 0 || blockedQaCount > 0}
              >
                {downloading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Download className="h-4 w-4" />
                )}
                {downloading ? "Preparing..." : `Download ${TURO_OUT_WIDTH}×${TURO_OUT_HEIGHT} JPEG`}
              </Button>
            )}
            <Button
              variant={hasAnyEnhanced ? "default" : "outline"}
              onClick={saveSet}
              disabled={saving}
              className="gap-2"
              size="lg"
            >
              {saving ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Download className="h-4 w-4" />
              )}
              Save
            </Button>
            {hasAnyEnhanced && (
              <Button variant="ghost" onClick={() => router.push("/history")} size="lg">
                My sessions
                <ChevronRight className="h-4 w-4" />
              </Button>
            )}
            {blockedQaCount > 0 && (
              <p className="text-sm text-amber-700">
                {blockedQaCount} photo{blockedQaCount > 1 ? "s" : ""} need review before download.
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
