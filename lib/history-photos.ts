export const HISTORY_RETENTION_DAYS = 7;

export type HistoryPhotoSetInput = {
  id: string;
  title?: string | null;
  original_urls?: Array<string | null> | null;
  enhanced_urls?: Array<string | null> | null;
  enhanced_photos?: Array<{ index: number; url: string }>;
  created_at: string;
};

export type HistoryPhoto = {
  id: string;
  setId: string;
  index: number;
  originalUrl: string;
  enhancedUrl: string;
  displayUrl: string;
  createdAt: string;
  title: string | null;
};

function trimUrl(value: string | null | undefined) {
  return typeof value === "string" ? value.trim() : "";
}

export function compactEnhancedPhotos(urls: Array<string | null> | null | undefined) {
  return (urls ?? []).flatMap((url, index) => {
    const trimmed = trimUrl(url);
    return trimmed ? [{ index, url: trimmed }] : [];
  });
}

export function historyListPayloadBytes(
  sets: Array<{ id: string; title: string | null; enhanced_photos: Array<{ index: number; url: string }>; created_at: string }>
) {
  return new TextEncoder().encode(JSON.stringify({ sets })).length;
}

/**
 * Flatten History sessions into individual photos, newest generated first.
 * Does not group by Session. Empty slots are skipped.
 */
export function flattenHistoryPhotos(sets: HistoryPhotoSetInput[]): HistoryPhoto[] {
  const photos: HistoryPhoto[] = [];

  for (const set of sets) {
    const originals = Array.isArray(set.original_urls) ? set.original_urls : [];
    const compact = Array.isArray(set.enhanced_photos) ? set.enhanced_photos : null;
    const enhanced = Array.isArray(set.enhanced_urls) ? set.enhanced_urls : [];
    const batch: HistoryPhoto[] = [];

    const slots = compact?.length
      ? compact
          .filter((photo) => typeof photo?.url === "string" && photo.url.trim() && Number.isInteger(photo.index))
          .map((photo) => ({ index: photo.index, enhancedUrl: photo.url.trim() }))
      : enhanced.flatMap((url, index) => {
          const enhancedUrl = trimUrl(url);
          return enhancedUrl ? [{ index, enhancedUrl }] : [];
        });

    for (const slot of slots) {
      const originalUrl = trimUrl(originals[slot.index]);
      batch.push({
        id: `${set.id}:${slot.index}`,
        setId: set.id,
        index: slot.index,
        originalUrl: originalUrl || slot.enhancedUrl,
        enhancedUrl: slot.enhancedUrl,
        displayUrl: slot.enhancedUrl,
        createdAt: set.created_at,
        title: set.title?.trim() || null,
      });
    }

    // Later indices in a set are generated later; show those first.
    photos.push(...batch.reverse());
  }

  return photos;
}

export function parseHistoryPhotoId(id: string): { setId: string; index: number } | null {
  const separator = id.lastIndexOf(":");
  if (separator <= 0) return null;
  const setId = id.slice(0, separator).trim();
  const index = Number(id.slice(separator + 1));
  if (!setId || !Number.isInteger(index) || index < 0) return null;
  return { setId, index };
}
