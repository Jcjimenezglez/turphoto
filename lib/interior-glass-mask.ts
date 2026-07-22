import sharp from "sharp";
import { deriveEditStrategy, type PhotoAnalysis } from "@/lib/photo-analysis";

/**
 * Heuristic windshield/side-glass mask for fal gpt-image-2/edit `mask_url`.
 * White = editable (through-glass exterior). Black = preserve (cabin, screens, wheel).
 *
 * fal/OpenAI edit masks: white regions are edited; black regions stay from the source image.
 */

function clamp01(value: number) {
  return Math.max(0, Math.min(1, value));
}

/**
 * Build a PNG mask buffer matching the image dimensions.
 * Upper band is treated as glass; lower cabin + central screen strip stay black.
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

  // How much of the frame top is glass (white).
  let glassTopRatio =
    glass === "large" ? 0.52 : glass === "moderate" ? 0.42 : glass === "sliver" ? 0.28 : 0.45;
  if (photoType === "dashboard") glassTopRatio = Math.min(glassTopRatio, 0.38);
  if (photoType === "interior" || photoType === "seats") glassTopRatio = Math.max(glassTopRatio, 0.4);

  const glassBottom = Math.round(height * clamp01(glassTopRatio));

  // Keep a black band for dash/screens under the glass (extend black upward in center).
  const screenProtectTop = Math.round(height * 0.28);
  const screenLeft = Math.round(width * 0.28);
  const screenRight = Math.round(width * 0.92);
  const screenBottom = Math.round(height * 0.72);

  // Steering wheel / lower cabin always black.
  const cabinTop = Math.round(height * 0.48);

  const channels = 3;
  const data = Buffer.alloc(width * height * channels, 0);

  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const i = (y * width + x) * channels;
      let white = false;
      if (y < glassBottom) white = true;
      // Side window strips (A-pillar gaps) — thin white columns in upper-mid.
      if (y < cabinTop && (x < width * 0.12 || x > width * 0.88)) white = true;
      // Protect instrument + infotainment region.
      if (y >= screenProtectTop && y <= screenBottom && x >= screenLeft && x <= screenRight) {
        white = false;
      }
      // Everything below cabin line stays black.
      if (y >= cabinTop) white = false;

      const v = white ? 255 : 0;
      data[i] = v;
      data[i + 1] = v;
      data[i + 2] = v;
    }
  }

  return sharp(data, { raw: { width, height, channels: 3 } }).png().toBuffer();
}

export function shouldAttachInteriorGlassMask(analysis?: PhotoAnalysis | null): boolean {
  if (!analysis) return false;
  const strategy = deriveEditStrategy(analysis);
  if (strategy === "INTERIOR_GLASS_ENV_SWAP") return true;
  const glass = analysis.sceneAndEditability?.glassExposure;
  const photoType = analysis.photoType;
  const isInterior =
    photoType === "interior" ||
    photoType === "dashboard" ||
    photoType === "seats" ||
    analysis.viewAngle === "interior";
  return isInterior && (glass === "large" || glass === "moderate");
}
