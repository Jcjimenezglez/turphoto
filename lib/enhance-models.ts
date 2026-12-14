/**
 * Which fal model edits a photo, and what each model needs from the pipeline.
 * Pure on purpose: no fal client, no env reads. `enhance-pipeline.ts` wires these to the provider.
 */
import type { EnhancePixelSize } from "@/lib/enhance-image-size";

export const NANO_BANANA_3_MODEL = "google/nano-banana-3/edit" as const;
export const GPT_IMAGE_MODEL = "openai/gpt-image-2.5/flare/edit" as const;

export type EnhanceModelId = typeof NANO_BANANA_3_MODEL | typeof GPT_IMAGE_MODEL;

/** The model new jobs use when `SHOTURO_ENHANCE_MODEL` is unset. */
export const DEFAULT_ENHANCE_MODEL: EnhanceModelId = NANO_BANANA_3_MODEL;

const MODEL_ALIASES: Record<string, EnhanceModelId> = {
  "nano-banana-3": NANO_BANANA_3_MODEL,
  "gpt-image-2.5": GPT_IMAGE_MODEL,
  [NANO_BANANA_3_MODEL]: NANO_BANANA_3_MODEL,
  [GPT_IMAGE_MODEL]: GPT_IMAGE_MODEL,
};

/** Accepts a short alias or a full fal id. Anything else is not a model we can poll. */
export function parseEnhanceModelId(value: unknown): EnhanceModelId | null {
  if (typeof value !== "string") return null;
  return MODEL_ALIASES[value.trim().toLowerCase()] ?? null;
}

/**
 * Rollback switch: set `SHOTURO_ENHANCE_MODEL=gpt-image-2.5` and redeploy.
 * A typo falls back to the default and reports the bad value instead of guessing.
 */
export function resolveConfiguredEnhanceModel(raw: string | undefined): {
  model: EnhanceModelId;
  invalid: string | null;
} {
  const value = raw?.trim() ?? "";
  if (!value) return { model: DEFAULT_ENHANCE_MODEL, invalid: null };
  const model = parseEnhanceModelId(value);
  return model ? { model, invalid: null } : { model: DEFAULT_ENHANCE_MODEL, invalid: value };
}

/** What the configured model needs for this shot, before any provider call. */
export type EnhanceProviderPlan =
  | { model: typeof GPT_IMAGE_MODEL }
  | {
      model: typeof NANO_BANANA_3_MODEL;
      /** Exterior / trunk location swap: lock the car's pixels with a mask. */
      carLock: boolean;
    };

export function planEnhanceProvider(options: {
  configured: EnhanceModelId;
  locationSwap: boolean;
}): EnhanceProviderPlan {
  if (options.configured === GPT_IMAGE_MODEL) return { model: GPT_IMAGE_MODEL };
  return { model: NANO_BANANA_3_MODEL, carLock: options.locationSwap };
}

export type CarLockMaskResult =
  | { kind: "ready"; url: string }
  | { kind: "failed"; reason: string };

/** The request we will actually submit. */
export type ProviderAttempt =
  | { model: typeof GPT_IMAGE_MODEL }
  | { model: typeof NANO_BANANA_3_MODEL; maskUrl: string | null };

/**
 * Unmasked Nano Banana 3 cropped roofs and changed wheels on exteriors in testing, so a swap
 * that cannot get its mask goes to the old model instead.
 */
export function chooseProviderAttempt(
  plan: EnhanceProviderPlan,
  mask: CarLockMaskResult | null
): { attempt: ProviderAttempt; fallbackReason: string | null } {
  if (plan.model === GPT_IMAGE_MODEL) return { attempt: { model: GPT_IMAGE_MODEL }, fallbackReason: null };
  if (!plan.carLock) return { attempt: { model: NANO_BANANA_3_MODEL, maskUrl: null }, fallbackReason: null };
  if (mask?.kind === "ready") {
    return { attempt: { model: NANO_BANANA_3_MODEL, maskUrl: mask.url }, fallbackReason: null };
  }
  return {
    attempt: { model: GPT_IMAGE_MODEL },
    fallbackReason: `car_mask_${mask?.kind === "failed" ? mask.reason : "not_attempted"}`,
  };
}

/**
 * Submit with the chosen model. If Nano Banana 3 rejects the submit, retry once on the old model.
 * Only submit errors fall back; a job that fails later is reported like any other failed job.
 */
export async function submitWithFallback<T>(
  first: ProviderAttempt,
  submit: (attempt: ProviderAttempt) => Promise<T>,
  onFallback?: (error: unknown) => void
): Promise<{ job: T; attempt: ProviderAttempt; fallbackReason: string | null }> {
  try {
    return { job: await submit(first), attempt: first, fallbackReason: null };
  } catch (error) {
    if (first.model === GPT_IMAGE_MODEL) throw error;
    onFallback?.(error);
    const attempt: ProviderAttempt = { model: GPT_IMAGE_MODEL };
    return { job: await submit(attempt), attempt, fallbackReason: "nano_banana_3_submit_failed" };
  }
}

/**
 * Masked requests with a location preview return 422 above this long edge (2048 px passed,
 * 2560 px failed in testing), so Nano Banana 3 jobs work on a copy no larger than this.
 */
export const NANO_BANANA_3_MAX_LONG_EDGE = 2048;

export type NanoBanana3Resolution = "1K" | "2K";

/** Over about 1.5 MP the upload is a real listing photo: ask for the 2K tier so it is not shrunk. */
const NANO_BANANA_3_2K_MIN_PIXELS = 1_500_000;

export function pickNanoBanana3Resolution(size: EnhancePixelSize): NanoBanana3Resolution {
  return size.width * size.height > NANO_BANANA_3_2K_MIN_PIXELS ? "2K" : "1K";
}

export type NanoBanana3Input = {
  image_urls: string[];
  prompt: string;
  num_images: 1;
  resolution: NanoBanana3Resolution;
  aspect_ratio: "auto";
  output_format: "png";
  /** White = editable, black = kept. Must match `image_urls[0]` pixel for pixel. */
  mask_url?: string;
};

export function buildNanoBanana3Input(options: {
  imageUrls: string[];
  prompt: string;
  maskUrl: string | null;
  size: EnhancePixelSize;
}): NanoBanana3Input {
  return {
    image_urls: options.imageUrls,
    prompt: options.prompt,
    num_images: 1,
    resolution: pickNanoBanana3Resolution(options.size),
    aspect_ratio: "auto",
    output_format: "png",
    ...(options.maskUrl ? { mask_url: options.maskUrl } : {}),
  };
}
