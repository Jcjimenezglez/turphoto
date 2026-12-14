/**
 * Resolve fal `openai/gpt-image-2.5/flare/edit` image_size from the upload.
 * Constraints (OpenAI / fal): multiples of 16, long edge ≤ 2560 (reliable zone),
 * total pixels in [655_360, 8_294_400], aspect ≤ 3:1.
 */

import { getResizePreset } from "@/lib/resize-presets";

export type EnhancePixelSize = { width: number; height: number };

const MIN_TOTAL_PIXELS = 655_360;
const MAX_TOTAL_PIXELS = 8_294_400;
/** Reliable upper bound; >2K is experimental per OpenAI. */
export const ENHANCE_MAX_LONG_EDGE = 2560;
const MAX_ASPECT = 3;

function snap16(value: number) {
  return Math.max(16, Math.round(value / 16) * 16);
}

function clampAspect(width: number, height: number): EnhancePixelSize {
  let w = width;
  let h = height;
  if (w / h > MAX_ASPECT) {
    w = snap16(h * MAX_ASPECT);
  } else if (h / w > MAX_ASPECT) {
    h = snap16(w * MAX_ASPECT);
  }
  return { width: w, height: h };
}

/**
 * Scale source dimensions into a fal-safe size. Prefer matching the upload aspect;
 * never exceed ENHANCE_MAX_LONG_EDGE or MAX_TOTAL_PIXELS.
 */
export function resolveEnhanceImageSize(sourceWidth: number, sourceHeight: number): EnhancePixelSize {
  const srcW = Math.max(1, Math.round(sourceWidth));
  const srcH = Math.max(1, Math.round(sourceHeight));

  let scale = Math.min(1, ENHANCE_MAX_LONG_EDGE / Math.max(srcW, srcH));
  scale = Math.min(scale, Math.sqrt(MAX_TOTAL_PIXELS / (srcW * srcH)));

  let width = snap16(srcW * scale);
  let height = snap16(srcH * scale);
  ({ width, height } = clampAspect(width, height));

  // Ensure minimum pixel budget (upscale tiny inputs).
  let total = width * height;
  if (total < MIN_TOTAL_PIXELS) {
    // Add a small slack so snapping to 16 does not undershoot the min budget.
    const up = Math.sqrt((MIN_TOTAL_PIXELS * 1.02) / Math.max(1, total));
    width = snap16(width * up);
    height = snap16(height * up);
    ({ width, height } = clampAspect(width, height));
    total = width * height;
    // If still short after snap, bump the short edge by 16 until we clear the floor.
    while (total < MIN_TOTAL_PIXELS && Math.max(width, height) < ENHANCE_MAX_LONG_EDGE) {
      if (width <= height) width += 16;
      else height += 16;
      ({ width, height } = clampAspect(width, height));
      total = width * height;
    }
    // Cap again after upscale.
    const long = Math.max(width, height);
    if (long > ENHANCE_MAX_LONG_EDGE) {
      const down = ENHANCE_MAX_LONG_EDGE / long;
      width = snap16(width * down);
      height = snap16(height * down);
    }
    total = width * height;
    if (total > MAX_TOTAL_PIXELS) {
      const down = Math.sqrt(MAX_TOTAL_PIXELS / total);
      width = snap16(width * down);
      height = snap16(height * down);
    }
  }

  // Final pixel cap after snapping.
  total = width * height;
  if (total > MAX_TOTAL_PIXELS) {
    const down = Math.sqrt(MAX_TOTAL_PIXELS / total);
    width = snap16(width * down);
    height = snap16(height * down);
  }

  return { width: Math.max(16, width), height: Math.max(16, height) };
}

/** Same aspect, long edge at most `maxLongEdge`, snapped to multiples of 16. */
export function capEnhanceLongEdge(size: EnhancePixelSize, maxLongEdge: number): EnhancePixelSize {
  const long = Math.max(size.width, size.height);
  if (long <= maxLongEdge) return size;
  const scale = maxLongEdge / long;
  const gridMax = Math.floor(maxLongEdge / 16) * 16;
  const snapDown = (value: number) => Math.min(gridMax, Math.max(16, Math.round((value * scale) / 16) * 16));
  return { width: snapDown(size.width), height: snapDown(size.height) };
}

export type EnhanceWorkingFit = "fill" | "cover" | "contain" | "inside";

/**
 * Generate at a Home canvas preset when one is chosen; otherwise match the upload.
 * Listing sizes larger than fal's long-edge cap (Turo 5000×3354) are scaled down
 * with the same snap/clamp rules, then download crops back to the preset.
 */
export function resolveEnhanceWorkingCopy(
  sourceWidth: number,
  sourceHeight: number,
  resizePresetId?: string | null
): { size: EnhancePixelSize; fit: EnhanceWorkingFit } {
  const preset = getResizePreset(resizePresetId);
  if (preset.width && preset.height) {
    return {
      size: resolveEnhanceImageSize(preset.width, preset.height),
      fit: preset.fit,
    };
  }
  return {
    size: resolveEnhanceImageSize(sourceWidth, sourceHeight),
    fit: "fill",
  };
}
