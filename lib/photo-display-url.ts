import { buildSupabasePhotoTransformUrl, isGaragePublicPhotoUrl } from "@/lib/supabase-photo-url";

/** History/Garage cards (~200–280px CSS × 2 DPR). 480 covers Retina without a 640 Sharp worker. */
const HISTORY_GRID_THUMB_WIDTH = 480;
const HISTORY_GRID_THUMB_QUALITY = 82;

function remoteThumbUrl(url: string, width: number, quality: number) {
  return `/api/thumb?url=${encodeURIComponent(url)}&w=${width}&q=${quality}`;
}

/**
 * History / Photos grid thumbnails.
 * fal.media and Garage (`photos/garage/...`) use `/api/thumb` — Supabase Image Transform 403s on garage.
 * Other Supabase public photos still use Image Transform.
 */
export function getHistoryListThumbnailUrl(url: string | null | undefined): string {
  if (!url?.trim()) return "";
  const trimmed = url.trim();
  if (isGaragePublicPhotoUrl(trimmed)) {
    return remoteThumbUrl(trimmed, HISTORY_GRID_THUMB_WIDTH, 72);
  }
  const supa = buildSupabasePhotoTransformUrl(trimmed, {
    width: HISTORY_GRID_THUMB_WIDTH,
    quality: HISTORY_GRID_THUMB_QUALITY,
  });
  if (supa) return supa;
  if (/^https?:\/\//i.test(trimmed)) {
    return remoteThumbUrl(trimmed, HISTORY_GRID_THUMB_WIDTH, 72);
  }
  return trimmed;
}

/** ChatGPT-style filmstrip thumbs: keep local blobs, otherwise reuse history thumbs. */
export function getFilmstripThumbnailUrl(url: string | null | undefined): string {
  if (!url?.trim()) return "";
  const trimmed = url.trim();
  if (trimmed.startsWith("blob:") || trimmed.startsWith("data:")) return trimmed;
  return getHistoryListThumbnailUrl(trimmed) || trimmed;
}

/** On-screen previews should stay sharp on Retina without decoding oversized 2.5K assets everywhere. */
const RESULTS_PREVIEW_DEFAULT_WIDTH = 1600;
/** Max WebP quality for Results/compare — avoid preview compression looking like generation pixelation. */
const RESULTS_PREVIEW_DEFAULT_QUALITY = 100;

/**
 * On-screen Results / compare / share views. Full-resolution URLs are still used for export/download.
 */
export function getResultsScreenPreviewUrl(
  url: string | null | undefined,
  options?: { width?: number; quality?: number }
): string {
  if (!url?.trim()) return "";
  const trimmed = url.trim();
  const width = options?.width ?? RESULTS_PREVIEW_DEFAULT_WIDTH;
  const quality = options?.quality ?? RESULTS_PREVIEW_DEFAULT_QUALITY;
  if (isGaragePublicPhotoUrl(trimmed)) {
    return `/api/image-preview?url=${encodeURIComponent(trimmed)}&w=${width}&q=${quality}`;
  }
  const supa = buildSupabasePhotoTransformUrl(trimmed, { width, quality });
  if (supa) return supa;
  if (/^https?:\/\//i.test(trimmed)) {
    return `/api/image-preview?url=${encodeURIComponent(trimmed)}&w=${width}&q=${quality}`;
  }
  return trimmed;
}
