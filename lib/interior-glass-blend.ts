import sharp from "sharp";
import {
  buildInteriorGlassEditMaskPng,
} from "@/lib/interior-glass-mask";
import type { PhotoAnalysis } from "@/lib/photo-analysis";

/**
 * Pure cabin/glass blend (no fal / server-only deps) for tests + composite upload.
 * Mask alpha 255 = keep original cabin; 0 = keep enhanced glass.
 */

function clampByte(value: number) {
  return Math.max(0, Math.min(255, Math.round(value)));
}

export async function blendInteriorCabinBuffers(options: {
  originalBuf: Buffer;
  enhancedBuf: Buffer;
  analysis?: PhotoAnalysis | null;
  featherPx?: number;
}): Promise<Buffer> {
  const enhancedMeta = await sharp(options.enhancedBuf).rotate().metadata();
  const width = enhancedMeta.width ?? 0;
  const height = enhancedMeta.height ?? 0;
  if (!width || !height) {
    throw new Error("Enhanced image missing dimensions for cabin composite");
  }

  const enhancedRgba = await sharp(options.enhancedBuf)
    .rotate()
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const originalRgba = await sharp(options.originalBuf)
    .rotate()
    .resize(width, height, { fit: "fill" })
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const maskPng = await buildInteriorGlassEditMaskPng({
    width,
    height,
    analysis: options.analysis,
  });

  const feather = Math.max(0, Math.min(8, options.featherPx ?? 2));
  let preserveAlpha = sharp(maskPng).ensureAlpha().extractChannel("alpha");
  if (feather > 0) {
    preserveAlpha = preserveAlpha.blur(feather);
  }
  const { data: alphaData } = await preserveAlpha.raw().toBuffer({ resolveWithObject: true });

  const out = Buffer.alloc(width * height * 4);
  const enh = enhancedRgba.data;
  const orig = originalRgba.data;

  for (let i = 0, p = 0; p < width * height; p += 1, i += 4) {
    const preserve = (alphaData[p] ?? 255) / 255;
    const keepEnhanced = 1 - preserve;
    out[i] = clampByte((enh[i] ?? 0) * keepEnhanced + (orig[i] ?? 0) * preserve);
    out[i + 1] = clampByte((enh[i + 1] ?? 0) * keepEnhanced + (orig[i + 1] ?? 0) * preserve);
    out[i + 2] = clampByte((enh[i + 2] ?? 0) * keepEnhanced + (orig[i + 2] ?? 0) * preserve);
    out[i + 3] = 255;
  }

  return sharp(out, { raw: { width, height, channels: 4 } }).png().toBuffer();
}
