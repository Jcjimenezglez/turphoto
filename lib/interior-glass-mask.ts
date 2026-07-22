import sharp from "sharp";
import { deriveEditStrategy, type PhotoAnalysis, type ShotType } from "@/lib/photo-analysis";

/**
 * Heuristic windshield/side-glass mask for fal gpt-image-2/edit `mask_url`.
 * White = editable (through-glass exterior). Black = preserve (cabin, screens, seats).
 *
 * fal/OpenAI edit masks: white regions are edited; black regions stay from the source image.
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

/**
 * Build a PNG mask buffer matching the image dimensions.
 * Mask geometry is shot-aware: back-seat / side-window frames must not lock the outdoor vista to black.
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
  const channels = 3;
  const data = Buffer.alloc(width * height * channels, 0);

  const setWhite = (x: number, y: number, white: boolean) => {
    const i = (y * width + x) * channels;
    const v = white ? 255 : 0;
    data[i] = v;
    data[i + 1] = v;
    data[i + 2] = v;
  };

  // Back seats / rear-cabin overviews: outdoor vista is usually a large side (or rear) window,
  // mid-frame — NOT a thin top windshield band. Prior mask locked that region black.
  if (shotType === "back_seats_from_front_side" || photoType === "seats") {
    const glassLeft = Math.round(width * 0.42);
    const glassTop = Math.round(height * 0.08);
    const glassBottom = Math.round(height * 0.78);
    // Keep lower seat cushions + footwell black.
    const seatProtectTop = Math.round(height * 0.58);
    for (let y = 0; y < height; y += 1) {
      for (let x = 0; x < width; x += 1) {
        let white = false;
        if (x >= glassLeft && y >= glassTop && y < glassBottom) white = true;
        // Thin far-right quarter / C-pillar glass often extends lower.
        if (x >= width * 0.78 && y >= height * 0.12 && y < height * 0.72) white = true;
        // Preserve seats / belts / door card lower half.
        if (y >= seatProtectTop && x < width * 0.82) white = false;
        // Preserve left foreground front-seat backs.
        if (x < width * 0.38 && y > height * 0.2) white = false;
        setWhite(x, y, white);
      }
    }
    return sharp(data, { raw: { width, height, channels: 3 } }).png().toBuffer();
  }

  if (shotType === "front_seats" || shotType === "view_from_front_door" || shotType === "dashboard_mid_backseat") {
    let glassTopRatio =
      glass === "large" ? 0.62 : glass === "moderate" ? 0.52 : glass === "sliver" ? 0.34 : 0.55;
    const glassBottom = Math.round(height * clamp01(glassTopRatio));
    const cabinProtectTop = Math.round(height * 0.58);
    for (let y = 0; y < height; y += 1) {
      for (let x = 0; x < width; x += 1) {
        let white = false;
        if (y < glassBottom) white = true;
        // Side glass columns through A-pillars.
        if (y < cabinProtectTop && (x < width * 0.18 || x > width * 0.82)) white = true;
        // Keep lower seats / console black.
        if (y >= cabinProtectTop) white = false;
        // Soft-protect center stack / screen mid band only (narrower than before).
        if (y >= height * 0.32 && y <= height * 0.62 && x >= width * 0.38 && x <= width * 0.62) {
          white = false;
        }
        setWhite(x, y, white);
      }
    }
    return sharp(data, { raw: { width, height, channels: 3 } }).png().toBuffer();
  }

  // Default: windshield-forward / general cabin — upper glass band.
  let glassTopRatio =
    glass === "large" ? 0.52 : glass === "moderate" ? 0.42 : glass === "sliver" ? 0.28 : 0.45;
  if (photoType === "dashboard") glassTopRatio = Math.min(glassTopRatio, 0.38);
  // `seats` returns earlier with a side-window mask; only interior remains here.
  if (photoType === "interior") glassTopRatio = Math.max(glassTopRatio, 0.4);
  if (isCabinOverviewShot(shotType)) glassTopRatio = Math.max(glassTopRatio, 0.55);

  const glassBottom = Math.round(height * clamp01(glassTopRatio));
  const screenProtectTop = Math.round(height * 0.3);
  const screenLeft = Math.round(width * 0.36);
  const screenRight = Math.round(width * 0.64);
  const screenBottom = Math.round(height * 0.58);
  const cabinTop = Math.round(height * (isCabinOverviewShot(shotType) ? 0.62 : 0.5));

  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      let white = false;
      if (y < glassBottom) white = true;
      if (y < cabinTop && (x < width * 0.14 || x > width * 0.86)) white = true;
      if (y >= screenProtectTop && y <= screenBottom && x >= screenLeft && x <= screenRight) {
        white = false;
      }
      if (y >= cabinTop) white = false;
      setWhite(x, y, white);
    }
  }

  return sharp(data, { raw: { width, height, channels: 3 } }).png().toBuffer();
}

export function shouldAttachInteriorGlassMask(analysis?: PhotoAnalysis | null): boolean {
  if (!analysis) return false;
  // Only when we intentionally edit through-glass scenery — never on lighting-cleanup macros.
  return deriveEditStrategy(analysis) === "INTERIOR_GLASS_ENV_SWAP";
}
