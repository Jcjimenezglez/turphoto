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
  const supa = buildSupabasePhotoTransformUrl(trimmed, { width, quality });
  if (supa) return supa;
  if (/^https?:\/\//i.test(trimmed)) {
    return `/api/image-preview?url=${encodeURIComponent(trimmed)}&w=${width}&q=${quality}`;
  }
  return trimmed;
}
