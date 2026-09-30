import sharp from "sharp";

export type ExportFit = "cover" | "contain" | "inside";

/**
 * Cover/contain to the requested pixels only when the source is already at least
 * that large. fal outputs top out around 2560px on the long edge; stretching those
 * to Turo's 5000×3354 is what makes the download look softer than the preview.
 */
export function canResizeExportWithoutUpscale(
  sourceWidth: number,
  sourceHeight: number,
  targetWidth: number,
  targetHeight: number
) {
  return sourceWidth >= targetWidth && sourceHeight >= targetHeight;
}

export async function renderExportImage(
  buffer: Buffer,
  options?: {
    format?: "jpeg" | "png";
    width?: number;
    height?: number;
    fit?: ExportFit;
    /** Used when the caller does not pass an explicit size (legacy Turo default). */
    fallbackWidth?: number;
    fallbackHeight?: number;
  }
) {
  const format = options?.format ?? "jpeg";
  let image = sharp(buffer).rotate();
  const metadata = await image.metadata();
  const width = metadata.width ?? 0;
  const height = metadata.height ?? 0;

  const explicitSize = Boolean(options?.width || options?.height);
  const targetWidth = options?.width ?? options?.fallbackWidth ?? 0;
  const targetHeight = options?.height ?? options?.fallbackHeight ?? 0;
  const fit = options?.fit ?? "cover";
  const canResize =
    targetWidth > 0 &&
    targetHeight > 0 &&
    canResizeExportWithoutUpscale(width, height, targetWidth, targetHeight);

  if (explicitSize && canResize) {
    image = image.resize(targetWidth, targetHeight, {
      fit,
      position: "center",
      background: format === "png" ? { r: 0, g: 0, b: 0, alpha: 0 } : { r: 255, g: 255, b: 255, alpha: 1 },
    });
  } else if (!explicitSize && format === "jpeg" && canResize) {
    image = image.resize(targetWidth, targetHeight, { fit: "cover", position: "center" });
  }

  if (format === "png") {
    return image.png().toBuffer();
  }
  return image.jpeg({ quality: 100, mozjpeg: true }).toBuffer();
}
