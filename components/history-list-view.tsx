"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { ImageIcon } from "lucide-react";
import { LazyMount } from "@/components/lazy-mount";
import { formatVehicleTrimDisplayLabel, getConservativeCarLabel, getPreferredTeslaModelLabel } from "@/lib/photo-analysis";
import { getOptimizedPhotoDisplayUrl } from "@/lib/supabase-photo-url";

const CACHE_KEY = "shoturo-history-list";
const CACHE_MAX_AGE_MS = 2 * 60 * 1000; // 2 minutes - list changes more often than detail
const HISTORY_RETENTION_DAYS = 7;
const HISTORY_EAGER_ITEMS = 2;

type PhotoJsonEntry = {
  enhanced_url?: string | null;
  manual_identity?: {
    make?: string | null;
    model?: string | null;
    year?: number | null;
    color?: string | null;
  } | null;
  set_context?: { canonical_analysis?: { make?: string; model?: string; modelLabel?: string; carLabel?: string } };
  analysis?: { make?: string; model?: string; modelLabel?: string; carLabel?: string };
};

type PhotoSet = {
  id: string;
  title: string | null;
  original_urls: string[];
  enhanced_urls: string[] | null;
  background_preset: string | null;
  photos_json?: PhotoJsonEntry[] | null;
  status?: string;
  created_at: string;
};

function getDisplayTitleFromPhotosJson(photosJson: PhotoJsonEntry[] | null | undefined): string {
  const known = (v: unknown) => v != null && String(v).trim().toLowerCase() !== "unknown";
  for (const p of photosJson ?? []) {
    const manual = p?.manual_identity;
    if (known(manual?.make) && known(manual?.model)) {
      return [
        manual?.make?.trim(),
        formatVehicleTrimDisplayLabel(manual?.model) ??
          getPreferredTeslaModelLabel({ model: manual?.model }) ??
          manual?.model?.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()),
        manual?.year ? String(manual.year) : null,
        manual?.color?.trim() || null,
      ]
        .filter(Boolean)
        .join(" ");
    }
    const analysis = p?.analysis ?? p?.set_context?.canonical_analysis;
    if (!analysis) continue;
    const make = analysis.make?.trim();
    const safeCarLabel = getConservativeCarLabel(analysis);
    if (safeCarLabel && known(make) && !/^unknown\b/i.test(safeCarLabel)) return safeCarLabel;
    const modelRaw = analysis.model;
    const modelLabel = analysis.modelLabel?.trim();
    if (known(make)) {
      const modelStr =
        modelLabel ??
        (typeof modelRaw === "string" && known(modelRaw)
          ? modelRaw.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase())
          : null);
      if (modelStr) return `${make} ${modelStr}`;
      return make ?? "Untitled";
    }
  }
  return "Untitled";
}

function dedupeSetsById(sets: PhotoSet[]) {
  const seen = new Set<string>();
  return sets.filter((set) => {
    if (seen.has(set.id)) return false;
    seen.add(set.id);
    return true;
  });
}

function getSetOriginalSignature(set: PhotoSet) {
  const urls = set.original_urls?.filter(Boolean) ?? [];
  return urls.join("||");
}

function dedupeSetsByOriginals(sets: PhotoSet[]) {
  const byOriginals = new Map<string, PhotoSet>();
  for (const set of sets) {
    const signature = getSetOriginalSignature(set) || `id:${set.id}`;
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
          <div className="py-2">
            {(sets ?? []).map((set, i) => {
              const enhancedUrls = getEnhancedUrls(set);
              const thumb = enhancedUrls[0] || set.original_urls?.[0];
              const thumbSrc = thumb ? getOptimizedPhotoDisplayUrl(thumb, { width: 160, quality: 55 }) : null;
              const count = enhancedUrls.length || set.original_urls?.length || 0;
              const isAboveFold = i < 2;
              const photosJson = set.photos_json;
              const displayTitle = getDisplayTitleFromPhotosJson(photosJson);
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
                    <div className="flex items-center gap-3 px-4 py-3 border-b border-border/40 last:border-0">
                      <div className="h-12 w-12 shrink-0 rounded-lg bg-muted/70 animate-pulse" />
                      <div className="min-w-0 flex-1 space-y-2">
                        <div className="h-3 w-32 rounded bg-muted/70 animate-pulse" />
                        <div className="h-3 w-24 rounded bg-muted/50 animate-pulse" />
                      </div>
                    </div>
                  }
                >
                  <Link
                    href={`/history/${set.id}`}
                    prefetch={false}
                    className="flex items-center gap-3 px-4 py-3 hover:bg-muted/50 transition-colors border-b border-border/40 last:border-0 text-foreground"
                    style={{ contentVisibility: "auto", containIntrinsicSize: "72px" }}
                  >
                    <div className="h-12 w-12 shrink-0 rounded-lg overflow-hidden bg-muted">
                      {thumb ? (
                        <img
                          src={thumbSrc ?? thumb}
                          alt=""
                          className="h-full w-full object-cover"
                          loading={isAboveFold ? "eager" : "lazy"}
                          fetchPriority={isAboveFold ? "high" : "low"}
                          decoding="async"
                        />
                      ) : (
                        <div className="h-12 w-12 flex items-center justify-center">
                          <ImageIcon className="h-6 w-6 text-muted-foreground" />
                        </div>
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium truncate text-foreground">{displayTitle}</p>
                      <p className="text-xs text-foreground/80">
                        {count} {photoLabel} · {formattedDate}
                      </p>
                    </div>
                  </Link>
                </LazyMount>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
