"use client";

import { useState, useCallback, useMemo, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useUser } from "@clerk/nextjs";
import { BeforeAfterSlider } from "@/components/before-after-slider";
import { Input } from "@/components/ui/input";
import {
  Upload,
  Image as ImageIcon,
  Loader2,
  MapPin,
  Check,
  Download,
  ChevronRight,
  ChevronLeft,
  Camera,
  Sparkles,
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
const PREVIEW_WIDTH = 2500;
const PREVIEW_HEIGHT = 1500;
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

import {
  BACKGROUND_OPTIONS,
  LIGHTING_OPTIONS,
  STYLE_OPTIONS,
} from "@/lib/create-options";
import {
  StepDots,
  StepUpload,
  StepBackground,
  StepLighting,
  StepStyle,
  StepMake,
  StepResults,
  getStepIndex,
  getStepFromIndex,
  type WizardStep,
} from "@/components/create-wizard";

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
  const [style, setStyle] = useState("turo");
  const [currentStep, setCurrentStep] = useState<WizardStep>("upload");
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

  useEffect(() => {
    if (photos.length > 0 && currentStep === "upload") setCurrentStep("background" as WizardStep);
  }, [photos.length, currentStep]);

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
        current.falStatus !== "ERROR")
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
    const enhanced = photos.filter((p) => p.enhanced);
    if (!enhanced.length) return;
    setDownloading(true);
    setError(null);
    try {
      for (let i = 0; i < photos.length; i++) {
        const p = photos[i];
        if (!p.enhanced) continue;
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
  const readyToDownload = photos.filter((photo) => photo.enhanced).length;
  const comparePhoto =
    compareIndex !== null && photos[compareIndex]?.enhanced ? photos[compareIndex] : null;

  const stepIdx = getStepIndex(currentStep);
  const canGoBack = stepIdx > 0;
  const canGoNext =
    (currentStep === "upload" && photos.length > 0) ||
    (currentStep === "background" || currentStep === "light" || currentStep === "style") ||
    (currentStep === "make" && photos.length > 0) ||
    currentStep === "results";
  const goBack = () => setCurrentStep(getStepFromIndex(stepIdx - 1));
  const goNext = () => {
    if (currentStep === "make" && hasAnyEnhanced) setCurrentStep("results");
    else setCurrentStep(getStepFromIndex(stepIdx + 1));
  };

  return (
    <div className="flex flex-1 flex-col min-h-0">
      {/* Wizard header - minimal */}
      <div className="px-4 py-3 sm:px-6 border-b border-border/60 flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-2 min-h-[44px]">
          {canGoBack && (
            <button
              type="button"
              onClick={goBack}
              className="p-2 -ml-2 rounded-lg hover:bg-muted touch-manipulation"
              aria-label="Back"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
          )}
          <h1 className="text-base font-semibold flex items-center gap-2">
            <Camera className="h-4 w-4" />
            Make your photos pro
          </h1>
        </div>
        <StepDots
          currentStep={currentStep}
          totalPhotos={photos.length}
          hasAnyEnhanced={hasAnyEnhanced}
        />
        {canGoNext && currentStep !== "results" && (
          <button
            type="button"
            onClick={goNext}
            className="flex items-center gap-1 rounded-xl px-4 py-2 text-sm font-medium bg-foreground text-background hover:opacity-90 touch-manipulation min-h-[44px]"
          >
            Next
            <ChevronRight className="h-4 w-4" />
          </button>
        )}
      </div>

      <div className="flex-1 overflow-y-auto scrollbar-hide p-4 sm:p-6 space-y-6">
        {error && (
          <p className="text-sm text-destructive rounded-lg bg-destructive/10 px-4 py-2">
            {error}
          </p>
        )}

        {/* Step content - one at a time */}
        {currentStep === "upload" && (
          <StepUpload
            onDrop={handleDrop}
            onPickClick={() => fileInputRef.current?.click()}
            uploading={uploading}
            fileInputRef={fileInputRef}
          />
        )}
        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/avif,.jpg,.jpeg,.png,.webp,.avif"
          multiple
          className="sr-only"
          aria-hidden
          onChange={(e) => {
            const files = e.target.files;
            if (files?.length) handleDrop(files);
            setTimeout(() => { e.target.value = ""; }, 100);
          }}
        />

        {currentStep === "background" && photos.length > 0 && (
          <StepBackground
            options={BACKGROUND_OPTIONS}
            selected={background}
            onSelect={setBackground}
          />
        )}

        {currentStep === "light" && photos.length > 0 && (
          <StepLighting
            options={LIGHTING_OPTIONS}
            selected={lighting}
            onSelect={setLighting}
          />
        )}

        {currentStep === "style" && photos.length > 0 && (
          <StepStyle
            options={STYLE_OPTIONS}
            selected={style}
            onSelect={setStyle}
          />
        )}

        {(currentStep === "make" || currentStep === "results") && photos.length > 0 && (
          <>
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
                    </div>
                    {photo.qaPending && (
                      <p className="text-[10px] text-muted-foreground">Reviewing…</p>
                    )}
                    {photo.outputQuality && (
                      <p
                        className={cn(
                          "text-[10px]",
                          photo.betterThanInput === false ? "text-amber-700" : "text-muted-foreground"
                        )}
                      >
                        {photo.outputQuality.score}/100
                      </p>
                    )}
                    <div className="hidden md:block space-y-0.5">
                      {photo.analysis?.viewAngle && photo.analysis.viewAngle !== "unknown" && (
                        <span className="rounded-full bg-background/70 px-2 py-0.5 text-[10px] text-muted-foreground">
                          {photo.analysis.viewAngle.replaceAll("_", " ")}
                        </span>
                      )}
                      {photo.falStatus && (
                        <p className="text-[10px] text-muted-foreground">
                          Fal: {photo.falStatus.toLowerCase().replaceAll("_", " ")}
                        </p>
                      )}
                      {photo.outputQuality && (
                        <p className="text-[10px] text-muted-foreground">
                          {photo.outputQuality.backgroundRequestMet ? "BG ok" : "BG weak"}
                          {" · "}
                          {photo.outputQuality.lightingRequestMet ? "light ok" : "light weak"}
                        </p>
                      )}
                    </div>
                    {photo.error && (
                      <p className="text-[10px] text-destructive">
                        {photo.error}
                      </p>
                    )}
                    {!photo.pending &&
                      !photo.qaPending &&
                      !photo.queued &&
                      (photo.enhanced ||
                        photo.error ||
                        photo.falStatus === "ERROR" ||
                        Boolean(photo.qa)) && (
                      <button
                        type="button"
                        onClick={(event) => {
                          event.stopPropagation();
                          void processOne(i);
                        }}
                        className="text-[10px] font-medium text-foreground underline underline-offset-2 touch-manipulation min-h-[32px]"
                      >
                        Regenerate
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

            {currentStep === "make" && (
              <StepMake
                photoCount={photos.length}
                onMakePro={processAll}
                onViewResults={hasAnyEnhanced ? () => setCurrentStep("results") : undefined}
                processing={processing}
                allDone={allDone}
                hasAnyEnhanced={hasAnyEnhanced}
              />
            )}
            {currentStep === "results" && (
              <StepResults
                readyCount={readyToDownload}
                onDownload={downloadAll}
                onSave={saveSet}
                onHistory={() => router.push("/history")}
                downloading={downloading}
                saving={saving}
              />
            )}
          </>
        )}
      </div>
    </div>
  );
}
