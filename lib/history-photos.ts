export const HISTORY_RETENTION_DAYS = 7;

export type HistoryPhotoSetInput = {
  id: string;
  title?: string | null;
  original_urls?: Array<string | null> | null;
  enhanced_urls?: Array<string | null> | null;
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

/**
 * Flatten History sessions into individual photos, newest generated first.
 * Does not group by Session. Empty slots are skipped.
 */
export function flattenHistoryPhotos(sets: HistoryPhotoSetInput[]): HistoryPhoto[] {
  const photos: HistoryPhoto[] = [];

  for (const set of sets) {
    const originals = Array.isArray(set.original_urls) ? set.original_urls : [];
    const enhanced = Array.isArray(set.enhanced_urls) ? set.enhanced_urls : [];
    const count = Math.max(originals.length, enhanced.length);
    const batch: HistoryPhoto[] = [];

    for (let index = 0; index < count; index += 1) {
      const originalUrl = trimUrl(originals[index]);
      const enhancedUrl = trimUrl(enhanced[index]);
      if (!enhancedUrl) continue;
      batch.push({
        id: `${set.id}:${index}`,
        setId: set.id,
        index,
        originalUrl: originalUrl || enhancedUrl,
        enhancedUrl,
        displayUrl: enhancedUrl,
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
