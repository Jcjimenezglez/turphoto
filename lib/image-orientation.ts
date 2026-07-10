import sharp from "sharp";

/** How the pixel content is oriented relative to a natural upright photo. */
export type ContentOrientation =
  | "upright"
  | "rotated_90_cw"
  | "rotated_90_ccw"
  | "rotated_180"
  | "unknown";

const CONTENT_ORIENTATIONS = new Set<ContentOrientation>([
  "upright",
  "rotated_90_cw",
  "rotated_90_ccw",
  "rotated_180",
  "unknown",
]);

export function normalizeContentOrientation(value: unknown): ContentOrientation {
  if (typeof value !== "string") return "unknown";
  const normalized = value.trim().toLowerCase().replace(/[\s-]+/g, "_");
  if (CONTENT_ORIENTATIONS.has(normalized as ContentOrientation)) {
    return normalized as ContentOrientation;
  }
  if (/90.*ccw|ccw.*90|counter.?clockwise|anticlockwise/.test(normalized)) {
    return "rotated_90_ccw";
  }
  if (/90.*cw|cw.*90|clockwise/.test(normalized)) {
    return "rotated_90_cw";
  }
  if (/180|upside.?down|inverted/.test(normalized)) {
    return "rotated_180";
  }
  if (/upright|correct|level|normal/.test(normalized)) {
    return "upright";
  }
  return "unknown";
}

export function isSidewaysContentOrientation(orientation: ContentOrientation): boolean {
  return (
    orientation === "rotated_90_cw" ||
    orientation === "rotated_90_ccw" ||
    orientation === "rotated_180"
  );
}

/**
 * Degrees to pass to sharp.rotate() so sideways content becomes upright.
 * Sharp rotates clockwise.
 */
export function correctionDegreesForContentOrientation(
  orientation: ContentOrientation
): number | null {
  switch (orientation) {
    case "rotated_90_ccw":
      return 90;
    case "rotated_90_cw":
      return 270;
    case "rotated_180":
      return 180;
    default:
      return null;
  }
}

/**
 * Bake EXIF orientation into pixels and encode as JPEG.
 * Only use when a format conversion is required — prefer passing original bytes through.
 * Default quality 100 to avoid generation-input degradation when re-encode is unavoidable.
 */
export async function normalizeImageBufferToUprightJpeg(
  buffer: Buffer,
  quality = 100
): Promise<Buffer> {
  return sharp(buffer).rotate().jpeg({ quality, mozjpeg: true }).toBuffer();
}

/** Rotate pixel content by clockwise degrees, then encode as JPEG (quality 100 by default). */
export async function rotateImageBufferToJpeg(
  buffer: Buffer,
  clockwiseDegrees: number,
  quality = 100
): Promise<Buffer> {
  const degrees = ((clockwiseDegrees % 360) + 360) % 360;
  return sharp(buffer)
    .rotate(degrees || undefined)
    .jpeg({ quality, mozjpeg: true })
    .toBuffer();
}

export async function correctSidewaysImageBuffer(
  buffer: Buffer,
  orientation: ContentOrientation,
  quality = 100
): Promise<Buffer | null> {
  const degrees = correctionDegreesForContentOrientation(orientation);
  if (degrees == null) return null;
  // EXIF first so correction applies to display pixels, then content rotation.
  const uprightExif = await sharp(buffer).rotate().toBuffer();
  return rotateImageBufferToJpeg(uprightExif, degrees, quality);
}
