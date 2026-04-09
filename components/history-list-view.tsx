"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { ImageIcon } from "lucide-react";
import { LazyMount } from "@/components/lazy-mount";
import { getHistoryListThumbnailUrl } from "@/lib/photo-display-url";
import { getPhotoSetOriginalSignatureFromRow } from "@/lib/photo-set-dedupe";
import { getPreferredSetTitle } from "@/lib/photo-set-title";

const CACHE_KEY = "shoturo-history-list";
const CACHE_MAX_AGE_MS = 2 * 60 * 1000; // 2 minutes - list changes more often than detail
const HISTORY_RETENTION_DAYS = 7;
/** First visible cells in the grid get eager image loading. */
const HISTORY_EAGER_ITEMS = 8;

type PhotoSet = {
  id: string;
  title: string | null;
  original_urls: string[];
  enhanced_urls: string[] | null;
  background_preset: string | null;
  /** Server-maintained list thumbnail (avoids scanning `photos_json` / full `enhanced_urls`). */
  list_thumb_enhanced_url?: string | null;
  enhanced_count?: number | null;
  last_activity_at?: string | null;
  /** Used to derive car title for display and enhanced URLs; includes analysis/manual_identity. */
  photos_json?: Array<{
    enhanced_url?: string | null;
    manual_identity?: { make?: string | null; model?: string | null; year?: number | null; color?: string | null } | null;
    analysis?: { make?: string | null; model?: string | null; modelLabel?: string | null; yearGuess?: number | null; color?: string | null; carLabel?: string | null } | null;
    set_context?: { canonical_analysis?: { make?: string | null; model?: string | null; modelLabel?: string | null; yearGuess?: number | null; color?: string | null; carLabel?: string | null } | null } | null;
  }> | null;
  status?: string;
  created_at: string;
};

function getHistoryListDisplayTitle(set: PhotoSet): string {
  const preferred = getPreferredSetTitle(set);
  if (preferred !== "Shoturo Export") return preferred;
  const formattedDate = new Date(set.created_at).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
  return `Session ${formattedDate}`;
}

function dedupeSetsById(sets: PhotoSet[]) {
  const seen = new Set<string>();
  return sets.filter((set) => {
    if (seen.has(set.id)) return false;
    seen.add(set.id);
    return true;
  });
}

function dedupeSetsByOriginals(sets: PhotoSet[]) {
  const byOriginals = new Map<string, PhotoSet>();
  for (const set of sets) {
    const signature = getPhotoSetOriginalSignatureFromRow(set) || `id:${set.id}`;
    const existing = byOriginals.get(signature);
    const createdAt = Date.parse(set.created_at);
    const existingCreatedAt = existing ? Date.parse(existing.created_at) : 0;
    if (!existing || createdAt >= existingCreatedAt) {
      byOriginals.set(signature, set);
    }
  }
  return [...byOriginals.values()];
}

function getCachedList(): PhotoSet[] | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const { sets, cachedAt } = JSON.parse(raw) as { sets: PhotoSet[]; cachedAt: number };
    if (Date.now() - cachedAt > CACHE_MAX_AGE_MS) return null;
    return dedupeSetsById(dedupeSetsByOriginals(sets));
  } catch {
    return null;
  }
}

function setCachedList(sets: PhotoSet[]) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(
      CACHE_KEY,
      JSON.stringify({ sets: dedupeSetsById(dedupeSetsByOriginals(sets)), cachedAt: Date.now() })
    );
  } catch {
    // localStorage full
  }
}

function getEnhancedUrls(set: PhotoSet) {
  const photoJsonUrls = (set.photos_json ?? [])
    .map((entry) => entry?.enhanced_url ?? null)
    .filter((url): url is string => Boolean(url));

  if (photoJsonUrls.length > 0) return photoJsonUrls;
  return (set.enhanced_urls ?? []).filter((url): url is string => Boolean(url));
}

export function HistoryListView() {
  const [sets, setSets] = useState<PhotoSet[] | null>(() => getCachedList());
  const [loading, setLoading] = useState(() => !getCachedList()?.length);

  const fetchList = useCallback(async () => {
    const res = await fetch(`/api/photo-sets?days=${HISTORY_RETENTION_DAYS}`);
    if (!res.ok) {
      setLoading(false);
      return;
    }
    const data = await res.json();
    const list = dedupeSetsById(dedupeSetsByOriginals(data.sets ?? []));
    setSets(list);
    setCachedList(list);
    setLoading(false);
  }, []);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      void fetchList();
    }, 0);

    return () => {
      window.clearTimeout(timeoutId);
    };
  }, [fetchList]);

  return (
    <div className="flex flex-1 flex-col min-h-0">
      <div className="px-4 py-3 sm:px-6 border-b border-border/60 shrink-0">
        <h1 className="text-lg font-semibold text-foreground">History</h1>
        <p className="text-sm text-foreground mt-0.5">
          Your improved photos from the last {HISTORY_RETENTION_DAYS} days.
        </p>
      </div>
      <div className="flex-1 overflow-y-auto scrollbar-hide min-h-0">
        {loading && !sets?.length ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 px-4 py-12 min-h-[200px]">
            <div className="h-10 w-10 animate-spin rounded-full border-2 border-primary border-t-transparent" />
            <p className="text-sm text-foreground">Loading...</p>
          </div>
        ) : (sets ?? []).length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-4 px-4 py-12 min-h-[200px]">
            <ImageIcon className="h-12 w-12 text-muted-foreground" />
            <p className="text-sm font-medium text-foreground text-center">
              No improved photos yet
            </p>
            <p className="text-xs text-muted-foreground text-center">
              Your improved photos will appear here
            </p>
          </div>
        ) : (
          <div className="px-4 py-4 sm:px-6">
            <div className="grid grid-cols-2 gap-4 sm:gap-5 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
              {(sets ?? []).map((set, i) => {
                const enhancedUrls = getEnhancedUrls(set);
                const thumb =
                  (typeof set.list_thumb_enhanced_url === "string" && set.list_thumb_enhanced_url.trim()) ||
                  enhancedUrls[0] ||
                  set.original_urls?.[0];
                const thumbSrc = thumb ? getHistoryListThumbnailUrl(thumb) : null;
                const count =
                  typeof set.enhanced_count === "number"
                    ? Math.max(set.enhanced_count, enhancedUrls.length)
                    : enhancedUrls.length || set.original_urls?.length || 0;
                const isAboveFold = i < HISTORY_EAGER_ITEMS;
                const displayTitle = getHistoryListDisplayTitle(set);
                const photoLabel = count === 1 ? "photo" : "photos";
                const formattedDate = new Date(set.created_at).toLocaleDateString("en-US", {
                  month: "numeric",
                  day: "numeric",
                  year: "numeric",
                });
                return (
                  <LazyMount
                    key={set.id}
                    eager={i < HISTORY_EAGER_ITEMS}
                    rootMargin="500px"
                    fallback={
                      <div className="flex flex-col gap-2">
                        <div className="aspect-[4/3] w-full rounded-xl bg-muted/70 animate-pulse" />
                        <div className="space-y-2 px-0.5">
                          <div className="h-3.5 w-full max-w-[90%] rounded bg-muted/70 animate-pulse" />
                          <div className="h-3 w-2/3 rounded bg-muted/50 animate-pulse" />
                        </div>
                      </div>
                    }
                  >
                    <Link
                      href={`/history/${set.id}`}
                      prefetch={false}
                      className="group flex flex-col gap-2 rounded-xl text-foreground outline-none transition-colors hover:bg-muted/40 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                      style={{ contentVisibility: "auto", containIntrinsicSize: "220px 200px" }}
                    >
                      <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl bg-muted ring-1 ring-border/30 transition-shadow group-hover:ring-border/50">
                        {thumb ? (
                          <img
                            src={thumbSrc || thumb}
                            alt=""
                            className="h-full w-full object-cover"
                            loading={isAboveFold ? "eager" : "lazy"}
                            fetchPriority={isAboveFold ? "high" : "low"}
                            decoding="async"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center">
                            <ImageIcon className="h-10 w-10 text-muted-foreground" />
                          </div>
                        )}
                      </div>
                      <div className="min-w-0 px-0.5 pb-0.5">
                        <p className="text-sm font-medium leading-snug text-foreground line-clamp-2">
                          {displayTitle}
                        </p>
                        <p className="mt-1 text-xs text-muted-foreground">
                          {count} {photoLabel} · {formattedDate}
                        </p>
                      </div>
                    </Link>
                  </LazyMount>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
