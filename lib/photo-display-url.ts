import { buildSupabasePhotoTransformUrl } from "@/lib/supabase-photo-url";

/** History grid cards (~200–280px CSS wide × 2 DPR); keep under ~900px cap for CDN/worker limits. */
const HISTORY_GRID_THUMB_WIDTH = 640;
const HISTORY_GRID_THUMB_QUALITY = 82;

/**
 * History grid thumbnails. Supabase Image Transform; remote (e.g. fal.media) uses `/api/thumb`.
 */
export function getHistoryListThumbnailUrl(url: string | null | undefined): string {
  if (!url?.trim()) return "";
  const trimmed = url.trim();
  const supa = buildSupabasePhotoTransformUrl(trimmed, {
    width: HISTORY_GRID_THUMB_WIDTH,
    quality: HISTORY_GRID_THUMB_QUALITY,
  });
  if (supa) return supa;
  if (/^https?:\/\//i.test(trimmed)) {
    return `/api/thumb?url=${encodeURIComponent(trimmed)}&w=${HISTORY_GRID_THUMB_WIDTH}&q=72`;
  }
  return trimmed;
}

/** ~1140px layout × 2 DPR, capped by /api/image-preview MAX_WIDTH. Original URLs stay used for download. */
const RESULTS_PREVIEW_DEFAULT_WIDTH = 2560;
/** WebP @ ~85: visually matches full-res on typical laptop/tablet screens; download still uses originals. */
const RESULTS_PREVIEW_DEFAULT_QUALITY = 85;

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
  const supa = buildSupabasePhotoTransformUrl(trimmed, { width, quality });
  if (supa) return supa;
  if (/^https?:\/\//i.test(trimmed)) {
    return `/api/image-preview?url=${encodeURIComponent(trimmed)}&w=${width}&q=${quality}`;
  }
  return trimmed;
}
