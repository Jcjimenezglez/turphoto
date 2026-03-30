import "server-only";

import { fal } from "@fal-ai/client";
import { buildEnhancePrompt, normalizeLightingPresetId } from "@/lib/turo-enhance";
import { getTeslaEditPolicy } from "@/lib/brand-policies";
import {
  buildBackgroundGenerationPlate,
  composeForegroundOverGeneratedBackground,
  type BackgroundGenerationPlateArtifact,
  type PixelLockCompositeArtifact,
} from "@/lib/foreground-compositor";
import {
  deriveInputQualityAssessment,
  isLowInputQualityForGeneration,
  getLockedTrimConfidence,
  getLockedTrimId,
  getLearningFeedbackSummary,
  mergePhotoWithCanonicalAnalysis,
  normalizePhotoAnalysis,
  normalizePhotoQa,
  normalizeSceneAnchor,
  withPaintReferenceHex,
  type PhotoAnalysis,
  type InputPhotoMeta,
  type PhotoQa,
} from "@/lib/photo-analysis";
import {
  buildRetryInstructions,
  deriveOutputQualityAssessment,
  getFinalQaBlockReason,
  getImprovementBlock,
  runPhotoQa,
  scoreQaCandidate,
  type QaCandidateScore,
  type OutputQualityAssessment,
} from "@/lib/output-qa";
import { createAdminClient } from "@/lib/supabase/admin";
import { configureFalServer } from "@/lib/fal-server";
import { getTeslaCueTuningHints } from "@/lib/tesla-cue-library";
import { getTeslaTrimReferenceDataUrls, sampleVehicleBodyColorHex } from "@/lib/vision-utils";
import { LOCATION_CATALOG_BY_ID, type LocationSceneFingerprint } from "@/lib/location-catalog";
import { getSessionReferenceContextFromSceneAnchor } from "@/lib/session-360-references";
import {
  classifyRetryDrift,
  deriveAuthorityParts,
  deriveEditFragilityScore,
  getGenerationRoutingDecision,
  type AdaptiveEnhanceModelId,
  type RetryDriftClass,
  type ShotContractId,
} from "@/lib/generation-routing";
import { getFalMediaLifecycle, getFalRequestHeaders } from "@/lib/fal-lifecycle";
import { type VehicleSegmentationArtifact, segmentVehicleForeground } from "@/lib/vehicle-segmentation";

export type EnhanceModelId = "fal-ai/nano-banana-2/edit" | "fal-ai/flux-2-pro/edit";

const DEFAULT_MODEL: EnhanceModelId = "fal-ai/nano-banana-2/edit";
const FLUX_IMAGE_SIZE_4K_3X2 = { width: 3840, height: 2560 } as const;

function resolveEnhanceModel(): EnhanceModelId {
  const configured = process.env.FAL_ENHANCE_MODEL?.trim();
  if (configured === "fal-ai/flux-2-pro/edit" || configured === "fal-ai/nano-banana-2/edit") {
    return configured;
  }
  return DEFAULT_MODEL;
}

function resolveHardEnhanceModel(): AdaptiveEnhanceModelId | null {
  const configured = process.env.FAL_ENHANCE_MODEL_HARD?.trim();
  if (configured === "fal-ai/flux-2-pro/edit" || configured === "fal-ai/nano-banana-2/edit") {
    return configured;
  }
  return null;
}

export const MODEL = resolveEnhanceModel();
export const HARD_MODEL = resolveHardEnhanceModel();
export const PREVIEW_RESOLUTION = "4K";
export const RESULT_PENDING_STATUS = "RESULT_PENDING";
export const GENERIC_GENERATION_ERROR =
  "We couldn't process this photo right now. Please try again.";
export const GENERIC_INPUT_ERROR =
  "We couldn't process this photo. Try a different image or try again.";
const PROVIDER_SUBMIT_TIMEOUT_MS = 15_000;
const PROVIDER_STATUS_TIMEOUT_MS = 8_000;
const PROVIDER_RESULT_TIMEOUT_MS = 12_000;
const KEEP_SAME_BACKGROUND_ID = "none";

export type SubmitEnhanceParams = {
  imageUrl: string;
  background?: string;
  lighting?: string;
  analysis?: unknown;
  canonicalAnalysis?: unknown;
  sceneAnchor?: unknown;
  inputMeta?: InputPhotoMeta;
  retryMode?: boolean;
  retryInstructions?: string[];
  userId?: string;
};

export type EnhanceStatusResult =
  | { requestId: string; status: string; url?: undefined; error?: undefined }
  | { requestId: string; status: typeof RESULT_PENDING_STATUS; url?: undefined; error?: undefined }
  | { requestId: string; status: "FAILED" | "CANCELLED"; url?: undefined; error: string }
  | { requestId: string; status: "COMPLETED"; url: string; error?: undefined };

export type QaValidationResult =
  | {
      accepted: true;
      qa: PhotoQa;
      outputQuality: OutputQualityAssessment;
      betterThanInput: boolean;
      feedbackSummary: ReturnType<typeof getLearningFeedbackSummary>;
      retryInstructions: string[];
      cueTuningHints: string[];
      retryClass: RetryDriftClass;
      ranking: QaCandidateScore;
    }
  | {
      accepted: false;
      error: string;
      qa: PhotoQa;
      outputQuality: OutputQualityAssessment;
      betterThanInput: boolean;
      feedbackSummary: ReturnType<typeof getLearningFeedbackSummary>;
      retryInstructions: string[];
      cueTuningHints: string[];
      retryClass: RetryDriftClass;
      ranking: QaCandidateScore;
    };

export type SubmittedEnhanceRouting = {
  model: AdaptiveEnhanceModelId;
  candidateCount: number;
  difficultyScore: number;
  fragilityScore: number;
  shotContractId: ShotContractId;
  authorityParts: string[];
  escalationReasons: string[];
  sessionReferenceLimit: number;
  trimReferenceLimit: number;
  retryBudget: number;
};

export type BlockingEnhanceCandidate = {
  url: string;
  promptVariantId: string;
  providerUrl?: string;
  pixelLock?: PixelLockArtifactRecord | null;
};

export type PixelLockMode = "off" | "shadow" | "canary";

export type PixelLockArtifactRecord = {
  mode: PixelLockMode;
  eligible: boolean;
  enabled: boolean;
  reason: string | null;
  segmentation: VehicleSegmentationArtifact | null;
  segmentationStatus: "skipped" | "ready" | "failed";
  backgroundPlate: BackgroundGenerationPlateArtifact | null;
  backgroundPlateStatus: "skipped" | "ready" | "failed";
  composite: PixelLockCompositeArtifact | null;
  fallbackReason: string | null;
};

export function getRequestId(value: unknown) {
  if (!value || typeof value !== "object") return null;
  const record = value as Record<string, unknown>;
  const requestId = record.requestId ?? record.request_id;
  return typeof requestId === "string" && requestId.trim() ? requestId : null;
}

export function getQueueStatus(value: unknown) {
  if (!value || typeof value !== "object") return "IN_QUEUE";
  const record = value as Record<string, unknown>;
  const status = record.status;
  return typeof status === "string" && status.trim() ? status : "IN_QUEUE";
}

export function getProviderErrorMessage(value: unknown) {
  if (!value || typeof value !== "object") return null;
  const record = value as Record<string, unknown>;
  const directError = record.error;
  if (typeof directError === "string" && directError.trim()) {
    return directError.trim();
  }
  if (directError && typeof directError === "object") {
    const nestedError = (directError as Record<string, unknown>).message;
    if (typeof nestedError === "string" && nestedError.trim()) {
      return nestedError.trim();
    }
  }
  const logs = record.logs;
  if (Array.isArray(logs)) {
    for (let index = logs.length - 1; index >= 0; index -= 1) {
      const item = logs[index];
      if (!item || typeof item !== "object") continue;
      const message = (item as Record<string, unknown>).message;
      if (typeof message === "string" && message.trim()) {
        return message.trim();
      }
    }
  }
  return null;
}

export function isTerminalQueueStatus(status: string) {
  return status === "FAILED" || status === "CANCELLED";
}

export function isTransientProviderError(error: unknown) {
  const message = error instanceof Error ? error.message.toLowerCase() : String(error).toLowerCase();
  return (
    message.includes("downstream service unavailable") ||
    message.includes("service unavailable") ||
    message.includes("temporar") ||
    message.includes("timed out") ||
    message.includes("timeout") ||
    message.includes("fetch failed") ||
    message.includes("try again") ||
    message.includes("rate limit")
  );
}

async function withTimeout<T>(promise: Promise<T>, timeoutMs: number, message: string): Promise<T> {
  let timeoutId: ReturnType<typeof setTimeout> | null = null;

  try {
    return await Promise.race([
      promise,
      new Promise<never>((_, reject) => {
        timeoutId = setTimeout(() => reject(new Error(message)), timeoutMs);
      }),
    ]);
  } finally {
    if (timeoutId) {
      clearTimeout(timeoutId);
    }
  }
}

function resolvePixelLockMode(): PixelLockMode {
  const configured = process.env.PIXEL_LOCK_MODE?.trim().toLowerCase();
  if (configured === "off" || configured === "shadow" || configured === "canary") {
    return configured;
  }
  return "canary";
}

function getPixelLockAspectReason(inputMeta?: InputPhotoMeta) {
  if (!inputMeta?.width || !inputMeta?.height) return null;
  const aspectRatio = inputMeta.width / Math.max(1, inputMeta.height);
  if (!Number.isFinite(aspectRatio)) return null;
  return Math.abs(aspectRatio - 1.5) > 0.35 ? `aspect_ratio_${aspectRatio.toFixed(2)}_not_supported` : null;
}

function getPixelLockEligibility(options: {
  analysis: PhotoAnalysis | null;
  inputMeta?: InputPhotoMeta;
  allowBackgroundSwap: boolean;
  shotContractId: ShotContractId;
}) {
  const mode = resolvePixelLockMode();
  if (mode === "off") {
    return { mode, eligible: false, reason: "pixel_lock_mode_off" } as const;
  }
  if (!options.allowBackgroundSwap) {
    return { mode, eligible: false, reason: "background_swap_not_allowed" } as const;
  }
  if (options.analysis?.photoType !== "exterior") {
    return { mode, eligible: false, reason: "pixel_lock_exterior_only" } as const;
  }
  if (options.shotContractId !== "full_exterior") {
    return { mode, eligible: false, reason: `shot_contract_${options.shotContractId}_not_supported` } as const;
  }
  const aspectReason = getPixelLockAspectReason(options.inputMeta);
  if (aspectReason) {
    return { mode, eligible: false, reason: aspectReason } as const;
  }
  return { mode, eligible: true, reason: null } as const;
}

async function preparePixelLockArtifacts(options: {
  imageUrl: string;
  analysis: PhotoAnalysis | null;
  inputMeta?: InputPhotoMeta;
  allowBackgroundSwap: boolean;
  shotContractId: ShotContractId;
  existingPixelLock?: PixelLockArtifactRecord | null;
}): Promise<PixelLockArtifactRecord> {
  const eligibility = getPixelLockEligibility(options);
  const existingSegmentation = options.existingPixelLock?.segmentation;
  if (!eligibility.eligible) {
    return {
      mode: eligibility.mode,
      eligible: false,
      enabled: false,
      reason: eligibility.reason,
      segmentation: existingSegmentation ?? null,
      segmentationStatus: existingSegmentation ? "ready" : "skipped",
      backgroundPlate: options.existingPixelLock?.backgroundPlate ?? null,
      backgroundPlateStatus: options.existingPixelLock?.backgroundPlate ? "ready" : "skipped",
      composite: options.existingPixelLock?.composite ?? null,
      fallbackReason: eligibility.reason,
    };
  }

  if (existingSegmentation?.maskUrl) {
    if (options.existingPixelLock?.backgroundPlate?.plateUrl) {
      return {
        mode: eligibility.mode,
        eligible: true,
        enabled: eligibility.mode === "canary",
        reason: null,
        segmentation: existingSegmentation,
        segmentationStatus: "ready",
        backgroundPlate: options.existingPixelLock.backgroundPlate,
        backgroundPlateStatus: "ready",
        composite: options.existingPixelLock?.composite ?? null,
        fallbackReason: options.existingPixelLock?.fallbackReason ?? null,
      };
    }
    try {
      const backgroundPlate = await buildBackgroundGenerationPlate({
        originalUrl: options.imageUrl,
        maskUrl: existingSegmentation.maskUrl,
      });
      return {
        mode: eligibility.mode,
        eligible: true,
        enabled: eligibility.mode === "canary",
        reason: null,
        segmentation: existingSegmentation,
        segmentationStatus: "ready",
        backgroundPlate,
        backgroundPlateStatus: "ready",
        composite: options.existingPixelLock?.composite ?? null,
        fallbackReason: null,
      };
    } catch (error) {
      return {
        mode: eligibility.mode,
        eligible: true,
        enabled: false,
        reason: null,
        segmentation: existingSegmentation,
        segmentationStatus: "ready",
        backgroundPlate: null,
        backgroundPlateStatus: "failed",
        composite: options.existingPixelLock?.composite ?? null,
        fallbackReason: error instanceof Error ? error.message : "Background plate failed",
      };
    }
  }
  if (options.existingPixelLock?.segmentationStatus === "failed") {
    return {
      mode: eligibility.mode,
      eligible: true,
      enabled: false,
      reason: null,
      segmentation: null,
      segmentationStatus: "failed",
      backgroundPlate: null,
      backgroundPlateStatus: "failed",
      composite: options.existingPixelLock.composite ?? null,
      fallbackReason: options.existingPixelLock.fallbackReason ?? "Vehicle segmentation failed",
    };
  }

  try {
    const segmentation = await segmentVehicleForeground(options.imageUrl);
    const backgroundPlate = await buildBackgroundGenerationPlate({
      originalUrl: options.imageUrl,
      maskUrl: segmentation.maskUrl,
    });
    return {
      mode: eligibility.mode,
      eligible: true,
      enabled: eligibility.mode === "canary",
      reason: null,
      segmentation,
      segmentationStatus: "ready",
      backgroundPlate,
      backgroundPlateStatus: "ready",
      composite: null,
      fallbackReason: null,
    };
  } catch (error) {
    const message = error instanceof Error ? error.message : "Vehicle segmentation failed";
    return {
      mode: eligibility.mode,
      eligible: true,
      enabled: false,
      reason: null,
      segmentation: null,
      segmentationStatus: "failed",
      backgroundPlate: null,
      backgroundPlateStatus: "failed",
      composite: null,
      fallbackReason: message,
    };
  }
}

function buildPixelLockQaArtifacts(pixelLock?: PixelLockArtifactRecord | null): Partial<PhotoQa> | null {
  const composite = pixelLock?.composite;
  if (!pixelLock?.enabled || !composite?.applied) return null;
  const artifactFlags = new Set<string>();
  const hardBlockReasons = new Set<string>();
  const partFailures = new Set<string>();
  const partScores: Record<string, number | null> = {
    pixelLockForeground: composite.metrics.foregroundPreservationScore,
  };
  const sameVehicleScore = composite.metrics.foregroundPreservationScore;

  if (composite.metrics.foregroundPreservationScore < 0.985) {
    artifactFlags.add("pixel_lock_foreground_drift");
    partFailures.add("pixelLockForeground");
  }
  if (composite.metrics.maskCoverageRatio < 0.08 || composite.metrics.maskCoverageRatio > 0.78) {
    artifactFlags.add("foreground_cutout_error");
    partFailures.add("pixelLockMaskCoverage");
  }
  if (composite.metrics.foregroundPreservationScore < 0.96) {
    hardBlockReasons.add("foreground_pixel_lock_failed");
  }

  return {
    sameVehicleScore,
    sameModelScore: sameVehicleScore,
    sameColorScore: sameVehicleScore,
    sameCustomizationScore: sameVehicleScore,
    artifactFlags: [...artifactFlags],
    partFailures: [...partFailures],
    hardBlockReasons: [...hardBlockReasons],
    partScores,
  };
}

function mergeQaWithPixelLock(qa: PhotoQa, pixelLock?: PixelLockArtifactRecord | null): PhotoQa {
  const adjustments = buildPixelLockQaArtifacts(pixelLock);
  if (!adjustments) return qa;
  const artifactFlags = new Set([...(qa.artifactFlags ?? []), ...(adjustments.artifactFlags ?? [])]);
  const partFailures = new Set([...(qa.partFailures ?? []), ...(adjustments.partFailures ?? [])]);
  const hardBlockReasons = new Set([...(qa.hardBlockReasons ?? []), ...(adjustments.hardBlockReasons ?? [])]);
  const mergedQa = normalizePhotoQa({
    ...qa,
    sameVehicleScore: Math.min(qa.sameVehicleScore, adjustments.sameVehicleScore ?? qa.sameVehicleScore),
    sameModelScore: Math.min(qa.sameModelScore, adjustments.sameModelScore ?? qa.sameModelScore),
    sameColorScore: Math.min(qa.sameColorScore, adjustments.sameColorScore ?? qa.sameColorScore),
    sameCustomizationScore: Math.min(
      qa.sameCustomizationScore,
      adjustments.sameCustomizationScore ?? qa.sameCustomizationScore
    ),
    artifactFlags: [...artifactFlags],
    partFailures: [...partFailures],
    hardBlockReasons: [...hardBlockReasons],
    partScores: {
      ...(qa.partScores ?? {}),
      ...(adjustments.partScores ?? {}),
    },
  });

  if (hardBlockReasons.size > 0 && mergedQa.decision === "pass") {
    return {
      ...mergedQa,
      decision: "retry",
      reason: "Pixel-lock foreground preservation failed the mask-core safety check.",
    };
  }

  return mergedQa;
}

export async function chargeCompletedEnhance(params: {
  userId: string;
  requestId: string;
}) {
  const supabase = createAdminClient();

  const { data: existingCharge, error: existingChargeError } = await supabase
    .from("enhance_charges")
    .select("id")
    .eq("request_id", params.requestId)
    .maybeSingle();

  if (existingChargeError) {
    throw new Error(existingChargeError.message || "Failed to load enhance charge");
  }

  if (existingCharge) {
    return;
  }

  const { data: user, error: userError } = await supabase
    .from("users")
    .select("credits")
    .eq("id", params.userId)
    .single();

  if (userError || !user) {
    throw new Error(userError?.message || "Failed to load user credits");
  }

  const currentCredits = user.credits ?? 0;
  if (currentCredits <= 0) {
    throw new Error("No photos remaining. Add more to continue.");
  }

  const { error: insertError } = await supabase
    .from("enhance_charges")
    .insert({ user_id: params.userId, request_id: params.requestId });

  if (insertError) {
    if (insertError.code === "23505") return;
    throw new Error(insertError.message || "Failed to record enhance charge");
  }

  const { data: updatedUser, error: updateError } = await supabase
    .from("users")
    .update({ credits: currentCredits - 1 })
    .eq("id", params.userId)
    .eq("credits", currentCredits)
    .select("id")
    .maybeSingle();

  if (updateError || !updatedUser) {
    await supabase.from("enhance_charges").delete().eq("request_id", params.requestId);
    throw new Error("Your photo balance changed while this image was finishing. Please try again.");
  }
}

async function resolveFalImageUrl(imageUrl: string): Promise<string> {
  configureFalServer();
  if (/^https?:\/\//i.test(imageUrl) && /(?:^|\.)fal\.media$/i.test(new URL(imageUrl).hostname)) {
    return imageUrl;
  }
  const res = await fetch(imageUrl, {
    headers: { "User-Agent": "Shoturo/1.0" },
    signal: AbortSignal.timeout(15000),
  });
  if (!res.ok) throw new Error(`Could not fetch image: ${res.status}`);
  const blob = await res.blob();
  return fal.storage.upload(blob, {
    lifecycle: getFalMediaLifecycle(),
  });
}

export async function finalizeGeneratedEnhanceImage(options: {
  originalUrl: string;
  generatedUrl: string;
  pixelLock?: PixelLockArtifactRecord | null;
}) {
  const pixelLock = options.pixelLock ?? null;
  if (!pixelLock?.enabled || !pixelLock.segmentation?.maskUrl) {
    return {
      finalUrl: options.generatedUrl,
      pixelLock,
    };
  }

  try {
    const composite = await composeForegroundOverGeneratedBackground({
      originalUrl: options.originalUrl,
      generatedBackgroundUrl: options.generatedUrl,
      maskUrl: pixelLock.segmentation.maskUrl,
    });
    return {
      finalUrl: composite.finalUrl,
      pixelLock: {
        ...pixelLock,
        composite,
        fallbackReason: null,
      } satisfies PixelLockArtifactRecord,
    };
  } catch (error) {
    return {
      finalUrl: options.generatedUrl,
      pixelLock: {
        ...pixelLock,
        enabled: false,
        composite: null,
        fallbackReason: error instanceof Error ? error.message : "Pixel-lock composite failed",
      } satisfies PixelLockArtifactRecord,
    };
  }
}

function buildLocationGuidanceInstruction(
  analysis?: PhotoAnalysis | null,
  preferSimilarLocationOnly = false
) {
  if (!analysis) {
    return "Generate the requested location organically around the uploaded vehicle as one coherent photo. Do not crop, paste, reuse, or borrow literal patches from any reference image.";
  }

  if (analysis.photoType === "interior" || analysis.photoType === "dashboard" || analysis.photoType === "seats") {
    return "Generate a similar version of the requested location outside the car, not an exact copied view. Keep the cabin unchanged and let the outside scene stay secondary through the existing windows or openings. Do not treat any specific tree, palm, shrub, skyline cluster, or shoreline shape as mandatory in exactly the same place.";
  }

  if (analysis.photoType === "trunk") {
    return "Generate a similar version of the requested location outside the open trunk scene, not an exact copied view. Keep the hatch, cargo opening, and vehicle framing unchanged while letting the environment feel like the same location family.";
  }

  if (analysis.cropState === "tight_crop") {
    return "For this close vehicle detail, generate only a subtle, plausible version of the requested location around the visible background areas. Do not copy exact background objects or composition from any reference source, and do not let the location overpower the car detail.";
  }

  if (analysis.photoType === "exterior" && analysis.cropState !== "full_vehicle") {
    return "For this closer exterior shot, do not use the location as a strict copied view. Keep the vehicle framing exactly as uploaded and generate only a similar version of the requested location around it so the car remains the hero of the image.";
  }

  if (preferSimilarLocationOnly) {
    return "For this fragile vehicle shot, keep the car as the only authority and generate a softer similar version of the requested location around it. Preserve broad place cues like horizon height, waterfront feel, skyline distance, shoreline character, reflective ground behavior, sparse vegetation, and overall openness, but do not force an exact location composition if that would change the car.";
  }

  return "Generate the requested location as one coherent photo around the uploaded vehicle. Do not crop, paste, reuse, or borrow literal pieces of any reference image. Preserve broad place cues like horizon height, waterfront feel, skyline distance, shoreline character, reflective ground behavior, sparse vegetation, cloud distribution, and overall openness of the location, but do not over-emphasize any single background object such as one palm tree, shrub, or skyline fragment.";
}

function buildSoftLocationReferenceInstruction(
  strength: "soft" | "medium" | "high" | "high_75" | "high_85" | "very_high" | "max" = "soft"
) {
  if (strength === "max") {
    return "Use any additional location image as a maximum-strength background guide, effectively a 100% place-match target for broad environmental cues. Match horizon height, shoreline character, water-versus-pavement balance, skyline distance, sky openness, reflective ground behavior, and vegetation density as exactly as possible, but do not copy exact framing, object placement, or composition. Under no circumstances may the location reference change the car, doors, lights, wheels, reflections, pose, crop, or any vehicle detail.";
  }
  if (strength === "very_high") {
    return "Use any additional location image as an ultra-strong background guide, roughly equivalent to a 95% place-match target for broad environmental cues. Match horizon height, shoreline character, water-versus-pavement balance, skyline distance, sky openness, reflective ground behavior, and vegetation density as closely as possible, but do not copy exact framing, object placement, or composition. Never let the location reference change the car, doors, lights, wheels, reflections, pose, or crop.";
  }
  if (strength === "high_75") {
    return "Use any additional location image as a strong background guide, roughly equivalent to a 75% place-match target for broad environmental cues. Match horizon height, shoreline character, water-versus-pavement balance, skyline distance, sky openness, reflective ground behavior, and vegetation density with restraint, but do not copy exact framing, object placement, or composition. Never let the location reference change the car, doors, lights, wheels, reflections, pose, or crop.";
  }
  if (strength === "high_85") {
    return "Use any additional location image as a strong background guide, roughly equivalent to an 85% place-match target for broad environmental cues. Match horizon height, shoreline character, water-versus-pavement balance, skyline distance, sky openness, reflective ground behavior, and vegetation density closely, but do not copy exact framing, object placement, or composition. Never let the location reference change the car, doors, lights, wheels, reflections, pose, or crop.";
  }
  if (strength === "high") {
    return "Use any additional location image as a high-strength background guide. Match place cues like horizon height, shoreline character, water-versus-pavement balance, skyline distance, sky openness, reflective ground, and vegetation density very closely, but do not copy exact framing or object placement. Never let the location reference change the car, doors, lights, wheels, reflections, pose, or crop.";
  }
  if (strength === "medium") {
    return "Use any additional location image only as a medium-strength background guide. Match broad place cues like horizon height, shoreline character, water-versus-pavement balance, skyline distance, sky openness, reflective ground behavior, and vegetation density more closely than a normal soft reference, but do not copy framing, object placement, or exact composition. Do not let the location reference change the car, doors, lights, wheels, reflections, pose, or crop.";
  }

  return "Use any additional location image only as a weak background guide. Match broad place cues like horizon, shoreline, water-versus-pavement balance, sky openness, and vegetation density, but do not copy framing, object placement, or exact composition. Do not let the location reference change the car, doors, lights, wheels, reflections, pose, or crop.";
}

function buildLocationSceneFingerprintInstruction(
  fingerprint?: LocationSceneFingerprint,
  analysis?: PhotoAnalysis | null
) {
  if (!fingerprint || analysis?.photoType !== "exterior" || analysis.cropState !== "full_vehicle") return "";

  const cues = [
    fingerprint.horizonBand ? `Horizon band: ${fingerprint.horizonBand}.` : "",
    fingerprint.skylineBand ? `Skyline band: ${fingerprint.skylineBand}.` : "",
    fingerprint.waterZones ? `Water zones: ${fingerprint.waterZones}.` : "",
    fingerprint.shorelineBand ? `Shoreline band: ${fingerprint.shorelineBand}.` : "",
    fingerprint.dryVehiclePlatform ? `Dry vehicle platform: ${fingerprint.dryVehiclePlatform}.` : "",
    fingerprint.puddleZones ? `Puddle zones: ${fingerprint.puddleZones}.` : "",
    fingerprint.forbiddenForegroundZones ? `Forbidden foreground zones: ${fingerprint.forbiddenForegroundZones}.` : "",
    fingerprint.vegetationAnchors ? `Vegetation anchors: ${fingerprint.vegetationAnchors}.` : "",
  ]
    .filter(Boolean)
    .join(" ");

  const placementRules =
    fingerprint.placementRules?.length
      ? ` Vehicle-ground layout lock: ${fingerprint.placementRules.join(" ")}`
      : "";

  return `${cues}${placementRules}`;
}

function resolveReferenceImageUrl(imagePath: string): string {
  if (/^https?:\/\//i.test(imagePath)) return imagePath;
  const url = process.env.NEXT_PUBLIC_SITE_URL ?? process.env.VERCEL_URL;
  const baseUrl = url ? (url.startsWith("http") ? url : `https://${url}`) : "https://shoturo.com";
  return `${baseUrl}${imagePath.startsWith("/") ? "" : "/"}${imagePath}`;
}

function shouldUseSoftBackgroundReference(options: {
  softReferenceImage?: string;
  analysis?: PhotoAnalysis | null;
  fragileVehicleMode: boolean;
}) {
  const { softReferenceImage, analysis, fragileVehicleMode } = options;
  if (!softReferenceImage || !analysis) return false;
  if (fragileVehicleMode) return false;
  if (analysis.photoType !== "exterior") return false;
  if (analysis.cropState !== "full_vehicle") return false;
  return true;
}

function shouldUseTeslaTrimReference(options: {
  analysis?: PhotoAnalysis | null;
  fragileVehicleMode: boolean;
  retryMode: boolean;
  lowInputQuality?: boolean;
}) {
  const resolved = options.analysis?.resolvedIdentity;
  if (!options.analysis || options.analysis.brandFamily !== "tesla") return false;
  const lockedTrimId = getLockedTrimId(resolved);
  if (!lockedTrimId) return false;
  const lockedTrimConfidence = getLockedTrimConfidence(resolved);
  const isJuniperModelYExterior =
    isModelYJuniperLockedTrim(lockedTrimId) && options.analysis.photoType === "exterior";
  if (lockedTrimConfidence < (isJuniperModelYExterior ? 0.74 : 0.84)) return false;
  if (isJuniperModelYExterior) return true;
  if (options.fragileVehicleMode) return true;
  if (options.retryMode) return true;
  if (options.lowInputQuality) return true;
  return (options.analysis.generationContract?.conflictFlags.length ?? 0) > 0;
}

function buildEnhanceModelInput(
  model: AdaptiveEnhanceModelId,
  falImageUrl: string,
  prompt: string,
  referenceImageUrls: string[] = []
) {
  if (model === "fal-ai/flux-2-pro/edit") {
    return {
      image_urls: [falImageUrl],
      prompt,
      image_size: FLUX_IMAGE_SIZE_4K_3X2,
      output_format: "jpeg" as const,
    };
  }

  return {
    image_urls: [falImageUrl, ...referenceImageUrls],
    prompt,
    resolution: PREVIEW_RESOLUTION,
    aspect_ratio: "3:2" as const,
  };
}

function extractGeneratedImageUrl(result: unknown) {
  if (!result || typeof result !== "object") return null;
  const record = result as Record<string, unknown>;
  const images = (record.data as { images?: { url?: string }[] } | undefined)?.images;
  const directImages = record.images as Array<{ url?: string }> | undefined;
  const url = images?.[0]?.url ?? directImages?.[0]?.url;
  return typeof url === "string" && url.trim() ? url : null;
}

function buildCandidatePromptVariants(options: {
  prompt: string;
  analysis: PhotoAnalysis | null;
  shotContractId: ShotContractId;
  count: number;
  retryClass?: RetryDriftClass | null;
}) {
  const variants = [{ id: "primary", prompt: options.prompt }];
  if (options.count <= 1) return variants;

  variants.push({
    id: "identity_bias",
    prompt:
      `${options.prompt} Candidate bias: preserve vehicle identity and framing above all else. If scene styling conflicts with the uploaded car, reduce scene strength and keep the car unchanged.`,
  });

  if (options.count >= 3) {
    const thirdVariantSuffix =
      options.shotContractId === "full_exterior"
        ? "Candidate bias: keep the whole vehicle readable and stable while matching the requested location/light more cleanly."
        : options.shotContractId === "interior_cabin" || options.shotContractId === "dashboard_detail"
          ? "Candidate bias: keep the exact cabin architecture and camera angle while improving lighting/material clarity conservatively."
          : options.retryClass === "location_dominant"
            ? "Candidate bias: reduce background dominance and keep reflections more neutral."
            : "Candidate bias: favor a conservative edit with cleaner geometry and fewer artifacts.";
    variants.push({
      id: "balanced_alt",
      prompt: `${options.prompt} ${thirdVariantSuffix}`,
    });
  }

  return variants.slice(0, options.count);
}

async function runBlockingEnhanceCandidate(options: {
  imageUrl: string;
  prompt: string;
  model: AdaptiveEnhanceModelId;
  referenceImageUrls: string[];
}) {
  configureFalServer();
  const falImageUrl = await resolveFalImageUrl(options.imageUrl);
  const result = await withTimeout(
    fal.subscribe(options.model, {
      input: buildEnhanceModelInput(options.model, falImageUrl, options.prompt, options.referenceImageUrls),
      headers: getFalRequestHeaders({ includeMediaLifecycle: true }),
    }),
    75_000,
    "Blocking candidate generation timed out"
  );
  const url = extractGeneratedImageUrl(result);
  if (!url) {
    throw new Error("The provider finished but did not return an image.");
  }
  return url;
}

function getSessionIdentityReferenceUrls(
  sceneAnchor: unknown,
  analysis?: PhotoAnalysis | null,
  limit = 3
) {
  const sessionReferenceContext = getSessionReferenceContextFromSceneAnchor(sceneAnchor);
  if (!sessionReferenceContext) return [];
  const prioritized = [...sessionReferenceContext.selectedReferences].sort((a, b) => {
    const score = (slot: string) => {
      if (!analysis) return 0;
      if (analysis.photoType === "dashboard" || analysis.photoType === "interior" || analysis.photoType === "seats") {
        if (/dashboard|frontseats|backseats|fromfrontdoor/.test(slot)) return 20;
      }
      if (analysis.photoType === "trunk") {
        if (slot === "trunk") return 20;
        if (slot === "rear_3_4" || slot === "rear") return 12;
      }
      if (analysis.shotType === "driver_side" || analysis.shotType === "passenger_side") {
        if (slot === "front_3_4") return 18;
        if (slot === "front") return 16;
      }
      if (analysis.viewAngle === "front") {
        if (slot === "front") return 20;
        if (slot === "front_3_4") return 16;
      }
      return 0;
    };
    return score(b.slot) - score(a.slot);
  });
  return prioritized
    .map((reference) => reference.referenceUrl)
    .filter((value, index, array) => Boolean(value) && array.indexOf(value) === index)
    .slice(0, limit);
}

function isModelYJuniperLockedTrim(trimId: string | null | undefined) {
  return (
    trimId === "model_y_base" || trimId === "model_y_premium" || trimId === "model_y_performance"
  );
}

function isExteriorSideProfileShot(analysis: PhotoAnalysis | null | undefined) {
  if (!analysis || analysis.photoType !== "exterior") return false;
  if (analysis.viewAngle === "side") return true;
  return analysis.shotType === "driver_side" || analysis.shotType === "passenger_side";
}

function isExteriorFrontVisibleShot(analysis: PhotoAnalysis | null | undefined) {
  if (!analysis || analysis.photoType !== "exterior") return false;
  if (analysis.viewAngle === "front" || analysis.viewAngle === "front_three_quarter") return true;
  if (analysis.shotType === "front" || analysis.shotType === "front_3_4") return true;
  return (analysis.observedFacts?.vehicleAreaVisibility.front ?? 0) >= 0.5;
}

function getPaintReferenceHint(paintReferenceHex: string | null | undefined): "light" | "dark" | null {
  if (!paintReferenceHex) return null;
  const normalized = paintReferenceHex.replace("#", "");
  if (normalized.length !== 6) return null;
  const red = Number.parseInt(normalized.slice(0, 2), 16);
  const green = Number.parseInt(normalized.slice(2, 4), 16);
  const blue = Number.parseInt(normalized.slice(4, 6), 16);
  if ([red, green, blue].some((value) => Number.isNaN(value))) return null;
  const luma = 0.2126 * red + 0.7152 * green + 0.0722 * blue;
  return luma >= 150 ? "light" : "dark";
}

function buildTeslaOfficialTrimReferenceGuardrailInstruction(options: {
  analysis: PhotoAnalysis | null;
  trimReferenceCount: number;
  lowInputQuality?: boolean;
}) {
  if (options.trimReferenceCount <= 0 || !options.analysis) return "";
  if (options.analysis.brandFamily !== "tesla") return "";
  const trim = getLockedTrimId(options.analysis.resolvedIdentity);
  if (!trim) return "";
  const boost =
    options.lowInputQuality
      ? " The upload has limited lighting or technical quality—lean harder on these trim references for correct exterior identity while keeping the upload's wheels, paint, and stance."
      : "";
  if (trim.startsWith("model_y_")) {
    return ` Tesla official trim reference images (included after same-session identity photos) show the correct Juniper front-end structure for this trim: use them as structural guardrails for visible front-corner behavior, upper-light-line behavior, front fascia contour, center nose volume, hood-to-bumper intersection, and lower intake opening shape. Never paste, overlay, or replace the uploaded vehicle with a reference car; never copy reference paint, wheels, or body side from official shots when they differ from the upload.${boost}`;
  }
  return ` Tesla official trim reference images show the correct exterior identity for this trim; use them only as structural guardrails. Never paste, overlay, or replace the uploaded vehicle with a reference car; never copy reference paint or wheels when they differ from the upload.${boost}`;
}

export async function submitEnhanceJob(params: SubmitEnhanceParams) {
  configureFalServer();
  const parsedAnalysis = params.analysis ? normalizePhotoAnalysis(params.analysis) : null;
  const parsedCanonicalAnalysis = params.canonicalAnalysis
    ? normalizePhotoAnalysis(params.canonicalAnalysis)
    : null;
  const mergedAnalysis = mergePhotoWithCanonicalAnalysis(parsedAnalysis, parsedCanonicalAnalysis);
  const parsedSceneAnchor = normalizeSceneAnchor(params.sceneAnchor);
  const editBackground = params.background ?? "miami_beach";
  const editLighting = normalizeLightingPresetId(
    params.lighting ?? (editBackground === KEEP_SAME_BACKGROUND_ID ? "keep_same" : "sunset")
  );
  const policy = getTeslaEditPolicy(mergedAnalysis);
  const inputQuality = deriveInputQualityAssessment(mergedAnalysis, params.inputMeta);
  const lowInputQuality = isLowInputQualityForGeneration(inputQuality);
  const routing = getGenerationRoutingDecision({
    analysis: mergedAnalysis,
    lowInputQuality,
    retryMode: params.retryMode ?? false,
    requireStrictQa: policy.requireStrictQa,
    allowBackgroundSwap: policy.allowBackgroundSwap && editBackground !== KEEP_SAME_BACKGROUND_ID,
    baseModel: MODEL,
    hardModel: HARD_MODEL,
  });
  const catalogEntry = LOCATION_CATALOG_BY_ID.get(editBackground);
  const useSoftBackgroundReference = shouldUseSoftBackgroundReference({
    softReferenceImage: catalogEntry?.softReferenceImage,
    analysis: mergedAnalysis,
    fragileVehicleMode: policy.fragileVehicleMode,
  });
  const locationReferenceImageUrls =
    useSoftBackgroundReference && catalogEntry?.softReferenceImage
      ? [resolveReferenceImageUrl(catalogEntry.softReferenceImage)]
      : [];
  const sessionIdentityReferenceUrls = getSessionIdentityReferenceUrls(
    params.sceneAnchor,
    mergedAnalysis,
    routing.sessionReferenceLimit
  );
  const lockedTeslaTrimId = getLockedTrimId(mergedAnalysis?.resolvedIdentity);
  const sideProfileModelY =
    isModelYJuniperLockedTrim(lockedTeslaTrimId) && isExteriorSideProfileShot(mergedAnalysis);
  const frontVisibleModelY =
    isModelYJuniperLockedTrim(lockedTeslaTrimId) && isExteriorFrontVisibleShot(mergedAnalysis);
  const preferFrontLighting =
    sideProfileModelY || (lowInputQuality && mergedAnalysis?.brandFamily === "tesla" && mergedAnalysis?.photoType === "exterior");
  const trimRefLimit =
    frontVisibleModelY
      ? Math.max(3, routing.trimReferenceLimit)
      : sideProfileModelY && lowInputQuality
      ? Math.max(4, routing.trimReferenceLimit)
      : sideProfileModelY || (lowInputQuality && mergedAnalysis?.brandFamily === "tesla")
        ? Math.max(3, routing.trimReferenceLimit)
        : routing.trimReferenceLimit;
  const pixelLockPromise = preparePixelLockArtifacts({
    imageUrl: params.imageUrl,
    analysis: mergedAnalysis,
    inputMeta: params.inputMeta,
    allowBackgroundSwap: policy.allowBackgroundSwap && editBackground !== KEEP_SAME_BACKGROUND_ID,
    shotContractId: routing.shotContractId,
  });

  const pixelLock = await pixelLockPromise;
  const generationSourceUrl =
    pixelLock.enabled && pixelLock.backgroundPlate?.plateUrl ? pixelLock.backgroundPlate.plateUrl : params.imageUrl;
  const falImageUrl = await resolveFalImageUrl(generationSourceUrl);
  const paintReferenceHex =
    mergedAnalysis?.photoType === "exterior" ? await sampleVehicleBodyColorHex(params.imageUrl) : null;
  const teslaTrimReferenceUrls = shouldUseTeslaTrimReference({
    analysis: mergedAnalysis,
    fragileVehicleMode: policy.fragileVehicleMode,
    retryMode: params.retryMode ?? false,
    lowInputQuality,
  })
    ? await getTeslaTrimReferenceDataUrls(lockedTeslaTrimId, {
        limit: trimRefLimit,
        viewAngle: mergedAnalysis?.viewAngle,
        preferFrontLightingAnchors: preferFrontLighting,
        preferFrontGeometryAnchors: frontVisibleModelY,
        preferredColorHint: getPaintReferenceHint(paintReferenceHex),
      })
    : [];
  const enrichedAnalysis = withPaintReferenceHex(mergedAnalysis, paintReferenceHex);
  const prompt = [
    buildEnhancePrompt({
      background: editBackground,
      lighting: editLighting,
      analysis: enrichedAnalysis,
      sceneAnchor: parsedSceneAnchor,
      sessionReferenceContext: getSessionReferenceContextFromSceneAnchor(params.sceneAnchor),
      paintReferenceHex,
      retryMode: params.retryMode ?? false,
      retryInstructions: params.retryInstructions ?? [],
      lowInputQuality,
      pixelLockBackgroundPlate: pixelLock.enabled && Boolean(pixelLock.backgroundPlate?.plateUrl),
    }),
    routing.authorityParts.length
      ? ` Authority parts for reranking and retries: ${routing.authorityParts.join(", ")}.`
      : "",
    buildTeslaOfficialTrimReferenceGuardrailInstruction({
      analysis: mergedAnalysis,
      trimReferenceCount: teslaTrimReferenceUrls.length,
      lowInputQuality,
    }),
    useSoftBackgroundReference
      ? buildSoftLocationReferenceInstruction(catalogEntry?.softReferenceStrength ?? "soft")
      : "",
    buildLocationSceneFingerprintInstruction(catalogEntry?.sceneFingerprint, mergedAnalysis),
    catalogEntry?.editorialContext
      ? buildLocationGuidanceInstruction(mergedAnalysis, policy.fragileVehicleMode)
      : "",
  ]
    .filter(Boolean)
    .join(" ");
  const job = await withTimeout(
    fal.queue.submit(routing.model, {
      input: buildEnhanceModelInput(routing.model, falImageUrl, prompt, [
        ...sessionIdentityReferenceUrls,
        ...teslaTrimReferenceUrls,
        ...locationReferenceImageUrls,
      ]),
      headers: getFalRequestHeaders({ includeMediaLifecycle: true }),
    }),
    PROVIDER_SUBMIT_TIMEOUT_MS,
    "Provider submit timed out"
  );
  const requestId = getRequestId(job);
  if (!requestId) {
    throw new Error(GENERIC_GENERATION_ERROR);
  }
  return {
    requestId,
    status: getQueueStatus(job),
    policy: {
      ...policy,
      adaptiveRouting: routing,
      authorityParts: deriveAuthorityParts(mergedAnalysis),
      editFragilityScore: deriveEditFragilityScore(mergedAnalysis, { lowInputQuality }),
      pixelLock,
    },
    inputQuality,
    previewResolution: PREVIEW_RESOLUTION,
  };
}

export async function getEnhanceJobStatus(params: {
  requestId: string;
  userId: string;
  model?: AdaptiveEnhanceModelId | null;
}): Promise<EnhanceStatusResult> {
  configureFalServer();
  const model = params.model ?? MODEL;
  let status;
  try {
    status = await withTimeout(
      fal.queue.status(model, {
        requestId: params.requestId,
        logs: true,
      }),
      PROVIDER_STATUS_TIMEOUT_MS,
      "Provider status timed out"
    );
  } catch (error) {
    if (isTransientProviderError(error)) {
      return {
        requestId: params.requestId,
        status: "IN_PROGRESS",
      };
    }

    return {
      requestId: params.requestId,
      status: "FAILED",
      error:
        error instanceof Error && error.message.trim()
          ? error.message
          : GENERIC_GENERATION_ERROR,
    };
  }
  const queueStatus = getQueueStatus(status);

  if (isTerminalQueueStatus(queueStatus)) {
    return {
      requestId: params.requestId,
      status: queueStatus,
      error: getProviderErrorMessage(status) ?? GENERIC_GENERATION_ERROR,
    };
  }

  if (queueStatus !== "COMPLETED") {
    return {
      requestId: params.requestId,
      status: queueStatus,
    };
  }

  let result;
  try {
    result = await withTimeout(
      fal.queue.result(model, { requestId: params.requestId }),
      PROVIDER_RESULT_TIMEOUT_MS,
      "Provider result timed out"
    );
  } catch (error) {
    if (isTransientProviderError(error)) {
      return {
        requestId: params.requestId,
        status: RESULT_PENDING_STATUS,
      };
    }

    return {
      requestId: params.requestId,
      status: "FAILED",
      error:
        error instanceof Error && error.message.trim()
          ? error.message
          : GENERIC_GENERATION_ERROR,
    };
  }

  const images = (result.data as { images?: { url: string }[] })?.images;
  const url = images?.[0]?.url;
  if (!url) {
    return {
      requestId: params.requestId,
      status: "FAILED",
      error: "The provider finished but did not return an image.",
    };
  }

  await chargeCompletedEnhance({
    userId: params.userId,
    requestId: params.requestId,
  });

  return {
    requestId: params.requestId,
    status: "COMPLETED",
    url,
  };
}

export async function validateEnhancedPhoto(params: {
  originalUrl: string;
  enhancedUrl: string;
  analysis?: unknown;
  canonicalAnalysis?: unknown;
  sceneAnchor?: unknown;
  background?: string;
  lighting?: string;
  inputMeta?: InputPhotoMeta;
  pixelLock?: PixelLockArtifactRecord | null;
}): Promise<QaValidationResult> {
  const parsedAnalysis = params.analysis ? normalizePhotoAnalysis(params.analysis) : null;
  const parsedCanonicalAnalysis = params.canonicalAnalysis
    ? normalizePhotoAnalysis(params.canonicalAnalysis)
    : null;
  const mergedAnalysis = mergePhotoWithCanonicalAnalysis(parsedAnalysis, parsedCanonicalAnalysis);
  const paintReferenceHex =
    mergedAnalysis?.photoType === "exterior" ? await sampleVehicleBodyColorHex(params.originalUrl) : null;
  const enrichedAnalysis = withPaintReferenceHex(mergedAnalysis, paintReferenceHex);
  const policy = getTeslaEditPolicy(enrichedAnalysis);
  const inputQuality = deriveInputQualityAssessment(enrichedAnalysis, params.inputMeta);
  const normalizedLighting = normalizeLightingPresetId(params.lighting ?? "sunset");
  const lowInputQuality = isLowInputQualityForGeneration(inputQuality);
  const qa = mergeQaWithPixelLock(
    await runPhotoQa({
      originalUrl: params.originalUrl,
      enhancedUrl: params.enhancedUrl,
      analysis: enrichedAnalysis,
      canonicalAnalysis: null,
      background: policy.allowBackgroundSwap ? params.background ?? "miami_beach" : "none",
      lighting: normalizedLighting,
      sceneAnchor: params.sceneAnchor,
      lowInputQuality,
      pixelLock: params.pixelLock
        ? {
            enabled: params.pixelLock.enabled,
            compositeApplied: Boolean(params.pixelLock.composite?.applied),
          }
        : undefined,
    }),
    params.pixelLock
  );
  const outputQuality = deriveOutputQualityAssessment({
    qa,
    requestedBackground: params.background ?? "miami_beach",
    requestedLighting: normalizedLighting,
    allowBackgroundSwap: policy.allowBackgroundSwap,
  });
  const betterThanInput = outputQuality.score > inputQuality.score;
  const finalQaBlockReason = getFinalQaBlockReason({ qa, analysis: enrichedAnalysis });
  const feedbackSummary = getLearningFeedbackSummary({
    analysis: enrichedAnalysis,
    qa,
  });
  const retryInstructions = buildRetryInstructions({
    analysis: enrichedAnalysis,
    qa,
    finalQaBlockReason,
  });
  const cueTuningHints = getTeslaCueTuningHints({
    modelFamily: enrichedAnalysis?.model,
    feedbackCodes: feedbackSummary.topCodes,
  });
  const retryClass = classifyRetryDrift({
    analysis: enrichedAnalysis,
    qa,
    finalQaBlockReason,
  });
  const ranking = scoreQaCandidate({
    qa,
    outputQuality,
    betterThanInput,
    analysis: enrichedAnalysis,
  });

  if (qa.decision === "fail" || qa.decision === "retry" || Boolean(finalQaBlockReason)) {
    return {
      accepted: false,
      error: `${qa.reason}${finalQaBlockReason ? ` ${finalQaBlockReason}` : ""}`.trim(),
      qa,
      outputQuality,
      betterThanInput,
      feedbackSummary,
      retryInstructions,
      cueTuningHints,
      retryClass,
      ranking,
    };
  }

  const improvementBlock = getImprovementBlock({
    inputScore: inputQuality.score,
    outputScore: outputQuality.score,
    inputIsStrong: inputQuality.isStrong,
    skipComparison: qa.artifactFlags.includes("qa_error"),
  });
  if (improvementBlock) {
    return {
      accepted: false,
      error: improvementBlock,
      qa,
      outputQuality,
      betterThanInput: false,
      feedbackSummary,
      retryInstructions,
      cueTuningHints,
      retryClass,
      ranking,
    };
  }

  return {
    accepted: true,
    qa,
    outputQuality,
    betterThanInput,
    feedbackSummary,
    retryInstructions,
    cueTuningHints,
    retryClass,
    ranking,
  };
}

export async function generateAndRankEnhanceCandidates(params: {
  imageUrl: string;
  analysis?: unknown;
  canonicalAnalysis?: unknown;
  sceneAnchor?: unknown;
  background?: string;
  lighting?: string;
  inputMeta?: InputPhotoMeta;
  retryMode?: boolean;
  retryInstructions?: string[];
  model: AdaptiveEnhanceModelId;
  candidateCount: number;
  pixelLock?: PixelLockArtifactRecord | null;
}): Promise<Array<BlockingEnhanceCandidate & { validation: QaValidationResult }>> {
  const parsedAnalysis = params.analysis ? normalizePhotoAnalysis(params.analysis) : null;
  const parsedCanonicalAnalysis = params.canonicalAnalysis
    ? normalizePhotoAnalysis(params.canonicalAnalysis)
    : null;
  const mergedAnalysis = mergePhotoWithCanonicalAnalysis(parsedAnalysis, parsedCanonicalAnalysis);
  const paintReferenceHex =
    mergedAnalysis?.photoType === "exterior" ? await sampleVehicleBodyColorHex(params.imageUrl) : null;
  const enrichedAnalysis = withPaintReferenceHex(mergedAnalysis, paintReferenceHex);
  const inputQuality = deriveInputQualityAssessment(enrichedAnalysis, params.inputMeta);
  const lowInputQuality = isLowInputQualityForGeneration(inputQuality);
  const editBackground = params.background ?? "miami_beach";
  const editLighting = normalizeLightingPresetId(params.lighting ?? "sunset");
  const routing = getGenerationRoutingDecision({
    analysis: enrichedAnalysis,
    lowInputQuality,
    retryMode: params.retryMode ?? false,
    requireStrictQa: getTeslaEditPolicy(enrichedAnalysis).requireStrictQa,
    allowBackgroundSwap: getTeslaEditPolicy(enrichedAnalysis).allowBackgroundSwap,
    baseModel: params.model,
    hardModel: params.model,
  });
  const preparedPixelLock = await preparePixelLockArtifacts({
    imageUrl: params.imageUrl,
    analysis: enrichedAnalysis,
    inputMeta: params.inputMeta,
    allowBackgroundSwap: getTeslaEditPolicy(enrichedAnalysis).allowBackgroundSwap && editBackground !== KEEP_SAME_BACKGROUND_ID,
    shotContractId: routing.shotContractId,
    existingPixelLock: params.pixelLock ?? null,
  });
  const sessionIdentityReferenceUrls = getSessionIdentityReferenceUrls(
    params.sceneAnchor,
    enrichedAnalysis,
    routing.sessionReferenceLimit
  );
  const lockedTeslaTrimId = getLockedTrimId(enrichedAnalysis?.resolvedIdentity);
  const sideProfileModelY =
    isModelYJuniperLockedTrim(lockedTeslaTrimId) && isExteriorSideProfileShot(enrichedAnalysis);
  const frontVisibleModelY =
    isModelYJuniperLockedTrim(lockedTeslaTrimId) && isExteriorFrontVisibleShot(enrichedAnalysis);
  const paintReferenceHint = getPaintReferenceHint(paintReferenceHex);
  const teslaTrimReferenceUrls = shouldUseTeslaTrimReference({
    analysis: enrichedAnalysis,
    fragileVehicleMode: getTeslaEditPolicy(enrichedAnalysis).fragileVehicleMode,
    retryMode: params.retryMode ?? false,
    lowInputQuality,
  })
    ? await getTeslaTrimReferenceDataUrls(lockedTeslaTrimId, {
        limit:
          frontVisibleModelY
            ? Math.max(3, routing.trimReferenceLimit)
            : sideProfileModelY && lowInputQuality
            ? Math.max(4, routing.trimReferenceLimit)
            : sideProfileModelY
              ? Math.max(3, routing.trimReferenceLimit)
              : routing.trimReferenceLimit,
        viewAngle: enrichedAnalysis?.viewAngle,
        preferFrontLightingAnchors:
          sideProfileModelY ||
          (lowInputQuality && enrichedAnalysis?.brandFamily === "tesla" && enrichedAnalysis?.photoType === "exterior"),
        preferFrontGeometryAnchors: frontVisibleModelY,
        preferredColorHint: paintReferenceHint,
      })
    : [];
  const prompt = buildEnhancePrompt({
    background: editBackground,
    lighting: editLighting,
    analysis: enrichedAnalysis,
    sceneAnchor: normalizeSceneAnchor(params.sceneAnchor),
    sessionReferenceContext: getSessionReferenceContextFromSceneAnchor(params.sceneAnchor),
    paintReferenceHex,
    retryMode: params.retryMode ?? false,
    retryInstructions: params.retryInstructions ?? [],
    lowInputQuality,
    pixelLockBackgroundPlate: preparedPixelLock.enabled && Boolean(preparedPixelLock.backgroundPlate?.plateUrl),
  });
  const generationSourceUrl =
    preparedPixelLock.enabled && preparedPixelLock.backgroundPlate?.plateUrl
      ? preparedPixelLock.backgroundPlate.plateUrl
      : params.imageUrl;

  const promptVariants = buildCandidatePromptVariants({
    prompt,
    analysis: enrichedAnalysis,
    shotContractId: routing.shotContractId,
    count: params.candidateCount,
    retryClass: null,
  });

  const candidates = await Promise.all(
    promptVariants.map(async (variant) => {
      const providerUrl = await runBlockingEnhanceCandidate({
        imageUrl: generationSourceUrl,
        prompt: variant.prompt,
        model: params.model,
        referenceImageUrls: [...sessionIdentityReferenceUrls, ...teslaTrimReferenceUrls],
      });
      const finalized = await finalizeGeneratedEnhanceImage({
        originalUrl: params.imageUrl,
        generatedUrl: providerUrl,
        pixelLock: preparedPixelLock,
      });
      const validation = await validateEnhancedPhoto({
        originalUrl: params.imageUrl,
        enhancedUrl: finalized.finalUrl,
        analysis: enrichedAnalysis,
        canonicalAnalysis: null,
        sceneAnchor: params.sceneAnchor,
        background: editBackground,
        lighting: editLighting,
        inputMeta: params.inputMeta,
        pixelLock: finalized.pixelLock,
      });
      return {
        url: finalized.finalUrl,
        providerUrl,
        promptVariantId: variant.id,
        pixelLock: finalized.pixelLock,
        validation,
      };
    })
  );

  return candidates.sort((a, b) => b.validation.ranking.total - a.validation.ranking.total);
}

export function getGenericEnhanceError(error: unknown) {
  if (error instanceof Error) {
    const rawMessage = error.message.toLowerCase();
    if (
      rawMessage.includes("image") ||
      rawMessage.includes("url") ||
      rawMessage.includes("unprocessable entity") ||
      rawMessage.includes("error validating the input")
    ) {
      return GENERIC_INPUT_ERROR;
    }
  }

  return GENERIC_GENERATION_ERROR;
}
