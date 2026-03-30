import { readFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { getTeslaTrimReferenceEntry } from "@/lib/tesla-model-reference-library";
import { getTeslaTrimManifestImagePaths } from "@/lib/tesla-reference-manifest";

const IMAGE_FETCH_TIMEOUT_MS = 15_000;
const IMAGE_FETCH_RETRY_DELAYS_MS = [500, 1200, 2200] as const;

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function isRetriableImageFetchStatus(status: number) {
  return status === 408 || status === 425 || status === 429 || status === 500 || status === 502 || status === 503 || status === 504;
}

function isRetriableImageFetchError(error: unknown) {
  const message = error instanceof Error ? error.message.toLowerCase() : String(error).toLowerCase();
  return (
    message.includes("timed out") ||
    message.includes("timeout") ||
    message.includes("fetch failed") ||
    message.includes("bad gateway") ||
    message.includes("service unavailable") ||
    message.includes("socket") ||
    message.includes("econnreset") ||
    message.includes("enotfound")
  );
}

function buildImageFetchErrorMessage(options: {
  imageUrl: string;
  status?: number | null;
  contentType?: string | null;
  transient?: boolean;
}) {
  const hostname = (() => {
    try {
      return new URL(options.imageUrl).hostname;
    } catch {
      return "image host";
    }
  })();
  const hostLabel = hostname.includes("supabase.co") ? "Supabase image host" : hostname;

  if (options.transient) {
    return `${hostLabel} is temporarily unavailable${options.status ? ` (${options.status})` : ""}. Please try again.`;
  }
  if (options.contentType?.includes("text/html")) {
    return `${hostLabel} returned an unexpected HTML error page${options.status ? ` (${options.status})` : ""}. Please try again.`;
  }
  return `Could not fetch image${options.status ? ` (${options.status})` : ""}.`;
}

export async function fetchImageBuffer(imageUrl: string) {
  let lastError: unknown = null;

  for (let attempt = 0; attempt <= IMAGE_FETCH_RETRY_DELAYS_MS.length; attempt += 1) {
    try {
      const res = await fetch(imageUrl, {
        headers: { "User-Agent": "Shoturo/1.0" },
        signal: AbortSignal.timeout(IMAGE_FETCH_TIMEOUT_MS),
      });
      if (!res.ok) {
        const contentType = res.headers.get("content-type");
        const transient = isRetriableImageFetchStatus(res.status);
        const message = buildImageFetchErrorMessage({
          imageUrl,
          status: res.status,
          contentType,
          transient,
        });

        if (transient && attempt < IMAGE_FETCH_RETRY_DELAYS_MS.length) {
          await sleep(IMAGE_FETCH_RETRY_DELAYS_MS[attempt] ?? 0);
          continue;
        }

        throw new Error(message);
      }
      return Buffer.from(await res.arrayBuffer());
    } catch (error) {
      lastError = error;
      if (attempt < IMAGE_FETCH_RETRY_DELAYS_MS.length && isRetriableImageFetchError(error)) {
        await sleep(IMAGE_FETCH_RETRY_DELAYS_MS[attempt] ?? 0);
        continue;
      }
      throw error;
    }
  }

  throw lastError instanceof Error
    ? lastError
    : new Error(buildImageFetchErrorMessage({ imageUrl, transient: true }));
}

export async function imageUrlToJpegDataUrl(imageUrl: string): Promise<string> {
  const buffer = await fetchImageBuffer(imageUrl);
  return bufferToJpegDataUrl(buffer);
}

export function bufferToArrayBuffer(buffer: Buffer) {
  const copy = new Uint8Array(buffer.byteLength);
  copy.set(buffer);
  return copy.buffer;
}

export async function bufferToJpegDataUrl(buffer: Buffer): Promise<string> {
  const jpeg = await sharp(buffer)
    .rotate()
    .jpeg({ quality: 90 })
    .toBuffer();
  return `data:image/jpeg;base64,${jpeg.toString("base64")}`;
}

async function localImagePathToJpegDataUrl(relativePath: string) {
  const absolutePath = path.join(process.cwd(), relativePath);
  const buffer = await readFile(absolutePath);
  return bufferToJpegDataUrl(buffer);
}

function rgbToHsl(r: number, g: number, b: number) {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const lightness = (max + min) / 2;
  if (max === min) {
    return { saturation: 0, lightness };
  }
  const delta = max - min;
  const saturation =
    lightness > 0.5 ? delta / (2 - max - min) : delta / (max + min);
  return { saturation, lightness };
}

function toHex(value: number) {
  return Math.max(0, Math.min(255, Math.round(value))).toString(16).padStart(2, "0");
}

export async function sampleVehicleBodyColorHexFromBuffer(buffer: Buffer): Promise<string | null> {
  try {
    const image = sharp(buffer).rotate();
    const metadata = await image.metadata();
    const width = Math.max(32, Math.min(metadata.width ?? 96, 96));
    const height = Math.max(24, Math.min(metadata.height ?? 64, 64));
    const centerCropWidth = Math.max(24, Math.round(width * 0.72));
    const centerCropHeight = Math.max(18, Math.round(height * 0.72));
    const left = Math.max(0, Math.floor((width - centerCropWidth) / 2));
    const top = Math.max(0, Math.floor((height - centerCropHeight) / 2));
    const { data, info } = await image
      .resize(width, height, { fit: "cover", position: "centre" })
      .extract({
        left,
        top,
        width: Math.min(centerCropWidth, width - left),
        height: Math.min(centerCropHeight, height - top),
      })
      .ensureAlpha()
      .raw()
      .toBuffer({ resolveWithObject: true });

    const bins = new Map<string, { weight: number; r: number; g: number; b: number }>();
    for (let y = 0; y < info.height; y += 1) {
      for (let x = 0; x < info.width; x += 1) {
        const index = (y * info.width + x) * info.channels;
        const r = data[index] ?? 0;
        const g = data[index + 1] ?? 0;
        const b = data[index + 2] ?? 0;
        const alpha = data[index + 3] ?? 255;
        if (alpha < 180) continue;
        const { saturation, lightness } = rgbToHsl(r, g, b);
        if (lightness < 0.06 || lightness > 0.96) continue;
        if (saturation < 0.06 && lightness > 0.82) continue;

        const distanceX = Math.abs(x / Math.max(1, info.width - 1) - 0.5);
        const distanceY = Math.abs(y / Math.max(1, info.height - 1) - 0.5);
        const centerWeight = 1.25 - Math.min(0.75, distanceX + distanceY);
        const vividWeight = saturation >= 0.12 ? 1 + saturation * 2.2 : 0.45;
        const weight = centerWeight * vividWeight;
        const key = `${Math.round(r / 16)}-${Math.round(g / 16)}-${Math.round(b / 16)}`;
        const current = bins.get(key) ?? { weight: 0, r: 0, g: 0, b: 0 };
        bins.set(key, {
          weight: current.weight + weight,
          r: current.r + r * weight,
          g: current.g + g * weight,
          b: current.b + b * weight,
        });
      }
    }

    const best = [...bins.values()].sort((a, b) => b.weight - a.weight)[0];
    if (!best || best.weight <= 0) return null;

    const red = best.r / best.weight;
    const green = best.g / best.weight;
    const blue = best.b / best.weight;
    return `#${toHex(red)}${toHex(green)}${toHex(blue)}`.toUpperCase();
  } catch {
    return null;
  }
}

export async function sampleVehicleBodyColorHex(imageUrl: string): Promise<string | null> {
  try {
    const buffer = await fetchImageBuffer(imageUrl);
    return await sampleVehicleBodyColorHexFromBuffer(buffer);
  } catch {
    return null;
  }
}

export async function getTeslaTrimReferenceDataUrls(
  trimId: string | null | undefined,
  options?: {
    limit?: number;
    viewAngle?: string | null;
    preferFrontLightingAnchors?: boolean;
    preferFrontGeometryAnchors?: boolean;
    preferredColorHint?: "light" | "dark" | null;
  }
) {
  const entry = getTeslaTrimReferenceEntry(trimId);
  if (!entry) return [];
  const manifestPaths = await getTeslaTrimManifestImagePaths({
    trimId,
    viewAngle: options?.viewAngle,
    limit: options?.limit ?? 2,
    preferFrontLightingAnchors: options?.preferFrontLightingAnchors,
    preferFrontGeometryAnchors: options?.preferFrontGeometryAnchors,
    preferredColorHint: options?.preferredColorHint,
  });
  const fallbackLimit = Math.max(1, Math.min(options?.limit ?? 2, entry.referenceImagePaths.length));
  const selectedPaths = manifestPaths.length > 0 ? manifestPaths : entry.referenceImagePaths.slice(0, fallbackLimit);
  const urls = await Promise.allSettled(selectedPaths.map((imagePath) => localImagePathToJpegDataUrl(imagePath)));
  return urls
    .map((result) => (result.status === "fulfilled" ? result.value : null))
    .filter((value): value is string => Boolean(value));
}
