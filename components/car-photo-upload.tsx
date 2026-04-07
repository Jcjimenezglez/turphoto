"use client";

import { useState, useCallback, useMemo, useRef, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useUser } from "@clerk/nextjs";

type PreparedUpload = {
  publicUrl: string;
};

const UPLOAD_IMAGE_EXTS = new Set(["jpg", "jpeg", "png", "webp", "avif", "heic", "heif"]);
const SERVER_UPLOAD_TARGET_FILE_BYTES = 4 * 1024 * 1024;
const SERVER_UPLOAD_MAX_DIMENSION = 2500;
const SERVER_UPLOAD_QUALITY_STEPS = [0.86, 0.8, 0.74, 0.68] as const;
const SERVER_UPLOAD_SCALE_STEPS = [1, 0.9, 0.8, 0.72] as const;
/** Wall-clock progress hint while /api/detect-car runs (caps at 100% after this duration). */
const CAR_ANALYSIS_PROGRESS_MS = 10_000;

function sanitizeUploadName(value: string) {
  return value.replace(/[^a-zA-Z0-9._-]+/g, "-");
}

function isValidUploadImage(file: File) {
  const ext = (file.name?.split(".").pop() || "").toLowerCase();
  return Boolean(file.type?.startsWith("image/")) || UPLOAD_IMAGE_EXTS.has(ext);
}

function normalizeUploadFile(file: File) {
  const rawName = file.name?.trim() || "photo";
  const safeName = sanitizeUploadName(rawName);
  if (safeName === rawName) return file;
  return new File([file], safeName, {
    type: file.type,
    lastModified: file.lastModified,
  });
}

function replaceFileExtension(fileName: string, nextExtension: string) {
  const base = fileName.replace(/\.[^.]+$/, "");
  return `${base || "photo"}.${nextExtension}`;
}

function canvasToBlob(canvas: HTMLCanvasElement, type: string, quality?: number) {
  return new Promise<Blob | null>((resolve) => {
    canvas.toBlob((blob) => resolve(blob), type, quality);
  });
}

function loadImageForUpload(file: File) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(image);
    };
    image.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error("Failed to read image"));
    };
    image.src = objectUrl;
  });
}

async function optimizeUploadFileForServer(file: File) {
  const normalized = normalizeUploadFile(file);
  if (normalized.size <= SERVER_UPLOAD_TARGET_FILE_BYTES) return normalized;

  try {
    const image = await loadImageForUpload(normalized);
    let bestFile = normalized;
    const longestEdge = Math.max(image.naturalWidth || 1, image.naturalHeight || 1);
    const baseScale = Math.min(1, SERVER_UPLOAD_MAX_DIMENSION / longestEdge);

    for (const scaleStep of SERVER_UPLOAD_SCALE_STEPS) {
      const scale = Math.min(1, baseScale * scaleStep);
      const width = Math.max(1, Math.round((image.naturalWidth || 1) * scale));
      const height = Math.max(1, Math.round((image.naturalHeight || 1) * scale));
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");
      if (!ctx) continue;
      ctx.drawImage(image, 0, 0, width, height);

      for (const quality of SERVER_UPLOAD_QUALITY_STEPS) {
        const blob = await canvasToBlob(canvas, "image/jpeg", quality);
        if (!blob) continue;
        const candidate = new File([blob], replaceFileExtension(normalized.name, "jpg"), {
          type: "image/jpeg",
          lastModified: normalized.lastModified,
        });
        if (candidate.size < bestFile.size) {
          bestFile = candidate;
        }
        if (candidate.size <= SERVER_UPLOAD_TARGET_FILE_BYTES) {
          return candidate;
        }
      }
    }

    return bestFile;
  } catch {
    return normalized;
  }
}

async function uploadFilesViaApi(files: File[]): Promise<string[]> {
  const oversized = files.find((file) => file.size > MAX_UPLOAD_FILE_BYTES);
  if (oversized) {
    throw new Error(`"${oversized.name}" is too large. Max 10 MB per photo.`);
  }

  const invalid = files.find((file) => !isValidUploadImage(file));
  if (invalid) {
    throw new Error("No photos were added. Try JPG or PNG.");
  }

  const preparedFiles = await Promise.all(files.map((file) => optimizeUploadFileForServer(file)));
  const tooLargeForServer = preparedFiles.find((file) => file.size > SERVER_UPLOAD_TARGET_FILE_BYTES);
  if (tooLargeForServer) {
    throw new Error(`"${tooLargeForServer.name}" is too large to upload. Try a smaller photo.`);
  }

  const uploadedUrls: string[] = [];
  for (const file of preparedFiles) {
    const formData = new FormData();
    formData.append("files", file, file.name);

    const res = await fetch("/api/upload", {
      method: "POST",
      body: formData,
    });
    if (!res.ok) {
      const data = (await res.json().catch(() => ({}))) as ToolApiErrorPayload;
      const error = new Error(data.error || "Upload failed") as ToolApiError;
      error.status = res.status;
      error.code = data.code;
      error.source = data.source;
      error.requestId = data.requestId;
      throw error;
    }

    const { uploads } = (await res.json()) as { uploads?: PreparedUpload[] };
    if (!uploads?.length) {
      throw new Error("No photos were added. Try JPG or PNG.");
    }
    uploadedUrls.push(...uploads.map((upload) => upload.publicUrl));
  }

  return uploadedUrls;
}
import {
  Download,
  Loader2,
  Plus,
  Trash2,
  ImagePlus,
  Share,
  Pencil,
  ChevronLeft,
  ChevronRight,
  X,
} from "lucide-react";
import {
  applyUserConfirmedIdentityToAnalysis,
  deriveInputQualityAssessment,
  shouldShowLimitedPhotoQualityBanner,
  formatVehicleTrimDisplayLabel,
  formatTeslaModel,
  getCanonicalBatchAnalysis,
  getLearningFeedbackSummary,
  getPreferredTeslaModelLabel,
  getSuggestedTeslaTrimLabelForConfirmation,
  getSuggestedTrimId,
  getSuggestedTeslaModelLabelForConfirmation,
  getSafeCarLabel,
  type InputQualityAssessment,
  getPrimaryPhotoAnalysis,
  mergePhotoWithCanonicalAnalysis,
  normalizePhotoAnalysis,
  normalizePhotoQa,
  normalizeSceneAnchor,
  normalizeTeslaModel,
  isExteriorDetailShotType,
  type PhotoAnalysis,
  type PhotoQa,
  type SceneAnchor,
  type VehicleModel,
} from "@/lib/photo-analysis";
import { normalizeTeslaTrimId } from "@/lib/tesla-model-reference-library";
import { normalizeOriginalUrlKey } from "@/lib/photo-set-dedupe";
import { getTuroExportShotName } from "@/lib/turo-shots";
import { getTeslaCueTuningHints } from "@/lib/tesla-cue-library";
import { getTeslaEditPolicy, type EditPolicy } from "@/lib/brand-policies";
import type { OutputQualityAssessment } from "@/lib/output-qa";
import { buildSessionReferenceContext } from "@/lib/session-360-references";
import { useAddPhotos } from "@/contexts/add-photos-context";
import { useToolHeader } from "@/contexts/tool-header-context";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ShareModal } from "@/components/share-modal";
import { Input } from "@/components/ui/input";
import {
  getResolvedLocationDisplayLabel,
  isSelectableLocationId,
  type LocationSelectionMeta,
} from "@/lib/location-catalog";

const TURO_MIN_PHOTOS = 12;
const MAX_PHOTOS = 15;
const MAX_UPLOAD_FILE_BYTES = 10 * 1024 * 1024;
const UPLOAD_BATCH_SIZE = 5;
const PREVIEW_WIDTH = 2500;
const PREVIEW_HEIGHT = 1500;
const TURO_OUT_WIDTH = 5000;
const TURO_OUT_HEIGHT = 3354;
const MAX_CONCURRENT_ENHANCE = 1;
const GENERIC_GENERATION_ERROR =
  "We couldn't process this photo right now. Please try again.";
const GENERIC_INPUT_ERROR =
  "We couldn't process this photo. Try a different image or try again.";
const ACTIVE_CREATE_SET_ID_KEY = "shoturo-active-create-set-id";
const LAST_EDIT_SELECTION_KEY = "shoturo-last-edit-selection";
const QUEUED_JOB_WATCHDOG_MS = 4000;
const ACTIVE_PERSISTED_JOB_STATUSES = new Set([
  "queued",
  "submitting",
  "provider_pending",
  "result_pending",
]);

type LastEditSelection = {
  background: string;
  lighting: string;
  locationSelectionMeta: LocationSelectionMeta;
};

type ToolApiErrorPayload = {
  error?: string;
  code?: string;
  source?: string;
  requestId?: string;
};

type ToolApiError = Error & {
  status?: number;
  code?: string;
  source?: string;
  requestId?: string;
};

function createDefaultLocationSelectionMeta(
  selectionSource: LocationSelectionMeta["selectionSource"] = "manual"
): LocationSelectionMeta {
  return {
    countrySlug: "usa",
    citySlug: null,
    groupSlug: null,
    tagSlugs: [],
    query: null,
    sort: null,
    usedSearch: false,
    usedFilters: false,
    usedSort: false,
    selectionSource,
  };
}

function getLastEditSelection(): LastEditSelection | null {
  try {
    const raw = localStorage.getItem(LAST_EDIT_SELECTION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== "object") return null;
    const { background, lighting, locationSelectionMeta } = parsed as Record<string, unknown>;
    if (typeof background !== "string" || typeof lighting !== "string") return null;
    const validBg = background === KEEP_BACKGROUND_ID || isSelectableLocationId(background);
    const validLight =
      lighting === KEEP_LIGHTING_ID || TURO_LIGHTING_OPTIONS.some((o) => o.id === lighting);
    if (!validBg || !validLight) return null;
    const meta = locationSelectionMeta as LocationSelectionMeta | undefined;
    return {
      background,
      lighting,
      locationSelectionMeta: meta ?? createDefaultLocationSelectionMeta("manual"),
    };
  } catch {
    return null;
  }
}

function saveLastEditSelection(selection: LastEditSelection) {
  try {
    localStorage.setItem(LAST_EDIT_SELECTION_KEY, JSON.stringify(selection));
  } catch {
    // ignore localStorage full/disabled
  }
}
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

function getShotIdFromAnalysis(analysis?: PhotoAnalysis | null): string | null {
  if (!analysis) return null;
  if (isExteriorDetailShotType(analysis.shotType)) return null;
  switch (analysis.shotType) {
    case "front_3_4":
      return "front_3_4";
    case "rear_3_4":
      return "rear_3_4";
    case "front":
      return "front";
    case "rear":
      return "rear";
    case "driver_side":
      return "driverside";
    case "passenger_side":
      return "passengerside";
    case "view_from_front_door":
      return "fromfrontdoor";
    case "front_seats":
      return "frontseats";
    case "dashboard_mid_backseat":
      return "dashboardbackseat";
    case "dashboard_closeup":
      return "dashboardcloseup";
    case "back_seats_from_front_side":
      return "backseats";
    case "trunk":
      return "trunk";
    default:
      return null;
  }
}

function shouldIgnoreDefaultShotId(analysis?: PhotoAnalysis | null) {
  if (!analysis) return false;
  if (isExteriorDetailShotType(analysis.shotType)) return true;
  if (analysis.photoType === "dashboard" || analysis.photoType === "interior" || analysis.photoType === "seats") {
    return analysis.shotType === "unknown";
  }
  if (analysis.photoType === "trunk") return analysis.shotType === "unknown";
  if (analysis.photoType !== "exterior") return false;
  return (
    analysis.cropState === "tight_crop" ||
    analysis.cropState === "partial_cutoff" ||
    analysis.cropState === "occluded" ||
    analysis.shotType === "unknown"
  );
}

function shouldLoadCarouselAsset(index: number, activeIndex: number, radius = 1) {
  return Math.abs(index - activeIndex) <= radius;
}

function DesktopEditorStage({
  children,
  onBack,
  onPrev,
  onNext,
  showPrev,
  showNext,
}: {
  children: React.ReactNode;
  onBack?: () => void;
  onPrev?: () => void;
  onNext?: () => void;
  showPrev?: boolean;
  showNext?: boolean;
}) {
  return (
    <div className="relative hidden md:flex flex-1 self-stretch min-h-0 items-center justify-center bg-muted/70 px-16 py-5 lg:px-24 lg:py-6 xl:px-28">
      {onBack && (
        <button
          type="button"
          onClick={onBack}
          className="absolute left-4 top-4 z-20 flex h-10 w-10 items-center justify-center rounded-[12px] border border-border bg-background/90 text-foreground shadow-sm backdrop-blur transition-colors hover:bg-background"
          aria-label="Back"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
      )}
      {showPrev && onPrev && (
        <button
          type="button"
          onClick={onPrev}
          className="absolute left-5 top-1/2 z-20 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-black/10 bg-background/90 text-foreground shadow-sm backdrop-blur transition-colors hover:bg-background"
          aria-label="Previous photo"
        >
          <ChevronLeft className="h-6 w-6" />
        </button>
      )}
      {showNext && onNext && (
        <button
          type="button"
          onClick={onNext}
          className="absolute right-5 top-1/2 z-20 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-black/10 bg-background/90 text-foreground shadow-sm backdrop-blur transition-colors hover:bg-background"
          aria-label="Next photo"
        >
          <ChevronRight className="h-6 w-6" />
        </button>
      )}
      <div className="flex w-full max-w-[1020px] min-h-0 flex-col items-center justify-center xl:max-w-[1140px]">
        {children}
      </div>
    </div>
  );
}

function OutOfPhotosNotice({ remainingPhotos }: { remainingPhotos: number }) {
  return (
    <div className="rounded-[16px] border border-border bg-muted/40 p-4">
      <div className="flex flex-col gap-3">
        <div>
          <p className="text-sm font-medium text-foreground">You are out of photos</p>
          <p className="mt-1 text-sm text-muted-foreground">
            {remainingPhotos} photos left. You can still access your history and saved edits, but you
            need more photos to run new edits.
          </p>
        </div>
        <Link
          href="/pricing"
          className="inline-flex min-h-[40px] w-full items-center justify-center rounded-[12px] border border-border px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-muted"
        >
          Add more photos
        </Link>
      </div>
    </div>
  );
}

function LowInputQualityNotice() {
  return (
    <div className="rounded-[16px] border border-amber-500/40 bg-amber-500/10 p-4">
      <p className="text-sm text-foreground">
        This shot’s pretty weak, so the result might not look amazing, but you can still run it—next time,
        try more light or a sharper photo if you can.
      </p>
    </div>
  );
}

import {
  getLightingDisplayLabel,
  KEEP_BACKGROUND_ID,
  KEEP_LIGHTING_ID,
  TURO_BACKGROUND_OPTIONS,
  TURO_LIGHTING_OPTIONS,
} from "@/lib/create-options";
import {
  LocationPickerTrigger,
  LightingPickerTrigger,
  StepMake,
} from "@/components/create-wizard";
import { PhotoGuideTrigger } from "@/components/photo-guide-trigger";
import { ResultsSection } from "@/components/results-section";
import { HomeGallery } from "@/components/home-gallery";
import { toUserFacingJobError } from "@/lib/user-facing-job-error";

type UploadedPhoto = {
  url: string;
  enhanced?: string;
  pending?: boolean;
  queued?: boolean;
  qaPending?: boolean;
  uploading?: boolean;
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
  manualIdentity?: {
    make: string;
    model: string;
    year?: number | null;
    color?: string | null;
    interiorColor?: string | null;
  };
};

type ManualIdentityPromptState = {
  photoUrl: string | null;
  applyToAllPhotos: boolean;
  source?: "improve_gate" | "single_photo" | "edit_title";
  make: string;
  model: string;
  trim: string;
  year: string;
  color: string;
  interiorColor: string;
  colorLabel: string;
  reason?: string | null;
};

type ResolvedSessionScene = {
  background: string | null;
  lighting: string | null;
  source: "manual" | "anchor" | "fallback";
  sourcePhotoUrl?: string | null;
  locked: boolean;
};

type PersistedPhotoEntry = {
  original_url?: string | null;
  enhanced_url?: string | null;
  shot_id?: string | null;
  width?: number | null;
  height?: number | null;
  warnings?: string[] | null;
  analysis?: unknown;
  qa?: unknown;
  policy?: EditPolicy | null;
  input_quality?: InputQualityAssessment | null;
  output_quality?: OutputQualityAssessment | null;
  better_than_input?: boolean | null;
  fal_request_id?: string | null;
  fal_status?: string | null;
  error?: string | null;
  status?: string | null;
  manual_identity?: {
    make?: string | null;
    model?: string | null;
    year?: number | null;
    color?: string | null;
    interiorColor?: string | null;
  } | null;
  feedback_summary?: unknown;
  cue_tuning_hints?: string[] | null;
  retry_instructions?: string[] | null;
  set_context?: {
    canonical_analysis?: unknown;
    scene_anchor?: unknown;
    resolved_scene?: Partial<ResolvedSessionScene> | null;
    canonical_feedback?: unknown;
  } | null;
};

type PersistedPhotoSet = {
  id: string;
  title?: string | null;
  status?: string | null;
  background_preset?: string | null;
  background_country_slug?: string | null;
  background_city_slug?: string | null;
  background_group_slug?: string | null;
  background_selection_source?: string | null;
  background_selection_context?: {
    query?: string | null;
    tagSlugs?: string[] | null;
    sort?: string | null;
    usedSearch?: boolean | null;
    usedFilters?: boolean | null;
    usedSort?: boolean | null;
  } | null;
  original_urls: string[];
  enhanced_urls?: string[] | null;
  photos_json?: PersistedPhotoEntry[] | null;
};

type PersistedPhotoJob = {
  photo_index: number;
  original_url?: string | null;
  status?: string | null;
  request_id?: string | null;
  provider_status?: string | null;
  enhanced_url?: string | null;
  error?: string | null;
  qa?: unknown;
  input_quality?: InputQualityAssessment | null;
  output_quality?: OutputQualityAssessment | null;
  policy?: EditPolicy | null;
  better_than_input?: boolean | null;
  created_at?: string | null;
  updated_at?: string | null;
  started_at?: string | null;
};

function applyPersistedJobsToPhotos(photos: UploadedPhoto[], jobs: PersistedPhotoJob[] | undefined) {
  if (!jobs?.length) return photos;

  return photos.map((photo, index) => {
    const atIndex = jobs.filter((j) => j.photo_index === index);
    if (!atIndex.length) return photo;

    const slotKey = normalizeOriginalUrlKey(photo.url);
    const matching = atIndex.filter((j) => {
      const ju = (j.original_url ?? "").trim();
      return !ju || normalizeOriginalUrlKey(ju) === slotKey;
    });
    if (!matching.length) return photo;

    const job = matching.reduce((best, cur) => {
      const bt = Date.parse(best.updated_at ?? best.created_at ?? "") || 0;
      const ct = Date.parse(cur.updated_at ?? cur.created_at ?? "") || 0;
      return ct >= bt ? cur : best;
    });

    const nextStatus = job.status ?? null;
    return {
      ...photo,
      enhanced: job.enhanced_url ?? photo.enhanced,
      pending: nextStatus === "submitting" || nextStatus === "provider_pending" || nextStatus === "result_pending",
      queued: nextStatus === "queued",
      qaPending: false,
      falRequestId: job.request_id ?? undefined,
      falStatus: job.provider_status ?? undefined,
      error: toUserFacingJobError(job.error) ?? undefined,
      qa: job.qa ? normalizePhotoQa(job.qa) : photo.qa,
      inputQuality: job.input_quality ?? photo.inputQuality,
      outputQuality: job.output_quality ?? photo.outputQuality,
      policy: job.policy ?? photo.policy,
      betterThanInput:
        typeof job.better_than_input === "boolean" ? job.better_than_input : photo.betterThanInput,
    };
  });
}

function createFileList(files: File[]): FileList {
  const dt = new DataTransfer();
  files.forEach((f) => dt.items.add(f));
  return dt.files;
}

function getProcessingStartTimeFromJobs(jobs: PersistedPhotoJob[] | undefined) {
  if (!jobs?.length) return null;

  const timestamps = jobs
    .filter((job) =>
      job.status === "queued" ||
      job.status === "submitting" ||
      job.status === "provider_pending" ||
      job.status === "result_pending"
    )
    .map((job) => job.started_at ?? job.updated_at ?? job.created_at)
    .filter((value): value is string => Boolean(value))
    .map((value) => new Date(value).getTime())
    .filter((value) => Number.isFinite(value));

  if (!timestamps.length) return null;
  return Math.min(...timestamps);
}

function getStoredActiveCreateSetId() {
  if (typeof window === "undefined") return null;
  try {
    return localStorage.getItem(ACTIVE_CREATE_SET_ID_KEY);
  } catch {
    return null;
  }
}

function setStoredActiveCreateSetId(id: string | null) {
  if (typeof window === "undefined") return;
  try {
    if (id) localStorage.setItem(ACTIVE_CREATE_SET_ID_KEY, id);
    else localStorage.removeItem(ACTIVE_CREATE_SET_ID_KEY);
  } catch {
    // ignore localStorage issues
  }
}

function isPersistedJobActive(status?: string | null) {
  return ACTIVE_PERSISTED_JOB_STATUSES.has((status ?? "").trim().toLowerCase());
}

function logCreateFlowEvent(event: string, details: Record<string, unknown>) {
  console.info("[create-flow]", { event, ...details });
}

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

function buildToolApiError(res: Response, payload: ToolApiErrorPayload | null | undefined, fallback: string) {
  const error = new Error(payload?.error || fallback) as ToolApiError;
  error.status = res.status;
  error.code = payload?.code;
  error.source = payload?.source;
  error.requestId = payload?.requestId;
  return error;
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

export type CreateView = "home" | "edition" | "loading" | "results";

function isUnknownMake(make: string | null | undefined) {
  return !make || make.trim().toLowerCase() === "unknown";
}

function isUnknownModel(model: VehicleModel | null | undefined) {
  return !model || model === "unknown";
}

function buildManualCarLabel(
  make: string | null | undefined,
  model: string | null | undefined,
  yearGuess: number | null | undefined,
  color: string | null | undefined
) {
  const parts = [
    make?.trim() || null,
    formatVehicleTrimDisplayLabel(model) ?? getPreferredTeslaModelLabel({ model }),
    yearGuess ? String(yearGuess) : null,
    color ?? null,
  ].filter(Boolean);
  return parts.length ? parts.join(" ") : null;
}

function toDisplayCase(value: string | null | undefined) {
  if (!value) return null;
  return value
    .trim()
    .split(/\s+/)
    .map((token) =>
      token
        .split("-")
        .map((part) => {
          const upper = part.toUpperCase();
          if (["AWD", "RWD", "FWD", "4WD", "EV", "SUV"].includes(upper)) return upper;
          if (/^\d/.test(part) || part.includes("/")) return part;
          return part.charAt(0).toUpperCase() + part.slice(1).toLowerCase();
        })
        .join("-")
    )
    .join(" ");
}

type VehicleIdentitySummary = {
  headline: string;
  rows: Array<{ label: string; value: string }>;
};

function buildVehicleIdentitySummary(
  analysis: PhotoAnalysis | null | undefined
): VehicleIdentitySummary | null {
  if (!analysis) return null;
  const make = toDisplayCase(analysis.make ?? analysis.rawIdentitySuggestions?.makeSuggestion ?? null);
  const baseModel =
    getPreferredTeslaModelLabel({
      model: analysis.model,
      modelLabel: analysis.modelLabel ?? analysis.rawIdentitySuggestions?.modelSuggestion ?? null,
      resolvedIdentity: analysis.resolvedIdentity,
    }) ??
    formatVehicleTrimDisplayLabel(analysis.model) ??
    formatTeslaModel(analysis.model) ??
    toDisplayCase(analysis.rawIdentitySuggestions?.modelSuggestion ?? null);
  const model =
    analysis.resolvedIdentity?.generationCode === "model_y_juniper"
      ? `${baseModel ?? "Model Y"} (Juniper)`
      : analysis.resolvedIdentity?.generationCode === "model_3_highland"
        ? `${baseModel ?? "Model 3"} (Highland)`
        : baseModel;
  const rawTrim =
    analysis.resolvedIdentity?.lockedTrim ??
    analysis.resolvedIdentity?.suggestedTrim ??
    analysis.rawIdentitySuggestions?.trimSuggestion ??
    null;
  const trim = rawTrim ? formatVehicleTrimDisplayLabel(normalizeTeslaTrimId(rawTrim)) ?? toDisplayCase(rawTrim) : null;
  const year =
    analysis.resolvedIdentity?.exactYear
      ? String(analysis.resolvedIdentity.exactYear)
      : analysis.resolvedIdentity?.yearRange
        ? analysis.resolvedIdentity.yearRange[0] === analysis.resolvedIdentity.yearRange[1]
          ? String(analysis.resolvedIdentity.yearRange[0])
          : `${analysis.resolvedIdentity.yearRange[0]}/${analysis.resolvedIdentity.yearRange[1]}`
        : analysis.rawIdentitySuggestions?.yearRangeSuggestion
          ? `${analysis.rawIdentitySuggestions.yearRangeSuggestion[0]}/${analysis.rawIdentitySuggestions.yearRangeSuggestion[1]}`
          : analysis.yearGuess
            ? String(analysis.yearGuess)
            : analysis.rawIdentitySuggestions?.yearSuggestion
              ? String(analysis.rawIdentitySuggestions.yearSuggestion)
              : null;
  const exteriorColor = toDisplayCase(analysis.color ?? analysis.detectedColor ?? null);
  const interiorColor = toDisplayCase(analysis.interiorColor ?? null);
  const headline = [make, model].filter(Boolean).join(" ").trim();
  const rows = [
    make ? { label: "Make", value: make } : null,
    model ? { label: "Model", value: model } : null,
    trim ? { label: "Trim", value: trim } : null,
    year ? { label: "Year", value: year } : null,
    exteriorColor ? { label: "Exterior color", value: exteriorColor } : null,
    interiorColor ? { label: "Interior color", value: interiorColor } : null,
  ].filter((row): row is { label: string; value: string } => Boolean(row));
  if (!headline && rows.length === 0) return null;
  return {
    headline: headline || rows[0]?.value || "Vehicle",
    rows,
  };
}

function VehicleIdentitySummaryCard({ summary }: { summary: VehicleIdentitySummary }) {
  return (
    <div className="rounded-[14px] border border-border bg-muted/30 px-3 py-3">
      <dl className="space-y-1.5">
        {summary.rows.map((row) => (
          <div key={row.label} className="text-sm leading-5">
            <dt className="inline font-medium text-foreground">{row.label}:</dt>{" "}
            <dd className="inline text-muted-foreground">{row.value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

function getPersistedAutoSessionTitle(entries: PersistedPhotoEntry[], photos: UploadedPhoto[]) {
  const manualLabel =
    photos
      .map((photo) =>
        photo.manualIdentity
          ? buildManualCarLabel(
              photo.manualIdentity.make,
              photo.manualIdentity.model,
              photo.manualIdentity.year,
              photo.manualIdentity.color ?? photo.analysis?.color ?? null
            )
          : null
      )
      .find((label): label is string => Boolean(label)) ?? null;
  if (manualLabel) return manualLabel;

  const analysisLabel =
    photos
      .map((photo) => getSafeCarLabel(photo.analysis))
      .find((label): label is string => Boolean(label)) ?? null;
  if (analysisLabel) return analysisLabel;

  return (
    getSafeCarLabel(
      normalizePhotoAnalysis(
        entries.find((entry) => entry?.set_context?.canonical_analysis)?.set_context?.canonical_analysis
      )
    ) ?? null
  );
}

function parseManualYear(value: string) {
  const trimmed = value.trim();
  if (!trimmed) return null;
  const numeric = Number(trimmed);
  if (!Number.isFinite(numeric)) return null;
  const year = Math.round(numeric);
  return year >= 2000 && year <= 2100 ? year : null;
}

function normalizeIdentityText(value: string | null | undefined) {
  return value?.trim().toLowerCase().replace(/[_-]+/g, " ").replace(/\s+/g, " ") ?? "";
}

function inferTeslaTrimFromFreeformInput(options: {
  combinedText: string;
  modelFamily: VehicleModel;
  parsedYear: number | null;
}) {
  const normalized = normalizeIdentityText(options.combinedText);
  if (!normalized || !options.modelFamily.startsWith("model_")) return null;

  const direct = normalizeTeslaTrimId(normalized);
  if (direct) return direct;

  if (options.modelFamily === "model_y") {
    if (/\bperformance\b/.test(normalized)) return "model_y_performance";
    if (/\bpremium\b/.test(normalized)) return "model_y_premium";
    if (/\bbase\b|\bstandard\b|\brwd\b|\brear wheel drive\b|\brear wheel drive\b|\bawd\b|\ball wheel drive\b|\ball wheel drive\b/.test(normalized)) {
      return "model_y_base";
    }
    if (options.parsedYear && options.parsedYear >= 2026 && /\blong range\b/.test(normalized)) {
      return "model_y_premium";
    }
  }

  if (options.modelFamily === "model_3") {
    if (/\bperformance\b/.test(normalized)) return "model_3_performance";
    if (/\bpremium\b|\bawd\b|\ball wheel drive\b/.test(normalized)) return "model_3_premium";
    if (/\bbase\b|\brwd\b|\brear wheel drive\b/.test(normalized)) return "model_3_base";
  }

  return null;
}

function buildManualTeslaModelString(options: {
  make: string;
  modelInput: string;
  trimInput: string;
  parsedYear: number | null;
}) {
  const combinedInput = [options.modelInput.trim(), options.trimInput.trim()].filter(Boolean).join(" ").trim();
  const normalizedModel = normalizeTeslaModel(combinedInput);
  if (options.make.trim().toLowerCase() !== "tesla" || normalizedModel === "unknown") {
    return {
      rawModel: combinedInput,
      normalizedModel,
    };
  }

  const inferredTrimId = inferTeslaTrimFromFreeformInput({
    combinedText: combinedInput,
    modelFamily: normalizedModel,
    parsedYear: options.parsedYear,
  });
  if (!inferredTrimId) {
    return {
      rawModel: combinedInput,
      normalizedModel,
    };
  }

  const modelLabel = (formatTeslaModel(normalizedModel) ?? options.modelInput.trim()) || combinedInput;
  const trimLabel = formatVehicleTrimDisplayLabel(inferredTrimId)?.replace(new RegExp(`^${modelLabel}\\s*`, "i"), "").trim();

  return {
    rawModel: [modelLabel, trimLabel].filter(Boolean).join(" ").trim(),
    normalizedModel,
  };
}

function splitManualIdentityModelFields(options: {
  rawModel?: string | null;
  fallbackModel?: VehicleModel | string | null;
  fallbackModelLabel?: string | null;
  fallbackTrimLabel?: string | null;
  analysis?: PhotoAnalysis | null;
}) {
  const rawModel = options.rawModel?.trim() ?? "";
  const fallbackModel =
    typeof options.fallbackModel === "string"
      ? normalizeTeslaModel(options.fallbackModel)
      : (options.fallbackModel ?? "unknown");
  const baseModelLabel =
    options.fallbackModelLabel?.trim() ||
    (!isUnknownModel(fallbackModel) ? formatTeslaModel(fallbackModel) ?? "" : "");
  const suggestedTrimLabel =
    options.fallbackTrimLabel?.trim() ||
    (formatVehicleTrimDisplayLabel(
      options.analysis?.rawIdentitySuggestions?.trimSuggestion ??
        getSuggestedTrimId({
          model: fallbackModel,
          resolvedIdentity: options.analysis?.resolvedIdentity,
          identityHypotheses: options.analysis?.identityHypotheses,
        })
    ) ??
      "");

  if (rawModel) {
    const normalizedRawModel = normalizeTeslaModel(rawModel);
    const inferredTrimId = inferTeslaTrimFromFreeformInput({
      combinedText: rawModel,
      modelFamily: normalizedRawModel,
      parsedYear: options.analysis?.resolvedIdentity?.exactYear ?? options.analysis?.yearGuess ?? null,
    });
    const detectedBaseModel = !isUnknownModel(normalizedRawModel) ? formatTeslaModel(normalizedRawModel) ?? rawModel : "";
    const baseCandidate = detectedBaseModel || baseModelLabel;
    if (baseCandidate && rawModel.toLowerCase().startsWith(baseCandidate.toLowerCase())) {
      return {
        model: baseCandidate,
        trim:
          rawModel.slice(baseCandidate.length).trim() ||
          (inferredTrimId ? formatVehicleTrimDisplayLabel(inferredTrimId)?.replace(new RegExp(`^${baseCandidate}\\s*`, "i"), "").trim() ?? "" : ""),
      };
    }
    if (detectedBaseModel && inferredTrimId) {
      return {
        model: detectedBaseModel,
        trim: formatVehicleTrimDisplayLabel(inferredTrimId)?.replace(new RegExp(`^${detectedBaseModel}\\s*`, "i"), "").trim() ?? "",
      };
    }
    return { model: rawModel, trim: "" };
  }

  if (!baseModelLabel && suggestedTrimLabel) {
    return { model: suggestedTrimLabel, trim: "" };
  }

  if (
    baseModelLabel &&
    suggestedTrimLabel &&
    suggestedTrimLabel.toLowerCase().startsWith(baseModelLabel.toLowerCase())
  ) {
    return {
      model: baseModelLabel,
      trim: suggestedTrimLabel.slice(baseModelLabel.length).trim(),
    };
  }

  return {
    model: baseModelLabel,
    trim: suggestedTrimLabel && suggestedTrimLabel !== baseModelLabel ? suggestedTrimLabel : "",
  };
}

function getBestSuggestedMake(analysis?: PhotoAnalysis | null) {
  return (
    analysis?.rawIdentitySuggestions?.makeSuggestion ??
    (!isUnknownMake(analysis?.make) ? String(analysis?.make).trim() : null) ??
    analysis?.resolvedIdentity?.brand ??
    analysis?.identityHypotheses[0]?.brand ??
    ""
  );
}

function getBestSuggestedModel(analysis?: PhotoAnalysis | null) {
  if (!analysis) return "unknown" as const;
  if (analysis.rawIdentitySuggestions?.modelSuggestion) {
    return normalizeTeslaModel(analysis.rawIdentitySuggestions.modelSuggestion);
  }
  if (!isUnknownModel(analysis.model)) return analysis.model;
  return (
    (analysis.resolvedIdentity?.modelFamily as VehicleModel | null | undefined) ??
    (analysis.identityHypotheses[0]?.modelFamily as VehicleModel | null | undefined) ??
    "unknown"
  );
}

function getManualColorLabel(analysis?: PhotoAnalysis | null) {
  if (analysis?.photoType === "interior" || analysis?.photoType === "dashboard" || analysis?.photoType === "seats") {
    return "Interior color";
  }
  if (analysis?.photoType === "exterior") {
    return "Exterior color";
  }
  return "Color";
}

function getColorScopeForAnalysis(analysis?: PhotoAnalysis | null) {
  if (analysis?.photoType === "interior" || analysis?.photoType === "dashboard" || analysis?.photoType === "seats") {
    return "interior" as const;
  }
  if (analysis?.photoType === "exterior") {
    return "exterior" as const;
  }
  return "generic" as const;
}

function isKnownColor(color: string | null | undefined) {
  const value = color?.trim().toLowerCase();
  return Boolean(value && value !== "unknown" && value !== "n/a" && value !== "na");
}

function hasCompleteManualIdentity(
  manualIdentity:
    | {
        make: string;
        model: string;
        year?: number | null;
        color?: string | null;
      }
    | null
    | undefined
) {
  return Boolean(
    manualIdentity &&
      manualIdentity.make.trim() &&
      normalizeTeslaModel(manualIdentity.model) !== "unknown" &&
      manualIdentity.year &&
      isKnownColor(manualIdentity.color)
  );
}

function shouldRequireManualIdentityConfirmation(
  analysis?: PhotoAnalysis | null,
  manualIdentity?:
    | {
        make: string;
        model: string;
        year?: number | null;
        color?: string | null;
      }
    | null
    | undefined
) {
  if (hasCompleteManualIdentity(manualIdentity)) {
    return { shouldShow: false, reason: null };
  }

  if (!analysis) {
    return {
      shouldShow: true,
      reason: "We couldn't analyze this vehicle confidently. Confirm the vehicle identity before editing.",
    };
  }

  const makeClear = !isUnknownMake(analysis.make);
  const modelClear = !isUnknownModel(analysis.model);
  const exactYearClear = Boolean(analysis.resolvedIdentity?.exactYear);
  const colorClear = isKnownColor(analysis.color);
  const generationClear = Boolean(analysis.resolvedIdentity?.generationCode);
  const hasConflict = (analysis.generationContract?.conflictFlags.length ?? 0) > 0;
  const policy = getTeslaEditPolicy(analysis);
  const highRisk = policy.fragileVehicleMode || policy.preservationRisk === "high";
  const isTesla = analysis.brandFamily === "tesla";

  if (isTesla && makeClear && modelClear && exactYearClear && colorClear && generationClear && !hasConflict && !highRisk) {
    return { shouldShow: false, reason: null };
  }

  if (!makeClear || !modelClear) {
    return {
      shouldShow: true,
      reason: "We couldn't recognize the make or model confidently. Confirm the vehicle identity before editing.",
    };
  }

  // For non-Tesla vehicles, make+model is enough to proceed. Year/generation hints are often
  // sparse in a single photo and shouldn't block the edit or force an empty confirmation form.
  if (!isTesla) {
    return { shouldShow: false, reason: null };
  }

  if (!exactYearClear) {
    const modelLabel = getSuggestedTeslaModelLabelForConfirmation({
      model: analysis.model,
      modelLabel: analysis.rawIdentitySuggestions?.modelSuggestion ?? analysis.modelLabel,
      resolvedIdentity: analysis.resolvedIdentity,
      identityHypotheses: analysis.identityHypotheses,
      rawTrimLabel: analysis.rawIdentitySuggestions?.trimSuggestion,
    }) ??
      formatTeslaModel(getBestSuggestedModel(analysis)) ??
      analysis.model;
    const range = analysis.resolvedIdentity?.yearRange ?? analysis.rawIdentitySuggestions?.yearRangeSuggestion;
    const rangeText = range ? ` (${range[0]}-${range[1]})` : "";
    return {
      shouldShow: true,
      reason: `We detected ${modelLabel}${rangeText}, but the exact year is not clear. Confirm it before editing.`,
    };
  }

  if (!colorClear) {
    return {
      shouldShow: true,
      reason: `We need a clearer ${getManualColorLabel(analysis).toLowerCase()} before editing.`,
    };
  }

  if (!generationClear) {
    return {
      shouldShow: true,
      reason: "The vehicle generation is not clear enough. Confirm it before editing.",
    };
  }

  if (hasConflict) {
    return {
      shouldShow: true,
      reason: "The detected vehicle cues conflict with each other. Confirm the identity before editing.",
    };
  }

  if (highRisk) {
    return {
      shouldShow: true,
      reason: "This is a high-risk vehicle shot, so confirm the identity before editing.",
    };
  }

  return { shouldShow: false, reason: null };
}

function getIdentityConfirmationReason(analysis?: PhotoAnalysis | null) {
  return shouldRequireManualIdentityConfirmation(analysis).reason;
}

function getUserFacingGenerationError(error: unknown, fallback?: string) {
  const typed = error as ToolApiError | undefined;
  const message = error instanceof Error ? error.message.toLowerCase() : "";
  const source = typed?.source?.toLowerCase() ?? "";
  const code = typed?.code?.toLowerCase() ?? "";
  const requestIdSuffix = typed?.requestId ? ` (ref ${typed.requestId})` : "";

  if (source === "auth" || source === "clerk" || code.includes("auth_")) {
    return `Your session expired or failed to load. Refresh and sign in again.${requestIdSuffix}`;
  }
  if (source === "billing" || code.includes("billing_")) {
    return message.includes("previous purchase is required")
      ? `This account does not have tool access yet.${requestIdSuffix}`
      : `You are out of photos. Add more from pricing to continue.${requestIdSuffix}`;
  }
  if (source === "supabase") {
    return `We couldn't reach your workspace data right now. Try again in a moment.${requestIdSuffix}`;
  }
  if (source === "fal") {
    return `Image generation is temporarily unavailable. Try again in a moment.${requestIdSuffix}`;
  }
  if (source === "upload") {
    return error instanceof Error ? `${error.message}${requestIdSuffix}` : `Upload failed.${requestIdSuffix}`;
  }
  if (source === "timeout" || code === "request_timeout") {
    return `The request took too long. Try again.${requestIdSuffix}`;
  }

  if (
    message.includes("unprocessable entity") ||
    message.includes("error validating the input") ||
    (message.includes("image") && message.includes("url"))
  ) {
    return GENERIC_INPUT_ERROR;
  }
  if (message.includes("failed to read edit status")) {
    return GENERIC_GENERATION_ERROR;
  }
  if (
    message.includes("downstream service unavailable") ||
    message.includes("service unavailable") ||
    message.includes("temporar") ||
    message.includes("timeout") ||
    message.includes("timed out")
  ) {
    return `${GENERIC_GENERATION_ERROR}${requestIdSuffix}`;
  }
  return `${fallback ?? GENERIC_GENERATION_ERROR}${requestIdSuffix}`;
}

function isTerminalGenerationErrorMessage(message: string) {
  const normalized = message.toLowerCase();
  return (
    normalized.includes("failed") ||
    normalized.includes("not found") ||
    normalized.includes("cancel") ||
    normalized.includes("invalid") ||
    normalized.includes("couldn't process this photo") ||
    normalized.includes("no photos remaining") ||
    normalized.includes("out of photos") ||
    normalized.includes("unauthorized") ||
    normalized.includes("previous purchase is required") ||
    normalized.includes("failed to deduct photo balance") ||
    normalized.includes("your photo balance changed")
  );
}

function sanitizeDownloadName(value: string | null | undefined, fallback: string) {
  const clean = (value ?? "")
    .replace(/[<>:"/\\|?*\u0000-\u001f]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  return clean || fallback;
}

export function CarPhotoUpload({
  createOnly = false,
  remainingPhotos = 0,
  canGenerate = true,
}: {
  createOnly?: boolean;
  remainingPhotos?: number;
  canGenerate?: boolean;
} = {}) {
  const router = useRouter();
  const { user } = useUser();
  const addPhotos = useAddPhotos();
  const toolHeader = useToolHeader();
  const [photos, setPhotos] = useState<UploadedPhoto[]>([]);
  const [view, setView] = useState<CreateView>(createOnly ? "edition" : "home");
  const [detectingCar, setDetectingCar] = useState(false);
  const [carAnalysisProgressPercent, setCarAnalysisProgressPercent] = useState(0);
  const [background, setBackground] = useState(() => {
    const last = getLastEditSelection();
    return last?.background ?? KEEP_BACKGROUND_ID;
  });
  const [locationSelectionMeta, setLocationSelectionMeta] = useState<LocationSelectionMeta>(() => {
    const last = getLastEditSelection();
    return last?.locationSelectionMeta ?? createDefaultLocationSelectionMeta("auto");
  });
  const [lighting, setLighting] = useState(() => {
    const last = getLastEditSelection();
    return last?.lighting ?? KEEP_LIGHTING_ID;
  });
  const [uploading, setUploading] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [manualIdentityPrompt, setManualIdentityPrompt] = useState<ManualIdentityPromptState | null>(null);
  const [manualIdentityError, setManualIdentityError] = useState<string | null>(null);
  const [hasAcknowledgedImproveIdentityCheck, setHasAcknowledgedImproveIdentityCheck] = useState(false);
  const [shareModalOpen, setShareModalOpen] = useState(false);
  const [shareUrl, setShareUrl] = useState<string | null>(null);
  const [customSessionTitle, setCustomSessionTitle] = useState<string | null>(null);
  const [compareIndex, setCompareIndex] = useState<number | null>(null);
  const [carouselIndex, setCarouselIndex] = useState(0);
  const [selectedPhotoIndex, setSelectedPhotoIndex] = useState<number | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const replaceIndexRef = useRef<number | null>(null);
  const carouselRef = useRef<HTMLDivElement>(null);
  const justHidOverlayRef = useRef(false);
  const photosRef = useRef<UploadedPhoto[]>([]);
  const activeSetIdRef = useRef<string | null>(null);
  const creatingSetPromiseRef = useRef<Promise<string> | null>(null);
  const serverManagedQueueRef = useRef(false);
  const persistQueueRef = useRef(Promise.resolve());
  const persistFnRef = useRef<
    (items: UploadedPhoto[], title?: string) => Promise<unknown>
  >(() => Promise.resolve());
  const persistPhotoSetRef = useRef<
    (items: UploadedPhoto[], title?: string) => Promise<string>
  >(async () => "");
  const pollingRequestIdsRef = useRef(new Set<string>());
  const qaRunningRef = useRef(new Set<string>());
  const processingSessionRef = useRef(0);
  const sceneAnchorRef = useRef<SceneAnchor | null>(null);
  const resolvedSessionSceneRef = useRef<ResolvedSessionScene | null>(null);
  const didHydrateActiveCreateSessionRef = useRef(false);
  const handledPendingSelectionRef = useRef(false);
  const [processingIndices, setProcessingIndices] = useState<number[]>([]);
  const [processingStartTime, setProcessingStartTime] = useState<number | null>(null);
  const [resolvedSessionSceneState, setResolvedSessionSceneState] = useState<ResolvedSessionScene | null>(null);
  const viewRef = useRef<CreateView>(createOnly ? "edition" : "home");
  const dismissedIdentityPromptUrlsRef = useRef(new Set<string>());
  const canonicalAnchorUrlsRef = useRef<Set<string>>(new Set());
  const photoUrlSignature = useMemo(() => photos.map((photo) => photo.url).join("|"), [photos]);

  useEffect(() => {
    photosRef.current = [];
    canonicalAnchorUrlsRef.current.clear();
    activeSetIdRef.current = null;
    creatingSetPromiseRef.current = null;
    serverManagedQueueRef.current = false;
    pollingRequestIdsRef.current.clear();
    qaRunningRef.current.clear();
    processingSessionRef.current = 0;
    sceneAnchorRef.current = null;
    resolvedSessionSceneRef.current = null;
    didHydrateActiveCreateSessionRef.current = false;
    handledPendingSelectionRef.current = false;
    dismissedIdentityPromptUrlsRef.current.clear();
    setPhotos([]);
    setView("home");
    setDetectingCar(false);
    const last = getLastEditSelection();
    setBackground(last?.background ?? KEEP_BACKGROUND_ID);
    setLocationSelectionMeta(last?.locationSelectionMeta ?? createDefaultLocationSelectionMeta("auto"));
    setLighting(last?.lighting ?? KEEP_LIGHTING_ID);
    setUploading(false);
    setProcessing(false);
    setSaving(false);
    setDownloading(false);
    setError(null);
    setManualIdentityPrompt(null);
    setManualIdentityError(null);
    setHasAcknowledgedImproveIdentityCheck(false);
    setCompareIndex(null);
    setCarouselIndex(0);
    setSelectedPhotoIndex(null);
    setProcessingIndices([]);
    setProcessingStartTime(null);
    setResolvedSessionSceneState(null);
  }, []);

  useEffect(() => {
    viewRef.current = view;
  }, [view]);

  useEffect(() => {
    setHasAcknowledgedImproveIdentityCheck(false);
  }, [photoUrlSignature]);

  useEffect(() => {
    if (!detectingCar) {
      setCarAnalysisProgressPercent(0);
      return;
    }
    const started = Date.now();
    const tick = () => {
      const elapsed = Date.now() - started;
      setCarAnalysisProgressPercent(
        Math.min(100, Math.floor((elapsed / CAR_ANALYSIS_PROGRESS_MS) * 100))
      );
    };
    tick();
    const id = window.setInterval(tick, 250);
    return () => clearInterval(id);
  }, [detectingCar]);

  useEffect(() => {
    if (didHydrateActiveCreateSessionRef.current) return;
    if (handledPendingSelectionRef.current) return;
    if (addPhotos?.peekPendingSelection()?.files.length) return;

    let cancelled = false;

    const restoreActiveCreateSession = async () => {
      const storedSetId = getStoredActiveCreateSetId();
      if (!storedSetId) {
        didHydrateActiveCreateSessionRef.current = true;
        return;
      }

      logCreateFlowEvent("restore_requested", { storedSetId });

      try {
        const res = await fetch(`/api/photo-sets/${storedSetId}`, { cache: "no-store" });
        if (!res.ok) {
          logCreateFlowEvent("restore_cleared_missing_set", {
            storedSetId,
            reason: "photo_set_fetch_failed",
          });
          setStoredActiveCreateSetId(null);
          return;
        }

        const data = (await res.json()) as { set?: PersistedPhotoSet; jobs?: PersistedPhotoJob[] };
        const set = data.set;
        if (!set) {
          logCreateFlowEvent("restore_cleared_missing_set", {
            storedSetId,
            reason: "set_not_found",
          });
          setStoredActiveCreateSetId(null);
          return;
        }

        // Do not let a late restore clobber a newer live editing session.
        const latestStoredSetId = getStoredActiveCreateSetId();
        const alreadyWorkingOnAnotherSet =
          Boolean(activeSetIdRef.current) && activeSetIdRef.current !== storedSetId;
        const alreadyHasLiveDraft = photosRef.current.length > 0;
        if (
          cancelled ||
          latestStoredSetId !== storedSetId ||
          alreadyWorkingOnAnotherSet ||
          alreadyHasLiveDraft
        ) {
          logCreateFlowEvent("restore_skipped_live_state", {
            storedSetId,
            cancelled,
            latestStoredSetId,
            activeSetId: activeSetIdRef.current,
            alreadyHasLiveDraft,
          });
          return;
        }

        const entries = set.photos_json ?? [];
        const restoredPhotos: UploadedPhoto[] = set.original_urls.map((originalUrl, index) => {
          const entry = entries[index];
          const falStatus = entry?.fal_status ?? undefined;
          const enhancedUrl = entry?.enhanced_url ?? set.enhanced_urls?.[index] ?? undefined;

          return {
            url: entry?.original_url ?? originalUrl,
            enhanced: enhancedUrl,
            pending: false,
            queued: false,
            qaPending: false,
            shotId: entry?.shot_id ?? TURO_SHOTS[Math.min(index, TURO_SHOTS.length - 1)],
            width: entry?.width ?? undefined,
            height: entry?.height ?? undefined,
            warnings: entry?.warnings ?? undefined,
            analysis: entry?.analysis ? normalizePhotoAnalysis(entry.analysis) : undefined,
            qa: entry?.qa ? normalizePhotoQa(entry.qa) : undefined,
            inputQuality: entry?.input_quality ?? undefined,
            outputQuality: entry?.output_quality ?? undefined,
            policy: entry?.policy ?? undefined,
            betterThanInput:
              typeof entry?.better_than_input === "boolean" ? entry.better_than_input : undefined,
            falRequestId: entry?.fal_request_id ?? undefined,
            falStatus,
            error: toUserFacingJobError(entry?.error) ?? undefined,
            manualIdentity:
              entry?.manual_identity?.make && entry?.manual_identity?.model
                ? {
                    make: entry.manual_identity.make,
                    model: entry.manual_identity.model,
                    year: entry.manual_identity.year ?? null,
                    color: entry.manual_identity.color ?? null,
                    interiorColor: entry.manual_identity.interiorColor ?? null,
                  }
                : undefined,
          };
        });

        const hydratedPhotos = applyPersistedJobsToPhotos(restoredPhotos, data.jobs);
        const hasActiveWork =
          (data.jobs ?? []).some((job) => isPersistedJobActive(job.status)) ||
          hydratedPhotos.some((photo) => photo.pending || photo.queued);
        if (!hasActiveWork) {
          logCreateFlowEvent("restore_discarded_inactive", {
            storedSetId,
            setStatus: set.status ?? null,
            jobStatuses: (data.jobs ?? []).map((job) => job.status ?? null),
          });
          setStoredActiveCreateSetId(null);
          return;
        }
        if (cancelled) return;

        activeSetIdRef.current = set.id;
        serverManagedQueueRef.current = Array.isArray(data.jobs) && data.jobs.length > 0;
        photosRef.current = hydratedPhotos;
        setPhotos(hydratedPhotos);
        canonicalAnchorUrlsRef.current = new Set(
          hydratedPhotos.filter((p) => !p.uploading).map((p) => p.url)
        );
        setBackground(
          set.background_preset === "auto" ? KEEP_BACKGROUND_ID : (set.background_preset ?? KEEP_BACKGROUND_ID)
        );
        setLocationSelectionMeta({
          ...createDefaultLocationSelectionMeta(
            set.background_selection_source === "manual" || set.background_selection_source === "auto"
              ? set.background_selection_source
              : "manual"
          ),
          countrySlug: set.background_country_slug ?? "usa",
          citySlug: set.background_city_slug ?? null,
          groupSlug: set.background_group_slug ?? null,
          tagSlugs: set.background_selection_context?.tagSlugs ?? [],
          query: set.background_selection_context?.query ?? null,
          sort: set.background_selection_context?.sort ?? null,
          usedSearch: Boolean(set.background_selection_context?.usedSearch),
          usedFilters: Boolean(set.background_selection_context?.usedFilters),
          usedSort: Boolean(set.background_selection_context?.usedSort),
        });
        const derivedAutoTitle = getPersistedAutoSessionTitle(entries, restoredPhotos);
        const trimmedPersistedTitle = set.title?.trim() ?? "";
        setCustomSessionTitle(
          trimmedPersistedTitle && trimmedPersistedTitle !== derivedAutoTitle ? trimmedPersistedTitle : null
        );
        addPhotos?.setDraftOrigin("home");
        sceneAnchorRef.current = normalizeSceneAnchor(
          entries.find((entry) => entry?.set_context?.scene_anchor)?.set_context?.scene_anchor
        );
        const restoredResolvedScene =
          entries.find((entry) => entry?.set_context?.resolved_scene)?.set_context?.resolved_scene ?? null;
        if (restoredResolvedScene?.background && restoredResolvedScene?.lighting) {
          const nextResolvedScene: ResolvedSessionScene = {
            background: restoredResolvedScene.background,
            lighting: restoredResolvedScene.lighting,
            source: restoredResolvedScene.source ?? "anchor",
            sourcePhotoUrl: restoredResolvedScene.sourcePhotoUrl ?? null,
            locked: Boolean(restoredResolvedScene.locked ?? true),
          };
          resolvedSessionSceneRef.current = nextResolvedScene;
          setResolvedSessionSceneState(nextResolvedScene);
        }
        setProcessingIndices(
          hydratedPhotos
            .map((photo, index) => ({ photo, index }))
            .filter(({ photo }) => photo.pending || photo.queued)
            .map(({ index }) => index)
        );
        setProcessingStartTime(getProcessingStartTimeFromJobs(data.jobs) ?? Date.now());
        const hasEnhanced = hydratedPhotos.some((photo) => photo.enhanced);
        const hasProcessing = hydratedPhotos.some((photo) => photo.pending || photo.queued);
        setProcessing(hasProcessing);
        setView(hasEnhanced ? "results" : hasProcessing ? "loading" : "edition");
        logCreateFlowEvent("restore_resumed", {
          storedSetId,
          hasEnhanced,
          hasProcessing,
          activeJobs: (data.jobs ?? []).filter((job) => isPersistedJobActive(job.status)).length,
        });
      } catch {
        logCreateFlowEvent("restore_failed", { storedSetId });
        setStoredActiveCreateSetId(null);
      } finally {
        didHydrateActiveCreateSessionRef.current = true;
      }
    };

    void restoreActiveCreateSession();

    return () => {
      cancelled = true;
    };
  }, [addPhotos]);

  useEffect(() => {
    photosRef.current = photos;
  }, [photos]);

  useEffect(() => {
    if (didHydrateActiveCreateSessionRef.current && photos.length === 0) {
      activeSetIdRef.current = null;
      creatingSetPromiseRef.current = null;
      serverManagedQueueRef.current = false;
      sceneAnchorRef.current = null;
      resolvedSessionSceneRef.current = null;
      setResolvedSessionSceneState(null);
      setStoredActiveCreateSetId(null);
      canonicalAnchorUrlsRef.current.clear();
    }
  }, [photos.length]);

  useEffect(() => {
    if (!addPhotos) return;

    const nextStage =
      processing ? "processing" :
      uploading ? "uploading" :
      view === "results" ? "results" :
      view === "edition" || photos.length > 0 ? "editing" :
      "idle";

    if (addPhotos.draftStage !== nextStage) {
      addPhotos.setDraftStage(nextStage);
    }
  }, [addPhotos, photos.length, processing, uploading, view]);

  // Hide Change/Remove when clicking/tapping anywhere except those buttons
  useEffect(() => {
    if (selectedPhotoIndex === null) return;
    const hide = (e: MouseEvent | TouchEvent) => {
      const target = e.target as Element;
      if (target.closest("[data-photo-action]")) return;
      justHidOverlayRef.current = true;
      setSelectedPhotoIndex(null);
      setTimeout(() => { justHidOverlayRef.current = false; }, 150);
    };
    const opts = { capture: true };
    document.addEventListener("mousedown", hide, opts);
    document.addEventListener("touchstart", hide, { ...opts, passive: true });
    return () => {
      document.removeEventListener("mousedown", hide, opts);
      document.removeEventListener("touchstart", hide, opts);
    };
  }, [selectedPhotoIndex]);

  const updateCarouselIndex = useCallback(() => {
    const el = carouselRef.current;
    if (!el || photos.length <= 1) return;
    const slideWidth = el.offsetWidth;
    const idx = Math.round(el.scrollLeft / slideWidth);
    setCarouselIndex(Math.min(idx, photos.length - 1));
  }, [photos.length]);

  const scrollCarouselTo = useCallback((index: number) => {
    const el = carouselRef.current;
    const target = Math.max(0, Math.min(index, photos.length - 1));
    if (!el || photos.length <= 1) {
      setCarouselIndex(target);
      return;
    }
    const slideWidth = el.offsetWidth;
    el.scrollTo({ left: target * slideWidth, behavior: "smooth" });
    setCarouselIndex(target);
  }, [photos.length]);

  // If upload fails and no photos remain, fall back to the gallery view.
  useEffect(() => {
    if (!createOnly && photos.length === 0 && view !== "home" && addPhotos?.draftStage === "idle") {
      setView("home");
    }
  }, [addPhotos?.draftStage, createOnly, photos.length, view]);

  const primaryAnalysis = useMemo(
    () =>
      getPrimaryPhotoAnalysis(
        photos.map((photo) => applyUserConfirmedIdentityToAnalysis(photo.analysis, photo.manualIdentity) ?? undefined)
      ),
    [photos]
  );
  const canonicalBatchAnalysis = useMemo(() => {
    const anchor = canonicalAnchorUrlsRef.current;
    const anchorPhotos =
      anchor.size > 0
        ? photos.filter((photo) => anchor.has(photo.url))
        : photos;
    return getCanonicalBatchAnalysis(
      anchorPhotos.map((photo) => applyUserConfirmedIdentityToAnalysis(photo.analysis, photo.manualIdentity) ?? undefined)
    );
  }, [photos]);
  const resolvePhotoAnalysis = useCallback(
    (photo: UploadedPhoto) => {
      const manuallyResolved = applyUserConfirmedIdentityToAnalysis(photo.analysis, photo.manualIdentity);
      const merged = mergePhotoWithCanonicalAnalysis(manuallyResolved, canonicalBatchAnalysis);
      return applyUserConfirmedIdentityToAnalysis(merged, photo.manualIdentity);
    },
    [canonicalBatchAnalysis]
  );
  const getEffectiveShotId = useCallback(
    (photo: UploadedPhoto) => {
      const resolvedAnalysis = resolvePhotoAnalysis(photo);
      const inferredShotId = getShotIdFromAnalysis(resolvedAnalysis);
      if (inferredShotId) return inferredShotId;
      if (shouldIgnoreDefaultShotId(resolvedAnalysis)) return null;
      return photo.shotId ?? null;
    },
    [resolvePhotoAnalysis]
  );
  const setResolvedSessionScene = useCallback((scene: ResolvedSessionScene | null) => {
    resolvedSessionSceneRef.current = scene;
    setResolvedSessionSceneState(scene);
  }, []);
  const buildResolvedSessionScene = useCallback(
    (partial?: Partial<ResolvedSessionScene> & Pick<ResolvedSessionScene, "source">) => {
      const current = resolvedSessionSceneRef.current;
      const nextBackground = background;
      const nextLighting = lighting;
      const locked = Boolean(nextBackground) && Boolean(nextLighting);
      return {
        background: nextBackground,
        lighting: nextLighting,
        source: partial?.source ?? current?.source ?? "fallback",
        sourcePhotoUrl: partial?.sourcePhotoUrl ?? current?.sourcePhotoUrl ?? null,
        locked,
      } satisfies ResolvedSessionScene;
    },
    [background, lighting]
  );
  const hasLockedSessionScene = useCallback(() => {
    const scene = buildResolvedSessionScene({ source: resolvedSessionSceneRef.current?.source ?? "fallback" });
    return scene.locked;
  }, [buildResolvedSessionScene]);
  const resolveBackgroundForPhoto = useCallback(
    (_photo: UploadedPhoto, _analysis?: PhotoAnalysis | null) => background,
    [background]
  );
  const resolveLightingForPhoto = useCallback(
    (_photo: UploadedPhoto, _analysis?: PhotoAnalysis | null) => lighting,
    [lighting]
  );
  const handleBackgroundSelect = useCallback((id: string, meta?: LocationSelectionMeta) => {
    const nextMeta = meta ?? createDefaultLocationSelectionMeta("manual");
    setBackground(id);
    setLocationSelectionMeta(nextMeta);
    saveLastEditSelection({
      background: id,
      locationSelectionMeta: nextMeta,
      lighting,
    });
  }, [lighting]);

  const handleLightingSelect = useCallback(
    (id: string) => {
      setLighting(id);
      saveLastEditSelection({
        background,
        locationSelectionMeta,
        lighting: id,
      });
    },
    [background, locationSelectionMeta]
  );

  const openManualIdentityPrompt = useCallback(
    (
      photoUrl: string | null,
      analysis?: PhotoAnalysis | null,
      options?: {
        force?: boolean;
        applyToAllPhotos?: boolean;
        reason?: string | null;
        source?: "improve_gate" | "single_photo" | "edit_title";
      }
    ) => {
      if (!options?.force) {
        if (viewRef.current !== "edition") return;
        if (!photoUrl) return;
        if (dismissedIdentityPromptUrlsRef.current.has(photoUrl)) return;
      }
      const existingPhoto = photoUrl
        ? photosRef.current.find((photo) => photo.url === photoUrl)
        : null;
      const existingManual = existingPhoto?.manualIdentity;
      setManualIdentityError(null);
      setError(null);
      setManualIdentityPrompt({
        photoUrl,
        applyToAllPhotos: Boolean(options?.applyToAllPhotos),
        source: options?.source ?? "single_photo",
        make:
          existingManual?.make ?? getBestSuggestedMake(analysis),
        ...splitManualIdentityModelFields({
          rawModel: existingManual?.model,
          fallbackModel: getBestSuggestedModel(analysis),
          fallbackModelLabel:
            analysis?.rawIdentitySuggestions?.modelSuggestion ??
            getSuggestedTeslaModelLabelForConfirmation({
              model: getBestSuggestedModel(analysis),
              modelLabel: analysis?.modelLabel,
              resolvedIdentity: analysis?.resolvedIdentity,
              identityHypotheses: analysis?.identityHypotheses,
              rawTrimLabel: analysis?.rawIdentitySuggestions?.trimSuggestion,
            }) ?? analysis?.modelLabel,
          fallbackTrimLabel:
            getSuggestedTeslaTrimLabelForConfirmation({
              model: getBestSuggestedModel(analysis),
              resolvedIdentity: analysis?.resolvedIdentity,
              identityHypotheses: analysis?.identityHypotheses,
              rawTrimLabel: analysis?.rawIdentitySuggestions?.trimSuggestion,
            }) ??
            formatVehicleTrimDisplayLabel(
              getSuggestedTrimId({
                model: getBestSuggestedModel(analysis),
                resolvedIdentity: analysis?.resolvedIdentity,
                identityHypotheses: analysis?.identityHypotheses,
              })
            ),
          analysis,
        }),
        year:
          existingManual?.year?.toString() ??
          analysis?.resolvedIdentity?.exactYear?.toString() ??
          analysis?.rawIdentitySuggestions?.yearSuggestion?.toString() ??
          analysis?.yearGuess?.toString() ??
          "",
        color: existingManual?.color ?? analysis?.color ?? "",
        interiorColor: existingManual?.interiorColor ?? analysis?.interiorColor ?? "",
        colorLabel: getManualColorLabel(analysis),
        reason: options?.reason ?? getIdentityConfirmationReason(analysis),
      });
    },
    []
  );

  const getPendingAnalysisReason = useCallback(
    (items: UploadedPhoto[], provisionalTitle?: string | null) => {
      if (!detectingCar || items.length === 0) return null;
      if (provisionalTitle) return `Looks like ${provisionalTitle}. Finalizing details...`;
      return items.length === 1 ? "Identifying your car..." : "Identifying your photos...";
    },
    [detectingCar]
  );

  const applyDetectedAnalysisToPhoto = useCallback(
    (
      photoUrl: string,
      analysis: PhotoAnalysis,
      fallbackMeta?: { width?: number; height?: number; warnings?: string[] }
    ) => {
      setPhotos((prev) =>
        prev.map((photo) =>
          photo.url === photoUrl
            ? {
                ...photo,
                analysis,
                inputQuality: deriveInputQualityAssessment(analysis, {
                  width: photo.width ?? fallbackMeta?.width,
                  height: photo.height ?? fallbackMeta?.height,
                  warnings: photo.warnings?.length ? photo.warnings : fallbackMeta?.warnings,
                }),
              }
            : photo
        )
      );
    },
    []
  );

  const requestPhotoAnalysis = useCallback(async (photoUrl: string, analysisMode: "quick" | "full") => {
    const detRes = await fetch("/api/detect-car", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ imageUrls: [photoUrl], analysisMode }),
    });
    if (!detRes.ok) return null;
    const { analyses } = (await detRes.json()) as { analyses?: PhotoAnalysis[] };
    return analyses?.[0] ?? null;
  }, []);

  const runPhotoAnalysisPipeline = useCallback(
    async (photoUrl: string, fallbackMeta?: { width?: number; height?: number; warnings?: string[] }) => {
      let latestAnalysis: PhotoAnalysis | null = null;

      try {
        const quickAnalysis = await requestPhotoAnalysis(photoUrl, "quick");
        if (quickAnalysis) {
          latestAnalysis = quickAnalysis;
          applyDetectedAnalysisToPhoto(photoUrl, quickAnalysis, fallbackMeta);
        }
      } catch {
        /* ignore */
      }

      try {
        const fullAnalysis = await requestPhotoAnalysis(photoUrl, "full");
        if (fullAnalysis) {
          const mergedFullAnalysis = {
            ...fullAnalysis,
            interiorColor: fullAnalysis.interiorColor ?? latestAnalysis?.interiorColor ?? null,
          } satisfies PhotoAnalysis;
          latestAnalysis = mergedFullAnalysis;
          applyDetectedAnalysisToPhoto(photoUrl, mergedFullAnalysis, fallbackMeta);
        }
      } catch {
        /* ignore */
      }

      return latestAnalysis;
    },
    [applyDetectedAnalysisToPhoto, requestPhotoAnalysis]
  );

  const saveManualIdentity = useCallback(() => {
    if (!manualIdentityPrompt) return;

    const make = manualIdentityPrompt.make.trim();
    const parsedYear = parseManualYear(manualIdentityPrompt.year);
    const { rawModel, normalizedModel } = buildManualTeslaModelString({
      make,
      modelInput: manualIdentityPrompt.model,
      trimInput: manualIdentityPrompt.trim,
      parsedYear,
    });
    const color = manualIdentityPrompt.color.trim();
    const interiorColor = manualIdentityPrompt.interiorColor.trim();
    if (!make) {
      setManualIdentityError("Enter the car make.");
      return;
    }
    if (!rawModel || normalizedModel === "unknown") {
      setManualIdentityError("Enter the car model.");
      return;
    }
    if (manualIdentityPrompt.year.trim() && !parsedYear) {
      setManualIdentityError("Enter a valid year.");
      return;
    }

    const previousAutoTitle =
      photosRef.current
        .map((photo) => getSafeCarLabel(resolvePhotoAnalysis(photo)))
        .find((label): label is string => Boolean(label)) ??
      getSafeCarLabel(canonicalBatchAnalysis) ??
      getSafeCarLabel(primaryAnalysis) ??
      null;

    const sourcePhoto =
      (manualIdentityPrompt.photoUrl
        ? photosRef.current.find((photo) => photo.url === manualIdentityPrompt.photoUrl)
        : null) ??
      photosRef.current[carouselIndex] ??
      photosRef.current[0];
    const sourceAnalysis = sourcePhoto ? resolvePhotoAnalysis(sourcePhoto) : null;
    const sourceColorScope = getColorScopeForAnalysis(sourceAnalysis);

    const nextPhotos = manualIdentityPrompt.applyToAllPhotos
      ? photosRef.current.map((photo) => {
          const photoColorScope = getColorScopeForAnalysis(resolvePhotoAnalysis(photo));
          const shouldApplyColor =
            sourceColorScope === "generic" || photoColorScope === sourceColorScope;
          return {
            ...photo,
            manualIdentity: {
              make,
              model: rawModel,
              year: parsedYear,
              color: shouldApplyColor ? color || null : photo.manualIdentity?.color ?? null,
              interiorColor: interiorColor || (photo.manualIdentity?.interiorColor ?? null),
            },
          };
        })
      : (() => {
          const photoIndex = photosRef.current.findIndex((photo) => photo.url === manualIdentityPrompt.photoUrl);
          if (photoIndex === -1) return photosRef.current;
          return photosRef.current.map((photo, index) =>
            index === photoIndex
              ? {
                  ...photo,
                  manualIdentity: {
                    make,
                    model: rawModel,
                    year: parsedYear,
                    color: color || null,
                    interiorColor: interiorColor || null,
                  },
                }
              : photo
          );
        })();

    photosRef.current = nextPhotos;
    setPhotos(nextPhotos);
    if (manualIdentityPrompt.photoUrl) {
      dismissedIdentityPromptUrlsRef.current.delete(manualIdentityPrompt.photoUrl);
    }
    if (manualIdentityPrompt.applyToAllPhotos) {
      setCustomSessionTitle(buildManualCarLabel(make, rawModel, parsedYear, color || null));
    } else if (customSessionTitle && customSessionTitle === previousAutoTitle) {
      setCustomSessionTitle(null);
    }
    if (manualIdentityPrompt) {
      setHasAcknowledgedImproveIdentityCheck(true);
    }
    setManualIdentityPrompt(null);
    setManualIdentityError(null);
    setError(null);
  }, [
    carouselIndex,
    canonicalBatchAnalysis,
    customSessionTitle,
    manualIdentityPrompt,
    primaryAnalysis,
    resolvePhotoAnalysis,
  ]);

  const currentCarTitle = useMemo(
    () =>
      photos
        .map((photo) => getSafeCarLabel(resolvePhotoAnalysis(photo)))
        .find((label): label is string => Boolean(label)) ??
      getSafeCarLabel(canonicalBatchAnalysis) ??
      getSafeCarLabel(primaryAnalysis) ??
      null,
    [canonicalBatchAnalysis, photos, primaryAnalysis, resolvePhotoAnalysis]
  );

  const displayTitle = customSessionTitle ?? currentCarTitle;
  const showBlockingCarAnalysisOverlay = detectingCar && !currentCarTitle;
  const vehicleIdentitySummary = useMemo(
    () =>
      buildVehicleIdentitySummary(
        photos
          .map((photo) => resolvePhotoAnalysis(photo))
          .find((analysis) => Boolean((analysis?.make && analysis.make.trim()) || (analysis && analysis.model !== "unknown"))) ??
          canonicalBatchAnalysis ??
          primaryAnalysis
      ),
    [canonicalBatchAnalysis, photos, primaryAnalysis, resolvePhotoAnalysis]
  );

  const handleShare = useCallback(async () => {
    const items = photosRef.current;
    const hasEnhanced = items.some((p) => p.enhanced);
    if (!hasEnhanced) return;
    let setId = activeSetIdRef.current;
    if (!setId) {
      try {
        setId = await persistPhotoSetRef.current(items, displayTitle ?? undefined);
      } catch (e) {
        console.error("Persist for share failed:", e);
        return;
      }
    }
    const base = typeof window !== "undefined" ? window.location.origin : "";
    const url = `${base}/share/${setId}`;
    setShareUrl(url);
    setShareModalOpen(true);
  }, [displayTitle]);

  const openEditTitle = useCallback(() => {
    if (detectingCar) return;
    const sourcePhoto = photosRef.current[carouselIndex] ?? photosRef.current[0];
    const sourceAnalysis = sourcePhoto ? resolvePhotoAnalysis(sourcePhoto) : canonicalBatchAnalysis;
    openManualIdentityPrompt(sourcePhoto?.url ?? null, sourceAnalysis, {
      force: true,
      applyToAllPhotos: true,
      source: "edit_title",
      reason: "Update this car for the session. These details help us generate better results.",
    });
  }, [canonicalBatchAnalysis, carouselIndex, detectingCar, openManualIdentityPrompt, resolvePhotoAnalysis]);

  // Sync tool header based on view (toolHeader excluded to avoid render loop)
  useEffect(() => {
    const setState = toolHeader?.setHeaderState;
    if (!setState) return;
    const handleClose = () => {
      setStoredActiveCreateSetId(null);
      setCustomSessionTitle(null);
      canonicalAnchorUrlsRef.current.clear();
      addPhotos?.clearDraft();
      setPhotos([]);
      setView("home");
      if (addPhotos?.draftOrigin === "history") {
        router.push("/history");
        return;
      }
      router.push("/home");
    };

    if (view === "edition") {
      setState({
        type: "edition",
        title: displayTitle,
        onClose: handleClose,
        onEditTitle: openEditTitle,
      });
      return () => setState({ type: "default" });
    }
    if (view === "loading") {
      setState({
        type: "loading",
        title: displayTitle,
        onStop: stopProcessing,
        onClose: () => {
          stopProcessing();
          handleClose();
        },
      });
      return () => setState({ type: "default" });
    }
    if (view === "results") {
      setState({
        type: "results",
        title: displayTitle,
        onClose: () => {
          if (photosRef.current.some((photo) => photo.pending || photo.queued || photo.qaPending)) {
            void stopProcessing();
            return;
          }
          const items = photosRef.current;
          if (items.length > 0 && items.some((p) => p.enhanced)) {
            void persistFnRef.current(items, `Session ${new Date().toLocaleDateString()}`);
          }
          handleClose();
        },
        onEditTitle: openEditTitle,
      });
      return () => setState({ type: "default" });
    }
    setState({ type: "default" });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- toolHeader causes render loop if in deps
  }, [addPhotos, displayTitle, view, photos, openEditTitle, router]);

  const filePrefix = useMemo(() => {
    const first = (user?.firstName ?? "").trim();
    const last = (user?.lastName ?? "").trim();
    const email = user?.emailAddresses?.[0]?.emailAddress ?? "";
    if (first && last) {
      const initial = first[0]!.toLowerCase();
      const lastClean = last.toLowerCase().replace(/[^a-z0-9]/g, "");
      return `${initial}${lastClean}` || "xx";
    }
    if (first) {
      return first.slice(0, 2).toLowerCase().replace(/[^a-z0-9]/g, "") || "xx";
    }
    if (email) {
      const local = (email.split("@")[0] ?? "").replace(/[^a-z0-9]/gi, "");
      return local.slice(0, 6).toLowerCase() || "xx";
    }
    return "xx";
  }, [user]);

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

  const removePhoto = useCallback(
    (index: number) => {
      const next = photosRef.current.filter((_, i) => i !== index);
      replacePhotos(next);
      setCompareIndex((prev) =>
        prev === null ? null : prev === index ? null : prev > index ? prev - 1 : prev
      );
      setCarouselIndex((prev) => {
        if (prev > index) return prev - 1;
        if (prev === index && next.length > 0) return Math.min(prev, next.length - 1);
        return prev;
      });
    },
    [replacePhotos]
  );

  const handleReplaceAtIndex = useCallback(
    async (files: FileList | null, index: number) => {
      if (!files?.length || uploading) return;
      const file = files[0];
      if (!file.type.startsWith("image/")) {
        setError("Pick a photo");
        return;
      }
      setError(null);
      setUploading(true);

      const oldPhoto = photosRef.current[index];
      const placeholder: UploadedPhoto = {
        url: URL.createObjectURL(file),
        shotId: TURO_SHOTS[Math.min(index, TURO_SHOTS.length - 1)],
        width: 0 as number | undefined,
        height: 0 as number | undefined,
        warnings: [] as string[],
        uploading: true,
      };

      updatePhotoAt(index, () => placeholder);

      try {
        const [uploadedUrl] = await uploadFilesViaApi([file]);
        if (!uploadedUrl) throw new Error("Upload failed");

        if (placeholder.url.startsWith("blob:")) URL.revokeObjectURL(placeholder.url);

        updatePhotoAt(index, (p) => ({ ...p, url: uploadedUrl, uploading: false }));

        if (canonicalAnchorUrlsRef.current.has(oldPhoto.url)) {
          canonicalAnchorUrlsRef.current.delete(oldPhoto.url);
          canonicalAnchorUrlsRef.current.add(uploadedUrl);
        }

        if (compareIndex === index) setCompareIndex(null);

        void (async () => {
          setDetectingCar(true);
          const photo = photosRef.current[index];
          if (!photo) return;
          let width = 0, height = 0, warnings: string[] = [];
          try {
            const img = new Image();
            img.crossOrigin = "anonymous";
            await new Promise<void>((resolve) => {
              const t = setTimeout(resolve, 3000);
              img.onload = () => {
                clearTimeout(t);
                width = img.naturalWidth;
                height = img.naturalHeight;
                resolve();
              };
              img.onerror = () => { clearTimeout(t); resolve(); };
              img.src = photo.url;
            });
            if (width && height) {
              const v = validateImage(width, height);
              if (v.isPortrait) warnings = ["Use horizontal"];
              else warnings = v.warnings;
            }
          } catch { /* ignore */ }
          updatePhotoAt(index, (p) => ({ ...p, width, height, warnings }));
          try {
            await runPhotoAnalysisPipeline(photo.url, { width, height, warnings });
          } finally {
            setDetectingCar(false);
            if (canonicalAnchorUrlsRef.current.size === 0) {
              const analyzed = photosRef.current.filter((p) => !p.uploading);
              if (analyzed.length > 0) {
                canonicalAnchorUrlsRef.current = new Set(analyzed.map((p) => p.url));
              }
            }
          }
        })();
      } catch (e) {
        if (placeholder.url.startsWith("blob:")) URL.revokeObjectURL(placeholder.url);
        updatePhotoAt(index, () => oldPhoto);
        setError(getUserFacingGenerationError(e, "Replace failed"));
      } finally {
        setUploading(false);
        replaceIndexRef.current = null;
      }
    },
    [compareIndex, runPhotoAnalysisPipeline, updatePhotoAt, uploading]
  );

  const derivePhotoStatus = useCallback((photo: UploadedPhoto) => {
    if (photo.pending) return "processing";
    if (photo.qaPending) return "processing";
    if (photo.queued) return "queued";
    if (photo.error) return "error";
    if (photo.enhanced) return "done";
    return "draft";
  }, []);

  const deriveSetStatus = useCallback(
    (items: UploadedPhoto[]) => {
      const statuses = items.map(derivePhotoStatus);
      if (statuses.some((status) => status === "processing" || status === "queued")) {
        return "processing";
      }
      if (statuses.some((status) => status === "error")) {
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
        ...(function () {
          const resolvedAnalysis = resolvePhotoAnalysis(photo);
          const feedbackSummary = getLearningFeedbackSummary({
            analysis: resolvedAnalysis,
            qa: photo.qa ?? null,
          });
          return {
            feedback_summary: feedbackSummary,
            cue_tuning_hints: getTeslaCueTuningHints({
              modelFamily: resolvedAnalysis?.model,
              feedbackCodes: feedbackSummary.topCodes,
            }),
          };
        })(),
        input_quality: deriveInputQualityAssessment(resolvePhotoAnalysis(photo), {
          width: photo.width,
          height: photo.height,
          warnings: photo.warnings,
        }),
        output_quality: photo.outputQuality ?? null,
        fal_request_id: photo.falRequestId ?? null,
        fal_status: photo.falStatus ?? null,
        original_url: photo.url,
        enhanced_url: photo.enhanced ?? null,
        shot_id: getEffectiveShotId(photo),
        width: photo.width ?? null,
        height: photo.height ?? null,
        warnings: photo.warnings ?? [],
        analysis: resolvePhotoAnalysis(photo),
        qa: photo.qa ?? null,
        policy: photo.policy ?? null,
        better_than_input: photo.betterThanInput ?? null,
        error: photo.error ?? null,
        status: derivePhotoStatus(photo),
        manual_identity: photo.manualIdentity ?? null,
        retry_instructions: null,
        inputs: {
          background: resolveBackgroundForPhoto(photo),
          lighting: resolveLightingForPhoto(photo),
        },
        set_context: {
          canonical_analysis: canonicalBatchAnalysis,
          scene_anchor: sceneAnchorRef.current,
          resolved_scene: resolvedSessionSceneRef.current,
          canonical_feedback: getLearningFeedbackSummary({
            analysis: canonicalBatchAnalysis,
            qa: null,
          }),
        },
      })),
    [canonicalBatchAnalysis, derivePhotoStatus, getEffectiveShotId, resolveBackgroundForPhoto, resolveLightingForPhoto, resolvePhotoAnalysis]
  );

  const buildPhotoSetPayload = useCallback(
    (items: UploadedPhoto[], title?: string) => {
      const nextStatus = deriveSetStatus(items);
      return {
        nextStatus,
        payload: {
          title: title ?? `Session ${new Date().toLocaleDateString()}`,
          original_urls: items.map((photo) => photo.url),
          enhanced_urls: items.filter((photo) => photo.enhanced).map((photo) => photo.enhanced!),
          background_preset: background,
          background_country_slug: background === KEEP_BACKGROUND_ID ? null : locationSelectionMeta.countrySlug,
          background_city_slug: background === KEEP_BACKGROUND_ID ? null : locationSelectionMeta.citySlug,
          background_group_slug: background === KEEP_BACKGROUND_ID ? null : locationSelectionMeta.groupSlug,
          background_selection_source: locationSelectionMeta.selectionSource,
          background_selection_context: {
            query: locationSelectionMeta.query,
            tagSlugs: locationSelectionMeta.tagSlugs,
            sort: locationSelectionMeta.sort,
            usedSearch: locationSelectionMeta.usedSearch,
            usedFilters: locationSelectionMeta.usedFilters,
            usedSort: locationSelectionMeta.usedSort,
          },
          photos_json: buildPhotosJson(items),
          status: nextStatus,
        },
      };
    },
    [background, buildPhotosJson, deriveSetStatus, locationSelectionMeta]
  );

  const persistExistingPhotoSetState = useCallback(
    async (photoSetId: string, items: UploadedPhoto[], title?: string) => {
      const { payload } = buildPhotoSetPayload(items, title);
      const res = await fetch(`/api/photo-sets/${photoSetId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error("Failed to update session");
      return photoSetId;
    },
    [buildPhotoSetPayload]
  );

  const persistPhotoSet = useCallback(
    async (items: UploadedPhoto[], title?: string) => {
      const { nextStatus, payload } = buildPhotoSetPayload(items, title);
      const shouldTrackActiveSet = nextStatus === "processing";

      if (activeSetIdRef.current) {
        const res = await fetch(`/api/photo-sets/${activeSetIdRef.current}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        if (!res.ok) throw new Error("Failed to update session");
        setStoredActiveCreateSetId(shouldTrackActiveSet ? activeSetIdRef.current : null);
        return activeSetIdRef.current;
      }

      if (creatingSetPromiseRef.current) {
        return creatingSetPromiseRef.current;
      }

      const createPromise = (async () => {
        const res = await fetch("/api/photo-sets", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        const data = await readJsonResponse<{ error?: string; set?: { id?: string } }>(res);
        if (!res.ok || !data.set?.id) throw new Error(data.error || "Failed to create session");
        activeSetIdRef.current = data.set.id;
        setStoredActiveCreateSetId(shouldTrackActiveSet ? data.set.id : null);
        return data.set.id;
      })();

      creatingSetPromiseRef.current = createPromise;
      try {
        return await createPromise;
      } finally {
        if (creatingSetPromiseRef.current === createPromise) {
          creatingSetPromiseRef.current = null;
        }
      }
    },
    [buildPhotoSetPayload]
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

  persistFnRef.current = queuePhotoSetPersist;
  persistPhotoSetRef.current = persistPhotoSet;

  const persistClearedPhotoSet = useCallback(
    async (photoSetId: string | null, items: UploadedPhoto[]) => {
      if (!photoSetId) return null;
      try {
        return await persistExistingPhotoSetState(photoSetId, items);
      } catch (persistError) {
        console.error("Photo set clear sync failed:", persistError);
        return null;
      }
    },
    [persistExistingPhotoSetState]
  );

  const ensureActivePhotoSetId = useCallback(
    async (items: UploadedPhoto[]) => {
      if (activeSetIdRef.current) return activeSetIdRef.current;

      const setId = await persistPhotoSetRef.current(items, displayTitle ?? undefined);
      activeSetIdRef.current = setId;
      setStoredActiveCreateSetId(deriveSetStatus(items) === "processing" ? setId : null);
      return setId;
    },
    [deriveSetStatus, displayTitle]
  );

  const cancelFalJobs = useCallback(async (requestIds: string[], keepalive = false) => {
    if (!requestIds.length) return;

    const payload = JSON.stringify({ action: "cancel", requestIds });

    if (keepalive) {
      try {
        await fetch("/api/enhance", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: payload,
          keepalive: true,
        });
        return;
      } catch {
        // Fall back to sendBeacon when keepalive fetch is unavailable.
      }

      if (typeof navigator !== "undefined" && typeof navigator.sendBeacon === "function") {
        navigator.sendBeacon(
          "/api/enhance",
          new Blob([payload], { type: "application/json" })
        );
      }
      return;
    }

    await fetch("/api/enhance", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: payload,
    });
  }, []);

  const clearProcessingUiState = useCallback((items: UploadedPhoto[]) => {
    pollingRequestIdsRef.current.clear();
    qaRunningRef.current.clear();

    const cleared = items.map((photo) => {
      if (!(photo.pending || photo.queued || photo.qaPending || photo.falRequestId)) {
        return photo;
      }

      return {
        ...photo,
        queued: false,
        pending: false,
        qaPending: false,
        falRequestId: undefined,
        falStatus: undefined,
        error: undefined,
      };
    });

    setDetectingCar(false);
    setProcessing(false);
    setProcessingIndices([]);
    setProcessingStartTime(null);
    serverManagedQueueRef.current = false;
    activeSetIdRef.current = null;
    creatingSetPromiseRef.current = null;
    setStoredActiveCreateSetId(null);

    logCreateFlowEvent("processing_ui_cleared", {
      photoCount: items.length,
      hadActivePhoto: items.some((photo) => photo.pending || photo.queued || photo.qaPending),
    });

    return cleared;
  }, []);

  const getPhotosToProcess = useCallback(
    (items: UploadedPhoto[]) =>
      items
        .map((photo, index) => ({ photo, index }))
        .filter(
          ({ photo }) =>
            !photo.pending &&
            (
              !photo.enhanced ||
              Boolean(photo.error)
            )
        ),
    []
  );

  const hasAnyEnhanced = photos.some((p) => p.enhanced);
  const remainingToProcess = getPhotosToProcess(photos).length;
  const allDone = photos.length > 0 && remainingToProcess === 0;
  const pendingAnalysisReason = getPendingAnalysisReason(photos, currentCarTitle);
  const generationDisabledReason = !canGenerate
    ? "You are out of photos. Add more to continue."
    : pendingAnalysisReason;
  const generationDisabledReasonDisplay = detectingCar ? "" : generationDisabledReason;
  const carAnalyzingOverlayLabel = useMemo(() => {
    if (!detectingCar || photos.length === 0) return "Identifying your photos...0%";
    const base = photos.length === 1 ? "Identifying your car" : "Identifying your photos";
    return `${base}...${carAnalysisProgressPercent}%`;
  }, [detectingCar, photos.length, carAnalysisProgressPercent]);
  const showLowInputQualityNotice = useMemo(() => {
    if (detectingCar || photos.length === 0) return false;
    return photos.some((photo) => {
      const analysis = resolvePhotoAnalysis(photo);
      if (!analysis) return false;
      const iq =
        photo.inputQuality ??
        deriveInputQualityAssessment(analysis, {
          width: photo.width,
          height: photo.height,
          warnings: photo.warnings,
        });
      return shouldShowLimitedPhotoQualityBanner(iq);
    });
  }, [photos, detectingCar, resolvePhotoAnalysis]);
  const getEffectiveSessionScene = useCallback(() => {
    if (resolvedSessionSceneState?.background && resolvedSessionSceneState?.lighting) {
      return resolvedSessionSceneState;
    }
    const firstExterior =
      photos.find((photo) => resolvePhotoAnalysis(photo)?.photoType === "exterior") ??
      photos[0] ??
      null;
    if (!firstExterior) return null;
    const resolvedAnalysis = resolvePhotoAnalysis(firstExterior);
    return buildResolvedSessionScene({
      background,
      lighting,
      source: "fallback",
      sourcePhotoUrl: firstExterior.url,
    });
  }, [
    background,
    buildResolvedSessionScene,
    lighting,
    photos,
    resolvePhotoAnalysis,
    resolvedSessionSceneState,
  ]);
  const effectiveSessionScene = getEffectiveSessionScene();
  const resolvedSessionBackground = background;
  const resolvedSessionLighting = lighting;

  const buildSceneAnchorPayload = useCallback(
    (photo: UploadedPhoto) => {
      const sessionReferenceContext = buildSessionReferenceContext({
        currentPhotoUrl: photo.url,
        currentShotId: getEffectiveShotId(photo),
        currentAnalysis: resolvePhotoAnalysis(photo),
        photos: photosRef.current.map((item) => ({
          url: item.url,
          enhanced: item.enhanced,
          shotId: getEffectiveShotId(item),
          analysis: resolvePhotoAnalysis(item),
          betterThanInput: item.betterThanInput,
          error: item.error ?? null,
        })),
      });

      if (!sceneAnchorRef.current && !sessionReferenceContext) return null;

      return {
        ...(sceneAnchorRef.current ?? {}),
        sessionReferenceContext,
      };
    },
    [getEffectiveShotId, resolvePhotoAnalysis]
  );

  // Show results as soon as the first image is ready.
  useEffect(() => {
    if (view === "loading" && hasAnyEnhanced) {
      setView("results");
    }
  }, [view, hasAnyEnhanced]);

  useEffect(() => {
    if (view !== "loading") return;
    if (processing) return;

    const hasErrors = photos.some((photo) => Boolean(photo.error));
    if (!hasErrors) return;

    setView(hasAnyEnhanced ? "results" : "edition");
  }, [hasAnyEnhanced, photos, processing, view]);

  const submitEnhanceJob = useCallback(
    async (photo: UploadedPhoto) => {
      const resolvedAnalysis = resolvePhotoAnalysis(photo);
      const resolvedBackground = resolveBackgroundForPhoto(photo, resolvedAnalysis);
      const resolvedLighting = resolveLightingForPhoto(photo, resolvedAnalysis);
      const res = await fetch("/api/enhance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "submit",
          imageUrl: photo.url,
          background: resolvedBackground,
          lighting: resolvedLighting,
          analysis: resolvedAnalysis,
          canonicalAnalysis: canonicalBatchAnalysis,
          sceneAnchor: buildSceneAnchorPayload(photo),
          inputMeta: {
            width: photo.width,
            height: photo.height,
            warnings: photo.warnings ?? [],
          },
        }),
      });
      const data = await readJsonResponse<{
        error?: string;
        code?: string;
        source?: string;
        requestId?: string;
        status?: string;
        inputQuality?: InputQualityAssessment;
        policy?: EditPolicy;
      }>(res);
      if (!res.ok) {
        throw buildToolApiError(res, data, "Error");
      }
      if (!data.requestId) throw new Error("The edit was queued without a request ID.");
      return data;
    },
    [
      buildSceneAnchorPayload,
      canonicalBatchAnalysis,
      resolveBackgroundForPhoto,
      resolveLightingForPhoto,
      resolvePhotoAnalysis,
    ]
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
      code?: string;
      source?: string;
      requestId?: string;
      status?: string;
      url?: string;
    }>(res);
    if (!res.ok) {
      throw buildToolApiError(res, data, "Failed to read edit status.");
    }
    return data;
  }, []);

  const syncServerPhotoJobs = useCallback(
    async (reason: "active_poll" | "post_enqueue" | "restore_resume" = "active_poll") => {
      const photoSetId = activeSetIdRef.current;
      if (!photoSetId) return [];

      logCreateFlowEvent("sync_requested", {
        photoSetId,
        reason,
      });
      const res = await fetch(
        `/api/photo-jobs?photo_set_id=${encodeURIComponent(photoSetId)}&reason=${encodeURIComponent(reason)}`,
        {
          cache: "no-store",
        }
      );
      const data = await readJsonResponse<{
        jobs?: PersistedPhotoJob[];
        error?: string;
        code?: string;
        source?: string;
        requestId?: string;
      }>(res);
      if (!res.ok) {
        throw buildToolApiError(res, data, "Failed to refresh edit jobs.");
      }

      const nextPhotos = applyPersistedJobsToPhotos(photosRef.current, data.jobs);
      replacePhotos(nextPhotos);

      const nextProcessingIndices = nextPhotos
        .map((photo, index) => ({ photo, index }))
        .filter(({ photo }) => photo.pending || photo.queued || photo.qaPending)
        .map(({ index }) => index);
      const hasProcessing = nextProcessingIndices.length > 0;
      setProcessingIndices(nextProcessingIndices);
      setProcessing(hasProcessing);
      serverManagedQueueRef.current = hasProcessing && (data.jobs?.length ?? 0) > 0;
      if (hasProcessing) {
        const nextStartTime = getProcessingStartTimeFromJobs(data.jobs) ?? Date.now();
        setProcessingStartTime((previous) => previous ?? nextStartTime);
      } else {
        setProcessingStartTime(null);
      }

      const terminalErrors = nextPhotos
        .map((photo) => photo.error)
        .filter((message): message is string => Boolean(message));
      const hasAnyGeneratedPhoto = nextPhotos.some((photo) => Boolean(photo.enhanced));
      const shouldShowTerminalBatchError = !hasProcessing && !hasAnyGeneratedPhoto;
      setError(shouldShowTerminalBatchError ? (terminalErrors[0] ?? null) : null);

      logCreateFlowEvent("sync_completed", {
        photoSetId,
        reason,
        requestId: data.requestId ?? null,
        totalJobs: data.jobs?.length ?? 0,
        activeJobs: data.jobs?.filter((job) => isPersistedJobActive(job.status)).length ?? 0,
        hasProcessing,
      });

      return data.jobs ?? [];
    },
    [replacePhotos]
  );

  const enqueueServerPhotoJobs = useCallback(
    async (indices: number[]) => {
      const photoSetId = await ensureActivePhotoSetId(photosRef.current);
      if (!photoSetId || indices.length === 0) return;

      const payload = indices
        .map((index) => {
          const photo = photosRef.current[index];
          if (!photo) return null;
          const resolvedAnalysis = resolvePhotoAnalysis(photo);
          return {
            photoIndex: index,
            shotId: getEffectiveShotId(photo),
            originalUrl: photo.url,
            background: resolveBackgroundForPhoto(photo, resolvedAnalysis),
            lighting: resolveLightingForPhoto(photo, resolvedAnalysis),
            analysis: resolvedAnalysis,
            canonicalAnalysis: canonicalBatchAnalysis,
            sceneAnchor: buildSceneAnchorPayload(photo),
            inputMeta: {
              width: photo.width,
              height: photo.height,
              warnings: photo.warnings ?? [],
            },
          };
        })
        .filter(Boolean) as Array<{
        photoIndex: number;
        shotId: string;
        originalUrl: string;
        background: string | null;
        lighting: string | null;
        analysis: PhotoAnalysis | null;
        canonicalAnalysis: PhotoAnalysis | null;
        sceneAnchor: SceneAnchor | null;
        inputMeta: { width?: number; height?: number; warnings?: string[] };
      }>;

      if (!payload.length) return;

      logCreateFlowEvent("enqueue_requested", {
        photoSetId,
        photoIndexes: payload.map((job) => job.photoIndex),
        totalJobs: payload.length,
      });

      const res = await fetch("/api/photo-jobs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "enqueue",
          reason: "fresh_enqueue",
          photoSetId,
          jobs: payload,
        }),
      });
      const data = await readJsonResponse<{
        error?: string;
        code?: string;
        source?: string;
        requestId?: string;
      }>(res);
      if (!res.ok) {
        throw buildToolApiError(res, data, "Failed to start edit jobs.");
      }

      logCreateFlowEvent("enqueue_completed", {
        photoSetId,
        requestId: data.requestId ?? null,
        photoIndexes: payload.map((job) => job.photoIndex),
      });

      await syncServerPhotoJobs("post_enqueue");
    },
    [
      buildSceneAnchorPayload,
      canonicalBatchAnalysis,
      ensureActivePhotoSetId,
      getEffectiveShotId,
      resolveBackgroundForPhoto,
      resolveLightingForPhoto,
      resolvePhotoAnalysis,
      syncServerPhotoJobs,
    ]
  );

  const runQaRequest = useCallback(
    async (photo: UploadedPhoto, enhancedUrl: string) => {
      const resolvedAnalysis = resolvePhotoAnalysis(photo);
      const resolvedBackground = resolveBackgroundForPhoto(photo, resolvedAnalysis);
      const resolvedLighting = resolveLightingForPhoto(photo, resolvedAnalysis);
      const res = await fetch("/api/qa-photo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          originalUrl: photo.url,
          enhancedUrl,
          analysis: resolvedAnalysis,
          canonicalAnalysis: canonicalBatchAnalysis,
          sceneAnchor: buildSceneAnchorPayload(photo),
          background: resolvedBackground,
          lighting: resolvedLighting,
          inputMeta: {
            width: photo.width,
            height: photo.height,
            warnings: photo.warnings ?? [],
          },
        }),
      });
      const data = await readJsonResponse<{
        error?: string;
        code?: string;
        source?: string;
        requestId?: string;
        qa?: PhotoQa;
        outputQuality?: OutputQualityAssessment;
        betterThanInput?: boolean;
      }>(res);
      if (!res.ok) {
        const error = buildToolApiError(res, data, "QA failed") as ToolApiError & {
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
    [
      buildSceneAnchorPayload,
      canonicalBatchAnalysis,
      resolveBackgroundForPhoto,
      resolveLightingForPhoto,
      resolvePhotoAnalysis,
    ]
  );

  const handleDrop = useCallback(
    async (files: FileList | null) => {
      if (!files?.length || uploading) return;
      setError(null);
      addPhotos?.setDraftStage("editing");

      const toAdd = Array.from(files).filter((f) => f.type.startsWith("image/"));
      if (toAdd.length === 0) {
        setError("Pick photos only");
        return;
      }

      const currentCount = photosRef.current.length;
      const slotsLeft = Math.max(0, MAX_PHOTOS - currentCount);
      if (slotsLeft === 0) {
        setError(`Maximum ${MAX_PHOTOS} photos.`);
        return;
      }

      if (toAdd.length > slotsLeft) {
        setError(`Select up to ${slotsLeft} photos. You selected ${toAdd.length}.`);
        return;
      }

      const filesToUpload = toAdd;
      const countBeforeAdd = currentCount;

      // Optimistic: show photos immediately with local blob URLs
      const placeholderPhotos: UploadedPhoto[] = filesToUpload.map((file, i) => {
        const idx = countBeforeAdd + i;
        const shotId = TURO_SHOTS[Math.min(idx, TURO_SHOTS.length - 1)];
        return {
          url: URL.createObjectURL(file),
          shotId,
          width: 0 as number | undefined,
          height: 0 as number | undefined,
          warnings: [] as string[],
          uploading: true,
        };
      });

      setPhotos((p) => [...p, ...placeholderPhotos]);
      setView("edition");
      setUploading(true);

      try {
        const allUrls: string[] = [];

        for (let offset = 0; offset < filesToUpload.length; offset += UPLOAD_BATCH_SIZE) {
          const batch = filesToUpload.slice(offset, offset + UPLOAD_BATCH_SIZE);
          const urls = await uploadFilesViaApi(batch);
          if (!urls?.length && batch.length > 0) {
            throw new Error("No photos were added. Try JPG or PNG.");
          }
          allUrls.push(...urls);

          setPhotos((prev) => {
            const updated = [...prev];
            for (let i = 0; i < urls.length; i++) {
              const idx = countBeforeAdd + offset + i;
              if (updated[idx]) {
                updated[idx] = { ...updated[idx]!, url: urls[i], uploading: false };
              }
            }
            return updated;
          });
        }

        placeholderPhotos.forEach((p) => {
          if (p.url.startsWith("blob:")) URL.revokeObjectURL(p.url);
        });
        setUploading(false);

        if (allUrls.length > 0) {
          void (async () => {
            setDetectingCar(true);
            const newPhotos: UploadedPhoto[] = allUrls.map((url, i) => {
              const idx = countBeforeAdd + i;
              return {
                url,
                shotId: TURO_SHOTS[Math.min(idx, TURO_SHOTS.length - 1)],
                width: 0 as number | undefined,
                height: 0 as number | undefined,
                warnings: [] as string[],
              };
            });
            const withDimensions = await Promise.all(
              newPhotos.map(async (photo) => {
                let width = 0,
                  height = 0,
                  warnings: string[] = [];
                try {
                  const img = new Image();
                  img.crossOrigin = "anonymous";
                  await new Promise<void>((resolve) => {
                    const t = setTimeout(resolve, 3000);
                    img.onload = () => {
                      clearTimeout(t);
                      width = img.naturalWidth;
                      height = img.naturalHeight;
                      resolve();
                    };
                    img.onerror = () => {
                      clearTimeout(t);
                      resolve();
                    };
                    img.src = photo.url;
                  });
                  if (width && height) {
                    const v = validateImage(width, height);
                    if (v.isPortrait) {
                      warnings = ["Use horizontal"];
                    } else {
                      warnings = v.warnings;
                    }
                  }
                } catch {
                  /* ignore */
                }
                return { ...photo, width, height, warnings };
              })
            );
            const toAddFiltered = withDimensions.filter((p) => !p.warnings?.includes("Use horizontal"));
            const skippedPortrait = withDimensions.length - toAddFiltered.length;
            if (skippedPortrait > 0) {
              setError(`${skippedPortrait} vertical skipped. Use horizontal.`);
            }
            setPhotos((prev) =>
              prev
                .filter((p) => !withDimensions.some((w) => w.url === p.url && w.warnings?.includes("Use horizontal")))
                .map((photo) => {
                  const u = withDimensions.find((w) => w.url === photo.url);
                  return u ? { ...photo, width: u.width, height: u.height, warnings: u.warnings } : photo;
                })
            );
            try {
              await Promise.allSettled(
                toAddFiltered.map((candidatePhoto) =>
                  runPhotoAnalysisPipeline(candidatePhoto.url, {
                    width: candidatePhoto.width,
                    height: candidatePhoto.height,
                    warnings: candidatePhoto.warnings,
                  })
                )
              );
            } finally {
              setDetectingCar(false);
              if (canonicalAnchorUrlsRef.current.size === 0) {
                const analyzed = photosRef.current.filter((p) => !p.uploading);
                if (analyzed.length > 0) {
                  canonicalAnchorUrlsRef.current = new Set(analyzed.map((p) => p.url));
                }
              }
            }
          })();
        }
      } catch (e) {
        placeholderPhotos.forEach((p) => {
          if (p.url.startsWith("blob:")) URL.revokeObjectURL(p.url);
        });
        const successfulFromBatch = photosRef.current
          .slice(countBeforeAdd, countBeforeAdd + filesToUpload.length)
          .filter((p) => !p.uploading).length;
        const failedCount = Math.max(0, filesToUpload.length - successfulFromBatch);
        const totalKept = photosRef.current.filter((p) => !p.uploading).length;
        setPhotos((prev) => prev.filter((p) => !p.uploading));
        const errMsg = getUserFacingGenerationError(e, "Upload failed");
        const isNetworkError = /failed to fetch|network error|load failed/i.test(errMsg);
        setError(
          totalKept > 0 && isNetworkError && failedCount > 0
            ? `Network error. ${totalKept} photos ready. Add the remaining ${failedCount} again.`
            : errMsg
        );
      } finally {
        setUploading(false);
      }
    },
    [addPhotos, runPhotoAnalysisPipeline, uploading]
  );

  useEffect(() => {
    if (handledPendingSelectionRef.current) return;
    const selection = addPhotos?.consumePendingSelection();
    if (!selection?.files.length) return;

    handledPendingSelectionRef.current = true;
    didHydrateActiveCreateSessionRef.current = true;
    addPhotos?.setDraftOrigin(selection.origin);
    addPhotos?.setDraftStage("editing");
    setView("edition");
    void handleDrop(createFileList(selection.files));
  }, [addPhotos, handleDrop]);

  useEffect(() => {
    if (!addPhotos) return;
    const handler = (files: File[]) => {
      if (files?.length) handleDrop(createFileList(files));
    };
    addPhotos.registerFileHandler(handler);
    return () => addPhotos.registerFileHandler(null);
  }, [addPhotos, handleDrop]);

  const maybeSetSceneAnchor = useCallback(
    (photo: UploadedPhoto, enhancedUrl: string, qa?: PhotoQa) => {
      if (sceneAnchorRef.current) return false;

      const resolvedAnalysis = resolvePhotoAnalysis(photo);
      if (!resolvedAnalysis || resolvedAnalysis.photoType !== "exterior") return false;
      if (qa && (qa.decision === "retry" || qa.decision === "fail")) return false;
      if (qa && qa.sameVehicleScore < 0.94) return false;

      const anchorBackground = resolveBackgroundForPhoto(photo, resolvedAnalysis);
      const anchorLighting = resolveLightingForPhoto(photo, resolvedAnalysis);
      sceneAnchorRef.current = {
        enhancedUrl,
        originalUrl: photo.url,
        background: anchorBackground,
        lighting: anchorLighting,
        analysis: resolvedAnalysis,
        shotId: photo.shotId,
      };
      setResolvedSessionScene(
        buildResolvedSessionScene({
          background: anchorBackground,
          lighting: anchorLighting,
          source: "anchor",
          sourcePhotoUrl: photo.url,
        })
      );
      return true;
    },
    [buildResolvedSessionScene, resolveBackgroundForPhoto, resolveLightingForPhoto, resolvePhotoAnalysis, setResolvedSessionScene]
  );

  const runQaForPhoto = useCallback(
    async (index: number, enhancedUrl: string) => {
      const sessionId = processingSessionRef.current;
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
        if (sessionId !== processingSessionRef.current) return;
        const photoAfterQa = photosRef.current[index];
        if (photoAfterQa) {
          maybeSetSceneAnchor(photoAfterQa, enhancedUrl, data.qa);
        }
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
        if (sessionId !== processingSessionRef.current) return;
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
          error: undefined,
        }));
        void queuePhotoSetPersist(failedPhotos);
      } finally {
        qaRunningRef.current.delete(qaKey);
      }
    },
    [maybeSetSceneAnchor, queuePhotoSetPersist, runQaRequest, updatePhotoAt]
  );

  const startNextQueuedJob = useCallback(async () => {
    const snapshot = photosRef.current;
    const activeJobs = snapshot.filter((photo) => photo.pending).length;
    if (activeJobs >= MAX_CONCURRENT_ENHANCE) {
      setProcessingStartTime((previous) => previous ?? Date.now());
      setProcessing(true);
      return;
    }
    const queuedCandidates = snapshot
      .map((photo, index) => ({ photo, index }))
      .filter(({ photo }) => photo.queued && !photo.pending && !photo.falRequestId);
    if (!queuedCandidates.length) {
      const hasProcessing = snapshot.some((photo) => photo.pending || photo.queued);
      setProcessing(hasProcessing);
      if (hasProcessing) {
        setProcessingStartTime((previous) => previous ?? Date.now());
      }
      return;
    }
    const waitingForSessionScene =
      (background === "auto" || lighting === "auto") &&
      !hasLockedSessionScene() &&
      snapshot.some((photo) => photo.qaPending);
    if (waitingForSessionScene) {
      setProcessingStartTime((previous) => previous ?? Date.now());
      setProcessing(true);
      return;
    }
    const nextIndex = queuedCandidates[0]!.index;
    setProcessingStartTime((previous) => previous ?? Date.now());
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
      await enqueueServerPhotoJobs([nextIndex]);
    } catch (submitError) {
      const userMessage = getUserFacingGenerationError(
        submitError,
        `Photo ${nextIndex + 1} could not be processed. Try again.`
      );
      const failedPhotos = updatePhotoAt(nextIndex, (photo) => ({
        ...photo,
        queued: false,
        pending: false,
        falRequestId: undefined,
        falStatus: undefined,
        error: userMessage,
      }));
      void queuePhotoSetPersist(failedPhotos);
      setError(userMessage);
    }
  }, [
    background,
    cancelFalJobs,
    hasLockedSessionScene,
    lighting,
    enqueueServerPhotoJobs,
    queuePhotoSetPersist,
    resolvePhotoAnalysis,
    updatePhotoAt,
  ]);

  useEffect(() => {
    const hasQueueCapacity =
      photos.some((photo) => photo.queued) &&
      photos.filter((photo) => photo.pending).length < MAX_CONCURRENT_ENHANCE;

    if (hasQueueCapacity && !serverManagedQueueRef.current) {
      void startNextQueuedJob();
      return;
    }

    const hasProcessing = photos.some((photo) => photo.pending || photo.queued);
    setProcessing(hasProcessing);
    if (hasProcessing) {
      setProcessingStartTime((previous) => previous ?? Date.now());
    }
  }, [photos, startNextQueuedJob]);

  useEffect(() => {
    if (!processing) return;
    if (!photos.some((photo) => photo.queued && !photo.pending && !photo.falRequestId)) return;
    if (serverManagedQueueRef.current) return;

    const interval = window.setInterval(() => {
      if (photosRef.current.some((photo) => photo.queued && !photo.pending && !photo.falRequestId)) {
        void startNextQueuedJob();
      }
    }, QUEUED_JOB_WATCHDOG_MS);

    return () => {
      window.clearInterval(interval);
    };
  }, [processing, photos, startNextQueuedJob]);

  useEffect(() => {
    if (!activeSetIdRef.current) return;
    if (!photos.some((photo) => photo.pending || photo.queued || photo.qaPending)) return;

    let cancelled = false;

    const refresh = async () => {
      try {
        await syncServerPhotoJobs("active_poll");
      } catch (error) {
        if (!cancelled) {
          const userMessage = getUserFacingGenerationError(
            error,
            "We couldn't refresh your edit progress. Try again."
          );
          setError(userMessage);
        }
      }
    };

    void refresh();
    const interval = window.setInterval(() => {
      void refresh();
    }, 2000);

    return () => {
      cancelled = true;
      window.clearInterval(interval);
    };
  }, [photos, syncServerPhotoJobs]);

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
    serverManagedQueueRef.current = true;
    setProcessingIndices([i]);
    setProcessingStartTime((previous) => previous ?? Date.now());
    setProcessing(true);
    setView("loading");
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
    await ensureActivePhotoSetId(queuedPhotos);
    await queuePhotoSetPersist(queuedPhotos);
    try {
      await enqueueServerPhotoJobs([i]);
    } catch (enqueueError) {
      serverManagedQueueRef.current = false;
      const userMessage = getUserFacingGenerationError(
        enqueueError,
        `Photo ${i + 1} could not be processed. Try again.`
      );
      setError(userMessage);
      const clearedSetId = activeSetIdRef.current;
      const cleared = clearProcessingUiState(photosRef.current);
      replacePhotos(cleared);
      void persistClearedPhotoSet(clearedSetId, cleared);
    }
  };

  const processAll = async () => {
    if (!photos.length) return;
    if (!canGenerate) {
      setError("You are out of photos. Add more from pricing to continue.");
      return;
    }

    if (!hasAcknowledgedImproveIdentityCheck) {
      const sourcePhoto = photosRef.current[carouselIndex] ?? photosRef.current[0];
      const sourceAnalysis = sourcePhoto ? resolvePhotoAnalysis(sourcePhoto) : canonicalBatchAnalysis ?? primaryAnalysis;
      openManualIdentityPrompt(sourcePhoto?.url ?? null, sourceAnalysis, {
        force: true,
        applyToAllPhotos: true,
        source: "improve_gate",
        reason: "Update this car for the session. These details help us generate better results.",
      });
      return;
    }

    processingSessionRef.current += 1;
    setError(null);
    serverManagedQueueRef.current = true;
    const toProcess = getPhotosToProcess(photosRef.current);
    if (!toProcess.length) {
      serverManagedQueueRef.current = photosRef.current.some(
        (photo) => photo.pending || photo.queued || photo.qaPending
      );
      const hasProcessing = photosRef.current.some((photo) => photo.pending || photo.queued);
      setProcessing(hasProcessing);
      if (hasProcessing) {
        setProcessingStartTime((previous) => previous ?? Date.now());
      }
      if (!hasProcessing && photosRef.current.some((p) => p.enhanced)) {
        setProcessingIndices([]);
        setProcessingStartTime(null);
      }
      return;
    }

    setProcessingIndices(toProcess.map((t) => t.index));
    setProcessingStartTime(Date.now());
    setProcessing(true);
    setView("loading");
    sceneAnchorRef.current = null;
    setResolvedSessionScene({
      background,
      lighting,
      source: "manual",
      sourcePhotoUrl: null,
      locked: true,
    });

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
    await ensureActivePhotoSetId(queuedSet);
    await queuePhotoSetPersist(queuedSet);
    try {
      await enqueueServerPhotoJobs(toProcess.map((t) => t.index));
    } catch (enqueueError) {
      serverManagedQueueRef.current = false;
      const userMessage = getUserFacingGenerationError(
        enqueueError,
        "Could not start processing. Try again."
      );
      setError(userMessage);
      setView("edition");
      const clearedSetId = activeSetIdRef.current;
      const cleared = clearProcessingUiState(photosRef.current);
      replacePhotos(cleared);
      void persistClearedPhotoSet(clearedSetId, cleared);
    }
  };

  const stopProcessing = useCallback(async () => {
    processingSessionRef.current += 1;
    try {
      if (activeSetIdRef.current) {
        const controller = new AbortController();
        const cancelTimer = window.setTimeout(() => controller.abort(), 12_000);
        try {
          await fetch("/api/photo-jobs", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              action: "cancel",
              reason: "user_stop",
              photoSetId: activeSetIdRef.current,
            }),
            signal: controller.signal,
          });
        } finally {
          window.clearTimeout(cancelTimer);
        }
      } else {
        const ids = photosRef.current
          .filter((p) => (p.queued || p.pending) && p.falRequestId)
          .map((p) => p.falRequestId!);
        await cancelFalJobs(ids);
      }
    } catch (e) {
      console.warn("Cancel fal.ai jobs failed:", e);
    } finally {
      const clearedSetId = activeSetIdRef.current;
      const cleared = clearProcessingUiState(photosRef.current);
      replacePhotos(cleared);
      void persistClearedPhotoSet(clearedSetId, cleared);
      setView("edition");
    }
  }, [cancelFalJobs, clearProcessingUiState, persistClearedPhotoSet, replacePhotos]);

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
      setStoredActiveCreateSetId(null);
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
      const archiveBaseName = sanitizeDownloadName(displayTitle, "Shoturo Export");
      if (enhanced.length > 1) {
        const res = await fetch("/api/export-turo", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            archiveName: `${archiveBaseName}.zip`,
            images: photos
              .map((photo, index) => ({ photo, index }))
              .filter(({ photo }) => photo.enhanced)
              .map(({ photo, index }) => {
                const shotId = photo.shotId ?? TURO_SHOTS[Math.min(index, TURO_SHOTS.length - 1)];
                const exportName = getTuroExportShotName(shotId);
                return {
                  imageUrl: photo.enhanced,
                  fileName: `${filePrefix}_${exportName}.jpg`,
                };
              }),
          }),
        });
        if (!res.ok) throw new Error("Failed to export ZIP");
        const blob = await res.blob();
        const a = document.createElement("a");
        a.href = URL.createObjectURL(blob);
        a.download = `${archiveBaseName}.zip`;
        a.click();
        URL.revokeObjectURL(a.href);
        return;
      }

      for (let i = 0; i < photos.length; i++) {
        const p = photos[i];
        if (!p.enhanced) continue;
        const url = p.enhanced || p.url;
        const shotId = p.shotId ?? TURO_SHOTS[Math.min(i, TURO_SHOTS.length - 1)];
        const exportName = getTuroExportShotName(shotId);
        const fileName = `${filePrefix}_${exportName}.jpg`;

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

  return (
    <div className="flex flex-1 flex-col min-h-0">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/avif,.jpg,.jpeg,.png,.webp,.avif"
        multiple
        className="sr-only"
        tabIndex={-1}
        aria-label="Select photos to upload"
        onChange={(e) => {
          const files = e.target.files;
          if (!files?.length) return;
          const idx = replaceIndexRef.current;
          if (idx !== null) {
            replaceIndexRef.current = null;
            handleReplaceAtIndex(files, idx);
          } else {
            handleDrop(files);
          }
          setTimeout(() => { (e.target as HTMLInputElement).value = ""; }, 100);
        }}
      />
      <div
        className="flex-1 min-h-0 flex flex-col overflow-hidden"
        onDrop={(e) => {
          e.preventDefault();
          handleDrop(e.dataTransfer.files);
        }}
        onDragOver={(e) => e.preventDefault()}
      >
        {error && (
          <p className="text-sm text-destructive rounded-lg bg-destructive/10 px-4 py-2 mx-4 mt-2 shrink-0">
            {error}
          </p>
        )}

        {view === "home" ? (
          <div className="flex-1 min-h-0 overflow-y-auto scrollbar-hide">
            <section className="w-full border-y border-border bg-muted/30 py-16 md:py-20">
              <div className="container mx-auto max-w-6xl px-4 md:px-8">
                <div className="mx-auto max-w-2xl text-center mb-12">
                  <h2 className="text-2xl font-bold text-foreground md:text-4xl">
                    See what Shoturo can do
                  </h2>
                </div>
                <HomeGallery variant="landing" />
              </div>
            </section>
          </div>
        ) : view === "edition" && createOnly && photos.length === 0 ? (
          <div className="flex-1 min-h-0 flex flex-col items-center justify-center gap-6 px-4 py-12">
            <p className="text-sm text-muted-foreground text-center max-w-xs">
              Select photos to enhance
            </p>
            <button
              type="button"
              onClick={() => addPhotos?.invokeAddPhotos()}
              className="flex items-center justify-center gap-2 rounded-[12px] bg-primary text-primary-foreground px-6 py-3 text-sm font-medium hover:opacity-90 transition-opacity"
            >
              <Plus className="h-5 w-5" />
              Add photos
            </button>
          </div>
        ) : view === "edition" ? (
          <>
            <div className="flex-1 min-h-0 flex flex-col md:flex-row overflow-hidden">
              {/* Mobile: single scroll area */}
              <div className="flex flex-1 min-h-0 flex-col overflow-y-auto scrollbar-hide py-4 md:hidden">
                <div className="flex items-center justify-between gap-2 px-4">
                  <div className="flex flex-col items-start gap-0 min-w-0 flex-1 text-left">
                    <span className="text-sm text-foreground">Photos {photos.length}/{MAX_PHOTOS}</span>
                    <PhotoGuideTrigger
                      photos={photos.map((p) => ({ url: p.url, analysis: p.analysis }))}
                      className="text-left"
                    />
                  </div>
                  {photos.length < MAX_PHOTOS && (
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      disabled={uploading}
                      className="shrink-0 rounded-[12px] border border-border bg-muted/50 px-4 py-2 text-sm font-medium text-foreground hover:bg-muted transition-colors touch-manipulation disabled:opacity-50 inline-flex items-center gap-1.5"
                    >
                      <Plus className="h-4 w-4 text-muted-foreground" />
                      Add more
                    </button>
                  )}
                </div>
                {vehicleIdentitySummary ? (
                  <div className="px-4 pt-3">
                    <VehicleIdentitySummaryCard summary={vehicleIdentitySummary} />
                  </div>
                ) : null}
                <div className="pt-4 flex justify-center">
                  {photos.length === 1 ? (
                    <div
                      className="relative w-fit max-w-full overflow-hidden cursor-pointer"
                      onClick={() => {
                        if (justHidOverlayRef.current) return;
                        if (selectedPhotoIndex === 0) return;
                        setSelectedPhotoIndex(0);
                      }}
                    >
                        <img
                          src={photos[0]!.url}
                          alt="Car photo"
                          className="block max-h-[45vh] w-auto max-w-full object-contain object-center rounded-none"
                          loading="eager"
                          fetchPriority="high"
                          decoding="async"
                        />
                        {selectedPhotoIndex === 0 && (
                          <div
                            className="absolute inset-0 flex items-center justify-center gap-2 bg-black/40"
                            onClick={() => setSelectedPhotoIndex(null)}
                          >
                            <button
                              type="button"
                              data-photo-action
                              onClick={(e) => { e.stopPropagation(); replaceIndexRef.current = 0; fileInputRef.current?.click(); }}
                              disabled={uploading || photos[0]?.uploading}
                              className="flex items-center gap-1.5 rounded-[12px] border-0 bg-white/90 px-4 py-2 text-sm font-medium text-foreground hover:bg-white shadow-lg"
                            >
                              <ImagePlus className="h-4 w-4" />
                              Change
                            </button>
                            <button
                              type="button"
                              data-photo-action
                              onClick={(e) => { e.stopPropagation(); removePhoto(0); }}
                              disabled={uploading}
                              className="flex items-center gap-1.5 rounded-[12px] border-0 bg-white/90 px-4 py-2 text-sm font-medium text-destructive hover:bg-white shadow-lg"
                            >
                              <Trash2 className="h-4 w-4" />
                              Remove
                            </button>
                          </div>
                        )}
                        {photos[0]!.uploading && (
                          <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                            <span className="text-white text-center text-sm font-medium">Uploading photos...</span>
                          </div>
                        )}
                        {photos[0]!.queued && !photos[0]!.pending && !photos[0]!.uploading && (
                          <div className="absolute top-2 left-2 rounded-full bg-background/85 px-2 py-0.5 text-[10px] font-medium">
                            Queued
                          </div>
                        )}
                        {photos[0]!.pending && (
                          <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                            <Loader2 className="h-8 w-8 animate-spin text-white" />
                          </div>
                        )}
                        {showBlockingCarAnalysisOverlay && !photos[0]!.uploading && !photos[0]!.pending && (
                          <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                            <span className="text-white text-center text-sm font-medium">{carAnalyzingOverlayLabel}</span>
                          </div>
                        )}
                    </div>
                  ) : (
                    <div className="relative">
                      <div
                        ref={carouselRef}
                        onScroll={updateCarouselIndex}
                        className="flex overflow-x-auto snap-x snap-mandatory gap-0 scrollbar-hide w-full min-w-full"
                        style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
                      >
                        {photos.map((photo, i) => (
                          <div
                            key={i}
                            onClick={() => {
                              if (justHidOverlayRef.current) return;
                              if (selectedPhotoIndex === i) return;
                              setSelectedPhotoIndex(i);
                            }}
                            className={cn(
                              "relative flex-shrink-0 snap-center cursor-pointer overflow-hidden",
                              "w-full min-w-full aspect-[4/3] max-h-[50vh]"
                            )}
                          >
                            {shouldLoadCarouselAsset(i, carouselIndex) ? (
                              <img
                                src={photo.url}
                                alt={`Photo ${i + 1}`}
                                className="w-full h-auto object-contain object-center rounded-none"
                                loading={i === carouselIndex ? "eager" : "lazy"}
                                fetchPriority={i === carouselIndex ? "high" : "low"}
                                decoding="async"
                              />
                            ) : (
                              <div className="h-full w-full bg-muted/30" aria-hidden />
                            )}
                            {selectedPhotoIndex === i && (
                              <div
                                className="absolute inset-0 flex items-center justify-center gap-2 bg-black/40"
                                onClick={() => setSelectedPhotoIndex(null)}
                              >
                                <button
                                  type="button"
                                  data-photo-action
                                  onClick={(e) => { e.stopPropagation(); replaceIndexRef.current = i; fileInputRef.current?.click(); }}
                                  disabled={uploading || photo.uploading}
                                  className="flex items-center gap-1.5 rounded-[12px] border-0 bg-white/90 px-4 py-2 text-sm font-medium text-foreground hover:bg-white shadow-lg"
                                >
                                  <ImagePlus className="h-4 w-4" />
                                  Change
                                </button>
                                <button
                                  type="button"
                                  data-photo-action
                                  onClick={(e) => { e.stopPropagation(); removePhoto(i); setSelectedPhotoIndex(null); setCompareIndex(null); }}
                                  disabled={uploading}
                                  className="flex items-center gap-1.5 rounded-[12px] border-0 bg-white/90 px-4 py-2 text-sm font-medium text-destructive hover:bg-white shadow-lg"
                                >
                                  <Trash2 className="h-4 w-4" />
                                  Remove
                                </button>
                              </div>
                            )}
                            {photo.uploading && (
                              <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                                <span className="text-white text-center text-sm font-medium">Uploading photos...</span>
                              </div>
                            )}
                            {photo.queued && !photo.pending && !photo.uploading && (
                              <div className="absolute top-2 left-2 rounded-full bg-background/85 px-2 py-0.5 text-[10px] font-medium">
                                Queued
                              </div>
                            )}
                            {photo.pending && (
                              <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                                <Loader2 className="h-8 w-8 animate-spin text-white" />
                              </div>
                            )}
                            {showBlockingCarAnalysisOverlay && !photo.uploading && !photo.pending && (
                              <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                                <span className="text-white text-center text-sm font-medium">{carAnalyzingOverlayLabel}</span>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                      <div className="flex justify-center gap-1.5 pt-2" aria-label="Photo navigation">
                        {photos.map((_, dot) => (
                          <span
                            key={dot}
                            className={cn(
                              "h-1.5 rounded-full transition-all",
                              dot === carouselIndex ? "w-4 bg-foreground" : "w-1.5 bg-muted-foreground/60"
                            )}
                          />
                        ))}
                      </div>
                    </div>
                  )}
                </div>
                <div className="flex flex-col gap-4 px-4 pt-4 pb-4">
                  <div className="flex flex-col sm:flex-row flex-wrap gap-2">
                    <LocationPickerTrigger
                      options={TURO_BACKGROUND_OPTIONS}
                      selected={background}
                      onSelect={handleBackgroundSelect}
                    />
                    <LightingPickerTrigger
                      options={TURO_LIGHTING_OPTIONS}
                      selected={lighting}
                      onSelect={handleLightingSelect}
                    />
                  </div>
                  {showLowInputQualityNotice && <LowInputQualityNotice />}
                </div>
              </div>
              <div className="flex-shrink-0 p-4 border-t border-border bg-background md:hidden">
                  {!canGenerate && <OutOfPhotosNotice remainingPhotos={remainingPhotos} />}
                <StepMake
                    photoCount={photos.length}
                    onMakePro={processAll}
                    onViewResults={undefined}
                    processing={processing}
                    uploading={uploading}
                    disabledReason={generationDisabledReason}
                    disabledReasonDisplay={generationDisabledReasonDisplay}
                    allDone={allDone}
                    hasAnyEnhanced={hasAnyEnhanced}
                  />
                </div>

              {/* Desktop: 2-column */}
              <div className="hidden md:flex md:flex-1 md:min-w-0 md:overflow-hidden">
                <div className="flex flex-col md:flex-row md:flex-1 md:min-h-0 md:min-w-0 gap-4 md:gap-0">
                  {/* Mobile block 1: Photos + Add more */}
                  <div className="flex md:hidden items-center justify-between gap-2 px-4">
                    <div className="flex flex-col items-start gap-0 min-w-0 flex-1 text-left">
                      <span className="text-sm text-foreground">Photos {photos.length}/{MAX_PHOTOS}</span>
                      <PhotoGuideTrigger
                        photos={photos.map((p) => ({ url: p.url, analysis: p.analysis }))}
                        className="text-left"
                      />
                    </div>
                    {photos.length < MAX_PHOTOS && (
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        disabled={uploading}
                        className="shrink-0 rounded-[12px] border border-border bg-muted/50 px-4 py-2 text-sm font-medium text-foreground hover:bg-muted transition-colors touch-manipulation disabled:opacity-50 inline-flex items-center gap-1.5"
                      >
                        <Plus className="h-4 w-4 text-muted-foreground" />
                        Add more
                      </button>
                    )}
                  </div>
                  {/* Left: Image area — DesktopEditorStage goes inside on desktop */}
                  <div className="relative flex flex-1 min-h-0 min-w-0 flex-col overflow-hidden md:items-center md:justify-center md:self-stretch md:p-2 md:bg-muted md:overflow-hidden">
            <div className="w-full md:hidden">
            {photos.length === 1 ? (
              <>
              <div
                className="overflow-x-hidden cursor-pointer"
                onClick={() => {
                if (justHidOverlayRef.current) return;
                if (selectedPhotoIndex === 0) return;
                setSelectedPhotoIndex(0);
              }}
              >
                <div className="relative w-fit max-w-full overflow-hidden">
                <img
                  src={photos[0]!.url}
                  alt="Car photo"
                  className="block max-h-[45vh] sm:max-h-none md:max-h-[70vh] w-auto max-w-full object-contain object-center rounded-none"
                  loading="eager"
                  fetchPriority="high"
                  decoding="async"
                />
                {selectedPhotoIndex === 0 && (
                  <div
                    className="absolute inset-0 flex items-center justify-center gap-2 bg-black/40"
                    onClick={() => setSelectedPhotoIndex(null)}
                  >
                    <button
                      type="button"
                      data-photo-action
                      onClick={(e) => { e.stopPropagation(); replaceIndexRef.current = 0; fileInputRef.current?.click(); }}
                      disabled={uploading || photos[0]?.uploading}
                      className="flex items-center gap-1.5 rounded-[12px] border-0 bg-white/90 px-4 py-2 text-sm font-medium text-foreground hover:bg-white shadow-lg"
                    >
                      <ImagePlus className="h-4 w-4" />
                      Change
                    </button>
                    <button
                      type="button"
                      data-photo-action
                      onClick={(e) => { e.stopPropagation(); removePhoto(0); }}
                      disabled={uploading}
                      className="flex items-center gap-1.5 rounded-[12px] border-0 bg-white/90 px-4 py-2 text-sm font-medium text-destructive hover:bg-white shadow-lg"
                    >
                      <Trash2 className="h-4 w-4" />
                      Remove
                    </button>
                  </div>
                )}
                {photos[0]!.uploading && (
                  <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                    <span className="text-white text-center text-sm font-medium">Uploading photos...</span>
                  </div>
                )}
                {photos[0]!.queued && !photos[0]!.pending && !photos[0]!.uploading && (
                  <div className="absolute top-2 left-2 rounded-full bg-background/85 px-2 py-0.5 text-[10px] font-medium">
                    Queued
                  </div>
                )}
                {photos[0]!.pending && (
                  <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                    <Loader2 className="h-8 w-8 animate-spin text-white" />
                  </div>
                )}
                {showBlockingCarAnalysisOverlay && !photos[0]!.uploading && !photos[0]!.pending && (
                  <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                    <span className="text-white text-center text-sm font-medium">{carAnalyzingOverlayLabel}</span>
                  </div>
                )}
                </div>
              </div>
              </>
) : (
              <div className="relative sm:mx-auto sm:min-w-0 sm:max-w-4xl md:mx-0 md:max-w-full md:max-h-full md:w-full md:h-full md:flex md:flex-col md:items-center md:justify-center md:min-h-0">
                {photos.length > 1 && (
                  <>
                    {carouselIndex > 0 && (
                      <button
                        type="button"
                        onClick={(e) => { e.stopPropagation(); scrollCarouselTo(carouselIndex - 1); }}
                        className="hidden md:flex absolute left-2 top-1/2 -translate-y-1/2 z-10 h-10 w-10 items-center justify-center rounded-full bg-black/50 text-white hover:bg-black/70 transition-colors"
                        aria-label="Previous photo"
                      >
                        <ChevronLeft className="h-6 w-6" />
                      </button>
                    )}
                    {carouselIndex < photos.length - 1 && (
                      <button
                        type="button"
                        onClick={(e) => { e.stopPropagation(); scrollCarouselTo(carouselIndex + 1); }}
                        className="hidden md:flex absolute right-2 top-1/2 -translate-y-1/2 z-10 h-10 w-10 items-center justify-center rounded-full bg-black/50 text-white hover:bg-black/70 transition-colors"
                        aria-label="Next photo"
                      >
                        <ChevronRight className="h-6 w-6" />
                      </button>
                    )}
                  </>
                )}
                <div
                  ref={carouselRef}
                  onScroll={updateCarouselIndex}
                  className="flex overflow-x-auto snap-x snap-mandatory gap-0 scrollbar-hide w-full min-w-full md:flex-1 md:min-h-0 md:overflow-x-auto"
                  style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
                >
                  {photos.map((photo, i) => (
                    <div
                      key={i}
                      onClick={() => {
                      if (justHidOverlayRef.current) return;
                      if (selectedPhotoIndex === i) return;
                      setSelectedPhotoIndex(i);
                    }}
                      className={cn(
                        "relative flex-shrink-0 snap-center cursor-pointer overflow-hidden",
                        "w-full min-w-full sm:w-full sm:min-w-0 aspect-[4/3] max-h-[50vh] sm:max-h-none",
                        "md:h-full md:min-w-full md:w-full md:aspect-[4/3] md:max-h-none"
                      )}
                    >
                      {shouldLoadCarouselAsset(i, carouselIndex) ? (
                        <img
                          src={photo.url}
                          alt={`Photo ${i + 1}`}
                          className="w-full h-auto md:h-full object-contain object-center rounded-none"
                          loading={i === carouselIndex ? "eager" : "lazy"}
                          fetchPriority={i === carouselIndex ? "high" : "low"}
                          decoding="async"
                        />
                      ) : (
                        <div className="h-full w-full bg-muted/30" aria-hidden />
                      )}
                      {selectedPhotoIndex === i && (
                        <div
                          className="absolute inset-0 flex items-center justify-center gap-2 bg-black/40"
                          onClick={() => setSelectedPhotoIndex(null)}
                        >
                          <button
                            type="button"
                            data-photo-action
                            onClick={(e) => { e.stopPropagation(); replaceIndexRef.current = i; fileInputRef.current?.click(); }}
                            disabled={uploading || photo.uploading}
                            className="flex items-center gap-1.5 rounded-[12px] border-0 bg-white/90 px-4 py-2 text-sm font-medium text-foreground hover:bg-white shadow-lg"
                          >
                            <ImagePlus className="h-4 w-4" />
                            Change
                          </button>
                          <button
                            type="button"
                            data-photo-action
                            onClick={(e) => { e.stopPropagation(); removePhoto(i); setSelectedPhotoIndex(null); setCompareIndex(null); }}
                            disabled={uploading}
                            className="flex items-center gap-1.5 rounded-[12px] border-0 bg-white/90 px-4 py-2 text-sm font-medium text-destructive hover:bg-white shadow-lg"
                          >
                            <Trash2 className="h-4 w-4" />
                            Remove
                          </button>
                        </div>
                      )}
                      {photos.some((p) => p.uploading) && (
                        <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                          <span className="text-white text-center text-sm font-medium">Uploading photos...</span>
                        </div>
                      )}
                      {photo.queued && !photo.pending && !photo.uploading && (
                        <div className="absolute top-2 left-2 rounded-full bg-background/85 px-2 py-0.5 text-[10px] font-medium">
                          Queued
                        </div>
                      )}
                      {photos.some((p) => p.pending) && (
                        <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                          <Loader2 className="h-8 w-8 animate-spin text-white" />
                        </div>
                      )}
                      {showBlockingCarAnalysisOverlay && !photos.some((p) => p.uploading) && !photos.some((p) => p.pending) && (
                        <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                          <span className="text-white text-center text-sm font-medium">{carAnalyzingOverlayLabel}</span>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
                <div className="flex justify-center gap-1.5 pt-2 md:flex-shrink-0 md:pb-2" aria-label="Photo navigation">
                  {photos.map((_, dot) => (
                    <span
                      key={dot}
                      className={cn(
                        "h-1.5 rounded-full transition-all",
                        dot === carouselIndex ? "w-4 bg-foreground" : "w-1.5 bg-muted-foreground/60"
                      )}
                    />
                  ))}
                </div>
              </div>
            )}
            </div>
            <DesktopEditorStage
              onBack={
                toolHeader?.headerState && "onClose" in toolHeader.headerState
                  ? () => {
                      const s = toolHeader?.headerState;
                      if (s && "onClose" in s) s.onClose();
                    }
                  : undefined
              }
              onPrev={() => scrollCarouselTo(carouselIndex - 1)}
              onNext={() => scrollCarouselTo(carouselIndex + 1)}
              showPrev={photos.length > 1 && carouselIndex > 0}
              showNext={photos.length > 1 && carouselIndex < photos.length - 1}
            >
              {photos.length === 0 ? (
                <div className="flex aspect-[4/3] w-full items-center justify-center bg-muted/30">
                  <p className="text-sm text-muted-foreground">Select photos to edit</p>
                </div>
              ) : photos.length === 1 ? (
                <div
                  className="overflow-x-hidden cursor-pointer"
                  onClick={() => {
                    if (justHidOverlayRef.current) return;
                    if (selectedPhotoIndex === 0) return;
                    setSelectedPhotoIndex(0);
                  }}
                >
                  <div className="relative w-fit max-w-full overflow-hidden">
                    <img
                      src={photos[0]!.url}
                      alt="Car photo"
                      className="block max-h-[70vh] w-auto max-w-full object-contain object-center rounded-none"
                      loading="eager"
                      fetchPriority="high"
                      decoding="async"
                    />
                    {selectedPhotoIndex === 0 && (
                      <div
                        className="absolute inset-0 flex items-center justify-center gap-2 bg-black/40"
                        onClick={() => setSelectedPhotoIndex(null)}
                      >
                        <button
                          type="button"
                          data-photo-action
                          onClick={(e) => { e.stopPropagation(); replaceIndexRef.current = 0; fileInputRef.current?.click(); }}
                          disabled={uploading || photos[0]?.uploading}
                          className="flex items-center gap-1.5 rounded-[12px] border-0 bg-white/90 px-4 py-2 text-sm font-medium text-foreground hover:bg-white shadow-lg"
                        >
                          <ImagePlus className="h-4 w-4" />
                          Change
                        </button>
                        <button
                          type="button"
                          data-photo-action
                          onClick={(e) => { e.stopPropagation(); removePhoto(0); }}
                          disabled={uploading}
                          className="flex items-center gap-1.5 rounded-[12px] border-0 bg-white/90 px-4 py-2 text-sm font-medium text-destructive hover:bg-white shadow-lg"
                        >
                          <Trash2 className="h-4 w-4" />
                          Remove
                        </button>
                      </div>
                    )}
                    {photos[0]!.uploading && (
                      <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                        <span className="text-white text-center text-sm font-medium">Uploading photos...</span>
                      </div>
                    )}
                    {photos[0]!.queued && !photos[0]!.pending && !photos[0]!.uploading && (
                      <div className="absolute top-2 left-2 rounded-full bg-background/85 px-2 py-0.5 text-[10px] font-medium">
                        Queued
                      </div>
                    )}
                    {photos[0]!.pending && (
                      <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                        <Loader2 className="h-8 w-8 animate-spin text-white" />
                      </div>
                    )}
                    {showBlockingCarAnalysisOverlay && !photos[0]!.uploading && !photos[0]!.pending && (
                      <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                        <span className="text-white text-center text-sm font-medium">{carAnalyzingOverlayLabel}</span>
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <>
                  <div
                    className="relative w-full overflow-hidden cursor-pointer"
                    onClick={() => {
                      if (justHidOverlayRef.current) return;
                      if (selectedPhotoIndex === carouselIndex) return;
                      setSelectedPhotoIndex(carouselIndex);
                    }}
                  >
                    <div className="relative w-fit max-w-full overflow-hidden">
                      {shouldLoadCarouselAsset(carouselIndex, carouselIndex) ? (
                        <img
                          src={photos[carouselIndex]?.url ?? photos[0]!.url}
                          alt={`Photo ${(carouselIndex ?? 0) + 1}`}
                          className="block max-h-[70vh] w-auto max-w-full object-contain object-center rounded-none"
                          loading="eager"
                          fetchPriority="high"
                          decoding="async"
                        />
                      ) : (
                        <div className="h-full w-full bg-muted/30" aria-hidden />
                      )}
                      {selectedPhotoIndex === carouselIndex && (
                        <div
                          className="absolute inset-0 flex items-center justify-center gap-2 bg-black/40"
                          onClick={() => setSelectedPhotoIndex(null)}
                        >
                          <button
                            type="button"
                            data-photo-action
                            onClick={(e) => { e.stopPropagation(); replaceIndexRef.current = carouselIndex; fileInputRef.current?.click(); }}
                            disabled={uploading || photos[carouselIndex]?.uploading}
                            className="flex items-center gap-1.5 rounded-[12px] border-0 bg-white/90 px-4 py-2 text-sm font-medium text-foreground hover:bg-white shadow-lg"
                          >
                            <ImagePlus className="h-4 w-4" />
                            Change
                          </button>
                          <button
                            type="button"
                            data-photo-action
                            onClick={(e) => { e.stopPropagation(); removePhoto(carouselIndex); setSelectedPhotoIndex(null); setCompareIndex(null); }}
                            disabled={uploading}
                            className="flex items-center gap-1.5 rounded-[12px] border-0 bg-white/90 px-4 py-2 text-sm font-medium text-destructive hover:bg-white shadow-lg"
                          >
                            <Trash2 className="h-4 w-4" />
                            Remove
                          </button>
                        </div>
                      )}
                      {photos.some((p) => p.uploading) && (
                        <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                          <span className="text-white text-center text-sm font-medium">Uploading photos...</span>
                        </div>
                      )}
                      {photos[carouselIndex] && photos[carouselIndex]!.queued && !photos[carouselIndex]!.pending && !photos[carouselIndex]!.uploading && (
                        <div className="absolute top-2 left-2 rounded-full bg-background/85 px-2 py-0.5 text-[10px] font-medium">
                          Queued
                        </div>
                      )}
                      {photos.some((p) => p.pending) && (
                        <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                          <Loader2 className="h-8 w-8 animate-spin text-white" />
                        </div>
                      )}
                      {showBlockingCarAnalysisOverlay && !photos.some((p) => p.uploading) && !photos.some((p) => p.pending) && (
                        <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                          <span className="text-white text-center text-sm font-medium">{carAnalyzingOverlayLabel}</span>
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="flex justify-center gap-1.5 pt-2 md:flex-shrink-0 md:pb-2" aria-label="Photo navigation">
                    {photos.map((_, dot) => (
                      <span
                        key={dot}
                        className={cn(
                          "h-1.5 rounded-full transition-all",
                          dot === carouselIndex ? "w-4 bg-foreground" : "w-1.5 bg-muted-foreground/60"
                        )}
                      />
                    ))}
                  </div>
                </>
              )}
            </DesktopEditorStage>
            </div>
            </div>

                  {/* Right: Controls (desktop only) */}
                  <div className="hidden md:flex md:w-[340px] md:shrink-0 md:flex-col md:border-l md:border-border md:bg-background md:overflow-hidden">
                    <div className="flex flex-1 flex-col min-h-0 overflow-y-auto">
                      <div className="px-4 py-4 border-b border-border">
                        <div className="flex items-center justify-between gap-2 min-w-0">
                          <p className="truncate text-sm font-medium text-foreground flex-1">
                            {vehicleIdentitySummary?.headline ?? displayTitle ?? "Untitled"}
                          </p>
                          <Button
                            variant="outline"
                            size="icon"
                            className="h-9 w-9 shrink-0"
                            aria-label="Edit title"
                            onClick={openEditTitle}
                            disabled={detectingCar}
                          >
                            <Pencil className={cn("h-4 w-4 text-muted-foreground", detectingCar && "opacity-50")} />
                          </Button>
                        </div>
                        {vehicleIdentitySummary ? (
                          <div className="mt-3">
                            <VehicleIdentitySummaryCard summary={vehicleIdentitySummary} />
                          </div>
                        ) : null}
                      </div>
                      <div className="px-4 py-4 border-b border-border">
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex flex-col items-start gap-0 min-w-0 flex-1 text-left">
                            <span className="text-sm text-foreground">Photos {photos.length}/{MAX_PHOTOS}</span>
                            <PhotoGuideTrigger
                              photos={photos.map((p) => ({ url: p.url, analysis: p.analysis }))}
                              className="text-left"
                            />
                          </div>
                          {photos.length < MAX_PHOTOS && (
                            <button
                              type="button"
                              onClick={() => fileInputRef.current?.click()}
                              disabled={uploading}
                              className="shrink-0 rounded-[12px] border border-border bg-muted/50 px-4 py-2 text-sm font-medium text-foreground hover:bg-muted transition-colors touch-manipulation disabled:opacity-50 inline-flex items-center gap-1.5"
                            >
                              <Plus className="h-4 w-4 text-muted-foreground" />
                              Add more
                            </button>
                          )}
                        </div>
                      </div>
                      <div className="flex flex-col border-b border-border">
                        <LocationPickerTrigger
                          options={TURO_BACKGROUND_OPTIONS}
                          selected={background}
                          onSelect={handleBackgroundSelect}
                          className="rounded-none border-b border-border px-4 py-4"
                        />
                        <LightingPickerTrigger
                          options={TURO_LIGHTING_OPTIONS}
                          selected={lighting}
                          onSelect={handleLightingSelect}
                          className="rounded-none px-4 py-4"
                        />
                      </div>
                    </div>
                    <div className="flex-shrink-0 px-4 py-4 border-t border-border">
                      {!canGenerate && (
                        <div className="mb-4">
                          <OutOfPhotosNotice remainingPhotos={remainingPhotos} />
                        </div>
                      )}
                      {showLowInputQualityNotice && (
                        <div className="mb-4">
                          <LowInputQualityNotice />
                        </div>
                      )}
                      <StepMake
                        photoCount={photos.length}
                        onMakePro={processAll}
                        onViewResults={undefined}
                        processing={processing}
                        uploading={uploading}
                        disabledReason={generationDisabledReason}
                        disabledReasonDisplay={generationDisabledReasonDisplay}
                        allDone={allDone}
                        hasAnyEnhanced={hasAnyEnhanced}
                        fullWidth
                      />
                    </div>
                  </div>
                </div>
            </div>
          </>
        ) : view === "loading" || view === "results" ? (
          <div className="flex flex-1 flex-col min-h-0">
            <div className={cn(
              "flex-1 min-h-0 flex flex-col min-w-0",
              processing && !photos.some((p) => p.enhanced)
                ? "p-0 overflow-y-auto scrollbar-hide"
                : "overflow-hidden p-0"
            )}>
              <ResultsSection
                photos={photos}
                processingIndices={processingIndices}
                processing={processing}
                processingStartTime={processingStartTime}
                error={error}
                onStop={stopProcessing}
                onDownload={downloadAll}
                downloading={downloading}
                locationLabel={getResolvedLocationDisplayLabel(background, resolvedSessionBackground)}
                lightingLabel={
                  resolvedSessionLighting
                    ? getLightingDisplayLabel(resolvedSessionLighting)
                    : "Keep same"
                }
                onShare={handleShare}
                title={displayTitle}
                onEditTitle={openEditTitle}
                onClose={
                  (() => {
                    const s = toolHeader?.headerState;
                    return s && "onClose" in s ? () => (s as { onClose: () => void }).onClose() : undefined;
                  })()
                }
              />
            </div>
          </div>
        ) : null}
      </div>
      <Dialog
        open={Boolean(manualIdentityPrompt)}
        onOpenChange={(open) => {
          if (open) return;
          if (manualIdentityPrompt) {
            setHasAcknowledgedImproveIdentityCheck(true);
          }
          if (manualIdentityPrompt?.photoUrl && !manualIdentityPrompt.applyToAllPhotos) {
            dismissedIdentityPromptUrlsRef.current.add(manualIdentityPrompt.photoUrl);
          }
          setManualIdentityPrompt(null);
          setManualIdentityError(null);
        }}
      >
        <DialogContent className="w-[calc(100vw-2rem)] max-w-md" showCloseButton={false}>
          <DialogHeader>
            <DialogTitle>{manualIdentityPrompt?.applyToAllPhotos ? "Update vehicle identity" : "Confirm car identity"}</DialogTitle>
            <DialogDescription>
              {manualIdentityPrompt?.reason ??
                "We couldn't recognize this car confidently. Tell us the make, model, and year so we can edit the right vehicle."}
            </DialogDescription>
          </DialogHeader>
          <div className="flex flex-col gap-3">
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-medium text-muted-foreground" htmlFor="manual-car-make">
                Make
              </label>
              <Input
                id="manual-car-make"
                value={manualIdentityPrompt?.make ?? ""}
                onChange={(e) => {
                  const value = e.target.value;
                  setManualIdentityPrompt((current) =>
                    current
                      ? {
                          ...current,
                          make: value,
                        }
                      : current
                  );
                }}
                placeholder="Ferrari"
                className="font-medium text-foreground placeholder:text-muted-foreground/50"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-medium text-muted-foreground" htmlFor="manual-car-model">
                  Model
                </label>
                <Input
                  id="manual-car-model"
                  value={manualIdentityPrompt?.model ?? ""}
                  onChange={(e) => {
                    const value = e.target.value;
                    setManualIdentityPrompt((current) =>
                      current
                        ? {
                            ...current,
                            model: value,
                          }
                        : current
                    );
                  }}
                  placeholder="296 GTB"
                  className="font-medium text-foreground placeholder:text-muted-foreground/50"
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-medium text-muted-foreground" htmlFor="manual-car-trim">
                  Trim
                </label>
                <Input
                  id="manual-car-trim"
                  value={manualIdentityPrompt?.trim ?? ""}
                  onChange={(e) => {
                    const value = e.target.value;
                    setManualIdentityPrompt((current) =>
                      current
                        ? {
                            ...current,
                            trim: value,
                          }
                        : current
                    );
                  }}
                  placeholder="Trim / Variant"
                  className="font-medium text-foreground placeholder:text-muted-foreground/50"
                />
              </div>
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-medium text-muted-foreground" htmlFor="manual-car-year">
                Year
              </label>
              <Input
                id="manual-car-year"
                inputMode="numeric"
                value={manualIdentityPrompt?.year ?? ""}
                onChange={(e) => {
                  const value = e.target.value;
                  setManualIdentityPrompt((current) =>
                    current
                      ? {
                          ...current,
                          year: value,
                        }
                      : current
                  );
                }}
                placeholder="2024"
                className="font-medium text-foreground placeholder:text-muted-foreground/50"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-medium text-muted-foreground" htmlFor="manual-car-color">
                  Exterior color
                </label>
                <Input
                  id="manual-car-color"
                  value={manualIdentityPrompt?.color ?? ""}
                  onChange={(e) => {
                    const value = e.target.value;
                    setManualIdentityPrompt((current) =>
                      current
                        ? {
                            ...current,
                            color: value,
                          }
                        : current
                    );
                  }}
                  placeholder="Stealth Gray"
                  className="font-medium text-foreground placeholder:text-muted-foreground/50"
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-medium text-muted-foreground" htmlFor="manual-car-interior-color">
                  Interior color
                </label>
                <Input
                  id="manual-car-interior-color"
                  value={manualIdentityPrompt?.interiorColor ?? ""}
                  onChange={(e) => {
                    const value = e.target.value;
                    setManualIdentityPrompt((current) =>
                      current
                        ? {
                            ...current,
                            interiorColor: value,
                          }
                        : current
                    );
                  }}
                  placeholder="Black"
                  className="font-medium text-foreground placeholder:text-muted-foreground/50"
                />
              </div>
            </div>
            {manualIdentityError ? (
              <p className="text-sm text-destructive">{manualIdentityError}</p>
            ) : null}
          </div>
          <DialogFooter>
            <Button onClick={saveManualIdentity}>Save</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <ShareModal
        open={shareModalOpen}
        onOpenChange={(open) => {
          if (!open) {
            setShareModalOpen(false);
            setShareUrl(null);
          }
        }}
        shareUrl={shareUrl}
      />
    </div>
  );
}
