import "server-only";

import { fal } from "@fal-ai/client";
import { buildEnhancePrompt, normalizeLightingPresetId } from "@/lib/turo-enhance";
import { getTeslaEditPolicy } from "@/lib/brand-policies";
import {
  deriveInputQualityAssessment,
  isLowInputQualityForGeneration,
  getLockedTrimConfidence,
  getLockedTrimId,
  getPreferredTeslaTrimConfidence,
  getPreferredTeslaTrimId,
  getLearningFeedbackSummary,
  mergePhotoWithCanonicalAnalysis,
  normalizePhotoAnalysis,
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
import {
  imageUrlToFrontFasciaTopologyCropDataUrl,
  imageUrlToFrontIdentityCropDataUrl,
  getTeslaTrimFrontFasciaTopologyCropDataUrls,
  getTeslaTrimFrontIdentityCropDataUrls,
  getTeslaTrimReferenceDataUrls,
  sampleVehicleBodyColorHex,
} from "@/lib/vision-utils";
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
  const preferredTrimId = getPreferredTeslaTrimId({
    model: options.analysis.model,
    resolvedIdentity: resolved,
    identityHypotheses: options.analysis.identityHypotheses,
    rawTrimLabel: options.analysis.rawIdentitySuggestions?.trimSuggestion,
  });
  if (!preferredTrimId) return false;
  const preferredTrimConfidence = getPreferredTeslaTrimConfidence({
    model: options.analysis.model,
    resolvedIdentity: resolved,
    identityHypotheses: options.analysis.identityHypotheses,
    rawTrimLabel: options.analysis.rawIdentitySuggestions?.trimSuggestion,
  });
  const forceModelYBaseRwdTrimRefs =
    preferredTrimId === "model_y_base" &&
    resolved?.generationCode === "model_y_juniper" &&
    options.analysis.photoType === "exterior" &&
    (options.analysis.viewAngle === "front" || options.analysis.viewAngle === "front_three_quarter");
  const isJuniperModelYExterior =
    isModelYJuniperLockedTrim(preferredTrimId) && options.analysis.photoType === "exterior";
  if (preferredTrimConfidence < (forceModelYBaseRwdTrimRefs ? 0.52 : isJuniperModelYExterior ? 0.74 : 0.84)) return false;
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
  const preferredTrimId = getPreferredTeslaTrimId({
    model: options.analysis?.model,
    resolvedIdentity: options.analysis?.resolvedIdentity,
    identityHypotheses: options.analysis?.identityHypotheses,
    rawTrimLabel: options.analysis?.rawIdentitySuggestions?.trimSuggestion,
  });
  const forceModelYBaseRwdIdentityMode = shouldForceModelYBaseRwdIdentityMode(preferredTrimId, options.analysis);
  const absoluteIdentitySuffix = forceModelYBaseRwdIdentityMode
    ? " Candidate bias: absolute Base RWD Juniper identity first. Keep the exact 2026 Model Y Base RWD front, debadged nose, Base wheel-cover language, and Juniper-only fascia. If the requested scene conflicts, weaken the scene and keep the car exact."
    : "";
  const variants = [{ id: "primary", prompt: `${options.prompt}${absoluteIdentitySuffix}` }];
  if (options.count <= 1) return variants;

  variants.push({
    id: "identity_bias",
    prompt:
      `${options.prompt}${absoluteIdentitySuffix} Candidate bias: preserve vehicle identity and framing above all else. If scene styling conflicts with the uploaded car, reduce scene strength and keep the car unchanged.`,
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
      prompt: `${options.prompt}${absoluteIdentitySuffix} ${thirdVariantSuffix}`,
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

function shouldForceModelYBaseRwdSixPack(trimId: string | null | undefined, analysis: PhotoAnalysis | null | undefined) {
  return trimId === "model_y_base" && isExteriorFrontVisibleShot(analysis);
}

function shouldForceModelYBaseRwdIdentityMode(trimId: string | null | undefined, analysis: PhotoAnalysis | null | undefined) {
  return trimId === "model_y_base" && analysis?.photoType === "exterior";
}

function shouldUseModelYBaseRwdFrontIdentityCrops(trimId: string | null | undefined, analysis: PhotoAnalysis | null | undefined) {
  return (
    trimId === "model_y_base" &&
    analysis?.photoType === "exterior" &&
    (analysis.viewAngle === "front" || analysis.viewAngle === "front_three_quarter")
  );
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

function uniqueReferenceUrls(urls: Array<string | null | undefined>) {
  return Array.from(new Set(urls.filter((value): value is string => Boolean(value))));
}

function shouldUseModelYBaseRwdWhiteGeometryAnchors(
  trimId: string | null | undefined,
  analysis: PhotoAnalysis | null | undefined,
  paintReferenceHint: "light" | "dark" | null
) {
  return (
    trimId === "model_y_base" &&
    analysis?.photoType === "exterior" &&
    (analysis.viewAngle === "front" || analysis.viewAngle === "front_three_quarter") &&
    (analysis.teslaPaint?.darkTone === true || paintReferenceHint === "dark")
  );
}

function shouldUseModelYBaseRwdDarkFrontOnlyGeometryLock(
  trimId: string | null | undefined,
  analysis: PhotoAnalysis | null | undefined,
  paintReferenceHint: "light" | "dark" | null
) {
  return (
    shouldUseModelYBaseRwdWhiteGeometryAnchors(trimId, analysis, paintReferenceHint) &&
    (analysis?.viewAngle === "front" || analysis?.viewAngle === "front_three_quarter")
  );
}

function buildModelYBaseRwdWhiteGeometryInstruction(options: {
  analysis: PhotoAnalysis | null | undefined;
  whiteReferenceCount: number;
  frontOnlyGeometryLock?: boolean;
  topologyReferenceCount?: number;
}) {
  if (!options.analysis || options.whiteReferenceCount <= 0) return "";
  const trimId = getPreferredTeslaTrimId({
    model: options.analysis.model,
    resolvedIdentity: options.analysis.resolvedIdentity,
    identityHypotheses: options.analysis.identityHypotheses,
    rawTrimLabel: options.analysis.rawIdentitySuggestions?.trimSuggestion,
  });
  if (trimId !== "model_y_base") return "";
  if (
    !(options.analysis.viewAngle === "front" || options.analysis.viewAngle === "front_three_quarter") ||
    !(options.analysis.teslaPaint?.darkTone === true)
  ) {
    return "";
  }
  const targetPaint = options.analysis.teslaPaint?.displayName ?? "the requested dark paint";
  const frontOnlySuffix = options.frontOnlyGeometryLock
    ? " For this dark front-facing shot, the supplied Pearl White references are the front-end geometry authority. Let dark refs inform only body finish, paint depth, and overall dark-surface rendering; do not let dark refs rewrite the hood line, nose volume, fascia contour, lower opening, or upper light geometry."
    : "";
  const topologySuffix =
    (options.topologyReferenceCount ?? 0) > 0
      ? " Additional Pearl White topology crops isolate the front fascia truth: hood-to-bumper shutline, center nose volume, subtle horizontal fascia crease, sensor-circle placement when visible, and lower intake opening shape."
      : "";
  return ` Additional Pearl White Multi-Coat Model Y Base RWD references are included only as shape anchors for the 2026 Juniper body and front-end geometry. Use them to preserve the hood shut line, upper light slit, outer-eye signature, debadged nose, lower intake, and body surfacing readability. Do not copy Pearl White paint, bright exposure, or white-car reflections from those references. Keep the final vehicle paint exactly ${targetPaint}.${frontOnlySuffix}${topologySuffix}`;
}

function buildTeslaOfficialTrimReferenceGuardrailInstruction(options: {
  analysis: PhotoAnalysis | null;
  trimReferenceCount: number;
  lowInputQuality?: boolean;
}) {
  if (options.trimReferenceCount <= 0 || !options.analysis) return "";
  if (options.analysis.brandFamily !== "tesla") return "";
  const trim = getPreferredTeslaTrimId({
    model: options.analysis.model,
    resolvedIdentity: options.analysis.resolvedIdentity,
    identityHypotheses: options.analysis.identityHypotheses,
    rawTrimLabel: options.analysis.rawIdentitySuggestions?.trimSuggestion,
  });
  if (!trim) return "";
  const boost =
    options.lowInputQuality
      ? " The upload has limited lighting or technical quality—lean harder on these trim references for correct exterior identity while keeping the upload's wheels, paint, and stance."
      : "";
  if (trim === "model_y_base" && options.trimReferenceCount >= 3) {
    return ` The supplied Model Y Base RWD reference images are mandatory identity anchors for this edit. Match their Base RWD Juniper front geometry, upper-light behavior, lower-lamp placement, clean debadged nose, and overall Base front language as a hard constraint while still preserving the uploaded car's paint, wheels, reflections, and pose. Never drift toward the legacy pre-refresh Model Y, a Premium-style continuous light bar, or a different trim.${boost}`;
  }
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
  const lockedTeslaTrimId = getPreferredTeslaTrimId({
    model: mergedAnalysis?.model,
    resolvedIdentity: mergedAnalysis?.resolvedIdentity,
    identityHypotheses: mergedAnalysis?.identityHypotheses,
    rawTrimLabel: mergedAnalysis?.rawIdentitySuggestions?.trimSuggestion,
  });
  const sideProfileModelY =
    isModelYJuniperLockedTrim(lockedTeslaTrimId) && isExteriorSideProfileShot(mergedAnalysis);
  const frontVisibleModelY =
    isModelYJuniperLockedTrim(lockedTeslaTrimId) && isExteriorFrontVisibleShot(mergedAnalysis);
  const preferFrontLighting =
    sideProfileModelY || (lowInputQuality && mergedAnalysis?.brandFamily === "tesla" && mergedAnalysis?.photoType === "exterior");
  const forceModelYBaseRwdSixPack = shouldForceModelYBaseRwdSixPack(lockedTeslaTrimId, mergedAnalysis);
  const forceModelYBaseRwdIdentityMode = shouldForceModelYBaseRwdIdentityMode(lockedTeslaTrimId, mergedAnalysis);
  const useModelYBaseRwdFrontIdentityCrops = shouldUseModelYBaseRwdFrontIdentityCrops(lockedTeslaTrimId, mergedAnalysis);
  const trimRefLimit =
    forceModelYBaseRwdIdentityMode
      ? 3
      : forceModelYBaseRwdSixPack
      ? 3
      : frontVisibleModelY
      ? Math.max(3, routing.trimReferenceLimit)
      : sideProfileModelY && lowInputQuality
      ? Math.max(4, routing.trimReferenceLimit)
      : sideProfileModelY || (lowInputQuality && mergedAnalysis?.brandFamily === "tesla")
        ? Math.max(3, routing.trimReferenceLimit)
        : routing.trimReferenceLimit;

  const falImageUrl = await resolveFalImageUrl(params.imageUrl);
  const paintReferenceHex =
    mergedAnalysis?.photoType === "exterior" ? await sampleVehicleBodyColorHex(params.imageUrl) : null;
  const paintReferenceHint = getPaintReferenceHint(paintReferenceHex);
  const useModelYBaseRwdWhiteGeometryAnchors = shouldUseModelYBaseRwdWhiteGeometryAnchors(
    lockedTeslaTrimId,
    mergedAnalysis,
    paintReferenceHint
  );
  const useModelYBaseRwdDarkFrontOnlyGeometryLock = shouldUseModelYBaseRwdDarkFrontOnlyGeometryLock(
    lockedTeslaTrimId,
    mergedAnalysis,
    paintReferenceHint
  );
  const shouldAttachTeslaTrimReferences = shouldUseTeslaTrimReference({
    analysis: mergedAnalysis,
    fragileVehicleMode: policy.fragileVehicleMode,
    retryMode: params.retryMode ?? false,
    lowInputQuality,
  });
  const teslaTrimReferenceUrls = shouldAttachTeslaTrimReferences
    ? await getTeslaTrimReferenceDataUrls(lockedTeslaTrimId, {
        limit: useModelYBaseRwdDarkFrontOnlyGeometryLock ? 2 : trimRefLimit,
        viewAngle: useModelYBaseRwdDarkFrontOnlyGeometryLock ? "side" : mergedAnalysis?.viewAngle,
        preferFrontLightingAnchors: useModelYBaseRwdDarkFrontOnlyGeometryLock ? false : preferFrontLighting,
        preferFrontGeometryAnchors: useModelYBaseRwdDarkFrontOnlyGeometryLock ? false : frontVisibleModelY,
        preferredColorHint: paintReferenceHint,
      })
    : [];
  const teslaWhiteShapeReferenceUrls = useModelYBaseRwdWhiteGeometryAnchors
    ? await getTeslaTrimReferenceDataUrls(lockedTeslaTrimId, {
        limit: useModelYBaseRwdDarkFrontOnlyGeometryLock ? 1 : 2,
        viewAngle: mergedAnalysis?.viewAngle,
        preferFrontGeometryAnchors: true,
        preferredColorHint: "light",
        preferredColorways: ["Pearl White Multi-Coat"],
      })
    : [];
  const originalFrontIdentityCropReferenceUrls = useModelYBaseRwdFrontIdentityCrops
    ? [
        await imageUrlToFrontIdentityCropDataUrl(params.imageUrl, {
          facingDirection: mergedAnalysis?.facingDirection,
          viewAngle: mergedAnalysis?.viewAngle,
        }),
      ]
    : [];
  const teslaFrontIdentityCropReferenceUrls =
    useModelYBaseRwdFrontIdentityCrops && !useModelYBaseRwdDarkFrontOnlyGeometryLock
    ? await getTeslaTrimFrontIdentityCropDataUrls(lockedTeslaTrimId, {
        limit: 2,
        viewAngle: mergedAnalysis?.viewAngle,
        preferredColorHint: paintReferenceHint,
      })
    : [];
  const originalFrontFasciaTopologyCropReferenceUrls = useModelYBaseRwdDarkFrontOnlyGeometryLock
    ? [
        await imageUrlToFrontFasciaTopologyCropDataUrl(params.imageUrl, {
          facingDirection: mergedAnalysis?.facingDirection,
          viewAngle: mergedAnalysis?.viewAngle,
        }),
      ]
    : [];
  const teslaWhiteFrontIdentityCropReferenceUrls = useModelYBaseRwdWhiteGeometryAnchors
    ? await getTeslaTrimFrontIdentityCropDataUrls(lockedTeslaTrimId, {
        limit: useModelYBaseRwdDarkFrontOnlyGeometryLock ? 2 : 1,
        viewAngle: mergedAnalysis?.viewAngle,
        preferredColorHint: "light",
        preferredColorways: ["Pearl White Multi-Coat"],
      })
    : [];
  const teslaWhiteFrontFasciaTopologyCropReferenceUrls = useModelYBaseRwdDarkFrontOnlyGeometryLock
    ? await getTeslaTrimFrontFasciaTopologyCropDataUrls(lockedTeslaTrimId, {
        limit: 2,
        viewAngle: mergedAnalysis?.viewAngle,
        preferredColorHint: "light",
        preferredColorways: ["Pearl White Multi-Coat"],
      })
    : [];
  const effectiveLocationReferenceImageUrls = forceModelYBaseRwdIdentityMode ? [] : locationReferenceImageUrls;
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
    }),
    routing.authorityParts.length
      ? ` Authority parts for reranking and retries: ${routing.authorityParts.join(", ")}.`
      : "",
    buildTeslaOfficialTrimReferenceGuardrailInstruction({
      analysis: mergedAnalysis,
      trimReferenceCount: teslaTrimReferenceUrls.length,
      lowInputQuality,
    }),
    buildModelYBaseRwdWhiteGeometryInstruction({
      analysis: enrichedAnalysis,
      whiteReferenceCount:
        teslaWhiteShapeReferenceUrls.length + teslaWhiteFrontIdentityCropReferenceUrls.length,
      frontOnlyGeometryLock: useModelYBaseRwdDarkFrontOnlyGeometryLock,
      topologyReferenceCount:
        originalFrontFasciaTopologyCropReferenceUrls.length +
        teslaWhiteFrontFasciaTopologyCropReferenceUrls.length,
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
  const effectiveModel = forceModelYBaseRwdIdentityMode ? "fal-ai/nano-banana-2/edit" : routing.model;
  const job = await withTimeout(
    fal.queue.submit(effectiveModel, {
      input: buildEnhanceModelInput(
        effectiveModel,
        falImageUrl,
        prompt,
        uniqueReferenceUrls([
          ...sessionIdentityReferenceUrls,
          ...originalFrontIdentityCropReferenceUrls,
          ...originalFrontFasciaTopologyCropReferenceUrls,
          ...teslaWhiteFrontIdentityCropReferenceUrls,
          ...teslaWhiteFrontFasciaTopologyCropReferenceUrls,
          ...teslaWhiteShapeReferenceUrls,
          ...teslaFrontIdentityCropReferenceUrls,
          ...teslaTrimReferenceUrls,
          ...effectiveLocationReferenceImageUrls,
        ])
      ),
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
  const qa = await runPhotoQa({
    originalUrl: params.originalUrl,
    enhancedUrl: params.enhancedUrl,
    analysis: enrichedAnalysis,
    canonicalAnalysis: null,
    background: policy.allowBackgroundSwap ? params.background ?? "miami_beach" : "none",
    lighting: normalizedLighting,
    sceneAnchor: params.sceneAnchor,
    lowInputQuality,
  });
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
  const sessionIdentityReferenceUrls = getSessionIdentityReferenceUrls(
    params.sceneAnchor,
    enrichedAnalysis,
    routing.sessionReferenceLimit
  );
  const lockedTeslaTrimId = getPreferredTeslaTrimId({
    model: enrichedAnalysis?.model,
    resolvedIdentity: enrichedAnalysis?.resolvedIdentity,
    identityHypotheses: enrichedAnalysis?.identityHypotheses,
    rawTrimLabel: enrichedAnalysis?.rawIdentitySuggestions?.trimSuggestion,
  });
  const sideProfileModelY =
    isModelYJuniperLockedTrim(lockedTeslaTrimId) && isExteriorSideProfileShot(enrichedAnalysis);
  const frontVisibleModelY =
    isModelYJuniperLockedTrim(lockedTeslaTrimId) && isExteriorFrontVisibleShot(enrichedAnalysis);
  const forceModelYBaseRwdSixPack = shouldForceModelYBaseRwdSixPack(lockedTeslaTrimId, enrichedAnalysis);
  const forceModelYBaseRwdIdentityMode = shouldForceModelYBaseRwdIdentityMode(lockedTeslaTrimId, enrichedAnalysis);
  const useModelYBaseRwdFrontIdentityCrops = shouldUseModelYBaseRwdFrontIdentityCrops(lockedTeslaTrimId, enrichedAnalysis);
  const paintReferenceHint = getPaintReferenceHint(paintReferenceHex);
  const useModelYBaseRwdWhiteGeometryAnchors = shouldUseModelYBaseRwdWhiteGeometryAnchors(
    lockedTeslaTrimId,
    enrichedAnalysis,
    paintReferenceHint
  );
  const useModelYBaseRwdDarkFrontOnlyGeometryLock = shouldUseModelYBaseRwdDarkFrontOnlyGeometryLock(
    lockedTeslaTrimId,
    enrichedAnalysis,
    paintReferenceHint
  );
  const shouldAttachTeslaTrimReferences = shouldUseTeslaTrimReference({
    analysis: enrichedAnalysis,
    fragileVehicleMode: getTeslaEditPolicy(enrichedAnalysis).fragileVehicleMode,
    retryMode: params.retryMode ?? false,
    lowInputQuality,
  });
  const teslaTrimReferenceUrls = shouldAttachTeslaTrimReferences
    ? await getTeslaTrimReferenceDataUrls(lockedTeslaTrimId, {
        limit:
          useModelYBaseRwdDarkFrontOnlyGeometryLock
            ? 2
            : forceModelYBaseRwdIdentityMode
            ? 3
            : forceModelYBaseRwdSixPack
            ? 3
            : frontVisibleModelY
            ? Math.max(3, routing.trimReferenceLimit)
            : sideProfileModelY && lowInputQuality
            ? Math.max(4, routing.trimReferenceLimit)
            : sideProfileModelY
              ? Math.max(3, routing.trimReferenceLimit)
              : routing.trimReferenceLimit,
        viewAngle: useModelYBaseRwdDarkFrontOnlyGeometryLock ? "side" : enrichedAnalysis?.viewAngle,
        preferFrontLightingAnchors:
          useModelYBaseRwdDarkFrontOnlyGeometryLock
            ? false
            : sideProfileModelY ||
          (lowInputQuality && enrichedAnalysis?.brandFamily === "tesla" && enrichedAnalysis?.photoType === "exterior"),
        preferFrontGeometryAnchors: useModelYBaseRwdDarkFrontOnlyGeometryLock ? false : frontVisibleModelY,
        preferredColorHint: paintReferenceHint,
      })
    : [];
  const teslaWhiteShapeReferenceUrls = useModelYBaseRwdWhiteGeometryAnchors
    ? await getTeslaTrimReferenceDataUrls(lockedTeslaTrimId, {
        limit: useModelYBaseRwdDarkFrontOnlyGeometryLock ? 1 : 2,
        viewAngle: enrichedAnalysis?.viewAngle,
        preferFrontGeometryAnchors: true,
        preferredColorHint: "light",
        preferredColorways: ["Pearl White Multi-Coat"],
      })
    : [];
  const originalFrontIdentityCropReferenceUrls = useModelYBaseRwdFrontIdentityCrops
    ? [
        await imageUrlToFrontIdentityCropDataUrl(params.imageUrl, {
          facingDirection: enrichedAnalysis?.facingDirection,
          viewAngle: enrichedAnalysis?.viewAngle,
        }),
      ]
    : [];
  const teslaFrontIdentityCropReferenceUrls =
    useModelYBaseRwdFrontIdentityCrops && !useModelYBaseRwdDarkFrontOnlyGeometryLock
    ? await getTeslaTrimFrontIdentityCropDataUrls(lockedTeslaTrimId, {
        limit: 2,
        viewAngle: enrichedAnalysis?.viewAngle,
        preferredColorHint: paintReferenceHint,
      })
    : [];
  const originalFrontFasciaTopologyCropReferenceUrls = useModelYBaseRwdDarkFrontOnlyGeometryLock
    ? [
        await imageUrlToFrontFasciaTopologyCropDataUrl(params.imageUrl, {
          facingDirection: enrichedAnalysis?.facingDirection,
          viewAngle: enrichedAnalysis?.viewAngle,
        }),
      ]
    : [];
  const teslaWhiteFrontIdentityCropReferenceUrls = useModelYBaseRwdWhiteGeometryAnchors
    ? await getTeslaTrimFrontIdentityCropDataUrls(lockedTeslaTrimId, {
        limit: useModelYBaseRwdDarkFrontOnlyGeometryLock ? 2 : 1,
        viewAngle: enrichedAnalysis?.viewAngle,
        preferredColorHint: "light",
        preferredColorways: ["Pearl White Multi-Coat"],
      })
    : [];
  const teslaWhiteFrontFasciaTopologyCropReferenceUrls = useModelYBaseRwdDarkFrontOnlyGeometryLock
    ? await getTeslaTrimFrontFasciaTopologyCropDataUrls(lockedTeslaTrimId, {
        limit: 2,
        viewAngle: enrichedAnalysis?.viewAngle,
        preferredColorHint: "light",
        preferredColorways: ["Pearl White Multi-Coat"],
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
  });

  const promptVariants = buildCandidatePromptVariants({
    prompt,
    analysis: enrichedAnalysis,
    shotContractId: routing.shotContractId,
    count: params.candidateCount,
    retryClass: null,
  });

  const candidates = await Promise.all(
    promptVariants.map(async (variant) => {
      const effectiveModel = forceModelYBaseRwdIdentityMode ? "fal-ai/nano-banana-2/edit" : params.model;
      const url = await runBlockingEnhanceCandidate({
        imageUrl: params.imageUrl,
        prompt: variant.prompt,
        model: effectiveModel,
        referenceImageUrls: uniqueReferenceUrls([
          ...sessionIdentityReferenceUrls,
          ...originalFrontIdentityCropReferenceUrls,
          ...originalFrontFasciaTopologyCropReferenceUrls,
          ...teslaWhiteFrontIdentityCropReferenceUrls,
          ...teslaWhiteFrontFasciaTopologyCropReferenceUrls,
          ...teslaWhiteShapeReferenceUrls,
          ...teslaFrontIdentityCropReferenceUrls,
          ...teslaTrimReferenceUrls,
        ]),
      });
      const validation = await validateEnhancedPhoto({
        originalUrl: params.imageUrl,
        enhancedUrl: url,
        analysis: enrichedAnalysis,
        canonicalAnalysis: null,
        sceneAnchor: params.sceneAnchor,
        background: editBackground,
        lighting: editLighting,
        inputMeta: params.inputMeta,
      });
      return {
        url,
        promptVariantId: variant.id,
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
