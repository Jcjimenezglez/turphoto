import { buildSupabasePhotoTransformUrl } from "@/lib/supabase-photo-url";

/**
 * History list thumbnails (~48px CSS). Supabase uses built-in transforms; remote (e.g. fal.media)
 * uses `/api/thumb` so we never pull a 4K asset for a tiny square.
 */
export function getHistoryListThumbnailUrl(url: string | null | undefined): string {
  if (!url?.trim()) return "";
  const trimmed = url.trim();
  const supa = buildSupabasePhotoTransformUrl(trimmed, { width: 192, quality: 65 });
  if (supa) return supa;
  if (/^https?:\/\//i.test(trimmed)) {
    return `/api/thumb?url=${encodeURIComponent(trimmed)}`;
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
