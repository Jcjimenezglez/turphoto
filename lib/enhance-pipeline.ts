import "server-only";

import { fal } from "@fal-ai/client";
import { buildEnhancePrompt, normalizeLightingPresetId } from "@/lib/turo-enhance";
import { getTeslaEditPolicy } from "@/lib/brand-policies";
import {
  deriveInputQualityAssessment,
  getLearningFeedbackSummary,
  mergePhotoWithCanonicalAnalysis,
  normalizePhotoAnalysis,
  normalizeSceneAnchor,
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
  type OutputQualityAssessment,
} from "@/lib/output-qa";
import { createAdminClient } from "@/lib/supabase/admin";
import { configureFalServer } from "@/lib/fal-server";
import { getTeslaCueTuningHints } from "@/lib/tesla-cue-library";
import { sampleVehicleBodyColorHex } from "@/lib/vision-utils";
import { LOCATION_CATALOG_BY_ID } from "@/lib/location-catalog";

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

export const MODEL = resolveEnhanceModel();
export const PREVIEW_RESOLUTION = "4K";
export const RESULT_PENDING_STATUS = "RESULT_PENDING";
export const GENERIC_GENERATION_ERROR =
  "We couldn't process this photo right now. Please try again.";
export const GENERIC_INPUT_ERROR =
  "We couldn't process this photo. Try a different image or try again.";
const PROVIDER_SUBMIT_TIMEOUT_MS = 15_000;
const PROVIDER_STATUS_TIMEOUT_MS = 8_000;
const PROVIDER_RESULT_TIMEOUT_MS = 12_000;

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
  if (/^https?:\/\//i.test(imageUrl)) return imageUrl;
  const res = await fetch(imageUrl, {
    headers: { "User-Agent": "Shoturo/1.0" },
    signal: AbortSignal.timeout(15000),
  });
  if (!res.ok) throw new Error(`Could not fetch image: ${res.status}`);
  const blob = await res.blob();
  return fal.storage.upload(blob);
}

function getBaseUrl(): string {
  const url = process.env.NEXT_PUBLIC_SITE_URL ?? process.env.VERCEL_URL;
  if (url) {
    return url.startsWith("http") ? url : `https://${url}`;
  }
  return "https://shoturo.com";
}

function resolveReferenceImageUrl(imagePath: string): string {
  if (/^https?:\/\//i.test(imagePath)) return imagePath;
  return `${getBaseUrl()}${imagePath.startsWith("/") ? "" : "/"}${imagePath}`;
}

function shouldUseDirectLocationReference(analysis?: PhotoAnalysis | null) {
  if (!analysis) return false;
  if (analysis.photoType !== "exterior") return false;
  if (analysis.cropState !== "full_vehicle") return false;

  const supportedShotTypes = new Set([
    "front_3_4",
    "rear_3_4",
    "front",
    "rear",
    "driver_side",
    "passenger_side",
  ]);
  if (supportedShotTypes.has(analysis.shotType)) return true;

  return (
    analysis.viewAngle === "front" ||
    analysis.viewAngle === "rear" ||
    analysis.viewAngle === "front_three_quarter" ||
    analysis.viewAngle === "rear_three_quarter" ||
    analysis.viewAngle === "side"
  );
}

function buildLocationGuidanceInstruction(
  analysis?: PhotoAnalysis | null,
  useDirectLocationReference = false
) {
  if (!analysis) {
    return useDirectLocationReference
      ? "Use any additional reference image as a visual location reference for the exterior scene, while still generating one coherent photo around the uploaded vehicle. Do not crop, paste, or borrow literal patches from the reference image, and do not let the background affect the car."
      : "Generate the requested location organically around the uploaded vehicle as one coherent photo. Do not crop, paste, reuse, or borrow literal patches from any reference image.";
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

  if (useDirectLocationReference) {
    return "Use any additional reference image as a direct visual location reference for the exterior background. Match the real place cues from that reference as closely as possible, including the low horizon, skyline distance, waterfront balance, shoreline feel, open sky, reflective ground behavior, and sparse vegetation, but generate the scene fresh around the uploaded vehicle instead of copying literal patches. The vehicle is always the priority: do not crop it more tightly, push it out of frame, distort it, or reveal more background at the expense of the car.";
  }

  return "Generate the requested location as one coherent photo around the uploaded vehicle. Do not crop, paste, reuse, or borrow literal pieces of any reference image. Preserve broad place cues like horizon height, waterfront feel, skyline distance, shoreline character, reflective ground behavior, sparse vegetation, cloud distribution, and overall openness of the location, but do not over-emphasize any single background object such as one palm tree, shrub, or skyline fragment.";
}

function buildEnhanceModelInput(
  falImageUrl: string,
  prompt: string,
  referenceImageUrls: string[] = []
) {
  if (MODEL === "fal-ai/flux-2-pro/edit") {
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

export async function submitEnhanceJob(params: SubmitEnhanceParams) {
  configureFalServer();
  const parsedAnalysis = params.analysis ? normalizePhotoAnalysis(params.analysis) : null;
  const parsedCanonicalAnalysis = params.canonicalAnalysis
    ? normalizePhotoAnalysis(params.canonicalAnalysis)
    : null;
  const mergedAnalysis = mergePhotoWithCanonicalAnalysis(parsedAnalysis, parsedCanonicalAnalysis);
  const parsedSceneAnchor = normalizeSceneAnchor(params.sceneAnchor);
  const editBackground = params.background ?? "miami_beach";
  const editLighting = normalizeLightingPresetId(params.lighting ?? "sunset");
  const policy = getTeslaEditPolicy(mergedAnalysis);
  const inputQuality = deriveInputQualityAssessment(mergedAnalysis, params.inputMeta);
  const catalogEntry = LOCATION_CATALOG_BY_ID.get(editBackground);
  const useDirectLocationReference =
    Boolean(catalogEntry?.previewImage) && shouldUseDirectLocationReference(mergedAnalysis);
  const referenceImageUrls =
    catalogEntry?.previewImage && useDirectLocationReference
      ? [resolveReferenceImageUrl(catalogEntry.previewImage)]
      : [];

  const falImageUrl = await resolveFalImageUrl(params.imageUrl);
  const paintReferenceHex =
    mergedAnalysis?.photoType === "exterior" ? await sampleVehicleBodyColorHex(params.imageUrl) : null;
  const prompt = [
    buildEnhancePrompt({
      background: editBackground,
      lighting: editLighting,
      analysis: mergedAnalysis,
      sceneAnchor: parsedSceneAnchor,
      paintReferenceHex,
      retryMode: params.retryMode ?? false,
      retryInstructions: params.retryInstructions ?? [],
    }),
    catalogEntry?.previewImage
      ? buildLocationGuidanceInstruction(mergedAnalysis, useDirectLocationReference)
      : "",
  ]
    .filter(Boolean)
    .join(" ");
  const job = await withTimeout(
    fal.queue.submit(MODEL, {
      input: buildEnhanceModelInput(falImageUrl, prompt, referenceImageUrls),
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
    policy,
    inputQuality,
    previewResolution: PREVIEW_RESOLUTION,
  };
}

export async function getEnhanceJobStatus(params: {
  requestId: string;
  userId: string;
}): Promise<EnhanceStatusResult> {
  configureFalServer();
  let status;
  try {
    status = await withTimeout(
      fal.queue.status(MODEL, {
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
      fal.queue.result(MODEL, { requestId: params.requestId }),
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
  const parsedSceneAnchor = normalizeSceneAnchor(params.sceneAnchor);
  const policy = getTeslaEditPolicy(mergedAnalysis);
  const inputQuality = deriveInputQualityAssessment(mergedAnalysis, params.inputMeta);
  const normalizedLighting = normalizeLightingPresetId(params.lighting ?? "sunset");
  const qa = await runPhotoQa({
    originalUrl: params.originalUrl,
    enhancedUrl: params.enhancedUrl,
    analysis: parsedAnalysis,
    canonicalAnalysis: parsedCanonicalAnalysis,
    background: policy.allowBackgroundSwap ? params.background ?? "miami_beach" : "none",
    lighting: normalizedLighting,
    sceneAnchor: parsedSceneAnchor,
  });
  const outputQuality = deriveOutputQualityAssessment({
    qa,
    requestedBackground: params.background ?? "miami_beach",
    requestedLighting: normalizedLighting,
    allowBackgroundSwap: policy.allowBackgroundSwap,
  });
  const betterThanInput = outputQuality.score > inputQuality.score;
  const finalQaBlockReason = getFinalQaBlockReason({ qa, analysis: mergedAnalysis });
  const feedbackSummary = getLearningFeedbackSummary({
    analysis: mergedAnalysis,
    qa,
  });
  const retryInstructions = buildRetryInstructions({
    analysis: mergedAnalysis,
    qa,
    finalQaBlockReason,
  });
  const cueTuningHints = getTeslaCueTuningHints({
    modelFamily: mergedAnalysis?.model,
    feedbackCodes: feedbackSummary.topCodes,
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
  };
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
