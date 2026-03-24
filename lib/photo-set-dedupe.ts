/**
 * Normalize storage/CDN URLs so the same underlying object dedupes across
 * refreshed signed query params (common cause of duplicate history rows).
 */
export function normalizeOriginalUrlKey(url: string): string {
  const t = url.trim();
  if (!t) return "";
  try {
    const u = new URL(t);
    const path = u.pathname.replace(/\/+$/, "") || u.pathname;
    return `${u.origin}${path}`.toLowerCase();
  } catch {
    return t.toLowerCase();
  }
}

export function getPhotoSetOriginalSignatureFromRow(set: {
  original_urls?: unknown;
  photos_json?: unknown;
}): string {
  const urls: string[] = [];

  if (Array.isArray(set.original_urls) && set.original_urls.length > 0) {
    for (const u of set.original_urls) {
      if (typeof u === "string" && u.trim()) urls.push(normalizeOriginalUrlKey(u));
    }
  }

  if (!urls.length && Array.isArray(set.photos_json) && set.photos_json.length > 0) {
    for (const entry of set.photos_json) {
      if (!entry || typeof entry !== "object") continue;
      const ou = (entry as { original_url?: unknown }).original_url;
      if (typeof ou === "string" && ou.trim()) urls.push(normalizeOriginalUrlKey(ou));
    }
  }

  return urls.join("||");
}
