import sharp from "sharp";
import { deriveEditStrategy, type PhotoAnalysis, type ShotType } from "@/lib/photo-analysis";

/**
 * Heuristic windshield/side-glass mask for fal `openai/gpt-image-2/edit` `mask_url`.
 *
 * OpenAI / gpt-image-2 mask semantics (alpha channel only):
 * - Transparent (alpha = 0) → editable / inpaint
 * - Opaque (alpha = 255) → preserve source pixels
 *
 * RGB values are ignored; we still write white/black for easy visual debugging.
 */

function clamp01(value: number) {
  return Math.max(0, Math.min(1, value));
}

function isCabinOverviewShot(shotType: ShotType | null | undefined): boolean {
  return (
    shotType === "view_from_front_door" ||
    shotType === "front_seats" ||
    shotType === "back_seats_from_front_side" ||
    shotType === "dashboard_mid_backseat"
  );
}

function isWindshieldForwardShot(shotType: ShotType | null | undefined, photoType: string): boolean {
  return (
    shotType === "view_from_front_door" ||
    shotType === "front_seats" ||
    shotType === "dashboard_mid_backseat" ||
    photoType === "dashboard" ||
    (photoType === "interior" && !isCabinOverviewShot(shotType) && shotType !== "back_seats_from_front_side")
  );
}

function encodeRgbaMask(width: number, height: number, isEditable: (x: number, y: number) => boolean): Buffer {
  const channels = 4;
  const data = Buffer.alloc(width * height * channels, 0);
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const i = (y * width + x) * channels;
      const editable = isEditable(x, y);
      // Visual debug: white = edit, black = keep. Alpha drives the model.
      const rgb = editable ? 255 : 0;
      data[i] = rgb;
      data[i + 1] = rgb;
      data[i + 2] = rgb;
      data[i + 3] = editable ? 0 : 255;
    }
  }
  return data;
}

/**
 * Build a PNG mask buffer matching the image dimensions.
 * Mask geometry is shot-aware: windshield shots keep dash/screens opaque; back seats open side glass.
 */
export async function buildInteriorGlassEditMaskPng(options: {
  width: number;
  height: number;
  analysis?: PhotoAnalysis | null;
}): Promise<Buffer> {
  const width = Math.max(16, Math.round(options.width));
  const height = Math.max(16, Math.round(options.height));
  const glass = options.analysis?.sceneAndEditability?.glassExposure ?? "unknown";
  const photoType = options.analysis?.photoType ?? "unknown";
  const shotType = options.analysis?.shotType ?? "unknown";

  let isEditable: (x: number, y: number) => boolean;

  // Back seats / rear-cabin overviews: outdoor vista is usually a large side (or rear) window.
  if (shotType === "back_seats_from_front_side" || photoType === "seats") {
    const glassLeft = Math.round(width * 0.42);
    const glassTop = Math.round(height * 0.08);
    const glassBottom = Math.round(height * 0.78);
    const seatProtectTop = Math.round(height * 0.58);
    isEditable = (x, y) => {
      let editable = false;
      if (x >= glassLeft && y >= glassTop && y < glassBottom) editable = true;
      if (x >= width * 0.78 && y >= height * 0.12 && y < height * 0.72) editable = true;
      if (y >= seatProtectTop && x < width * 0.82) editable = false;
      if (x < width * 0.38 && y > height * 0.2) editable = false;
      return editable;
    };
  } else if (
    shotType === "front_seats" ||
    shotType === "view_from_front_door" ||
    shotType === "dashboard_mid_backseat" ||
    isWindshieldForwardShot(shotType, photoType)
  ) {
    // Windshield is a thin upper band. Prior ratios (~0.5+) made dash/screens editable and
    // gpt-image-2 redesigned the cockpit. Keep glass to the true windshield + slim side slits.
    const glassTopRatio =
      glass === "large" ? 0.28 : glass === "moderate" ? 0.22 : glass === "sliver" ? 0.15 : 0.24;
    const glassBottom = Math.round(height * clamp01(glassTopRatio));
    const sideGlassBottom = Math.round(height * 0.38);
    isEditable = (x, y) => {
      // Slim side-window columns (A-pillar gaps).
      if (y < sideGlassBottom && (x < width * 0.08 || x > width * 0.92)) return true;
      // Main windshield band only — dash/screens/wheel stay opaque.
      if (y < glassBottom) return true;
      return false;
    };
  } else {
    // Default: conservative upper glass band for unknown cabin framings.
    let glassTopRatio =
      glass === "large" ? 0.3 : glass === "moderate" ? 0.24 : glass === "sliver" ? 0.16 : 0.26;
    if (photoType === "dashboard") glassTopRatio = Math.min(glassTopRatio, 0.2);
    const glassBottom = Math.round(height * clamp01(glassTopRatio));
    const cabinTop = Math.round(height * 0.32);

    isEditable = (x, y) => {
      let editable = false;
      if (y < glassBottom) editable = true;
      if (y < cabinTop && (x < width * 0.1 || x > width * 0.9)) editable = true;
      if (y >= cabinTop) editable = false;
      if (y >= height * 0.22 && y <= height * 0.58 && x >= width * 0.22 && x <= width * 0.85) {
        editable = false;
      }
      return editable;
    };
  }

  const data = encodeRgbaMask(width, height, isEditable);
  return sharp(data, { raw: { width, height, channels: 4 } }).png().toBuffer();
}

export function shouldAttachInteriorGlassMask(analysis?: PhotoAnalysis | null): boolean {
  if (!analysis) return false;
  // Only when we intentionally edit through-glass scenery — never on lighting-cleanup macros.
  return deriveEditStrategy(analysis) === "INTERIOR_GLASS_ENV_SWAP";
}

export function shouldCompositeInteriorGlassCabin(analysis?: PhotoAnalysis | null): boolean {
  return shouldAttachInteriorGlassMask(analysis);
}
