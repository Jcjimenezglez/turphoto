import "server-only";

import { fal } from "@fal-ai/client";
import sharp from "sharp";
import { getFalMediaLifecycle } from "@/lib/fal-lifecycle";
import { fetchImageBuffer } from "@/lib/vision-utils";

const DEFAULT_EDGE_EXPAND_PX = 6;
const DEFAULT_EDGE_FEATHER_PX = 3;
const DEFAULT_PLATE_BLUR_PX = 10;

export type PixelLockCompositeMetrics = {
  outputWidth: number;
  outputHeight: number;
  maskCoverageRatio: number;
  foregroundDifferenceMean: number;
  foregroundPreservationScore: number;
};

export type PixelLockCompositeArtifact = {
  applied: boolean;
  finalUrl: string;
  generatedBackgroundUrl: string;
  fitMode: "cover";
  edgeExpandPx: number;
  edgeFeatherPx: number;
  generatedAt: string;
  metrics: PixelLockCompositeMetrics;
};

export type BackgroundGenerationPlateArtifact = {
  plateUrl: string;
  generatedAt: string;
  blurPx: number;
  maskCoverageRatio: number;
  reservedForegroundCoverageRatio: number;
};

type RawImage = {
  data: Buffer;
  width: number;
  height: number;
  channels: number;
};

async function getPreparedBaseImage(buffer: Buffer, width: number, height: number) {
  return sharp(buffer)
    .rotate()
    .resize(width, height, { fit: "cover", position: "centre" })
    .removeAlpha();
}

async function getRawImage(pipeline: sharp.Sharp): Promise<RawImage> {
  const { data, info } = await pipeline.raw().toBuffer({ resolveWithObject: true });
  return {
    data,
    width: info.width,
    height: info.height,
    channels: info.channels,
  };
}

async function buildMaskBuffers(maskBuffer: Buffer, width: number, height: number, expandPx: number, featherPx: number) {
  let hardMask = sharp(maskBuffer)
    .rotate()
    .greyscale()
    .resize(width, height, { fit: "cover", position: "centre" })
    .threshold(24);

  if (expandPx > 0) {
    hardMask = hardMask.dilate(expandPx);
  }

  const coreMask = await hardMask.clone().erode(3).raw().toBuffer();
  const maskForComposite = await (featherPx > 0 ? hardMask.clone().blur(featherPx) : hardMask.clone())
    .png()
    .toBuffer();

  return { coreMask, maskForComposite };
}

async function uploadJpegBuffer(buffer: Buffer) {
  const uploadBytes = new Uint8Array(
    buffer.buffer.slice(buffer.byteOffset, buffer.byteOffset + buffer.byteLength)
  );
  const uploadArrayBuffer =
    uploadBytes.buffer instanceof ArrayBuffer
      ? uploadBytes.buffer
      : new Uint8Array(uploadBytes).buffer;

  return fal.storage.upload(
    new Blob([uploadArrayBuffer], { type: "image/jpeg" }),
    { lifecycle: getFalMediaLifecycle() }
  );
}

function getMaskCoverageRatio(mask: Buffer) {
  let covered = 0;
  for (let index = 0; index < mask.length; index += 1) {
    if ((mask[index] ?? 0) > 16) covered += 1;
  }
  return mask.length ? covered / mask.length : 0;
}

function getForegroundDifferenceMean(original: RawImage, composited: RawImage, mask: Buffer) {
  let sampleCount = 0;
  let diffTotal = 0;

  for (let pixelIndex = 0; pixelIndex < mask.length; pixelIndex += 1) {
    if ((mask[pixelIndex] ?? 0) < 220) continue;
    const offset = pixelIndex * original.channels;
    for (let channel = 0; channel < Math.min(3, original.channels, composited.channels); channel += 1) {
      diffTotal += Math.abs((original.data[offset + channel] ?? 0) - (composited.data[offset + channel] ?? 0));
      sampleCount += 1;
    }
  }

  return sampleCount > 0 ? diffTotal / sampleCount / 255 : 1;
}

export async function composeForegroundOverGeneratedBackground(options: {
  originalUrl: string;
  generatedBackgroundUrl: string;
  maskUrl: string;
  edgeExpandPx?: number;
  edgeFeatherPx?: number;
}): Promise<PixelLockCompositeArtifact> {
  const edgeExpandPx = Math.max(0, options.edgeExpandPx ?? DEFAULT_EDGE_EXPAND_PX);
  const edgeFeatherPx = Math.max(0, options.edgeFeatherPx ?? DEFAULT_EDGE_FEATHER_PX);
  const [originalBuffer, generatedBuffer, maskBuffer] = await Promise.all([
    fetchImageBuffer(options.originalUrl),
    fetchImageBuffer(options.generatedBackgroundUrl),
    fetchImageBuffer(options.maskUrl),
  ]);

  const generatedImage = sharp(generatedBuffer).rotate();
  const metadata = await generatedImage.metadata();
  const outputWidth = metadata.width ?? 0;
  const outputHeight = metadata.height ?? 0;
  if (!outputWidth || !outputHeight) {
    throw new Error("Generated background did not include image dimensions.");
  }

  const originalPrepared = await getPreparedBaseImage(originalBuffer, outputWidth, outputHeight);
  const generatedPrepared = await getPreparedBaseImage(generatedBuffer, outputWidth, outputHeight);
  const { coreMask, maskForComposite } = await buildMaskBuffers(
    maskBuffer,
    outputWidth,
    outputHeight,
    edgeExpandPx,
    edgeFeatherPx
  );
  const maskCoverageRatio = getMaskCoverageRatio(coreMask);
  if (maskCoverageRatio < 0.05 || maskCoverageRatio > 0.85) {
    throw new Error(`Vehicle mask coverage ${maskCoverageRatio.toFixed(3)} is outside the safe range.`);
  }

  const maskedForeground = await originalPrepared
    .clone()
    .ensureAlpha()
    .composite([{ input: maskForComposite, blend: "dest-in" }])
    .png()
    .toBuffer();

  const compositedPipeline = generatedPrepared
    .clone()
    .ensureAlpha()
    .composite([{ input: maskedForeground, blend: "over" }])
    .removeAlpha();
  const [finalRaw, originalRaw, finalJpeg] = await Promise.all([
    getRawImage(compositedPipeline.clone()),
    getRawImage(originalPrepared.clone()),
    compositedPipeline.clone().jpeg({ quality: 92 }).toBuffer(),
  ]);

  const foregroundDifferenceMean = getForegroundDifferenceMean(originalRaw, finalRaw, coreMask);
  const finalUrl = await uploadJpegBuffer(finalJpeg);

  return {
    applied: true,
    finalUrl,
    generatedBackgroundUrl: options.generatedBackgroundUrl,
    fitMode: "cover",
    edgeExpandPx,
    edgeFeatherPx,
    generatedAt: new Date().toISOString(),
    metrics: {
      outputWidth,
      outputHeight,
      maskCoverageRatio,
      foregroundDifferenceMean,
      foregroundPreservationScore: Math.max(0, 1 - foregroundDifferenceMean * 2),
    },
  };
}

export async function buildBackgroundGenerationPlate(options: {
  originalUrl: string;
  maskUrl: string;
  blurPx?: number;
  edgeExpandPx?: number;
  edgeFeatherPx?: number;
}): Promise<BackgroundGenerationPlateArtifact> {
  const blurPx = Math.max(0, options.blurPx ?? DEFAULT_PLATE_BLUR_PX);
  const edgeExpandPx = Math.max(0, options.edgeExpandPx ?? 12);
  const edgeFeatherPx = Math.max(0, options.edgeFeatherPx ?? 10);
  const [originalBuffer, maskBuffer] = await Promise.all([
    fetchImageBuffer(options.originalUrl),
    fetchImageBuffer(options.maskUrl),
  ]);
  const originalImage = sharp(originalBuffer).rotate();
  const metadata = await originalImage.metadata();
  const outputWidth = metadata.width ?? 0;
  const outputHeight = metadata.height ?? 0;
  if (!outputWidth || !outputHeight) {
    throw new Error("Original image did not include image dimensions.");
  }

  const originalPrepared = await getPreparedBaseImage(originalBuffer, outputWidth, outputHeight);
  const { coreMask, maskForComposite } = await buildMaskBuffers(
    maskBuffer,
    outputWidth,
    outputHeight,
    edgeExpandPx,
    edgeFeatherPx
  );
  const reservedForegroundCoverageRatio = getMaskCoverageRatio(coreMask);
  if (reservedForegroundCoverageRatio < 0.05 || reservedForegroundCoverageRatio > 0.85) {
    throw new Error(
      `Background plate mask coverage ${reservedForegroundCoverageRatio.toFixed(3)} is outside the safe range.`
    );
  }

  const blurredScene = await originalPrepared
    .clone()
    .blur(blurPx)
    .modulate({ brightness: 0.98, saturation: 0.92 })
    .ensureAlpha()
    .png()
    .toBuffer();
  const reservedForegroundFill = await sharp({
    create: {
      width: outputWidth,
      height: outputHeight,
      channels: 4,
      background: { r: 120, g: 126, b: 134, alpha: 1 },
    },
  })
    .composite([{ input: maskForComposite, blend: "dest-in" }])
    .png()
    .toBuffer();
  const plateJpeg = await sharp(blurredScene)
    .composite([{ input: reservedForegroundFill, blend: "over" }])
    .removeAlpha()
    .jpeg({ quality: 92 })
    .toBuffer();
  const plateUrl = await uploadJpegBuffer(plateJpeg);

  return {
    plateUrl,
    generatedAt: new Date().toISOString(),
    blurPx,
    maskCoverageRatio: reservedForegroundCoverageRatio,
    reservedForegroundCoverageRatio,
  };
}
