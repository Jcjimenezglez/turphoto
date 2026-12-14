import sharp from "sharp";
import type { EnhancePixelSize } from "@/lib/enhance-image-size";

/**
 * Turns a Bria background-removal cutout into the mask Nano Banana 3 Edit takes as `mask_url`.
 * The car is black (kept as is) and everything else is white (free to change).
 */

/** Below this the cutout found almost no car; above it, almost no background to swap. */
const MIN_CAR_COVERAGE = 0.03;
const MAX_CAR_COVERAGE = 0.97;
const ALPHA_THRESHOLD = 127;

export type CarLockMaskBuild =
  | { kind: "ready"; png: Buffer; carCoverage: number }
  | { kind: "failed"; reason: "unreadable_cutout" | "empty_cutout" | "full_frame_cutout" };

/** 4 px at the 1200 px test size, scaled up so the margin stays proportional on big photos. */
export function carLockGrowPx(size: EnhancePixelSize): number {
  return Math.max(4, Math.round(Math.max(size.width, size.height) / 300));
}

/** Pixels the pipeline reads back as one grey byte each, whatever channel layout sharp returns. */
async function toGreyBytes(pipeline: sharp.Sharp, pixels: number): Promise<Buffer> {
  const { data, info } = await pipeline.raw().toBuffer({ resolveWithObject: true });
  if (info.channels === 1) return data;
  const grey = Buffer.alloc(pixels);
  for (let i = 0; i < pixels; i++) grey[i] = data[i * info.channels];
  return grey;
}

function binarize(bytes: Buffer, threshold: number): Buffer {
  const out = Buffer.alloc(bytes.length);
  for (let i = 0; i < bytes.length; i++) out[i] = bytes[i] > threshold ? 255 : 0;
  return out;
}

export async function buildCarLockMask(cutout: Buffer, size: EnhancePixelSize): Promise<CarLockMaskBuild> {
  const { width, height } = size;
  const pixels = width * height;
  const raw1 = { raw: { width, height, channels: 1 as const } };
  let alpha: Buffer;
  try {
    alpha = await toGreyBytes(
      sharp(cutout).ensureAlpha().resize(width, height, { fit: "fill" }).extractChannel(3),
      pixels
    );
  } catch {
    return { kind: "failed", reason: "unreadable_cutout" };
  }
  // Smooth the cutout edge, then grow the car so Bria's soft fringe stays locked. sharp's dilate
  // grows the dark (0) region, so it runs on the finished mask where the car is black.
  const smooth = binarize(await toGreyBytes(sharp(binarize(alpha, ALPHA_THRESHOLD), raw1).blur(1), pixels), 10);
  const carBlack = Buffer.alloc(pixels);
  for (let i = 0; i < pixels; i++) carBlack[i] = smooth[i] > 0 ? 0 : 255;
  const mask = binarize(
    await toGreyBytes(sharp(carBlack, raw1).dilate(carLockGrowPx(size)), pixels),
    ALPHA_THRESHOLD
  );

  let carPixels = 0;
  for (let i = 0; i < pixels; i++) if (mask[i] === 0) carPixels++;
  const carCoverage = carPixels / pixels;
  if (carCoverage < MIN_CAR_COVERAGE) return { kind: "failed", reason: "empty_cutout" };
  if (carCoverage > MAX_CAR_COVERAGE) return { kind: "failed", reason: "full_frame_cutout" };

  const png = await sharp(mask, raw1).png().toBuffer();
  return { kind: "ready", png, carCoverage };
}
