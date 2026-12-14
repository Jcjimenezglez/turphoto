/**
 * Which fal model edits a photo, and what each one accepts.
 * Pure on purpose: no fal client, no env reads. `enhance-pipeline.ts` wires these to the provider.
 */
import type { EnhancePixelSize } from "@/lib/enhance-image-size";

export const GPT_IMAGE_2_6_MODEL = "openai/gpt-image-2.6/flare/edit" as const;
export const GPT_IMAGE_2_5_MODEL = "openai/gpt-image-2.5/flare/edit" as const;

export type EnhanceModelId = typeof GPT_IMAGE_2_6_MODEL | typeof GPT_IMAGE_2_5_MODEL;

/** The model new jobs use when `SHOTURO_ENHANCE_MODEL` is unset. */
export const DEFAULT_ENHANCE_MODEL: EnhanceModelId = GPT_IMAGE_2_6_MODEL;

const MODEL_ALIASES: Record<string, EnhanceModelId> = {
  "gpt-image-2.6": GPT_IMAGE_2_6_MODEL,
  "gpt-image-2.5": GPT_IMAGE_2_5_MODEL,
  [GPT_IMAGE_2_6_MODEL]: GPT_IMAGE_2_6_MODEL,
  [GPT_IMAGE_2_5_MODEL]: GPT_IMAGE_2_5_MODEL,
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

export type ReasoningEffort = "low" | "medium" | "high";

/** Chosen from the 2.6 Flare test runs, see the PR description. */
export const DEFAULT_REASONING_EFFORT: ReasoningEffort = "low";

export function resolveReasoningEffort(raw: string | undefined): {
  effort: ReasoningEffort;
  invalid: string | null;
} {
  const value = raw?.trim().toLowerCase() ?? "";
  if (!value) return { effort: DEFAULT_REASONING_EFFORT, invalid: null };
  if (value === "low" || value === "medium" || value === "high") return { effort: value, invalid: null };
  return { effort: DEFAULT_REASONING_EFFORT, invalid: raw?.trim() ?? value };
}

export type GptImageQuality = "auto" | "low" | "medium" | "high" | "xhigh" | "max";

export type GptImageEditInput = {
  image_urls: string[];
  prompt: string;
  num_images: 1;
  image_size: EnhancePixelSize | "auto";
  quality: GptImageQuality;
  output_format: "png" | "jpeg" | "webp";
  /** 2.6 only. */
  reasoning_effort?: ReasoningEffort;
};

export function buildGptImageEditInput(options: {
  model: EnhanceModelId;
  imageUrls: string[];
  prompt: string;
  imageSize: EnhancePixelSize | "auto";
  quality: GptImageQuality;
  outputFormat: "png" | "jpeg" | "webp";
  reasoningEffort: ReasoningEffort;
}): GptImageEditInput {
  return {
    image_urls: options.imageUrls,
    prompt: options.prompt,
    num_images: 1,
    image_size: options.imageSize,
    quality: options.quality,
    output_format: options.outputFormat,
    ...(options.model === GPT_IMAGE_2_6_MODEL ? { reasoning_effort: options.reasoningEffort } : {}),
  };
}

/**
 * Submit on the chosen model. If 2.6 rejects the submit, retry once on 2.5. Only submit errors
 * fall back; a job that fails later is reported like any other failed job.
 */
export async function submitWithFallback<T>(
  first: EnhanceModelId,
  submit: (model: EnhanceModelId) => Promise<T>,
  onFallback?: (error: unknown) => void
): Promise<{ job: T; model: EnhanceModelId; fallbackReason: string | null }> {
  try {
    return { job: await submit(first), model: first, fallbackReason: null };
  } catch (error) {
    if (first === GPT_IMAGE_2_5_MODEL) throw error;
    onFallback?.(error);
    return { job: await submit(GPT_IMAGE_2_5_MODEL), model: GPT_IMAGE_2_5_MODEL, fallbackReason: "gpt_image_2_6_submit_failed" };
  }
}
