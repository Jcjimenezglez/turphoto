import "server-only";
import { buildPresetEnhanceImageUrls, planPresetEnhance } from "@/lib/preset-enhance-plan";

import { fal } from "@fal-ai/client";
import {
  buildPresetEnhancePrompt,
  compactLocationSceneCue,
  normalizeEnhanceBackgroundId,
  normalizeLightingPresetId,
  resolvePromptLocationLabelText,
  resolvePromptLocationSceneText,
} from "@/lib/turo-enhance";
import { getTeslaEditPolicy } from "@/lib/brand-policies";
import {
  deriveInputQualityAssessment,
  getQualityLabel,
  isLowInputQualityForGeneration,
  getPreferredTeslaTrimConfidence,
  getPreferredTeslaTrimId,
  getLearningFeedbackSummary,
  mergePhotoWithCanonicalAnalysis,
  deriveEnhanceFrameKind,
  shouldForceKeepSameEnhanceBackground,
  normalizePhotoAnalysis,
  type InputQualityAssessment,
  normalizePhotoQa,
  type PhotoAnalysis,
  type InputPhotoMeta,
  type PhotoQa,
} from "@/lib/photo-analysis";
import { getDetailCloseupType } from "@/lib/vehicle-detail-closeup";
import {
  scoreQaCandidate,
  type QaCandidateScore,
  type OutputQualityAssessment,
} from "@/lib/output-qa";
import { createAdminClient } from "@/lib/supabase/admin";
import { analytics } from "@/lib/heycatch-server";
import { configureFalServer } from "@/lib/fal-server";
import { getLocationSoftReferenceImage, LOCATION_CATALOG_BY_ID, type LocationFilter, type LocationSceneFingerprint } from "@/lib/location-catalog";
import { shouldAttachLocationSoftReference } from "@/lib/location-soft-reference";
import { getSessionReferenceContextFromSceneAnchor } from "@/lib/session-360-references";
import {
  deriveAuthorityParts,
  deriveEditFragilityScore,
  getGenerationRoutingDecision,
  type AdaptiveEnhanceModelId,
  type RetryDriftClass,
  type ShotContractId,
} from "@/lib/generation-routing";
import { getFalMediaLifecycle, getFalRequestHeaders } from "@/lib/fal-lifecycle";
import { requestCarLockMask } from "@/lib/car-lock-mask-fal";
import {
  NANO_BANANA_3_MODEL,
  buildNanoBanana3Input,
  chooseProviderAttempt,
  planEnhanceProvider,
  resolveConfiguredEnhanceModel,
  submitWithFallback,
  NANO_BANANA_3_MAX_LONG_EDGE,
  type EnhanceModelId,
  type ProviderAttempt,
} from "@/lib/enhance-models";
import {
  ENHANCE_MAX_LONG_EDGE,
  capEnhanceLongEdge,
  resolveEnhanceWorkingCopy,
  type EnhancePixelSize,
  type EnhanceWorkingFit,
} from "@/lib/enhance-image-size";
import sharp from "sharp";

export type { EnhanceModelId };

/**
 * New jobs use Nano Banana 3 Edit. Rollback is one env value: `SHOTURO_ENHANCE_MODEL=gpt-image-2.5`.
 * Jobs already in flight keep polling the model saved in their policy, so flipping it is safe.
 */
function resolveEnhanceModel(): EnhanceModelId {
  const { model, invalid } = resolveConfiguredEnhanceModel(process.env.SHOTURO_ENHANCE_MODEL);
  if (invalid) {
    console.warn("[enhance-submit]", { event: "invalid_enhance_model_env", value: invalid, using: model });
  }
  return model;
}

function resolveHardEnhanceModel(): AdaptiveEnhanceModelId | null {
  return null;
}

export const MODEL = resolveEnhanceModel();
export const HARD_MODEL = resolveHardEnhanceModel();
/**
 * @deprecated Prefer explicit `{ width, height }` from `resolveEnhanceImageSize`.
 * Kept as fallback only when source dims cannot be read.
 */
export const ENHANCE_IMAGE_SIZE = "auto" as const;
/**
 * fal `openai/gpt-image-2.5/flare/edit` input.quality — auto|low|medium|high|xhigh|max
 * (not 0–100). Default `high` is cheaper/faster than gpt-image-2 `high`; use `max` to match that token budget.
 */
export const ENHANCE_QUALITY = "high" as const;
/** Lossless output — avoid jpeg/webp compression on fal results. */
export const ENHANCE_OUTPUT_FORMAT = "png" as const;
export { ENHANCE_MAX_LONG_EDGE };
export const RESULT_PENDING_STATUS = "RESULT_PENDING";
export const GENERIC_GENERATION_ERROR =
  "We couldn't process this photo right now. Please try again.";
export const GENERIC_INPUT_ERROR =
  "We couldn't process this photo. Try a different image or try again.";
const PROVIDER_SUBMIT_TIMEOUT_MS = 15_000;
const PROVIDER_STATUS_TIMEOUT_MS = 8_000;
const PROVIDER_RESULT_TIMEOUT_MS = 12_000;
const KEEP_SAME_BACKGROUND_ID = "none";
const SIMPLE_ENHANCE_FLOW_ENABLED = true;

/**
 * Resolve which location id reaches the prompt.
 * Exterior/trunk/through-glass honor the user pick; cockpit macros force Keep same.
 */
function resolveEffectiveEnhanceBackground(
  requestedBackground: string | undefined,
  analysis: PhotoAnalysis | null,
  options?: { lowInputQuality?: boolean }
): string {
  const policy = getTeslaEditPolicy(analysis);
  if (
    !policy.allowBackgroundSwap ||
    shouldForceKeepSameEnhanceBackground(analysis, {
      lowInputQuality: options?.lowInputQuality === true,
    })
  ) {
    return KEEP_SAME_BACKGROUND_ID;
  }
  return normalizeEnhanceBackgroundId(requestedBackground ?? "miami_beach");
}

export type SubmitEnhanceParams = {
  imageUrl: string;
  background?: string;
  backgroundImageUrl?: string;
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
  model: AdaptiveEnhanceModelId | string;
  candidateCount?: number;
  difficultyScore?: number;
  fragilityScore?: number;
  shotContractId?: ShotContractId;
  authorityParts?: string[];
  escalationReasons?: string[];
  sessionReferenceLimit?: number;
  trimReferenceLimit?: number;
  retryBudget?: number;
  mode?: string;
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
  clerkUserId?: string | null;
  request?: Request;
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
    .select("credits, clerk_user_id")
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

  const clerkUserId = params.clerkUserId ?? user.clerk_user_id;
  if (clerkUserId) {
    await analytics.trackEvent(
      "edit_completed",
      { credits_consumed: 1 },
      params.request ? { userId: clerkUserId, request: params.request } : { userId: clerkUserId }
    );
  }
}

async function resolveFalImageUrl(imageUrl: string): Promise<string> {
  configureFalServer();
  // Pass fal.media URLs through unchanged — never re-encode generation inputs.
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

function getSensitiveIdentityDetailType(
  analysis?: PhotoAnalysis | null
): "wheel" | "front_light" | "rear_light" | "badge" | "screen" | "mirror" | "trim" | "rear_corner" | "charge_port" | "fender_marker" | "rear_badge_trunk" | null {
  const detailType = getDetailCloseupType(analysis);
  if (
    !analysis ||
    (detailType !== "wheel" &&
      detailType !== "light" &&
      detailType !== "badge" &&
      detailType !== "screen" &&
      detailType !== "mirror" &&
      detailType !== "trim" &&
      detailType !== "rear_corner" &&
      detailType !== "charge_port" &&
      detailType !== "fender_marker" &&
      detailType !== "rear_badge_trunk")
  ) {
    return null;
  }

  const resolvedDetailType =
    detailType === "light"
      ? analysis.viewAngle === "rear" ||
        analysis.viewAngle === "rear_three_quarter" ||
        (analysis.observedFacts?.exterior.taillightSignature?.confidence ?? 0) >= 0.72
        ? "rear_light"
        : "front_light"
      : detailType;

  const hasCriticalDetailFeature = analysis.customFeatures.some(
    (feature) =>
      feature.confidence >= 0.55 &&
      (feature.severity === "critical" || feature.severity === "important") &&
      (resolvedDetailType === "wheel"
        ? /wheel|rim|tire|tyre|wheel cover|aero cover|center cap|hub|sidewall/i.test(feature.label)
        : resolvedDetailType === "front_light" || resolvedDetailType === "rear_light"
        ? /headlight|taillight|tail light|lamp|light bar|lightbar|drl/i.test(feature.label)
        : resolvedDetailType === "badge"
        ? /logo|badge|emblem|wordmark|crest/i.test(feature.label)
        : resolvedDetailType === "screen"
        ? /screen|display|touchscreen|cluster|instrument|infotainment/i.test(feature.label)
        : resolvedDetailType === "mirror"
        ? /mirror|mirror cap|side mirror|wing mirror/i.test(feature.label)
        : resolvedDetailType === "rear_corner"
        ? /rear quarter|rear-quarter|rear corner|bumper corner|rear bumper|rear fascia corner|quarter panel|rear valance/i.test(
            feature.label
          )
        : resolvedDetailType === "charge_port"
        ? /charge port|charge-port|charging port|charging-port|port door|charge door|charge flap/i.test(
            feature.label
          )
        : resolvedDetailType === "fender_marker"
        ? /side marker|side repeater|fender camera|fender marker|side camera|turn repeater|blinker repeater/i.test(
            feature.label
          )
        : resolvedDetailType === "rear_badge_trunk"
        ? /rear badge|rear emblem|rear logo|trunk badge|liftgate badge|trunk shutline|liftgate shutline|rear wordmark/i.test(
            feature.label
          )
        : /door handle|handle|window trim|chrome delete|beltline|surround trim|side trim|applique|pillar trim/i.test(
            feature.label
          ))
  );
  const hasSensitiveRisk = (analysis.riskFlags ?? []).some((flag) =>
    resolvedDetailType === "wheel"
      ? /wheel|rim|tire|tyre|wheel_cover|aero_cover|center_cap|hub|sidewall/i.test(flag)
      : resolvedDetailType === "front_light" || resolvedDetailType === "rear_light"
      ? /tesla|trim|generation_sensitive|preserve_exact_shade|color_sensitive/i.test(flag)
      : resolvedDetailType === "badge"
      ? /tesla|trim|generation_sensitive|badge|logo|emblem/i.test(flag)
      : resolvedDetailType === "screen"
      ? /dashboard|screen|interior_layout|generation_sensitive/i.test(flag)
      : resolvedDetailType === "mirror"
      ? /mirror|trim|generation_sensitive/i.test(flag)
      : resolvedDetailType === "rear_corner"
      ? /rear|bumper|taillight|generation_sensitive/i.test(flag)
      : resolvedDetailType === "charge_port"
      ? /charge_port|charge-port|charging_port|port_door|rear|generation_sensitive/i.test(flag)
      : resolvedDetailType === "fender_marker"
      ? /marker|repeater|camera|fender|generation_sensitive/i.test(flag)
      : resolvedDetailType === "rear_badge_trunk"
      ? /rear_badge|trunk|liftgate|badge|generation_sensitive/i.test(flag)
      : /trim|door_handle|chrome_delete|generation_sensitive/i.test(flag)
  );
  const detailObservationConfidence =
    resolvedDetailType === "wheel"
      ? Math.max(
          analysis.observedFacts?.vehicleAreaVisibility.wheelFront ?? 0,
          analysis.observedFacts?.vehicleAreaVisibility.wheelRear ?? 0,
          analysis.observedFacts?.wheelAndTire.wheelDesign?.confidence ?? 0,
          analysis.observedFacts?.wheelAndTire.wheelCoverType?.confidence ?? 0,
          analysis.observedFacts?.wheelAndTire.wheelFinish?.confidence ?? 0,
          analysis.observedFacts?.wheelAndTire.tireBrandVisible?.confidence ?? 0
        )
      : resolvedDetailType === "front_light"
      ? Math.max(
          analysis.observedFacts?.exterior.frontHeadlightShape?.confidence ?? 0,
          analysis.observedFacts?.exterior.frontLightBarPresent?.confidence ?? 0,
          analysis.observedFacts?.exterior.lowerMainLampsPresent?.confidence ?? 0
        )
      : resolvedDetailType === "rear_light"
      ? Math.max(
          analysis.observedFacts?.exterior.taillightSignature?.confidence ?? 0
        )
      : resolvedDetailType === "badge"
      ? Math.max(
          analysis.observedFacts?.exterior.frontBrandLogoPresent?.confidence ?? 0,
          analysis.observedFacts?.exterior.frontBrandLogoAbsent?.confidence ?? 0,
          analysis.observedFacts?.exterior.frontTeslaBadgePresent?.confidence ?? 0,
          analysis.observedFacts?.exterior.frontTeslaBadgeAbsent?.confidence ?? 0,
          analysis.observedFacts?.exterior.badgeAndEmblemLayout?.confidence ?? 0
        )
      : resolvedDetailType === "screen"
      ? Math.max(
          analysis.observedFacts?.interior.dashboardLayout?.confidence ?? 0,
          analysis.observedFacts?.interior.consoleGeneration?.confidence ?? 0,
          analysis.observedFacts?.interior.rearScreenPresent?.confidence ?? 0
        )
      : resolvedDetailType === "mirror"
      ? Math.max(
          analysis.observedFacts?.exterior.mirrorCapColor?.confidence ?? 0,
          analysis.observedFacts?.exterior.mirrorCapFinish?.confidence ?? 0
        )
      : resolvedDetailType === "rear_corner"
      ? Math.max(
          analysis.observedFacts?.exterior.taillightSignature?.confidence ?? 0,
          analysis.observedFacts?.exterior.bodySurfacingProfile?.confidence ?? 0
        )
      : resolvedDetailType === "charge_port"
      ? Math.max(
          analysis.observedFacts?.exterior.taillightSignature?.confidence ?? 0,
          analysis.observedFacts?.exterior.bodySurfacingProfile?.confidence ?? 0
        )
      : resolvedDetailType === "fender_marker"
      ? Math.max(
          analysis.observedFacts?.exterior.frontFasciaContour?.confidence ?? 0,
          analysis.observedFacts?.exterior.bodySurfacingProfile?.confidence ?? 0
        )
      : resolvedDetailType === "rear_badge_trunk"
      ? Math.max(
          analysis.observedFacts?.exterior.badgeAndEmblemLayout?.confidence ?? 0,
          analysis.observedFacts?.exterior.taillightSignature?.confidence ?? 0,
          analysis.observedFacts?.exterior.bodySurfacingProfile?.confidence ?? 0
        )
      : Math.max(
          analysis.observedFacts?.exterior.windowTrimFinish?.confidence ?? 0,
          analysis.observedFacts?.exterior.bodySurfacingProfile?.confidence ?? 0
        );

  return hasCriticalDetailFeature || hasSensitiveRisk || detailObservationConfidence >= 0.72
    ? resolvedDetailType
    : null;
}

function buildSensitiveIdentityDetailReferenceInstruction(options: {
  analysis?: PhotoAnalysis | null;
  detailType: "wheel" | "front_light" | "rear_light" | "badge" | "screen" | "mirror" | "trim" | "rear_corner" | "charge_port" | "fender_marker" | "rear_badge_trunk" | null;
  originalCropCount: number;
  trimCropCount: number;
}) {
  if (!options.analysis || !options.detailType) return "";
  const detailLabel =
    options.detailType === "wheel"
      ? "wheel-detail"
      : options.detailType === "front_light"
      ? "front-lamp-detail"
      : options.detailType === "rear_light"
      ? "rear-light-detail"
      : options.detailType === "badge"
      ? "badge/logo-detail"
      : options.detailType === "screen"
      ? "screen-detail"
      : options.detailType === "mirror"
      ? "mirror-detail"
      : options.detailType === "trim"
      ? "trim-detail"
      : options.detailType === "rear_corner"
      ? "rear-corner-detail"
      : options.detailType === "charge_port"
      ? "charge-port-detail"
      : options.detailType === "fender_marker"
      ? "fender-marker-detail"
      : "rear-badge-trunk-detail";
  const originalText =
    options.originalCropCount > 0
      ? ` Attached original ${detailLabel} crops are the highest-priority local identity authority for this shot.`
      : "";
  const trimText =
    options.trimCropCount > 0
      ? ` Attached trim-reference ${detailLabel} crops are secondary structural truth anchors for reranking and retries.`
      : "";
  const preserveText =
    options.detailType === "wheel"
      ? " In reranking and retries, prioritize exact wheel scale in frame, wheel-center placement, wheel-to-arch spacing, tire sidewall clarity, local body cutoffs, and crop fidelity over background strength."
      : options.detailType === "front_light"
      ? " In reranking and retries, prioritize exact lamp shape, internal light signature, local panel seams, and crop fidelity over background strength."
      : options.detailType === "rear_light"
      ? " In reranking and retries, prioritize exact taillight signature, lamp shape, local rear-panel seams, and crop fidelity over background strength."
      : options.detailType === "badge"
      ? " In reranking and retries, prioritize exact badge/logo placement, finish, legibility, surrounding panel geometry, and crop fidelity over background strength."
      : options.detailType === "screen"
      ? " In reranking and retries, prioritize exact screen size in frame, bezel/trim geometry, obstruction pattern, and crop fidelity over background strength."
      : options.detailType === "mirror"
      ? " In reranking and retries, prioritize exact mirror-cap geometry, nearby glass/trim relationship, and crop fidelity over background strength."
      : options.detailType === "trim"
      ? " In reranking and retries, prioritize exact local trim or door-handle geometry, finish, nearby seams, and crop fidelity over background strength."
      : options.detailType === "rear_corner"
      ? " In reranking and retries, prioritize exact rear-corner geometry, taillight-to-bumper relationship, quarter-panel seams, and crop fidelity over background strength."
      : options.detailType === "charge_port"
      ? " In reranking and retries, prioritize exact charge-port door geometry, local cutlines, nearby rear-quarter relationships, and crop fidelity over background strength."
      : options.detailType === "fender_marker"
      ? " In reranking and retries, prioritize exact front-fender side-marker or camera geometry, nearby fender seam relationships, and crop fidelity over background strength."
      : " In reranking and retries, prioritize exact rear badge placement, trunk/liftgate shutline geometry, nearby rear-panel relationships, and crop fidelity over background strength.";
  return `${originalText}${trimText}${preserveText}`;
}

function buildLocationGuidanceInstruction(
  analysis?: PhotoAnalysis | null,
  preferSimilarLocationOnly = false
) {
  if (!analysis) {
    return "Generate the requested location organically around the uploaded vehicle as one coherent photo. Do not crop, paste, reuse, or borrow literal patches from any reference image.";
  }
  const detailType = getDetailCloseupType(analysis);

  if (detailType === "screen") {
    return "For this screen/dashboard close-up, preserve the exact interior detail composition from the upload. Keep the same screen scale, trim visibility, and framing, while any outside scene remains secondary through existing openings only.";
  }
  if (detailType === "mirror") {
    return "For this mirror close-up, preserve the exact mirror-led composition from the upload. Generate only subtle, plausible background pixels where background is already visible. Do not widen into a broader exterior or side-profile shot.";
  }
  if (detailType === "trim") {
    return "For this trim or door-handle detail, preserve the exact local trim composition from the upload. Only generate subtle background pixels in already-visible background zones. Do not widen or reveal substantially more bodywork.";
  }
  if (detailType === "rear_corner") {
    return "For this rear-corner / bumper-corner detail, preserve the exact rear-quarter composition from the upload. Only generate subtle background pixels where background is already visible. Do not widen into a broader rear three-quarter beauty shot.";
  }
  if (detailType === "charge_port") {
    return "For this charge-port close-up, preserve the exact port-area composition from the upload. Only generate subtle background pixels in already-visible background zones. Do not widen into a broader rear-quarter exterior shot.";
  }
  if (detailType === "fender_marker") {
    return "For this front-fender side-marker / camera detail, preserve the exact local fender composition from the upload. Only generate subtle background pixels where background is already visible. Do not widen into a broader side-profile or front-quarter shot.";
  }
  if (detailType === "rear_badge_trunk") {
    return "For this rear badge / trunk-shutline detail, preserve the exact rear-panel composition from the upload. Only generate subtle background pixels in already-visible background zones. Do not widen into a broader rear view.";
  }

  if (analysis.photoType === "interior" || analysis.photoType === "dashboard" || analysis.photoType === "seats") {
    return "Generate a similar version of the requested location outside the car, not an exact copied view. Keep the cabin unchanged and let the outside scene stay secondary through the existing windows or openings. Do not treat any specific tree, palm, shrub, skyline cluster, or shoreline shape as mandatory in exactly the same place.";
  }

  if (analysis.photoType === "trunk") {
    return "Generate a similar version of the requested location outside the open trunk scene, not an exact copied view. Keep the hatch, cargo opening, and vehicle framing unchanged while letting the environment feel like the same location family.";
  }

  if (detailType === "wheel") {
    return "For this wheel-detail shot, preserve the exact wheel-led composition from the upload. Generate only subtle, plausible background pixels in the areas that are already background. Do not use the requested location to widen the scene, reveal more bodywork, shift the wheel within the frame, or recompose the photo into a broader exterior view.";
  }
  if (detailType === "light") {
    return "For this lamp close-up, preserve the exact headlight/taillight/light-bar composition from the upload. Only generate subtle, plausible background pixels where background is already visible. Do not zoom out, reveal more of the vehicle, or turn it into a wider exterior shot.";
  }
  if (detailType === "badge") {
    return "For this badge/logo detail, preserve the exact badge-led composition from the upload. Only generate subtle background pixels in already-visible background zones. Do not widen the view, recenter the badge, or reveal more bodywork.";
  }
  if (detailType === "generic") {
    return "For this close vehicle detail, preserve the exact close-up composition from the upload. Generate only subtle, plausible background pixels in the areas already visible as background, and do not widen or recompose the photo into a broader hero shot.";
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

/** Waterfront/causeway refs: horizon, water, skyline. Urban/village refs: facades, canopy, pavers—avoids pushing bay+skyline cues onto Grove-style scenes. */
type SoftReferenceEnvironmentProfile = "waterfront" | "urban";

function getSoftReferenceEnvironmentProfile(
  catalogEntry?: { tags?: readonly LocationFilter[] } | null
): SoftReferenceEnvironmentProfile {
  const tags = catalogEntry?.tags ?? [];
  if (tags.includes("ocean") || tags.includes("marina") || tags.includes("bridge")) {
    return "waterfront";
  }
  return "urban";
}

function buildSoftRefFullExteriorEnvironmentLockInstruction() {
  return "Full environment swap (full exterior): The first input image is only the vehicle and its immediate contact with the ground. Completely replace the original photograph's environment—do not blend, ghost, composite, or retain its water, bay, distant skyline towers, seawalls, barriers, original pavement pattern, parking markings, background trees, or sky from the upload. Rebuild the scene around the same car using the requested location text plus the additional location reference for place identity. The result must read as one coherent photo in the new place, not a mix of two locations.";
}

function buildSoftLocationReferenceInstruction(
  strength: "soft" | "medium" | "high" | "high_75" | "high_85" | "very_high" | "max" = "soft",
  profile: SoftReferenceEnvironmentProfile = "waterfront"
) {
  const wf = {
    max: "Match horizon height, shoreline character, water-versus-pavement balance, skyline distance, sky openness, reflective ground behavior, and vegetation density as exactly as possible",
    very_high:
      "Match horizon height, shoreline character, water-versus-pavement balance, skyline distance, sky openness, reflective ground behavior, and vegetation density as closely as possible",
    high_75:
      "Match horizon height, shoreline character, water-versus-pavement balance, skyline distance, sky openness, reflective ground behavior, and vegetation density with restraint",
    high_85:
      "Match horizon height, shoreline character, water-versus-pavement balance, skyline distance, sky openness, reflective ground behavior, and vegetation density closely",
    high: "Match place cues like horizon height, shoreline character, water-versus-pavement balance, skyline distance, sky openness, reflective ground, and vegetation density very closely",
    medium:
      "Match broad place cues like horizon height, shoreline character, water-versus-pavement balance, skyline distance, sky openness, reflective ground behavior, and vegetation density more closely than a normal soft reference",
    soft: "Match broad place cues like horizon, shoreline, water-versus-pavement balance, sky openness, and vegetation density",
  };
  const ur = {
    max: "Match street scale, facade colors and materials, tree canopy density, sidewalk and paving character, building massing versus sky, and overall village or retail-street atmosphere as exactly as possible",
    very_high:
      "Match street scale, facade colors and materials, tree canopy density, sidewalk and paving character, building massing versus sky, and overall village or retail-street atmosphere as closely as possible",
    high_75:
      "Match street scale, facade colors and materials, tree canopy density, sidewalk and paving character, building massing versus sky, and overall village or retail-street atmosphere with restraint",
    high_85:
      "Match street scale, facade colors and materials, tree canopy density, sidewalk and paving character, building massing versus sky, and overall village or retail-street atmosphere closely",
    high: "Match place cues like street scale, facade palette, tree canopy, sidewalk and paving character, building massing versus sky, and retail-village atmosphere very closely",
    medium:
      "Match broad place cues like street scale, facade character, tree canopy, sidewalk and paving, and open sky versus buildings more closely than a normal soft reference",
    soft: "Match broad place cues like street scale, open sky versus buildings, sidewalk character, tree canopy, and facade palette",
  };
  const cue = profile === "urban" ? ur : wf;

  if (strength === "max") {
    return `Use any additional location image as a maximum-strength background guide, effectively a 100% place-match target for broad environmental cues. ${cue.max}, but do not copy exact framing, object placement, or composition. Under no circumstances may the location reference change the car, doors, lights, wheels, reflections, pose, crop, or any vehicle detail.`;
  }
  if (strength === "very_high") {
    return `Use any additional location image as an ultra-strong background guide, roughly equivalent to a 95% place-match target for broad environmental cues. ${cue.very_high}, but do not copy exact framing, object placement, or composition. Never let the location reference change the car, doors, lights, wheels, reflections, pose, or crop.`;
  }
  if (strength === "high_75") {
    return `Use any additional location image as a strong background guide, roughly equivalent to a 75% place-match target for broad environmental cues. ${cue.high_75}, but do not copy exact framing, object placement, or composition. Never let the location reference change the car, doors, lights, wheels, reflections, pose, or crop.`;
  }
  if (strength === "high_85") {
    return `Use any additional location image as a strong background guide, roughly equivalent to an 85% place-match target for broad environmental cues. ${cue.high_85}, but do not copy exact framing, object placement, or composition. Never let the location reference change the car, doors, lights, wheels, reflections, pose, or crop.`;
  }
  if (strength === "high") {
    return `Use any additional location image as a high-strength background guide. ${cue.high}, but do not copy exact framing or object placement. Never let the location reference change the car, doors, lights, wheels, reflections, pose, or crop.`;
  }
  if (strength === "medium") {
    return `Use any additional location image only as a medium-strength background guide. ${cue.medium}, but do not copy framing, object placement, or exact composition. Do not let the location reference change the car, doors, lights, wheels, reflections, pose, or crop.`;
  }

  return `Use any additional location image only as a weak background guide. ${cue.soft}, but do not copy framing, object placement, or exact composition. Do not let the location reference change the car, doors, lights, wheels, reflections, pose, or crop.`;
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

/**
 * Fetch a catalog soft-reference and re-upload to fal with a correct Content-Type.
 * Some Pick-location previews were saved as JPEG bytes under a `.png` path; fal returns
 * 422 Unprocessable Entity when Content-Type/extension and bytes disagree.
 */
async function uploadLocationSoftReferenceImage(imagePath: string): Promise<string> {
  configureFalServer();
  const publicUrl = resolveReferenceImageUrl(imagePath);
  const res = await fetch(publicUrl, {
    headers: { "User-Agent": "Shoturo/1.0" },
    signal: AbortSignal.timeout(20000),
  });
  if (!res.ok) throw new Error(`Could not fetch location reference: ${res.status}`);
  const buffer = Buffer.from(await res.arrayBuffer());
  const jpeg = await sharp(buffer).rotate().jpeg({ quality: 90 }).toBuffer();
  return fal.storage.upload(new Blob([new Uint8Array(jpeg)], { type: "image/jpeg" }), {
    lifecycle: getFalMediaLifecycle(),
  });
}

/**
 * Attach the Pick-location preview (or softReference) as fal image 2 when the edit
 * can actually use place identity: exterior heroes (not detail macros) and through-glass interiors.
 */
function shouldUseSoftBackgroundReference(options: {
  softReferenceImage?: string;
  analysis?: PhotoAnalysis | null;
  keepSameBackground?: boolean;
}) {
  return shouldAttachLocationSoftReference({
    softReferenceImage: options.softReferenceImage,
    keepSameBackground: options.keepSameBackground,
  });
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

async function resolveSourcePixelSize(
  imageUrl: string,
  inputMeta?: InputPhotoMeta | null
): Promise<{ source: EnhancePixelSize; requested: EnhancePixelSize; fit: EnhanceWorkingFit }> {
  const metaW = typeof inputMeta?.width === "number" && inputMeta.width > 0 ? inputMeta.width : null;
  const metaH = typeof inputMeta?.height === "number" && inputMeta.height > 0 ? inputMeta.height : null;
  let sourceWidth = metaW;
  let sourceHeight = metaH;
  if (!sourceWidth || !sourceHeight) {
    try {
      const res = await fetch(imageUrl, {
        headers: { "User-Agent": "Shoturo/1.0" },
        signal: AbortSignal.timeout(15000),
      });
      if (res.ok) {
        const buffer = Buffer.from(await res.arrayBuffer());
        const metadata = await sharp(buffer).rotate().metadata();
        sourceWidth = metadata.width ?? sourceWidth;
        sourceHeight = metadata.height ?? sourceHeight;
      }
    } catch {
      // fall through to defaults
    }
  }
  const source: EnhancePixelSize = {
    width: sourceWidth && sourceWidth > 0 ? sourceWidth : 1536,
    height: sourceHeight && sourceHeight > 0 ? sourceHeight : 1024,
  };
  const working = resolveEnhanceWorkingCopy(source.width, source.height, inputMeta?.resizePresetId);
  return { source, requested: working.size, fit: working.fit };
}

/**
 * Upload a fal-ready working copy of the source, resized to the exact `image_size`
 * we will request. This keeps mask_url and image_urls[0] dimension-aligned (fal requires
 * the mask to match the first image) and avoids fal's tiny auto downscale of huge phones.
 */
async function uploadEnhanceWorkingImage(
  imageUrl: string,
  target: EnhancePixelSize,
  fit: EnhanceWorkingFit = "fill"
): Promise<string> {
  configureFalServer();
  const res = await fetch(imageUrl, {
    headers: { "User-Agent": "Shoturo/1.0" },
    signal: AbortSignal.timeout(20000),
  });
  if (!res.ok) throw new Error(`Could not fetch image: ${res.status}`);
  const buffer = Buffer.from(await res.arrayBuffer());
  const png = await sharp(buffer)
    .rotate()
    .resize(target.width, target.height, {
      fit,
      ...(fit === "fill" ? {} : { position: "centre" }),
    })
    .png()
    .toBuffer();
  return fal.storage.upload(new Blob([new Uint8Array(png)], { type: "image/png" }), {
    lifecycle: getFalMediaLifecycle(),
  });
}

async function resolveOptionalInteriorGlassMaskUrl(options: {
  analysis?: PhotoAnalysis | null;
  imageSize: EnhancePixelSize;
  keepSameBackground: boolean;
}): Promise<string | null> {
  // Glass masks retired from preset enhance path.
  void options;
  return null;
}

function buildEnhanceModelInput(
  _model: AdaptiveEnhanceModelId,
  falImageUrl: string,
  prompt: string,
  referenceImageUrls: string[] = [],
  options?: {
    imageSize?: EnhancePixelSize | typeof ENHANCE_IMAGE_SIZE;
    maskUrl?: string | null;
  }
) {
  const imageSize = options?.imageSize ?? ENHANCE_IMAGE_SIZE;
  const input: Record<string, unknown> = {
    image_urls: buildPresetEnhanceImageUrls(falImageUrl, referenceImageUrls),
    prompt,
    num_images: 1,
    image_size: imageSize,
    quality: ENHANCE_QUALITY,
    output_format: ENHANCE_OUTPUT_FORMAT,
  };
  if (options?.maskUrl) {
    input.mask_url = options.maskUrl;
  }
  return input;
}

function getReferenceImageLimitForModel(model: AdaptiveEnhanceModelId) {
  void model;
  return 3;
}

function selectReferenceImageUrlsForModel(
  model: AdaptiveEnhanceModelId,
  urls: Array<string | null | undefined>
) {
  const uniqueUrls = uniqueReferenceUrls(urls);
  const limit = getReferenceImageLimitForModel(model);
  return Number.isFinite(limit) ? uniqueUrls.slice(0, limit) : uniqueUrls;
}

function shouldUseSimpleEnhanceFlow(options?: {
  retryMode?: boolean;
  analysis?: PhotoAnalysis | null;
  inputQuality?: InputQualityAssessment | null;
}) {
  // Dual simple/full flow retired — preset path is the only enhance path.
  void options;
  return SIMPLE_ENHANCE_FLOW_ENABLED;
}

function buildSimpleQaValidationResult(options: {
  analysis?: PhotoAnalysis | null;
  background?: string;
  lighting?: string;
  inputMeta?: InputPhotoMeta;
}): QaValidationResult {
  const inputQuality = deriveInputQualityAssessment(options.analysis, options.inputMeta);
  const outputScore = Math.max(
    inputQuality.score,
    options.background && options.background !== KEEP_SAME_BACKGROUND_ID ? 88 : Math.min(90, inputQuality.score + 6)
  );
  const qa = normalizePhotoQa({
    sameVehicleScore: 1,
    sameModelScore: 1,
    sameColorScore: 1,
    sameCustomizationScore: 1,
    customizationDiffs: [],
    backgroundMatchScore: options.background && options.background !== KEEP_SAME_BACKGROUND_ID ? 0.95 : 1,
    lightingMatchScore: 0.95,
    sceneConsistencyScore: 0.95,
    artifactFlags: [],
    partScores: {},
    partFailures: [],
    hardBlockReasons: [],
    decision: "pass",
    reason: "Simple enhance flow bypassed heavy QA.",
  });
  const outputQuality: OutputQualityAssessment = {
    score: outputScore,
    label: getQualityLabel(outputScore),
    reasons: ["Simple enhance flow skips the heavy QA and retry stack by design."],
    backgroundRequestMet: true,
    lightingRequestMet: true,
  };
  const betterThanInput = outputQuality.score > inputQuality.score;
  const feedbackSummary = getLearningFeedbackSummary({
    analysis: options.analysis ?? null,
    qa,
  });
  const ranking = scoreQaCandidate({
    qa,
    outputQuality,
    betterThanInput,
    analysis: options.analysis ?? null,
  });
  return {
    accepted: true,
    qa,
    outputQuality,
    betterThanInput,
    feedbackSummary,
    retryInstructions: [],
    cueTuningHints: [],
    retryClass: "unknown",
    ranking,
  };
}

function logEnhanceSubmitEvent(event: string, details: Record<string, unknown>) {
  console.info("[enhance-submit]", { event, ...details });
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
  if (options.analysis && deriveEnhanceFrameKind(options.analysis) === "interior_lighting_cleanup") {
    const variants = [{ id: "primary", prompt: options.prompt }];
    if (options.count <= 1) return variants;
    variants.push({
      id: "identity_bias",
      prompt: `${options.prompt} Candidate bias: preserve cabin geometry, materials, and on-screen UI over stronger grading.`,
    });
    if (options.count >= 3) {
      variants.push({
        id: "balanced_alt",
        prompt: `${options.prompt} Candidate bias: conservative exposure and noise cleanup with minimal color change.`,
      });
    }
    return variants.slice(0, options.count);
  }
  const preferredTrimId = getPreferredTeslaTrimId({
    model: options.analysis?.model,
    resolvedIdentity: options.analysis?.resolvedIdentity,
    identityHypotheses: options.analysis?.identityHypotheses,
    rawTrimLabel: options.analysis?.rawIdentitySuggestions?.trimSuggestion,
  });
  const forceModelYBaseRwdIdentityMode = shouldForceModelYBaseRwdIdentityMode(preferredTrimId, options.analysis);
  const sensitiveIdentityDetailType = getSensitiveIdentityDetailType(options.analysis);
  const absoluteIdentitySuffix = forceModelYBaseRwdIdentityMode
    ? " Candidate bias: absolute Base RWD Juniper identity first. Keep the exact 2026 Model Y Base RWD front, debadged nose, Base wheel-cover language, and Juniper-only fascia. If the requested scene conflicts, weaken the scene and keep the car exact."
    : "";
  const sensitiveDetailSuffix =
    sensitiveIdentityDetailType === "front_light"
      ? " Candidate bias: front-lamp-detail authority first. Prioritize exact headlight/light-bar crop fidelity, internal light signature, and local front-seam geometry over background strength."
      : sensitiveIdentityDetailType === "rear_light"
      ? " Candidate bias: rear-light-detail authority first. Prioritize exact taillight crop fidelity, rear light signature, and local rear-seam geometry over background strength."
      : sensitiveIdentityDetailType === "badge"
      ? " Candidate bias: badge/logo-detail authority first. Prioritize exact badge placement, finish, legibility, and surrounding panel crop over background strength."
      : sensitiveIdentityDetailType === "screen"
      ? " Candidate bias: screen-detail authority first. Prioritize exact screen crop fidelity, bezel/trim geometry, and local cabin layout over background strength."
      : sensitiveIdentityDetailType === "mirror"
      ? " Candidate bias: mirror-detail authority first. Prioritize exact mirror-cap geometry, nearby glass/trim relationship, and local crop fidelity over background strength."
      : sensitiveIdentityDetailType === "trim"
      ? " Candidate bias: trim-detail authority first. Prioritize exact local trim or door-handle geometry, finish, nearby seams, and crop fidelity over background strength."
      : sensitiveIdentityDetailType === "rear_corner"
      ? " Candidate bias: rear-corner-detail authority first. Prioritize exact taillight-to-bumper relationship, rear-quarter surfacing, and local crop fidelity over background strength."
      : sensitiveIdentityDetailType === "charge_port"
      ? " Candidate bias: charge-port-detail authority first. Prioritize exact port-door geometry, local cutlines, nearby rear-quarter relationships, and crop fidelity over background strength."
      : sensitiveIdentityDetailType === "fender_marker"
      ? " Candidate bias: fender-marker-detail authority first. Prioritize exact side-marker or camera geometry, nearby fender seam relationships, and local crop fidelity over background strength."
      : sensitiveIdentityDetailType === "rear_badge_trunk"
      ? " Candidate bias: rear-badge-trunk-detail authority first. Prioritize exact rear badge placement, trunk/liftgate shutline geometry, and local crop fidelity over background strength."
      : "";
  const compositionSuffix =
    sensitiveIdentityDetailType || options.shotContractId === "tight_exterior" || options.shotContractId === "dashboard_detail"
      ? " Candidate bias: uploaded composition first. Keep the same crop, camera distance, subject scale, negative-space balance, and visible cutoffs. If scene styling conflicts, simplify the scene and keep the upload framing."
      : "";
  const variants = [{ id: "primary", prompt: `${options.prompt}${absoluteIdentitySuffix}${sensitiveDetailSuffix}${compositionSuffix}` }];
  if (options.count <= 1) return variants;

  variants.push({
    id: "identity_bias",
    prompt:
      `${options.prompt}${absoluteIdentitySuffix}${sensitiveDetailSuffix}${compositionSuffix} Candidate bias: preserve vehicle identity and framing above all else. If scene styling conflicts with the uploaded car, reduce scene strength and keep the car unchanged.`,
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
      prompt: `${options.prompt}${absoluteIdentitySuffix}${sensitiveDetailSuffix} ${thirdVariantSuffix}`,
    });
  }

  return variants.slice(0, options.count);
}

async function runBlockingEnhanceCandidate(options: {
  imageUrl: string;
  prompt: string;
  model: AdaptiveEnhanceModelId;
  referenceImageUrls: string[];
  imageSize?: EnhancePixelSize;
  maskUrl?: string | null;
}) {
  configureFalServer();
  const falImageUrl = await resolveFalImageUrl(options.imageUrl);
  const result = await withTimeout(
    fal.subscribe(options.model, {
      input: buildEnhanceModelInput(options.model, falImageUrl, options.prompt, options.referenceImageUrls, {
        imageSize: options.imageSize,
        maskUrl: options.maskUrl,
      }),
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
  if (analysis?.photoType === "exterior" && getDetailCloseupType(analysis)) return [];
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

  if (params.background === "transparent") {
    const { submitBackgroundRemoveJob, BACKGROUND_REMOVE_MODEL } = await import(
      "@/lib/background-removal"
    );
    const removed = await submitBackgroundRemoveJob({ imageUrl: params.imageUrl });
    const parsedAnalysis = params.analysis ? normalizePhotoAnalysis(params.analysis) : null;
    const policy = getTeslaEditPolicy(parsedAnalysis);
    const inputQuality = deriveInputQualityAssessment(parsedAnalysis, params.inputMeta);
    return {
      requestId: removed.requestId,
      status: removed.status,
      policy: {
        ...policy,
        adaptiveRouting: {
          model: BACKGROUND_REMOVE_MODEL,
          mode: "background_remove" as const,
        },
        simpleEnhanceFlow: true,
        backgroundRemove: true,
      },
      inputQuality,
      previewResolution: null,
    };
  }

  const parsedAnalysis = params.analysis ? normalizePhotoAnalysis(params.analysis) : null;
  const parsedCanonicalAnalysis = params.canonicalAnalysis
    ? normalizePhotoAnalysis(params.canonicalAnalysis)
    : null;
  const mergedAnalysis = mergePhotoWithCanonicalAnalysis(parsedAnalysis, parsedCanonicalAnalysis);
  const policy = getTeslaEditPolicy(mergedAnalysis);
  const inputQuality = deriveInputQualityAssessment(mergedAnalysis, params.inputMeta);
  const lowInputQuality = isLowInputQualityForGeneration(inputQuality);

  const editBackground = normalizeEnhanceBackgroundId(params.background ?? KEEP_SAME_BACKGROUND_ID);
  const editLighting = normalizeLightingPresetId(
    params.lighting ?? (editBackground === KEEP_SAME_BACKGROUND_ID ? "keep_same" : "daytime")
  );
  const keepSameBackground = editBackground === KEEP_SAME_BACKGROUND_ID;
  // Route on THIS photo's own vision only. The batch canonical is identity (make/model/color);
  // letting its composition or evidence in turned exteriors into "closed interiors" (white room,
  // garage, invented cabin). Interiors never get a location: cabin and window view stay as shot.
  const catalogEntry = LOCATION_CATALOG_BY_ID.get(editBackground);
  const locationSoftReferenceImage = getLocationSoftReferenceImage(catalogEntry);
  // The location preview is a full scene photo. Only confirmed exterior / trunk swaps get it:
  // never interiors (it leaked into windows) and never unknown shots (could be a cabin).
  const plan = planPresetEnhance({
    ownAnalysis: parsedAnalysis,
    keepSameBackground,
    hasLocationPreview: shouldAttachLocationSoftReference({
      softReferenceImage: locationSoftReferenceImage,
      keepSameBackground,
    }),
  });
  const { shotKind, locationSwap } = plan;
  const useSoftBackgroundReference = plan.attachLocationPreview;
  let locationReferenceImageUrls: string[] = [];
  if (useSoftBackgroundReference && locationSoftReferenceImage) {
    try {
      locationReferenceImageUrls = [await uploadLocationSoftReferenceImage(locationSoftReferenceImage)];
    } catch (error) {
      console.warn("[enhance-submit]", {
        event: "location_soft_reference_upload_failed",
        background: editBackground,
        softReferenceImage: locationSoftReferenceImage,
        error: error instanceof Error ? error.message : String(error),
      });
    }
  }

  // Nano Banana 3 needs a car-lock mask on location swaps (see lib/enhance-models.ts).
  const providerPlan = planEnhanceProvider({ configured: MODEL, locationSwap });
  const {
    source: sourceSize,
    requested: fullRequestedSize,
    fit: workingFit,
  } = await resolveSourcePixelSize(params.imageUrl, params.inputMeta);
  const requestedImageSize =
    providerPlan.model === NANO_BANANA_3_MODEL
      ? capEnhanceLongEdge(fullRequestedSize, NANO_BANANA_3_MAX_LONG_EDGE)
      : fullRequestedSize;
  const falImageUrl = await uploadEnhanceWorkingImage(params.imageUrl, requestedImageSize, workingFit);
  const locationLabelText = resolvePromptLocationLabelText(editBackground, {
    backgroundLabel: catalogEntry?.label ?? null,
  });
  const locationScene = !plan.includeLocationScene
    ? null
    : compactLocationSceneCue(
        resolvePromptLocationSceneText(editBackground, {
          backgroundPrompt: catalogEntry?.prompt ?? null,
          backgroundLabel: catalogEntry?.label ?? null,
        })
      );
  const prompt = buildPresetEnhancePrompt({
    background: editBackground,
    lighting: editLighting,
    enhanceMode: keepSameBackground && editLighting === "keep_same" ? params.inputMeta?.enhanceMode ?? null : null,
    locationLabel: locationLabelText,
    backgroundLabel: catalogEntry?.label ?? null,
    locationScene,
    shotKind,
    hasLocationPreview: locationReferenceImageUrls.length > 0,
  });
  const referenceImageUrls = locationReferenceImageUrls;

  // The cutout runs inline, inside the photo job's own deadline, and never throws.
  const carLockMask =
    providerPlan.model === NANO_BANANA_3_MODEL && providerPlan.carLock
      ? await requestCarLockMask({ imageUrl: falImageUrl, size: requestedImageSize })
      : null;
  const chosen = chooseProviderAttempt(providerPlan, carLockMask);
  const buildProviderInput = (attempt: ProviderAttempt) =>
    attempt.model === NANO_BANANA_3_MODEL
      ? buildNanoBanana3Input({
          imageUrls: buildPresetEnhanceImageUrls(falImageUrl, referenceImageUrls),
          prompt,
          maskUrl: attempt.maskUrl,
          size: requestedImageSize,
        })
      : buildEnhanceModelInput(attempt.model, falImageUrl, prompt, referenceImageUrls, {
          imageSize: requestedImageSize,
        });

  logEnhanceSubmitEvent("submit_prepared_preset", {
    model: chosen.attempt.model,
    configuredModel: MODEL,
    carLock: chosen.attempt.model === NANO_BANANA_3_MODEL && chosen.attempt.maskUrl ? "mask" : "none",
    fallbackReason: chosen.fallbackReason,
    promptLength: prompt.length,
    referenceImageCount: referenceImageUrls.length,
    background: editBackground,
    requestedBackground: params.background ?? null,
    shotKind,
    locationSwap,
    ownPhotoType: parsedAnalysis?.photoType ?? null,
    lighting: editLighting,
    requestedLighting: params.lighting ?? null,
    photoType: mergedAnalysis?.photoType ?? null,
    inputWidth: sourceSize.width,
    inputHeight: sourceSize.height,
    requestedImageSize,
  });

  const submission = await submitWithFallback(
    chosen.attempt,
    (attempt) =>
      withTimeout(
        fal.queue.submit(attempt.model, {
          input: buildProviderInput(attempt),
          headers: getFalRequestHeaders({ includeMediaLifecycle: true }),
        }),
        PROVIDER_SUBMIT_TIMEOUT_MS,
        "Provider submit timed out"
      ),
    (error) =>
      console.warn("[enhance-submit]", {
        event: "nano_banana_3_submit_failed_using_gpt_image",
        error: error instanceof Error ? error.message : String(error),
      })
  );
  const { job, attempt: usedAttempt } = submission;
  const fallbackReason = chosen.fallbackReason ?? submission.fallbackReason;
  const requestId = getRequestId(job);
  if (!requestId) {
    throw new Error(GENERIC_GENERATION_ERROR);
  }

  return {
    requestId,
    status: getQueueStatus(job),
    policy: {
      ...policy,
      adaptiveRouting: {
        ...getGenerationRoutingDecision({
          analysis: mergedAnalysis,
          lowInputQuality,
          retryMode: params.retryMode ?? false,
          requireStrictQa: false,
          allowBackgroundSwap: !keepSameBackground,
          baseModel: usedAttempt.model,
          hardModel: HARD_MODEL,
        }),
        // The model that really took the job. getEnhanceJobStatus polls this one.
        model: usedAttempt.model,
      },
      authorityParts: deriveAuthorityParts(mergedAnalysis),
      editFragilityScore: deriveEditFragilityScore(mergedAnalysis, { lowInputQuality }),
      simpleEnhanceFlow: true,
      presetEnhanceFlow: true,
      // What the provider actually got, for debugging routing from photo_jobs.policy.
      enhanceRouting: {
        shotKind,
        locationSwap,
        background: editBackground,
        referenceImageCount: referenceImageUrls.length,
        provider: {
          configured: MODEL,
          used: usedAttempt.model,
          carLock: usedAttempt.model === NANO_BANANA_3_MODEL && usedAttempt.maskUrl ? "mask" : "none",
          fallbackReason,
        },
      },
    },
    inputQuality,
    previewResolution: requestedImageSize,
  };
}


export async function getEnhanceJobStatus(params: {
  requestId: string;
  userId: string;
  clerkUserId?: string | null;
  request?: Request;
  model?: AdaptiveEnhanceModelId | string | null;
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
    console.error("[enhance-submit]", {
      event: "provider_terminal_status",
      requestId: params.requestId,
      model,
      providerStatus: queueStatus,
      providerError: getProviderErrorMessage(status),
      rawStatus: status,
    });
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

  const data = result.data as {
    images?: { url: string; width?: number; height?: number }[];
    image?: { url: string; width?: number; height?: number };
    /** Nano Banana 3 reports its list-price cost per request. */
    usage?: { cost?: number };
  };
  const images = data?.images;
  const url = images?.[0]?.url ?? data?.image?.url;
  let outputWidth = images?.[0]?.width ?? data?.image?.width ?? null;
  let outputHeight = images?.[0]?.height ?? data?.image?.height ?? null;
  if (!url) {
    return {
      requestId: params.requestId,
      status: "FAILED",
      error: "The provider finished but did not return an image.",
    };
  }

  if (!outputWidth || !outputHeight) {
    try {
      const probe = await fetch(url, {
        headers: { "User-Agent": "Shoturo/1.0" },
        signal: AbortSignal.timeout(12000),
      });
      if (probe.ok) {
        const meta = await sharp(Buffer.from(await probe.arrayBuffer())).metadata();
        outputWidth = meta.width ?? outputWidth;
        outputHeight = meta.height ?? outputHeight;
      }
    } catch {
      // keep nulls
    }
  }

  console.info("[enhance-submit]", {
    event: "provider_completed",
    requestId: params.requestId,
    model,
    outputWidth,
    outputHeight,
    providerCostUsd: typeof data?.usage?.cost === "number" ? data.usage.cost : null,
    urlHost: (() => {
      try {
        return new URL(url).hostname;
      } catch {
        return null;
      }
    })(),
  });

  await chargeCompletedEnhance({
    userId: params.userId,
    requestId: params.requestId,
    clerkUserId: params.clerkUserId,
    request: params.request,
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
  // Vision QA retired from hot path — always accept completed enhance outputs.
  void params.originalUrl;
  void params.enhancedUrl;
  void params.sceneAnchor;
  const parsedAnalysis = params.analysis ? normalizePhotoAnalysis(params.analysis) : null;
  const parsedCanonicalAnalysis = params.canonicalAnalysis
    ? normalizePhotoAnalysis(params.canonicalAnalysis)
    : null;
  const mergedAnalysis = mergePhotoWithCanonicalAnalysis(parsedAnalysis, parsedCanonicalAnalysis);
  const effectiveBackground = resolveEffectiveEnhanceBackground(params.background, mergedAnalysis);
  return buildSimpleQaValidationResult({
    analysis: mergedAnalysis,
    background: effectiveBackground,
    lighting: params.lighting,
    inputMeta: params.inputMeta,
  });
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
  // Candidate ranking / Tesla crop packs retired. Hot path uses submitEnhanceJob presets only.
  void params;
  return [];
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
