"use client";

import { useState, useCallback, useMemo, useRef, useEffect } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useUser } from "@clerk/nextjs";

type PreparedUpload = {
  publicUrl: string;
};

const UPLOAD_IMAGE_EXTS = new Set(["jpg", "jpeg", "png", "webp", "avif", "heic", "heif"]);
const SERVER_UPLOAD_TARGET_FILE_BYTES = 4 * 1024 * 1024;
const SERVER_UPLOAD_MAX_DIMENSION = 2500;
const SERVER_UPLOAD_QUALITY_STEPS = [0.86, 0.8, 0.74, 0.68] as const;
const SERVER_UPLOAD_SCALE_STEPS = [1, 0.9, 0.8, 0.72] as const;
/** Wall-clock progress hint while /api/detect-car runs (caps at 99% until completion). */
const CAR_ANALYSIS_PROGRESS_MS = 10_000;
const DETECT_CAR_QUICK_TIMEOUT_MS = 30_000;
const DETECT_CAR_FULL_TIMEOUT_MS = 75_000;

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

  const formData = new FormData();
  for (const file of preparedFiles) {
    formData.append("files", file, file.name);
  }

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
  return uploads.map((upload) => upload.publicUrl);
}
import {
  Loader2,
  Plus,
  Pencil,
  Trash2,
  ImagePlus,
  ChevronLeft,
  ChevronRight,
  RotateCw,
} from "lucide-react";
import {
  applyUserConfirmedIdentityToAnalysis,
  deriveInputQualityAssessment,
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
import {
  ACTIVE_CREATE_SET_COOKIE,
  shouldFetchPhotoSetRestore,
  shouldFetchPhotoSetResume,
  writeActiveCreateSetCookie,
  type PhotoSetResumeSeed,
} from "@/lib/photo-set-resume";
import { sessionPath } from "@/lib/session-url";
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
import { Input } from "@/components/ui/input";
import { ShareModal } from "@/components/share-modal";
import {
  getLocationCatalogEntry,
  getResolvedLocationDisplayLabel,
  isSelectableLocationId,
  type LocationSelectionMeta,
} from "@/lib/location-catalog";

const TURO_MIN_PHOTOS = 12;
const MAX_PHOTOS = 15;
const MAX_UPLOAD_FILE_BYTES = 10 * 1024 * 1024;
const PREVIEW_WIDTH = 2500;
const PREVIEW_HEIGHT = 1500;
const TURO_OUT_WIDTH = 5000;
const TURO_OUT_HEIGHT = 3354;
const MAX_CONCURRENT_ENHANCE = 1;
const GENERIC_GENERATION_ERROR =
  "We couldn't process this photo right now. Please try again.";
const GENERIC_INPUT_ERROR =
  "We couldn't process this photo. Try a different image or try again.";
const ACTIVE_CREATE_SET_ID_KEY = ACTIVE_CREATE_SET_COOKIE;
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

type InitialEditSelection = {
  background: string | null;
  lighting: string | null;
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

/** Fresh sessions default to Keep same so Improve is ready without picking steps first. */
function getInitialCreateEditSelection(): InitialEditSelection {
  const last = getLastEditSelection();
  if (last) return last;
  return {
    background: KEEP_BACKGROUND_ID,
    lighting: KEEP_LIGHTING_ID,
    locationSelectionMeta: createDefaultLocationSelectionMeta("manual"),
  };
}

function saveLastEditSelection(selection: LastEditSelection) {
  try {
    localStorage.setItem(LAST_EDIT_SELECTION_KEY, JSON.stringify(selection));
  } catch {
    // ignore localStorage full/disabled
  }
}

function maybeSaveLastEditSelection(
  background: string | null,
  lighting: string | null,
  locationSelectionMeta: LocationSelectionMeta
) {
  if (!isEditSelectionComplete(background, lighting) || !background) return;
  // Transparent PNG does not use lighting; persist a keep placeholder for the stored shape.
  const lightingToSave = isTransparentBackgroundId(background)
    ? KEEP_LIGHTING_ID
    : lighting;
  if (!lightingToSave) return;
  saveLastEditSelection({ background, lighting: lightingToSave, locationSelectionMeta });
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

function DesktopHeaderIconButton({
  label,
  onClick,
  disabled,
  className,
  children,
}: {
  label: string;
  onClick?: () => void;
  disabled?: boolean;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      className={cn(
        "group relative z-10 inline-flex h-10 shrink-0 items-center justify-center gap-1.5 text-foreground transition-opacity hover:opacity-70 disabled:opacity-40",
        !className?.includes("w-") && "w-10",
        className
      )}
    >
      {children}
      <span
        role="tooltip"
        className="pointer-events-none absolute left-1/2 top-full z-30 mt-1.5 -translate-x-1/2 whitespace-nowrap rounded-md bg-foreground px-2 py-1 text-[11px] font-medium text-background opacity-0 shadow-sm transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100"
      >
        {label}
      </span>
    </button>
  );
}

function DesktopEditorStage({
  children,
  title,
  onBack,
  onEditTitle,
  editTitleDisabled,
  onPrev,
  onNext,
  showPrev,
  showNext,
}: {
  children: React.ReactNode;
  title?: string | null;
  onBack?: () => void;
  onEditTitle?: () => void;
  editTitleDisabled?: boolean;
  onPrev?: () => void;
  onNext?: () => void;
  showPrev?: boolean;
  showNext?: boolean;
}) {
  const navButtonClassName =
    "flex h-10 w-10 items-center justify-center rounded-full border border-black/10 bg-background/90 text-foreground shadow-sm backdrop-blur transition-colors hover:bg-background";

  return (
    <div className="flex h-full min-h-0 w-full flex-1 flex-col bg-[#F6F5F1]">
      <div className="relative flex shrink-0 items-center gap-3 px-4 py-3">
        {onBack ? (
          <DesktopHeaderIconButton label="Home" onClick={onBack} className="w-auto px-1">
            <ChevronLeft className="h-5 w-5" />
          </DesktopHeaderIconButton>
        ) : (
          <div className="relative z-10 h-10 w-10 shrink-0" aria-hidden />
        )}
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center px-16">
          <div className="pointer-events-auto flex min-w-0 max-w-full items-center justify-center gap-1.5">
            <p className="truncate text-sm font-medium text-foreground">{title?.trim() || "Untitled"}</p>
            {onEditTitle ? (
              <button
                type="button"
                onClick={onEditTitle}
                disabled={editTitleDisabled}
                className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-foreground transition-opacity hover:opacity-70 disabled:opacity-60"
                aria-label="Edit vehicle details"
              >
                <Pencil className="h-4 w-4" />
              </button>
            ) : null}
          </div>
        </div>
        <div className="relative z-10 ml-auto h-10 w-10 shrink-0" aria-hidden />
      </div>

      {/* Fixed side rails keep the photo centered whether prev/next are active */}
      <div className="grid min-h-0 flex-1 grid-cols-[2.5rem_minmax(0,1fr)_2.5rem] items-stretch gap-4 p-4">
        <div className="flex items-center justify-center">
          {showPrev && onPrev ? (
            <button
              type="button"
              onClick={onPrev}
              className={navButtonClassName}
              aria-label="Previous photo"
              title="Previous photo"
            >
              <ChevronLeft className="h-6 w-6" />
            </button>
          ) : (
            <div className="h-10 w-10" aria-hidden />
          )}
        </div>

        <div className="flex min-h-0 min-w-0 items-center justify-center">{children}</div>

        <div className="flex items-center justify-center">
          {showNext && onNext ? (
            <button
              type="button"
              onClick={onNext}
              className={navButtonClassName}
              aria-label="Next photo"
              title="Next photo"
            >
              <ChevronRight className="h-6 w-6" />
            </button>
          ) : (
            <div className="h-10 w-10" aria-hidden />
          )}
        </div>
      </div>
    </div>
  );
}

function DesktopEditorPhotoFrame({
  children,
  footer,
}: {
  children: React.ReactNode;
  footer?: React.ReactNode;
}) {
  return (
    <div className="flex h-full min-h-0 w-full flex-col">
      <div className="relative min-h-0 flex-1">
        <div className="absolute inset-0 flex items-center justify-center overflow-hidden">
          {children}
        </div>
      </div>
      {footer ? <div className="flex shrink-0 justify-center py-4">{footer}</div> : null}
    </div>
  );
}

function OutOfPhotosNotice({ remainingPhotos }: { remainingPhotos: number }) {
  useEffect(() => {
    trackCreditsBlocked({ remaining_photos: remainingPhotos });
  }, [remainingPhotos]);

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

import {
  getLightingDisplayLabel,
  KEEP_BACKGROUND_ID,
  KEEP_LIGHTING_ID,
  TURO_BACKGROUND_OPTIONS,
  TURO_LIGHTING_OPTIONS,
} from "@/lib/create-options";
import {
  getResizePreset,
  type ResizePresetId,
} from "@/lib/resize-presets";
import {
  getEditSelectionIncompleteReason,
  isColorBackgroundId,
  isEditSelectionComplete,
  isStudioBackgroundId,
  isTransparentBackgroundId,
} from "@/lib/background-modes";
import {
  DEFAULT_ENHANCE_MODE,
  type EnhanceModeId,
} from "@/lib/enhance-modes";
import { HomeDashboardClient } from "@/components/home-dashboard-client";
import {
  getHomeWorkflowSelection,
  parseHomeWorkflowPreset,
  type HomeWorkflowSlug,
} from "@/lib/home-workflow-catalog";
import {
  getHomeToolEditSelection,
  parseHomeToolSlug,
  type HomeToolSlug,
} from "@/lib/home-tool-catalog";
import {
  DeferredLightingPickerTrigger,
  DeferredLocationPickerTrigger,
  DeferredStepMake,
  DeferredEnhanceCleanupToggle,
} from "@/components/deferred-edit-controls";
import { resolveNextEditImageUrl, type ContinueEditInput } from "@/lib/continue-edit";
import { DeferredResultsSection } from "@/components/deferred-results-section";
import { ContainedMediaFrame } from "@/components/contained-media-frame";
import { MobileAdaptivePhotoStage } from "@/components/mobile-adaptive-photo-stage";
import { toUserFacingJobError } from "@/lib/user-facing-job-error";
import {
  trackCreditsBlocked,
  trackContinueEditStarted,
  trackEnhanceFailed,
  trackEnhanceStarted,
  trackEnhanceSucceeded,
  trackResultDownloaded,
  trackUploadFailed,
  trackUploadStarted,
  trackUploadSucceeded,
} from "@/lib/datadog-product";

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
  inputs?: { background?: string | null; lighting?: string | null } | null;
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
  writeActiveCreateSetCookie(id);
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
  // Portrait uploads are allowed — generation still outputs listing-friendly framing.
  if (!isPortrait && (width < 5000 || height < 3000)) w.push(`${width}×${height}`);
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
  const currentYear = new Date().getFullYear();
  return year >= 1886 && year <= currentYear + 1 ? year : null;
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
  hasPaidEntitlement = false,
  resumeSetId = null,
  initialResume = null,
}: {
  createOnly?: boolean;
  remainingPhotos?: number;
  canGenerate?: boolean;
  hasPaidEntitlement?: boolean;
  resumeSetId?: string | null;
  initialResume?: PhotoSetResumeSeed | null;
} = {}) {
  const router = useRouter();
  const { user } = useUser();
  const addPhotos = useAddPhotos();
  const addPhotosRef = useRef(addPhotos);
  addPhotosRef.current = addPhotos;
  const toolHeader = useToolHeader();
  const initialEditSelection = useMemo(() => getInitialCreateEditSelection(), []);
  const [photos, setPhotos] = useState<UploadedPhoto[]>([]);
  const [view, setView] = useState<CreateView>(resumeSetId ? "loading" : createOnly ? "edition" : "home");
  const [resumeLoading, setResumeLoading] = useState(Boolean(resumeSetId));
  const [detectingCar, setDetectingCar] = useState(false);
  const detectingCarInFlightRef = useRef(0);
  const detectingCarEpochRef = useRef(0);
  const [carAnalysisProgressPercent, setCarAnalysisProgressPercent] = useState(0);
  const [background, setBackground] = useState(initialEditSelection.background);
  const [locationSelectionMeta, setLocationSelectionMeta] = useState<LocationSelectionMeta>(
    initialEditSelection.locationSelectionMeta
  );
  const [lighting, setLighting] = useState(initialEditSelection.lighting);
  const [enhanceMode, setEnhanceMode] = useState<EnhanceModeId | null>(DEFAULT_ENHANCE_MODE);
  const [uploading, setUploading] = useState(false);
  const [rotatingIndexes, setRotatingIndexes] = useState<Set<number>>(() => new Set());
  const rotatingIndexesRef = useRef<Set<number>>(new Set());
  const rotateQueueRef = useRef<Map<number, number>>(new Map());
  const [processing, setProcessing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [manualIdentityPrompt, setManualIdentityPrompt] = useState<ManualIdentityPromptState | null>(null);
  const [manualIdentityError, setManualIdentityError] = useState<string | null>(null);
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
  const persistLatestRef = useRef<{ items: UploadedPhoto[]; title?: string } | null>(null);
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
  const applyContinueEditInputsRef = useRef<(inputs: ContinueEditInput[]) => void>(() => {});
  const [processingIndices, setProcessingIndices] = useState<number[]>([]);
  const [processingStartTime, setProcessingStartTime] = useState<number | null>(null);
  const [resolvedSessionSceneState, setResolvedSessionSceneState] = useState<ResolvedSessionScene | null>(null);
  const viewRef = useRef<CreateView>(resumeSetId ? "loading" : createOnly ? "edition" : "home");
  const dismissedIdentityPromptUrlsRef = useRef(new Set<string>());
  const canonicalAnchorUrlsRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    if (resumeSetId) return;
    if (initialResume?.set?.id) return;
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
    detectingCarEpochRef.current += 1;
    detectingCarInFlightRef.current = 0;
    setPhotos([]);
    setView("home");
    setDetectingCar(false);
    const initial = getInitialCreateEditSelection();
    setBackground(initial.background);
    setLocationSelectionMeta(initial.locationSelectionMeta);
    setLighting(initial.lighting);
    setEnhanceMode(DEFAULT_ENHANCE_MODE);
    setUploading(false);
    setRotatingIndexes(new Set());
    rotatingIndexesRef.current.clear();
    rotateQueueRef.current.clear();
    setProcessing(false);
    setSaving(false);
    setDownloading(false);
    setError(null);
    setManualIdentityPrompt(null);
    setManualIdentityError(null);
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

  const beginDetectingCar = useCallback(() => {
    detectingCarInFlightRef.current += 1;
    setDetectingCar(true);
    return detectingCarEpochRef.current;
  }, []);

  const endDetectingCar = useCallback((epoch: number) => {
    // Ignore stale finally blocks after Stop/reset invalidated the epoch.
    if (epoch !== detectingCarEpochRef.current) return;
    detectingCarInFlightRef.current = Math.max(0, detectingCarInFlightRef.current - 1);
    if (detectingCarInFlightRef.current === 0) {
      setDetectingCar(false);
    }
  }, []);

  useEffect(() => {
    if (!detectingCar) {
      setCarAnalysisProgressPercent(0);
      return;
    }
    const started = Date.now();
    const tick = () => {
      const elapsed = Date.now() - started;
      setCarAnalysisProgressPercent(
        Math.min(99, Math.floor((elapsed / CAR_ANALYSIS_PROGRESS_MS) * 100))
      );
    };
    tick();
    const id = window.setInterval(tick, 250);
    return () => clearInterval(id);
  }, [detectingCar]);

  useEffect(() => {
    if (didHydrateActiveCreateSessionRef.current) return;
    if (handledPendingSelectionRef.current) return;
    if (resumeSetId) return;
    if (addPhotosRef.current?.peekPendingSelection()?.files.length) return;
    if (addPhotosRef.current?.peekPendingContinueEdit()?.length) return;

    let cancelled = false;

    const restoreActiveCreateSession = async () => {
      const storedSetId = getStoredActiveCreateSetId() ?? (initialResume?.set?.id as string | undefined) ?? null;
      if (!storedSetId) {
        didHydrateActiveCreateSessionRef.current = true;
        return;
      }

      logCreateFlowEvent("restore_requested", { storedSetId, seeded: !shouldFetchPhotoSetRestore(storedSetId, initialResume) });

      try {
        let data: { set?: PersistedPhotoSet; jobs?: PersistedPhotoJob[] };
        if (!shouldFetchPhotoSetRestore(storedSetId, initialResume) && initialResume?.set) {
          data = {
            set: initialResume.set as PersistedPhotoSet,
            jobs: (initialResume.jobs as PersistedPhotoJob[] | undefined) ?? [],
          };
        } else {
          const res = await fetch(`/api/photo-sets/${storedSetId}`, { cache: "no-store" });
          if (!res.ok) {
            logCreateFlowEvent("restore_cleared_missing_set", {
              storedSetId,
              reason: "photo_set_fetch_failed",
            });
            setStoredActiveCreateSetId(null);
            return;
          }
          data = (await res.json()) as { set?: PersistedPhotoSet; jobs?: PersistedPhotoJob[] };
        }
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
          alreadyHasLiveDraft ||
          handledPendingSelectionRef.current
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
        const hydratedBackground =
          set.background_preset === "auto" ? KEEP_BACKGROUND_ID : (set.background_preset ?? KEEP_BACKGROUND_ID);
        setBackground(hydratedBackground);
        setEnhanceMode(
          hydratedBackground === KEEP_BACKGROUND_ID ? DEFAULT_ENHANCE_MODE : null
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
        addPhotosRef.current?.setDraftOrigin("home");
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
        setStoredActiveCreateSetId(storedSetId);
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
  }, [resumeSetId]);

  // Resume once per set id. Do not depend on `addPhotos`: that object changes
  // whenever draftStage changes, which used to refetch this session forever.
  useEffect(() => {
    if (!resumeSetId) return;
    let cancelled = false;

    const resumeHistorySet = async () => {
      handledPendingSelectionRef.current = true;
      addPhotosRef.current?.setDraftOrigin("history");
      logCreateFlowEvent("resume_set_requested", {
        resumeSetId,
        seeded: !shouldFetchPhotoSetResume(resumeSetId, initialResume),
      });
      try {
        let data: { set?: PersistedPhotoSet; jobs?: PersistedPhotoJob[] };
        if (typeof initialResume?.error === "string" && initialResume.error.trim() && !initialResume.set) {
          setError(initialResume.error);
          return;
        }
        if (!shouldFetchPhotoSetResume(resumeSetId, initialResume) && initialResume?.set) {
          data = {
            set: initialResume.set as PersistedPhotoSet,
            jobs: (initialResume.jobs as PersistedPhotoJob[] | undefined) ?? [],
          };
        } else {
          const res = await fetch(`/api/photo-sets/${resumeSetId}`, { cache: "no-store" });
          if (!res.ok) {
            setError("Could not load this session.");
            return;
          }
          data = (await res.json()) as { set?: PersistedPhotoSet; jobs?: PersistedPhotoJob[] };
        }
        const set = data.set;
        if (!set || cancelled) return;

        const entries = set.photos_json ?? [];
        const restoredPhotos: UploadedPhoto[] = set.original_urls.map((originalUrl, index) => {
          const entry = entries[index];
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
            falStatus: entry?.fal_status ?? undefined,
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
        if (cancelled) return;

        activeSetIdRef.current = set.id;
        serverManagedQueueRef.current = Array.isArray(data.jobs) && data.jobs.length > 0;
        photosRef.current = hydratedPhotos;
        setPhotos(hydratedPhotos);
        canonicalAnchorUrlsRef.current = new Set(
          hydratedPhotos.filter((p) => !p.uploading).map((p) => p.url)
        );
        const hydratedBackground =
          set.background_preset === "auto" ? KEEP_BACKGROUND_ID : (set.background_preset ?? KEEP_BACKGROUND_ID);
        setBackground(hydratedBackground);
        setEnhanceMode(hydratedBackground === KEEP_BACKGROUND_ID ? DEFAULT_ENHANCE_MODE : null);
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
        const firstLighting =
          entries.find((entry) => entry?.inputs?.lighting)?.inputs?.lighting ??
          entries.find((entry) => entry?.set_context?.resolved_scene?.lighting)?.set_context
            ?.resolved_scene?.lighting;
        if (typeof firstLighting === "string" && firstLighting.trim()) {
          setLighting(firstLighting);
        }
        if (set.title) setCustomSessionTitle(set.title);
        const hasEnhanced = hydratedPhotos.some((photo) => photo.enhanced);
        const hasProcessing = hydratedPhotos.some((photo) => photo.pending || photo.queued);
        setProcessing(hasProcessing);
        setView(hasEnhanced ? "results" : hasProcessing ? "loading" : "edition");
        addPhotosRef.current?.setDraftStage(
          hasProcessing ? "processing" : hasEnhanced ? "results" : "editing"
        );
        didHydrateActiveCreateSessionRef.current = true;
      } catch {
        if (!cancelled) setError("Could not load this session.");
      } finally {
        if (!cancelled) setResumeLoading(false);
      }
    };

    void resumeHistorySet();
    return () => {
      cancelled = true;
    };
  }, [resumeSetId]);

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
    if (resumeLoading) return;

    const nextStage =
      processing ? "processing" :
      uploading ? "uploading" :
      view === "results" ? "results" :
      view === "edition" || photos.length > 0 ? "editing" :
      "idle";

    if (addPhotos.draftStage !== nextStage) {
      addPhotos.setDraftStage(nextStage);
    }
  }, [addPhotos, photos.length, processing, resumeLoading, uploading, view]);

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
    if (!createOnly && !resumeSetId && photos.length === 0 && view !== "home" && addPhotos?.draftStage === "idle") {
      setView("home");
    }
  }, [addPhotos?.draftStage, createOnly, photos.length, resumeSetId, view]);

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
    (_photo: UploadedPhoto, _analysis?: PhotoAnalysis | null) => background ?? KEEP_BACKGROUND_ID,
    [background]
  );
  const resolveLightingForPhoto = useCallback(
    (_photo: UploadedPhoto, _analysis?: PhotoAnalysis | null) =>
      lighting ?? (isTransparentBackgroundId(background) ? KEEP_LIGHTING_ID : KEEP_LIGHTING_ID),
    [background, lighting]
  );
  const handleBackgroundSelect = useCallback((id: string, meta?: LocationSelectionMeta) => {
    const nextMeta = meta ?? createDefaultLocationSelectionMeta("manual");
    setBackground(id);
    setLocationSelectionMeta(nextMeta);
    // Transparent PNG is cutout-only — lighting is not applied, so clear any prior pick.
    const nextLighting = isTransparentBackgroundId(id) ? null : lighting;
    if (isTransparentBackgroundId(id)) {
      setLighting(null);
    }
    maybeSaveLastEditSelection(id, nextLighting, nextMeta);
  }, [lighting]);

  const handleLightingSelect = useCallback(
    (id: string) => {
      setLighting(id);
      maybeSaveLastEditSelection(background, id, locationSelectionMeta);
    },
    [background, locationSelectionMeta]
  );

  const applyHomeWorkflowSelection = useCallback((slug: HomeWorkflowSlug) => {
    const selection = getHomeWorkflowSelection(slug);
    setEnhanceMode(
      selection.background === KEEP_BACKGROUND_ID ? DEFAULT_ENHANCE_MODE : null
    );
    setBackground(selection.background);
    setLighting(selection.lighting);
    setLocationSelectionMeta(selection.locationSelectionMeta);
    saveLastEditSelection(selection);
  }, []);

  const applyHomeToolSelection = useCallback((slug: HomeToolSlug) => {
    const selection = getHomeToolEditSelection(slug);
    if (!selection) return;
    const matchedEnhance =
      slug === "photo-enhancer" || slug === "image-brightener" || slug === "car-photo-beautifier"
        ? (slug as EnhanceModeId)
        : null;
    setEnhanceMode(matchedEnhance);
    setBackground(selection.background);
    // Deep links set a starting lighting only when the tool is not a secondary enhance polish
    // and not a transparent cutout (lighting is unused there).
    if (isTransparentBackgroundId(selection.background)) {
      setLighting(null);
    } else if (!matchedEnhance) {
      setLighting(selection.lighting);
    } else if (!lighting) {
      setLighting(KEEP_LIGHTING_ID);
    }
    setLocationSelectionMeta(selection.locationSelectionMeta);
    saveLastEditSelection({
      background: selection.background,
      lighting: matchedEnhance
        ? lighting ?? KEEP_LIGHTING_ID
        : isTransparentBackgroundId(selection.background)
          ? KEEP_LIGHTING_ID
          : selection.lighting,
      locationSelectionMeta: selection.locationSelectionMeta,
    });
  }, [lighting]);

  const searchParams = useSearchParams();
  const presetAppliedRef = useRef(false);
  useEffect(() => {
    if (presetAppliedRef.current) return;
    const toolRaw = searchParams.get("tool");
    const toolSlug = parseHomeToolSlug(toolRaw);
    if (toolSlug) {
      presetAppliedRef.current = true;
      applyHomeToolSelection(toolSlug);
      return;
    }
    const raw = searchParams.get("preset");
    if (!raw) return;
    const slug = parseHomeWorkflowPreset(raw);
    if (!slug) return;
    presetAppliedRef.current = true;
    applyHomeWorkflowSelection(slug);
  }, [searchParams, applyHomeWorkflowSelection, applyHomeToolSelection]);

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
      // Once we have a usable identity, allow Improve while full analysis finishes in the background.
      if (!detectingCar || items.length === 0 || provisionalTitle) return null;
      return items.length === 1 ? "Identifying your car..." : "Identifying your photos...";
    },
    [detectingCar]
  );

  const applyDetectedAnalysisToPhoto = useCallback(
    (
      photoUrl: string,
      analysis: PhotoAnalysis,
      fallbackMeta?: { width?: number; height?: number; warnings?: string[] },
      options?: { correctedImageUrl?: string | null }
    ) => {
      const nextUrl = options?.correctedImageUrl?.trim() || photoUrl;
      const orientationWarning = analysis.riskFlags.some((flag) =>
        /content_orientation_auto_corrected/i.test(flag)
      )
        ? "Rotated upright"
        : analysis.riskFlags.some((flag) => /sideways_content|content_orientation_unresolved/i.test(flag))
          ? "Looks rotated — re-upload upright"
          : null;
      setPhotos((prev) =>
        prev.map((photo) =>
          photo.url === photoUrl
            ? {
                ...photo,
                url: nextUrl,
                analysis,
                warnings: orientationWarning
                  ? Array.from(
                      new Set([
                        ...(photo.warnings?.length ? photo.warnings : fallbackMeta?.warnings ?? []),
                        orientationWarning,
                      ])
                    )
                  : photo.warnings?.length
                    ? photo.warnings
                    : fallbackMeta?.warnings,
                inputQuality: deriveInputQualityAssessment(analysis, {
                  width: photo.width ?? fallbackMeta?.width,
                  height: photo.height ?? fallbackMeta?.height,
                  warnings: orientationWarning
                    ? Array.from(
                        new Set([
                          ...(photo.warnings?.length ? photo.warnings : fallbackMeta?.warnings ?? []),
                          orientationWarning,
                        ])
                      )
                    : photo.warnings?.length
                      ? photo.warnings
                      : fallbackMeta?.warnings,
                }),
              }
            : photo
        )
      );
      return nextUrl;
    },
    []
  );

  const requestPhotoAnalysisBatch = useCallback(
    async (photoUrls: string[], analysisMode: "quick" | "full") => {
      const urls = photoUrls.filter((url) => url.trim().length > 0);
      if (!urls.length) return [];
      const controller = new AbortController();
      const perPhotoMs = analysisMode === "quick" ? DETECT_CAR_QUICK_TIMEOUT_MS : DETECT_CAR_FULL_TIMEOUT_MS;
      const timeoutMs = Math.min(
        perPhotoMs + Math.max(0, urls.length - 1) * 10_000,
        analysisMode === "quick" ? 90_000 : 180_000
      );
      const timeoutId = window.setTimeout(() => controller.abort(), timeoutMs);
      try {
        const detRes = await fetch("/api/detect-car", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ imageUrls: urls, analysisMode }),
          signal: controller.signal,
        });
        if (!detRes.ok) return urls.map((url) => ({ url, analysis: null, correctedImageUrl: null }));
        const { analyses, correctedImageUrls } = (await detRes.json()) as {
          analyses?: PhotoAnalysis[];
          correctedImageUrls?: Array<string | null>;
        };
        return urls.map((url, index) => ({
          url,
          analysis: analyses?.[index] ?? null,
          correctedImageUrl: correctedImageUrls?.[index] ?? null,
        }));
      } catch {
        return urls.map((url) => ({ url, analysis: null, correctedImageUrl: null }));
      } finally {
        window.clearTimeout(timeoutId);
      }
    },
    []
  );

  const requestPhotoAnalysis = useCallback(
    async (photoUrl: string, analysisMode: "quick" | "full") => {
      const [result] = await requestPhotoAnalysisBatch([photoUrl], analysisMode);
      if (!result?.analysis) return null;
      return {
        analysis: result.analysis,
        correctedImageUrl: result.correctedImageUrl,
      };
    },
    [requestPhotoAnalysisBatch]
  );

  const preferStableIdentityAcrossPasses = useCallback(
    (quick: PhotoAnalysis | null, full: PhotoAnalysis): PhotoAnalysis => {
      if (!quick) return full;
      const quickMake = quick.make?.trim().toLowerCase() ?? "";
      const fullMake = full.make?.trim().toLowerCase() ?? "";
      const quickIsNonTesla =
        Boolean(quickMake) && quickMake !== "unknown" && quickMake !== "tesla" && quick.brandFamily !== "tesla";
      const fullIsTesla = full.brandFamily === "tesla" || fullMake === "tesla";
      const forcedCrossBrand = full.riskFlags.some((flag) =>
        /possible_tesla_cross_brand_conflict/i.test(flag)
      );
      const trunkShot =
        full.photoType === "trunk" ||
        full.sceneAndEditability?.sceneDomain === "trunk" ||
        quick.photoType === "trunk";

      if (quickIsNonTesla && fullIsTesla && (forcedCrossBrand || trunkShot)) {
        return normalizePhotoAnalysis({
          ...full,
          make: quick.make,
          model: quick.model !== "unknown" ? quick.model : full.model,
          modelLabel: quick.modelLabel ?? full.modelLabel,
          brandFamily: quick.brandFamily,
          carLabel: quick.carLabel ?? full.carLabel,
          yearGuess: quick.yearGuess ?? full.yearGuess,
          resolvedIdentity: quick.resolvedIdentity,
          rawIdentitySuggestions: quick.rawIdentitySuggestions ?? full.rawIdentitySuggestions,
          identityHypotheses: quick.identityHypotheses?.length
            ? quick.identityHypotheses
            : full.identityHypotheses,
          riskFlags: Array.from(
            new Set([...(full.riskFlags ?? []), "identity_kept_from_quick_pass"])
          ),
        });
      }
      return full;
    },
    []
  );

  const runPhotoAnalysisPipeline = useCallback(
    async (photoUrl: string, fallbackMeta?: { width?: number; height?: number; warnings?: string[] }) => {
      let latestAnalysis: PhotoAnalysis | null = null;
      let workingUrl = photoUrl;

      try {
        const quickResult = await requestPhotoAnalysis(workingUrl, "quick");
        if (quickResult?.analysis) {
          latestAnalysis = quickResult.analysis;
          workingUrl = applyDetectedAnalysisToPhoto(workingUrl, quickResult.analysis, fallbackMeta, {
            correctedImageUrl: quickResult.correctedImageUrl,
          });
        }
      } catch {
        /* ignore */
      }

      try {
        const fullResult = await requestPhotoAnalysis(workingUrl, "full");
        if (fullResult?.analysis) {
          const stableFull = preferStableIdentityAcrossPasses(latestAnalysis, fullResult.analysis);
          const mergedFullAnalysis = {
            ...stableFull,
            interiorColor: stableFull.interiorColor ?? latestAnalysis?.interiorColor ?? null,
          } satisfies PhotoAnalysis;
          latestAnalysis = mergedFullAnalysis;
          applyDetectedAnalysisToPhoto(workingUrl, mergedFullAnalysis, fallbackMeta, {
            correctedImageUrl: fullResult.correctedImageUrl,
          });
        }
      } catch {
        /* ignore */
      }

      return latestAnalysis;
    },
    [applyDetectedAnalysisToPhoto, preferStableIdentityAcrossPasses, requestPhotoAnalysis]
  );

  const runPhotoAnalysisPipelineBatch = useCallback(
    async (
      photos: Array<{ url: string; width?: number; height?: number; warnings?: string[] }>
    ) => {
      if (photos.length === 0) return;
      if (photos.length === 1) {
        const only = photos[0];
        if (only) await runPhotoAnalysisPipeline(only.url, only);
        return;
      }

      const fallbackByUrl = new Map(photos.map((photo) => [photo.url, photo]));
      let workingUrls = photos.map((photo) => photo.url);
      const latestByOriginal = new Map<string, PhotoAnalysis | null>();

      const quickResults = await requestPhotoAnalysisBatch(workingUrls, "quick");
      workingUrls = workingUrls.map((url, index) => {
        const result = quickResults[index];
        const originalUrl = photos[index]?.url ?? url;
        if (!result?.analysis) {
          latestByOriginal.set(originalUrl, null);
          return url;
        }
        latestByOriginal.set(originalUrl, result.analysis);
        return applyDetectedAnalysisToPhoto(url, result.analysis, fallbackByUrl.get(originalUrl), {
          correctedImageUrl: result.correctedImageUrl,
        });
      });

      const fullResults = await requestPhotoAnalysisBatch(workingUrls, "full");
      workingUrls.forEach((url, index) => {
        const result = fullResults[index];
        const originalUrl = photos[index]?.url ?? url;
        if (!result?.analysis) return;
        const latest = latestByOriginal.get(originalUrl) ?? null;
        const stableFull = preferStableIdentityAcrossPasses(latest, result.analysis);
        const mergedFullAnalysis = {
          ...stableFull,
          interiorColor: stableFull.interiorColor ?? latest?.interiorColor ?? null,
        } satisfies PhotoAnalysis;
        applyDetectedAnalysisToPhoto(url, mergedFullAnalysis, fallbackByUrl.get(originalUrl) ?? photos[index], {
          correctedImageUrl: result.correctedImageUrl,
        });
      });
    },
    [
      applyDetectedAnalysisToPhoto,
      preferStableIdentityAcrossPasses,
      requestPhotoAnalysisBatch,
      runPhotoAnalysisPipeline,
    ]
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
  const openEditTitle = useCallback(() => {
    if (detectingCar && !currentCarTitle) return;
    const sourcePhoto = photosRef.current[carouselIndex] ?? photosRef.current[0] ?? null;
    const sourceAnalysis = sourcePhoto ? resolvePhotoAnalysis(sourcePhoto) : null;
    openManualIdentityPrompt(sourcePhoto?.url ?? null, sourceAnalysis, {
      force: true,
      applyToAllPhotos: true,
      source: "edit_title",
      reason: "Update this car for the session. These details help us generate better results.",
    });
  }, [carouselIndex, currentCarTitle, detectingCar, openManualIdentityPrompt, resolvePhotoAnalysis]);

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
    const url = `${base}${sessionPath(setId)}`;
    setShareUrl(url);
    setShareModalOpen(true);
  }, [displayTitle]);

  // Sync tool header based on view (toolHeader excluded to avoid render loop)
  useEffect(() => {
    const setState = toolHeader?.setHeaderState;
    if (!setState) return;
    const handleClose = () => {
      if (resumeSetId) {
        router.push("/home");
        return;
      }
      setStoredActiveCreateSetId(null);
      setCustomSessionTitle(null);
      canonicalAnchorUrlsRef.current.clear();
      addPhotos?.clearDraft();
      setPhotos([]);
      setView("home");
      if (addPhotos?.draftOrigin === "history" || addPhotos?.draftOrigin === "garage") {
        router.push("/history");
        return;
      }
      router.push("/home");
    };

    if (view === "edition") {
      setState({
        type: "edition",
        title: displayTitle?.trim() || "Untitled",
        onClose: handleClose,
        onEditTitle: openEditTitle,
        editTitleDisabled: detectingCar && !currentCarTitle,
      });
      return () => setState({ type: "default" });
    }
    if (view === "loading") {
      setState({
        type: "loading",
        title: displayTitle?.trim() || "Untitled",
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
        title: displayTitle?.trim() || "Untitled",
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
        onShare: () => {
          void handleShare();
        },
      });
      return () => setState({ type: "default" });
    }
    setState({ type: "default" });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- toolHeader causes render loop if in deps
  }, [addPhotos, displayTitle, view, photos, photos.length, uploading, detectingCar, currentCarTitle, openEditTitle, handleShare, resumeSetId, router]);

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

  const rotatePhoto = useCallback(
    async (index: number, degrees: 90 | 180 | 270 = 90) => {
      const photo = photosRef.current[index];
      if (!photo?.url || photo.uploading) return;
      if (photo.url.startsWith("blob:")) {
        setError("Wait for the upload to finish, then rotate.");
        return;
      }

      // Queue extra clicks instead of blocking behind a fake upload overlay.
      if (rotatingIndexesRef.current.has(index)) {
        const queued = rotateQueueRef.current.get(index) ?? 0;
        rotateQueueRef.current.set(index, (queued + degrees) % 360);
        return;
      }

      setError(null);
      rotatingIndexesRef.current.add(index);
      setRotatingIndexes(new Set(rotatingIndexesRef.current));

      let currentUrl = photo.url;
      let width = photo.width;
      let height = photo.height;
      let remaining: number = degrees;

      try {
        while (remaining !== 0) {
          const normalized = ((remaining % 360) + 360) % 360;
          if (normalized === 0) break;
          const applyDegrees: 90 | 180 | 270 =
            normalized >= 270 ? 270 : normalized >= 180 ? 180 : 90;

          const res = await fetch("/api/rotate-image", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ imageUrl: currentUrl, degrees: applyDegrees }),
          });
          if (!res.ok) {
            const data = (await res.json().catch(() => ({}))) as { error?: string };
            throw new Error(data.error || "Could not rotate photo");
          }
          const { publicUrl } = (await res.json()) as { publicUrl?: string };
          if (!publicUrl) throw new Error("Could not rotate photo");

          const nextWidth =
            height && width ? (applyDegrees === 180 ? width : height) : width;
          const nextHeight =
            height && width ? (applyDegrees === 180 ? height : width) : height;

          if (canonicalAnchorUrlsRef.current.has(currentUrl)) {
            canonicalAnchorUrlsRef.current.delete(currentUrl);
            canonicalAnchorUrlsRef.current.add(publicUrl);
          }

          currentUrl = publicUrl;
          width = nextWidth;
          height = nextHeight;

          updatePhotoAt(index, (p) => ({
            ...p,
            url: publicUrl,
            enhanced: undefined,
            qa: undefined,
            outputQuality: undefined,
            betterThanInput: undefined,
            falRequestId: undefined,
            falStatus: undefined,
            error: undefined,
            warnings: Array.from(
              new Set([
                ...(p.warnings ?? []).filter((w) => !/rotated|Looks rotated/i.test(w)),
                "Rotated",
              ])
            ),
            width: nextWidth,
            height: nextHeight,
          }));

          remaining =
            (normalized - applyDegrees + (rotateQueueRef.current.get(index) ?? 0)) % 360;
          rotateQueueRef.current.delete(index);
        }

        // Background only — never block the next rotate on identifying.
        void runPhotoAnalysisPipeline(currentUrl, {
          width,
          height,
          warnings: ["Rotated"],
        }).catch(() => undefined);
      } catch (e) {
        rotateQueueRef.current.delete(index);
        setError(getUserFacingGenerationError(e, "Rotate failed"));
      } finally {
        rotatingIndexesRef.current.delete(index);
        setRotatingIndexes(new Set(rotatingIndexesRef.current));
      }
    },
    [runPhotoAnalysisPipeline, updatePhotoAt]
  );

  const renderPhotoOverlayActions = useCallback(
    (index: number, options?: { clearSelectionOnRemove?: boolean }) => {
      const isRotating = rotatingIndexes.has(index);
      return (
      <>
        <button
          type="button"
          data-photo-action
          onClick={(e) => {
            e.stopPropagation();
            replaceIndexRef.current = index;
            fileInputRef.current?.click();
          }}
          disabled={uploading || photosRef.current[index]?.uploading || isRotating}
          className="flex items-center gap-1.5 rounded-[12px] border-0 bg-white/90 px-3 py-2 text-sm font-medium text-foreground hover:bg-white shadow-lg"
        >
          <ImagePlus className="h-4 w-4" />
          Change
        </button>
        <button
          type="button"
          data-photo-action
          onClick={(e) => {
            e.stopPropagation();
            void rotatePhoto(index, 90);
          }}
          disabled={uploading || photosRef.current[index]?.uploading}
          className="flex items-center gap-1.5 rounded-[12px] border-0 bg-white/90 px-3 py-2 text-sm font-medium text-foreground hover:bg-white shadow-lg disabled:opacity-60"
          title="Rotate 90° clockwise"
        >
          {isRotating ? <Loader2 className="h-4 w-4 animate-spin" /> : <RotateCw className="h-4 w-4" />}
          {isRotating ? "Rotating…" : "Rotate"}
        </button>
        <button
          type="button"
          data-photo-action
          onClick={(e) => {
            e.stopPropagation();
            removePhoto(index);
            if (options?.clearSelectionOnRemove) {
              setSelectedPhotoIndex(null);
              setCompareIndex(null);
            }
          }}
          disabled={uploading || isRotating}
          className="flex items-center gap-1.5 rounded-[12px] border-0 bg-white/90 px-3 py-2 text-sm font-medium text-destructive hover:bg-white shadow-lg"
        >
          <Trash2 className="h-4 w-4" />
          Remove
        </button>
      </>
      );
    },
    [removePhoto, rotatePhoto, rotatingIndexes, uploading]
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
      trackUploadStarted({ photo_count: 1 });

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
        trackUploadSucceeded({ photo_count: 1 });

        if (placeholder.url.startsWith("blob:")) URL.revokeObjectURL(placeholder.url);

        updatePhotoAt(index, (p) => ({ ...p, url: uploadedUrl, uploading: false }));

        if (canonicalAnchorUrlsRef.current.has(oldPhoto.url)) {
          canonicalAnchorUrlsRef.current.delete(oldPhoto.url);
          canonicalAnchorUrlsRef.current.add(uploadedUrl);
        }

        if (compareIndex === index) setCompareIndex(null);

        void (async () => {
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
              warnings = v.warnings;
            }
          } catch { /* ignore */ }
          updatePhotoAt(index, (p) => ({ ...p, width, height, warnings }));
          const detectingEpoch = beginDetectingCar();
          try {
            await runPhotoAnalysisPipeline(photo.url, { width, height, warnings });
          } finally {
            endDetectingCar(detectingEpoch);
          }
          if (canonicalAnchorUrlsRef.current.size === 0) {
            const readyPhotos = photosRef.current.filter((p) => !p.uploading);
            if (readyPhotos.length > 0) {
              canonicalAnchorUrlsRef.current = new Set(readyPhotos.map((p) => p.url));
            }
          }
        })();
      } catch (e) {
        if (placeholder.url.startsWith("blob:")) URL.revokeObjectURL(placeholder.url);
        updatePhotoAt(index, () => oldPhoto);
        trackUploadFailed({
          photo_count: 1,
          reason: e instanceof Error ? e.message.slice(0, 120) : "replace_failed",
        });
        setError(getUserFacingGenerationError(e, "Replace failed"));
      } finally {
        setUploading(false);
        replaceIndexRef.current = null;
      }
    },
    [compareIndex, beginDetectingCar, endDetectingCar, runPhotoAnalysisPipeline, updatePhotoAt, uploading]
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
      const carTitle =
        items
          .map((photo) => getSafeCarLabel(resolvePhotoAnalysis(photo)))
          .find((label): label is string => Boolean(label)) ??
        getSafeCarLabel(canonicalBatchAnalysis) ??
        null;
      return {
        nextStatus,
        payload: {
          title: title?.trim() || carTitle || `Session ${new Date().toLocaleDateString()}`,
          original_urls: items.map((photo) => photo.url),
          enhanced_urls: items.filter((photo) => photo.enhanced).map((photo) => photo.enhanced!),
          background_preset: background,
          background_country_slug:
            !background || background === KEEP_BACKGROUND_ID ? null : locationSelectionMeta.countrySlug,
          background_city_slug:
            !background || background === KEEP_BACKGROUND_ID ? null : locationSelectionMeta.citySlug,
          background_group_slug:
            !background || background === KEEP_BACKGROUND_ID ? null : locationSelectionMeta.groupSlug,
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
    [background, buildPhotosJson, canonicalBatchAnalysis, deriveSetStatus, locationSelectionMeta, resolvePhotoAnalysis]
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
        const nextPath = sessionPath(data.set.id);
        if (typeof window !== "undefined" && window.location.pathname !== nextPath) {
          router.replace(nextPath);
        }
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
    [buildPhotoSetPayload, router]
  );

  const displayTitleRef = useRef(displayTitle);
  displayTitleRef.current = displayTitle;

  const queuePhotoSetPersist = useCallback(
    (items: UploadedPhoto[], title?: string) => {
      persistLatestRef.current = { items, title: title ?? displayTitleRef.current ?? undefined };
      persistQueueRef.current = persistQueueRef.current
        .catch(() => undefined)
        .then(async () => {
          const next = persistLatestRef.current;
          if (!next) return;
          persistLatestRef.current = null;
          try {
            await persistPhotoSet(next.items, next.title);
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

  useEffect(() => {
    if (!displayTitle || !activeSetIdRef.current) return;
    void queuePhotoSetPersist(photosRef.current, displayTitle);
  }, [displayTitle, queuePhotoSetPersist]);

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

  const applyContinueEditInputs = useCallback(
    (inputs: ContinueEditInput[]) => {
      const nextInputs = inputs.filter((input) => typeof input.url === "string" && input.url.trim().length > 0);
      if (!nextInputs.length) return;

      const photoCap = hasPaidEntitlement ? MAX_PHOTOS : 1;
      const cappedInputs =
        nextInputs.length > photoCap
          ? [
              ...nextInputs.filter((input) => input.from === "enhanced"),
              ...nextInputs.filter((input) => input.from !== "enhanced"),
            ].slice(0, photoCap)
          : nextInputs;

      const previousItems = photosRef.current;
      const previousSetId = activeSetIdRef.current;
      if (previousSetId && previousItems.some((photo) => Boolean(photo.enhanced))) {
        void persistExistingPhotoSetState(previousSetId, previousItems);
      }

      processingSessionRef.current += 1;
      detectingCarEpochRef.current += 1;
      detectingCarInFlightRef.current = 0;
      activeSetIdRef.current = null;
      creatingSetPromiseRef.current = null;
      serverManagedQueueRef.current = false;
      pollingRequestIdsRef.current.clear();
      qaRunningRef.current.clear();
      sceneAnchorRef.current = null;
      resolvedSessionSceneRef.current = null;
      dismissedIdentityPromptUrlsRef.current.clear();
      setStoredActiveCreateSetId(null);
      setDetectingCar(false);
      setProcessing(false);
      setProcessingIndices([]);
      setProcessingStartTime(null);
      setResolvedSessionSceneState(null);
      setError(null);
      setManualIdentityPrompt(null);
      setCompareIndex(null);
      setCarouselIndex(0);
      setSelectedPhotoIndex(null);
      setCustomSessionTitle(null);

      const nextPhotos: UploadedPhoto[] = cappedInputs.map((input, index) => {
        let analysis: PhotoAnalysis | undefined;
        if (input.analysis) {
          try {
            analysis = normalizePhotoAnalysis(input.analysis);
          } catch {
            analysis = undefined;
          }
        }
        const manual = input.manualIdentity;
        return {
          url: input.url.trim(),
          shotId: input.shotId?.trim() || TURO_SHOTS[Math.min(index, TURO_SHOTS.length - 1)],
          width: input.width,
          height: input.height,
          warnings: [],
          analysis,
          manualIdentity:
            manual?.make && manual?.model
              ? {
                  make: manual.make,
                  model: manual.model,
                  year: manual.year ?? null,
                  color: manual.color ?? null,
                  interiorColor: manual.interiorColor ?? null,
                }
              : undefined,
        };
      });

      photosRef.current = nextPhotos;
      setPhotos(nextPhotos);
      canonicalAnchorUrlsRef.current = new Set(nextPhotos.map((photo) => photo.url));
      addPhotos?.setDraftOrigin(
        addPhotos.draftOrigin === "history" || addPhotos.draftOrigin === "garage"
          ? addPhotos.draftOrigin
          : "home"
      );
      addPhotos?.setDraftStage("editing");
      setView("edition");
      trackContinueEditStarted({
        photo_count: nextPhotos.length,
        sources: cappedInputs.map((input) => input.from),
      });
      logCreateFlowEvent("continue_edit_started", {
        photoCount: nextPhotos.length,
        sources: cappedInputs.map((input) => input.from),
      });

      const missingAnalysis = nextPhotos.filter((photo) => !photo.analysis);
      if (!missingAnalysis.length) return;

      const detectingEpoch = beginDetectingCar();
      void (async () => {
        try {
          await runPhotoAnalysisPipelineBatch(
            missingAnalysis.map((photo) => ({
              url: photo.url,
              width: photo.width,
              height: photo.height,
              warnings: photo.warnings,
            }))
          );
        } finally {
          endDetectingCar(detectingEpoch);
        }
      })();
    },
    [
      addPhotos,
      beginDetectingCar,
      endDetectingCar,
      hasPaidEntitlement,
      persistExistingPhotoSetState,
      runPhotoAnalysisPipelineBatch,
    ]
  );
  applyContinueEditInputsRef.current = applyContinueEditInputs;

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

    detectingCarEpochRef.current += 1;
    detectingCarInFlightRef.current = 0;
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
  const maxPhotosInSet = hasPaidEntitlement ? MAX_PHOTOS : 1;
  const editSelectionIncompleteReason = getEditSelectionIncompleteReason(background, lighting);
  // Keep Improve disabled when out of credits, but never show the old "out of photos" line above the button.
  const generationDisabledReason = !canGenerate
    ? "out_of_photos"
    : editSelectionIncompleteReason
      ? editSelectionIncompleteReason
      : pendingAnalysisReason;
  const generationDisabledReasonDisplay = !canGenerate
    ? ""
    : editSelectionIncompleteReason
      ? editSelectionIncompleteReason
      : detectingCar && !currentCarTitle
        ? ""
        : generationDisabledReason;
  const carAnalyzingOverlayLabel = useMemo(() => {
    if (!detectingCar || photos.length === 0) return "Identifying your photos...0%";
    const base = photos.length === 1 ? "Identifying your car" : "Identifying your photos";
    return `${base}...${carAnalysisProgressPercent}%`;
  }, [detectingCar, photos.length, carAnalysisProgressPercent]);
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
      const perPhotoAnalysis = applyUserConfirmedIdentityToAnalysis(photo.analysis, photo.manualIdentity);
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
          analysis: perPhotoAnalysis,
          canonicalAnalysis: canonicalBatchAnalysis,
          sceneAnchor: buildSceneAnchorPayload(photo),
          inputMeta: {
            width: photo.width,
            height: photo.height,
            warnings: photo.warnings ?? [],
            instantShadows:
              isStudioBackgroundId(resolvedBackground) || isColorBackgroundId(resolvedBackground),
            enhanceMode,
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
      resolveBackgroundForPhoto,
      resolveLightingForPhoto,
      resolvePhotoAnalysis,
      canonicalBatchAnalysis,
      buildSceneAnchorPayload,
      enhanceMode,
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

  const applyIncomingPhotoJobs = useCallback(
    (
      jobs: PersistedPhotoJob[] | undefined,
      reason: "active_poll" | "post_enqueue" | "restore_resume",
      requestId?: string | null
    ) => {
      const previousPhotos = photosRef.current;
      const nextPhotos = applyPersistedJobsToPhotos(previousPhotos, jobs);
      replacePhotos(nextPhotos);

      if (reason !== "restore_resume") {
        const newlyEnhanced = nextPhotos.filter(
          (photo, index) => Boolean(photo.enhanced) && !previousPhotos[index]?.enhanced
        ).length;
        if (newlyEnhanced > 0) {
          trackEnhanceSucceeded({ photo_count: newlyEnhanced });
        }
        const newlyFailed = nextPhotos.filter(
          (photo, index) => Boolean(photo.error) && !previousPhotos[index]?.error
        ).length;
        if (newlyFailed > 0) {
          trackEnhanceFailed({
            photo_count: newlyFailed,
            reason: nextPhotos.find((photo) => photo.error)?.error?.slice(0, 120),
          });
        }
      }

      const nextProcessingIndices = nextPhotos
        .map((photo, index) => ({ photo, index }))
        .filter(({ photo }) => photo.pending || photo.queued || photo.qaPending)
        .map(({ index }) => index);
      const hasProcessing = nextProcessingIndices.length > 0;
      setProcessingIndices(nextProcessingIndices);
      setProcessing(hasProcessing);
      serverManagedQueueRef.current = hasProcessing && (jobs?.length ?? 0) > 0;
      if (hasProcessing) {
        const nextStartTime = getProcessingStartTimeFromJobs(jobs) ?? Date.now();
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
        photoSetId: activeSetIdRef.current,
        reason,
        requestId: requestId ?? null,
        totalJobs: jobs?.length ?? 0,
        activeJobs: jobs?.filter((job) => isPersistedJobActive(job.status)).length ?? 0,
        hasProcessing,
      });

      return jobs ?? [];
    },
    [replacePhotos]
  );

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

      return applyIncomingPhotoJobs(data.jobs, reason, data.requestId);
    },
    [applyIncomingPhotoJobs]
  );

  const enqueueServerPhotoJobs = useCallback(
    async (indices: number[], options?: { fromGenerated?: boolean }) => {
      if (indices.length === 0) return;
      const existingSetId = activeSetIdRef.current;
      const createSet = existingSetId
        ? undefined
        : buildPhotoSetPayload(photosRef.current, displayTitle ?? undefined).payload;

      const payload = indices
        .map((index) => {
          const photo = photosRef.current[index];
          if (!photo) return null;
          const resolvedAnalysis = resolvePhotoAnalysis(photo);
          const perPhotoAnalysis = applyUserConfirmedIdentityToAnalysis(photo.analysis, photo.manualIdentity);
          const sourceImageUrl = options?.fromGenerated
            ? resolveNextEditImageUrl({ originalUrl: photo.url, enhancedUrl: photo.enhanced })
            : undefined;
          return {
            photoIndex: index,
            shotId: getEffectiveShotId(photo),
            originalUrl: photo.url,
            background: resolveBackgroundForPhoto(photo, resolvedAnalysis),
            lighting: resolveLightingForPhoto(photo, resolvedAnalysis),
            // Per-photo vision only — canonical batch identity is passed separately for server merge.
            analysis: perPhotoAnalysis,
            canonicalAnalysis: canonicalBatchAnalysis,
            sceneAnchor: buildSceneAnchorPayload(photo),
            inputMeta: {
              width: photo.width,
              height: photo.height,
              warnings: photo.warnings ?? [],
              instantShadows:
                isStudioBackgroundId(resolveBackgroundForPhoto(photo, resolvedAnalysis)) ||
                isColorBackgroundId(resolveBackgroundForPhoto(photo, resolvedAnalysis)),
              enhanceMode,
              ...(sourceImageUrl && sourceImageUrl !== photo.url ? { sourceImageUrl } : {}),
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
        sceneAnchor: ReturnType<typeof buildSceneAnchorPayload>;
        inputMeta: {
          width?: number;
          height?: number;
          warnings?: string[];
          instantShadows?: boolean;
          enhanceMode?: EnhanceModeId | null;
          sourceImageUrl?: string;
          resizePresetId?: string;
        };
      }>;

      if (!payload.length) return;

      logCreateFlowEvent("enqueue_requested", {
        photoSetId: existingSetId,
        photoIndexes: payload.map((job) => job.photoIndex),
        totalJobs: payload.length,
      });
      trackEnhanceStarted({
        photo_count: payload.length,
        background: payload[0]?.background ?? null,
        lighting: payload[0]?.lighting ?? null,
        enhance_mode: enhanceMode,
      });

      const res = await fetch("/api/photo-jobs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "enqueue",
          reason: "fresh_enqueue",
          photoSetId: existingSetId,
          createSet,
          jobs: payload,
        }),
      });
      const data = await readJsonResponse<{
        error?: string;
        code?: string;
        source?: string;
        requestId?: string;
        photoSetId?: string;
        jobs?: PersistedPhotoJob[];
      }>(res);
      if (!res.ok) {
        throw buildToolApiError(res, data, "Failed to start edit jobs.");
      }

      const nextSetId = data.photoSetId ?? existingSetId;
      if (nextSetId) {
        activeSetIdRef.current = nextSetId;
        setStoredActiveCreateSetId(nextSetId);
      }

      logCreateFlowEvent("enqueue_completed", {
        photoSetId: nextSetId,
        requestId: data.requestId ?? null,
        photoIndexes: payload.map((job) => job.photoIndex),
      });

      if (data.jobs?.length) {
        applyIncomingPhotoJobs(data.jobs, "post_enqueue", data.requestId);
        return;
      }
      await syncServerPhotoJobs("post_enqueue");
    },
    [
      applyIncomingPhotoJobs,
      buildPhotoSetPayload,
      buildSceneAnchorPayload,
      canonicalBatchAnalysis,
      displayTitle,
      enhanceMode,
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
      const slotsLeft = Math.max(0, maxPhotosInSet - currentCount);
      if (slotsLeft === 0) {
        setError(
          hasPaidEntitlement
            ? `Limit is ${maxPhotosInSet} photos per set.`
            : "Buy a package to edit more photos."
        );
        return;
      }

      if (toAdd.length > slotsLeft) {
        setError(
          !hasPaidEntitlement
            ? "Buy a package to edit more photos."
            : slotsLeft === maxPhotosInSet
              ? `You can upload up to ${maxPhotosInSet} photos. You selected ${toAdd.length}.`
              : `Only ${slotsLeft} more photo${slotsLeft === 1 ? "" : "s"} fit in this set (max ${maxPhotosInSet}). You selected ${toAdd.length}.`
        );
        return;
      }

      const filesToUpload = toAdd;
      const countBeforeAdd = currentCount;
      trackUploadStarted({ photo_count: filesToUpload.length });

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
        const allUrls = await uploadFilesViaApi(filesToUpload);
        if (!allUrls?.length && filesToUpload.length > 0) {
          throw new Error("No photos were added. Try JPG or PNG.");
        }

        setPhotos((prev) => {
          const updated = [...prev];
          for (let i = 0; i < allUrls.length; i++) {
            const idx = countBeforeAdd + i;
            if (updated[idx]) {
              updated[idx] = { ...updated[idx]!, url: allUrls[i], uploading: false };
            }
          }
          return updated;
        });

        placeholderPhotos.forEach((p) => {
          if (p.url.startsWith("blob:")) URL.revokeObjectURL(p.url);
        });
        setUploading(false);
        trackUploadSucceeded({ photo_count: allUrls.length });

        if (allUrls.length > 0) {
          void (async () => {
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
                    warnings = v.warnings;
                  }
                } catch {
                  /* ignore */
                }
                return { ...photo, width, height, warnings };
              })
            );
            const toAddFiltered = withDimensions;
            setPhotos((prev) =>
              prev.map((photo) => {
                  const u = withDimensions.find((w) => w.url === photo.url);
                  return u ? { ...photo, width: u.width, height: u.height, warnings: u.warnings } : photo;
                })
            );
            const detectingEpoch = beginDetectingCar();
            try {
              await runPhotoAnalysisPipelineBatch(
                toAddFiltered.map((photo) => ({
                  url: photo.url,
                  width: photo.width,
                  height: photo.height,
                  warnings: photo.warnings,
                }))
              );
            } finally {
              endDetectingCar(detectingEpoch);
            }
            if (canonicalAnchorUrlsRef.current.size === 0) {
              const readyPhotos = photosRef.current.filter((p) => !p.uploading);
              if (readyPhotos.length > 0) {
                canonicalAnchorUrlsRef.current = new Set(readyPhotos.map((p) => p.url));
              }
            }
          })();
        }
      } catch (e) {
        placeholderPhotos.forEach((p) => {
          if (p.url.startsWith("blob:")) URL.revokeObjectURL(p.url);
        });
        trackUploadFailed({
          photo_count: filesToUpload.length,
          reason: e instanceof Error ? e.message.slice(0, 120) : "upload_failed",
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
    [addPhotos, beginDetectingCar, endDetectingCar, hasPaidEntitlement, maxPhotosInSet, runPhotoAnalysisPipelineBatch, uploading]
  );

  useEffect(() => {
    if (resumeSetId) return;
    if (handledPendingSelectionRef.current) return;
    if (!addPhotosRef.current?.peekPendingContinueEdit()?.length) return;

    handledPendingSelectionRef.current = true;
    didHydrateActiveCreateSessionRef.current = true;
    const inputs = addPhotosRef.current.consumePendingContinueEdit();
    if (inputs?.length) applyContinueEditInputsRef.current(inputs);
  }, [addPhotos?.draftStage, resumeSetId]);

  useEffect(() => {
    if (handledPendingSelectionRef.current) return;
    if (addPhotosRef.current?.peekPendingContinueEdit()?.length) return;
    const selection = addPhotosRef.current?.consumePendingSelection();
    if (!selection?.files.length) return;

    handledPendingSelectionRef.current = true;
    didHydrateActiveCreateSessionRef.current = true;
    addPhotosRef.current?.setDraftOrigin(selection.origin);
    addPhotosRef.current?.setDraftStage("editing");
    setView("edition");
    void handleDrop(createFileList(selection.files));
  }, [addPhotos?.draftStage, handleDrop]);

  useEffect(() => {
    if (!addPhotos) return;
    const handler = (files: File[]) => {
      if (files?.length) handleDrop(createFileList(files));
    };
    addPhotos.registerFileHandler(handler);
    return () => addPhotos.registerFileHandler(null);
  }, [addPhotos?.registerFileHandler, handleDrop]);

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
    }, 3000);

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
    const hadSet = Boolean(activeSetIdRef.current);
    if (hadSet) await queuePhotoSetPersist(queuedPhotos);
    try {
      await enqueueServerPhotoJobs([i]);
    } catch (enqueueError) {
      serverManagedQueueRef.current = false;
      trackEnhanceFailed({
        photo_count: 1,
        reason: enqueueError instanceof Error ? enqueueError.message.slice(0, 120) : "enqueue_failed",
      });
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

  const processAll = async (options?: { fromGenerated?: boolean }) => {
    if (!photos.length) return;
    if (!canGenerate) {
      trackCreditsBlocked({ remaining_photos: remainingPhotos });
      setError("You are out of photos. Add more from pricing to continue.");
      return;
    }

    const fromGenerated = options?.fromGenerated === true;
    processingSessionRef.current += 1;
    setError(null);
    serverManagedQueueRef.current = true;
    const toProcess = fromGenerated
      ? photosRef.current
          .map((photo, index) => ({ photo, index }))
          .filter(
            ({ photo }) =>
              Boolean(photo.enhanced?.trim()) && !photo.pending && !photo.queued && !photo.qaPending
          )
      : getPhotosToProcess(photosRef.current);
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

    if (fromGenerated) {
      trackContinueEditStarted({
        photo_count: toProcess.length,
        sources: toProcess.map(() => "enhanced" as const),
      });
      logCreateFlowEvent("continue_edit_started", {
        photoCount: toProcess.length,
        sources: toProcess.map(() => "enhanced"),
        inPlace: true,
      });
    }

    setProcessingIndices(toProcess.map((t) => t.index));
    setProcessingStartTime(Date.now());
    setProcessing(true);
    setView(fromGenerated || viewRef.current === "results" ? "results" : "loading");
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
    const hadSet = Boolean(activeSetIdRef.current);
    if (hadSet) await queuePhotoSetPersist(queuedSet);
    try {
      await enqueueServerPhotoJobs(
        toProcess.map((t) => t.index),
        { fromGenerated }
      );
    } catch (enqueueError) {
      serverManagedQueueRef.current = false;
      trackEnhanceFailed({
        photo_count: toProcess.length,
        reason: enqueueError instanceof Error ? enqueueError.message.slice(0, 120) : "enqueue_failed",
      });
      const userMessage = getUserFacingGenerationError(
        enqueueError,
        "Could not start processing. Try again."
      );
      setError(userMessage);
      setView(fromGenerated || viewRef.current === "results" ? "results" : "edition");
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

  const downloadAll = async (resizePresetId: ResizePresetId = "turo") => {
    const enhanced = photos.filter((p) => p.enhanced);
    if (!enhanced.length) return;
    setDownloading(true);
    setError(null);
    const exportAsPng = isTransparentBackgroundId(background);
    const extension = exportAsPng ? "png" : "jpg";
    const preset = getResizePreset(resizePresetId);
    const resizePayload =
      preset.width && preset.height
        ? { width: preset.width, height: preset.height, fit: preset.fit }
        : {};
    try {
      const archiveBaseName = sanitizeDownloadName(displayTitle, "Shoturo Export");
      if (enhanced.length > 1) {
        const res = await fetch("/api/export-turo", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            archiveName: `${archiveBaseName}.zip`,
            format: exportAsPng ? "png" : "jpeg",
            ...resizePayload,
            images: photos
              .map((photo, index) => ({ photo, index }))
              .filter(({ photo }) => photo.enhanced)
              .map(({ photo, index }) => {
                const shotId = photo.shotId ?? TURO_SHOTS[Math.min(index, TURO_SHOTS.length - 1)];
                const exportName = getTuroExportShotName(shotId);
                return {
                  imageUrl: photo.enhanced,
                  fileName: `${filePrefix}_${exportName}.${extension}`,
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
        trackResultDownloaded({
          photo_count: enhanced.length,
          resize_preset: resizePresetId,
        });
        return;
      }

      for (let i = 0; i < photos.length; i++) {
        const p = photos[i];
        if (!p.enhanced) continue;
        const url = p.enhanced || p.url;
        const shotId = p.shotId ?? TURO_SHOTS[Math.min(i, TURO_SHOTS.length - 1)];
        const exportName = getTuroExportShotName(shotId);
        const fileName = `${filePrefix}_${exportName}.${extension}`;

        const res = await fetch("/api/export-turo", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            imageUrl: url,
            fileName,
            format: exportAsPng ? "png" : "jpeg",
            ...resizePayload,
          }),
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
      trackResultDownloaded({
        photo_count: enhanced.length,
        resize_preset: resizePresetId,
      });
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

        {resumeLoading ? (
          <div className="flex flex-1 items-center justify-center">
            <div className="h-10 w-10 animate-spin rounded-full border-2 border-primary border-t-transparent" />
          </div>
        ) : view === "home" && !resumeSetId ? (
          <HomeDashboardClient />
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
            <div className="flex-1 min-h-0 flex flex-col overflow-hidden bg-background md:flex-row">
              {/* Mobile: single scroll area */}
              <div className="flex flex-1 min-h-0 flex-col overflow-y-auto bg-background scrollbar-hide md:hidden">
                <div className="w-full">
                  {(() => {
                    const activeIndex = photos.length === 1 ? 0 : carouselIndex;
                    const activePhoto = photos[activeIndex] ?? photos[0]!;
                    const photoPager = (
                      <div className="flex items-center justify-center gap-2 px-4 py-3">
                        <p className="text-xs tabular-nums text-muted-foreground">
                          {Math.min(activeIndex, Math.max(photos.length - 1, 0)) + 1} / {photos.length}
                        </p>
                        {hasPaidEntitlement && photos.length < MAX_PHOTOS ? (
                          <button
                            type="button"
                            onClick={() => fileInputRef.current?.click()}
                            disabled={uploading}
                            className="text-xs text-muted-foreground underline underline-offset-2 disabled:opacity-50"
                          >
                            Add photos
                          </button>
                        ) : null}
                      </div>
                    );

                    if (photos.length === 1) {
                      const photo = photos[0]!;
                      return (
                        <>
                          <MobileAdaptivePhotoStage src={photo.url}>
                            <ContainedMediaFrame
                              src={photo.url}
                              alt="Car photo"
                              className="cursor-pointer"
                              loading="eager"
                              fetchPriority="high"
                              decoding="async"
                              onFrameClick={() => {
                                if (justHidOverlayRef.current) return;
                                if (selectedPhotoIndex === 0) return;
                                setSelectedPhotoIndex(0);
                              }}
                            >
                              {selectedPhotoIndex === 0 && (
                                <div
                                  className="absolute inset-0 flex flex-wrap items-center justify-center gap-2 bg-black/40 p-3"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setSelectedPhotoIndex(null);
                                  }}
                                >
                                  {renderPhotoOverlayActions(0)}
                                </div>
                              )}
                              {photo.uploading && (
                                <div className="absolute inset-0 flex items-center justify-center bg-black/50">
                                  <span className="text-center text-sm font-medium text-white">Uploading photos...</span>
                                </div>
                              )}
                              {photo.queued && !photo.pending && !photo.uploading && (
                                <div className="absolute left-2 top-2 rounded-full bg-background/85 px-2 py-0.5 text-[10px] font-medium">
                                  Queued
                                </div>
                              )}
                              {photo.pending && (
                                <div className="absolute inset-0 flex items-center justify-center bg-black/50">
                                  <Loader2 className="h-8 w-8 animate-spin text-white" />
                                </div>
                              )}
                              {showBlockingCarAnalysisOverlay && !photo.uploading && !photo.pending && (
                                <div className="absolute inset-0 flex items-center justify-center bg-black/50">
                                  <span className="text-center text-sm font-medium text-white">{carAnalyzingOverlayLabel}</span>
                                </div>
                              )}
                            </ContainedMediaFrame>
                          </MobileAdaptivePhotoStage>
                          {photoPager}
                        </>
                      );
                    }

                    return (
                      <>
                        <MobileAdaptivePhotoStage src={activePhoto.url}>
                          <div
                            ref={carouselRef}
                            onScroll={updateCarouselIndex}
                            className="flex h-full w-full min-w-full snap-x snap-mandatory overflow-x-auto scrollbar-hide"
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
                                className="relative h-full w-full min-w-full flex-shrink-0 cursor-pointer snap-center overflow-hidden"
                              >
                                {shouldLoadCarouselAsset(i, carouselIndex) ? (
                                  <ContainedMediaFrame
                                    src={photo.url}
                                    alt={`Photo ${i + 1}`}
                                    loading={i === carouselIndex ? "eager" : "lazy"}
                                    fetchPriority={i === carouselIndex ? "high" : "low"}
                                    decoding="async"
                                  >
                                    {selectedPhotoIndex === i && (
                                      <div
                                        className="absolute inset-0 flex flex-wrap items-center justify-center gap-2 bg-black/40 p-3"
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          setSelectedPhotoIndex(null);
                                        }}
                                      >
                                        {renderPhotoOverlayActions(i, { clearSelectionOnRemove: true })}
                                      </div>
                                    )}
                                    {photo.uploading && (
                                      <div className="absolute inset-0 flex items-center justify-center bg-black/50">
                                        <span className="text-center text-sm font-medium text-white">Uploading photos...</span>
                                      </div>
                                    )}
                                    {photo.queued && !photo.pending && !photo.uploading && (
                                      <div className="absolute left-2 top-2 rounded-full bg-background/85 px-2 py-0.5 text-[10px] font-medium">
                                        Queued
                                      </div>
                                    )}
                                    {photo.pending && (
                                      <div className="absolute inset-0 flex items-center justify-center bg-black/50">
                                        <Loader2 className="h-8 w-8 animate-spin text-white" />
                                      </div>
                                    )}
                                    {showBlockingCarAnalysisOverlay && !photo.uploading && !photo.pending && (
                                      <div className="absolute inset-0 flex items-center justify-center bg-black/50">
                                        <span className="text-center text-sm font-medium text-white">{carAnalyzingOverlayLabel}</span>
                                      </div>
                                    )}
                                  </ContainedMediaFrame>
                                ) : (
                                  <div className="h-full w-full bg-muted/30" aria-hidden />
                                )}
                              </div>
                            ))}
                          </div>
                        </MobileAdaptivePhotoStage>
                        {photoPager}
                      </>
                    );
                  })()}
                </div>
                <div className="border-t border-border px-4 pt-5 pb-4">
                  <div className="flex flex-col gap-1">
                    <DeferredLocationPickerTrigger
                      options={TURO_BACKGROUND_OPTIONS}
                      selected={background}
                      onSelect={handleBackgroundSelect}
                      enableBlackStudio
                      enableColorBackground
                      enableTransparentBackground
                    />
                    <DeferredLightingPickerTrigger
                      options={TURO_LIGHTING_OPTIONS}
                      selected={isTransparentBackgroundId(background) ? null : lighting}
                      onSelect={handleLightingSelect}
                      disabled={!background || isTransparentBackgroundId(background)}
                      disabledHint={
                        isTransparentBackgroundId(background)
                          ? "Not used for transparent PNG"
                          : "Choose background first"
                      }
                    />
                    <DeferredEnhanceCleanupToggle
                      enabled={enhanceMode != null}
                      onChange={(on) => setEnhanceMode(on ? DEFAULT_ENHANCE_MODE : null)}
                    />
                  </div>
                </div>
              </div>
              <div className="flex-shrink-0 p-4 border-t border-border bg-background md:hidden">
                  {!canGenerate && (
                    <OutOfPhotosNotice remainingPhotos={remainingPhotos} />
                  )}
                <DeferredStepMake
                    photoCount={photos.length}
                    onMakePro={processAll}
                    onViewResults={undefined}
                    processing={processing}
                    uploading={uploading}
                    disabledReason={generationDisabledReason}
                    disabledReasonDisplay={generationDisabledReasonDisplay}
                    allDone={allDone}
                    hasAnyEnhanced={hasAnyEnhanced}
                    primaryActionLabel={detectingCar && !currentCarTitle ? "Analyzing..." : undefined}
                  />
                </div>

              {/* Desktop: photo stage + edit sidebar */}
              <div className="hidden md:flex md:min-h-0 md:min-w-0 md:flex-1 md:overflow-hidden">
                <div className="relative flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
                  <DesktopEditorStage
                    title={displayTitle}
                    onBack={
                      toolHeader?.headerState && "onClose" in toolHeader.headerState
                        ? () => {
                            const s = toolHeader?.headerState;
                            if (s && "onClose" in s) s.onClose();
                          }
                        : undefined
                    }
                    onEditTitle={openEditTitle}
                    editTitleDisabled={detectingCar && !currentCarTitle}
                    onPrev={() => scrollCarouselTo(carouselIndex - 1)}
                    onNext={() => scrollCarouselTo(carouselIndex + 1)}
                    showPrev={photos.length > 1 && carouselIndex > 0}
                    showNext={photos.length > 1 && carouselIndex < photos.length - 1}
                  >
                    {photos.length === 0 ? (
                      <div className="flex h-full w-full items-center justify-center bg-muted/30">
                        <p className="text-sm text-muted-foreground">Select photos to edit</p>
                      </div>
                    ) : (
                      <DesktopEditorPhotoFrame
                        footer={
                          <div className="flex items-center justify-center gap-2">
                            <p className="text-xs tabular-nums text-muted-foreground">
                              {Math.min(carouselIndex, Math.max(photos.length - 1, 0)) + 1} / {photos.length}
                            </p>
                            {hasPaidEntitlement && photos.length < MAX_PHOTOS ? (
                              <button
                                type="button"
                                onClick={() => fileInputRef.current?.click()}
                                disabled={uploading}
                                className="text-xs text-muted-foreground underline underline-offset-2 disabled:opacity-50"
                              >
                                Add photos
                              </button>
                            ) : null}
                          </div>
                        }
                      >
                        {(() => {
                          const activeIndex = photos.length === 1 ? 0 : carouselIndex;
                          const photo = photos[activeIndex] ?? photos[0]!;
                          return (
                            <ContainedMediaFrame
                              src={photo.url}
                              alt={photos.length === 1 ? "Car photo" : `Photo ${activeIndex + 1}`}
                              className="cursor-pointer"
                              loading="eager"
                              fetchPriority="high"
                              decoding="async"
                              onFrameClick={() => {
                                if (justHidOverlayRef.current) return;
                                if (selectedPhotoIndex === activeIndex) return;
                                setSelectedPhotoIndex(activeIndex);
                              }}
                            >
                              {selectedPhotoIndex === activeIndex && (
                                <div
                                  className="absolute inset-0 flex flex-wrap items-center justify-center gap-2 bg-black/40 p-3"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setSelectedPhotoIndex(null);
                                  }}
                                >
                                  {renderPhotoOverlayActions(activeIndex, photos.length > 1 ? { clearSelectionOnRemove: true } : undefined)}
                                </div>
                              )}
                              {photo.uploading && (
                                <div className="absolute inset-0 flex items-center justify-center bg-black/50">
                                  <span className="text-center text-sm font-medium text-white">Uploading photos...</span>
                                </div>
                              )}
                              {photo.queued && !photo.pending && !photo.uploading && (
                                <div className="absolute left-2 top-2 rounded-full bg-background/85 px-2 py-0.5 text-[10px] font-medium">
                                  Queued
                                </div>
                              )}
                              {photo.pending && (
                                <div className="absolute inset-0 flex items-center justify-center bg-black/50">
                                  <Loader2 className="h-8 w-8 animate-spin text-white" />
                                </div>
                              )}
                              {showBlockingCarAnalysisOverlay && !photo.uploading && !photo.pending && (
                                <div className="absolute inset-0 flex items-center justify-center bg-black/50">
                                  <span className="text-center text-sm font-medium text-white">{carAnalyzingOverlayLabel}</span>
                                </div>
                              )}
                            </ContainedMediaFrame>
                          );
                        })()}
                      </DesktopEditorPhotoFrame>
                    )}
                  </DesktopEditorStage>
                </div>

                  <aside className="flex w-[340px] shrink-0 flex-col overflow-hidden border-l border-border bg-background">
                    <div className="flex min-h-0 flex-1 flex-col overflow-y-auto">
                      <div className="flex flex-col gap-1 pt-5">
                        <DeferredLocationPickerTrigger
                          options={TURO_BACKGROUND_OPTIONS}
                          selected={background}
                          onSelect={handleBackgroundSelect}
                          enableBlackStudio
                          enableColorBackground
                          enableTransparentBackground
                          className="rounded-none px-4 py-4"
                        />
                        <DeferredLightingPickerTrigger
                          options={TURO_LIGHTING_OPTIONS}
                          selected={isTransparentBackgroundId(background) ? null : lighting}
                          onSelect={handleLightingSelect}
                          disabled={!background || isTransparentBackgroundId(background)}
                          disabledHint={
                            isTransparentBackgroundId(background)
                              ? "Not used for transparent PNG"
                              : "Choose background first"
                          }
                          className="rounded-none px-4 py-4"
                        />
                        <DeferredEnhanceCleanupToggle
                          enabled={enhanceMode != null}
                          onChange={(on) => setEnhanceMode(on ? DEFAULT_ENHANCE_MODE : null)}
                          className="rounded-none px-4 py-4"
                        />
                      </div>
                    </div>
                  <div className="shrink-0 border-t border-border px-4 py-4">
                    {!canGenerate && (
                      <div className="mb-4">
                        <OutOfPhotosNotice remainingPhotos={remainingPhotos} />
                      </div>
                    )}
                    <DeferredStepMake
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
                      primaryActionLabel={detectingCar && !currentCarTitle ? "Analyzing..." : undefined}
                    />
                  </div>
                </aside>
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
              <DeferredResultsSection
                photos={photos}
                processingIndices={processingIndices}
                processing={processing}
                processingStartTime={processingStartTime}
                error={error}
                onStop={stopProcessing}
                onDownload={downloadAll}
                downloading={downloading}
                defaultResizePresetId="turo"
                locationLabel={getResolvedLocationDisplayLabel(background, resolvedSessionBackground)}
                lightingLabel={
                  resolvedSessionLighting
                    ? getLightingDisplayLabel(resolvedSessionLighting)
                    : "Keep same"
                }
                onShare={handleShare}
                title={displayTitle}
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
          if (!open) {
            setManualIdentityPrompt(null);
            setManualIdentityError(null);
          }
        }}
      >
        <DialogContent className="w-[570px] max-w-[calc(100vw-2rem)] max-h-[85vh] overflow-x-hidden overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Confirm vehicle details</DialogTitle>
            <DialogDescription>
              {manualIdentityPrompt?.reason ??
                "Review the detected make, model, year, and colors before generating."}
            </DialogDescription>
          </DialogHeader>
          {manualIdentityPrompt && (
            <div className="grid gap-4 py-2">
              <div className="grid gap-2 sm:grid-cols-2">
                <div className="grid gap-2">
                  <label className="text-sm font-medium text-foreground" htmlFor="manual-identity-make">
                    Make
                  </label>
                  <Input
                    id="manual-identity-make"
                    value={manualIdentityPrompt.make}
                    onChange={(event) =>
                      setManualIdentityPrompt((current) =>
                        current ? { ...current, make: event.target.value } : current
                      )
                    }
                  />
                </div>
                <div className="grid gap-2">
                  <label className="text-sm font-medium text-foreground" htmlFor="manual-identity-year">
                    Year
                  </label>
                  <Input
                    id="manual-identity-year"
                    inputMode="numeric"
                    value={manualIdentityPrompt.year}
                    onChange={(event) =>
                      setManualIdentityPrompt((current) =>
                        current ? { ...current, year: event.target.value } : current
                      )
                    }
                  />
                </div>
              </div>
              <div className="grid gap-2 sm:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
                <div className="grid gap-2">
                  <label className="text-sm font-medium text-foreground" htmlFor="manual-identity-model">
                    Model
                  </label>
                  <Input
                    id="manual-identity-model"
                    value={manualIdentityPrompt.model}
                    onChange={(event) =>
                      setManualIdentityPrompt((current) =>
                        current ? { ...current, model: event.target.value } : current
                      )
                    }
                  />
                </div>
                <div className="grid gap-2">
                  <label className="text-sm font-medium text-foreground" htmlFor="manual-identity-trim">
                    Trim
                  </label>
                  <Input
                    id="manual-identity-trim"
                    value={manualIdentityPrompt.trim}
                    onChange={(event) =>
                      setManualIdentityPrompt((current) =>
                        current ? { ...current, trim: event.target.value } : current
                      )
                    }
                  />
                </div>
              </div>
              <div className="grid gap-2 sm:grid-cols-2">
                <div className="grid gap-2">
                  <label className="text-sm font-medium text-foreground" htmlFor="manual-identity-color">
                    {manualIdentityPrompt.colorLabel}
                  </label>
                  <Input
                    id="manual-identity-color"
                    value={manualIdentityPrompt.color}
                    onChange={(event) =>
                      setManualIdentityPrompt((current) =>
                        current ? { ...current, color: event.target.value } : current
                      )
                    }
                  />
                </div>
                <div className="grid gap-2">
                  <label className="text-sm font-medium text-foreground" htmlFor="manual-identity-interior-color">
                    Interior color
                  </label>
                  <Input
                    id="manual-identity-interior-color"
                    value={manualIdentityPrompt.interiorColor}
                    onChange={(event) =>
                      setManualIdentityPrompt((current) =>
                        current ? { ...current, interiorColor: event.target.value } : current
                      )
                    }
                  />
                </div>
              </div>
              {manualIdentityError ? (
                <p className="text-sm text-destructive">{manualIdentityError}</p>
              ) : null}
            </div>
          )}
          <DialogFooter className="gap-2 sm:gap-0">
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setManualIdentityPrompt(null);
                setManualIdentityError(null);
              }}
            >
              Cancel
            </Button>
            <Button type="button" onClick={saveManualIdentity}>
              Save details
            </Button>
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
