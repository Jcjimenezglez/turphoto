const PUBLIC_PHOTOS_SEGMENT = "/storage/v1/object/public/photos/";
const RENDER_PHOTOS_SEGMENT = "/storage/v1/render/image/public/photos/";

export function isSupabasePublicPhotoUrl(value: string | null | undefined): boolean {
  return typeof value === "string" && value.includes(PUBLIC_PHOTOS_SEGMENT);
}

export function getSupabasePhotoObjectPathFromUrl(value: string | null | undefined): string | null {
  if (typeof value !== "string" || !isSupabasePublicPhotoUrl(value)) return null;

  try {
    const url = new URL(value);
    const idx = url.pathname.indexOf(PUBLIC_PHOTOS_SEGMENT);
    if (idx === -1) return null;
    const encodedPath = url.pathname.slice(idx + PUBLIC_PHOTOS_SEGMENT.length);
    if (!encodedPath) return null;
    return decodeURIComponent(encodedPath);
  } catch {
    return null;
  }
}

/** Garage copies live under `photos/garage/...`. Image Transform 403s on that prefix. */
export function isGaragePublicPhotoUrl(value: string | null | undefined): boolean {
  const path = getSupabasePhotoObjectPathFromUrl(value);
  return Boolean(path && (path === "garage" || path.startsWith("garage/")));
}

export function buildSupabasePhotoTransformUrl(
  value: string | null | undefined,
  options?: {
    width?: number;
    quality?: number;
  }
): string | null {
  if (typeof value !== "string" || !isSupabasePublicPhotoUrl(value)) return null;

  try {
    const url = new URL(value);
    const idx = url.pathname.indexOf(PUBLIC_PHOTOS_SEGMENT);
    if (idx === -1) return null;
    const encodedPath = url.pathname.slice(idx + PUBLIC_PHOTOS_SEGMENT.length);
    if (!encodedPath) return null;

    url.pathname = `${RENDER_PHOTOS_SEGMENT}${encodedPath}`;
    url.search = "";

    if (typeof options?.width === "number" && Number.isFinite(options.width) && options.width > 0) {
      url.searchParams.set("width", String(Math.round(options.width)));
    }
    if (
      typeof options?.quality === "number" &&
      Number.isFinite(options.quality) &&
      options.quality > 0 &&
      options.quality <= 100
    ) {
      url.searchParams.set("quality", String(Math.round(options.quality)));
    }

    return url.toString();
  } catch {
    return null;
  }
}

export function getOptimizedPhotoDisplayUrl(
  value: string | null | undefined,
  options?: {
    width?: number;
    quality?: number;
  }
): string {
  return buildSupabasePhotoTransformUrl(value, options) ?? value ?? "";
}
