"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ImageIcon } from "lucide-react";
import { getHistoryListThumbnailUrl } from "@/lib/photo-display-url";
import { getPhotoSetOriginalSignatureFromRow } from "@/lib/photo-set-dedupe";

const CACHE_KEY = "shoturo-history-list";
const CACHE_MAX_AGE_MS = 2 * 60 * 1000;
const HISTORY_RETENTION_DAYS = 7;
const RECENT_LIMIT = 4;

type PhotoSet = {
  id: string;
  title: string | null;
  original_urls: string[];
  enhanced_urls: string[] | null;
  list_thumb_enhanced_url?: string | null;
  created_at: string;
};

function getCachedList(): PhotoSet[] | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const { sets, cachedAt } = JSON.parse(raw) as { sets: PhotoSet[]; cachedAt: number };
    if (Date.now() - cachedAt > CACHE_MAX_AGE_MS) return null;
    return sets;
  } catch {
    return null;
  }
}

function getDisplayTitle(set: PhotoSet): string {
  const preferred = set.title?.trim();
  if (preferred) return preferred;
  return new Date(set.created_at).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
}

export function HomeRecentSessions() {
  const [sets, setSets] = useState<PhotoSet[] | null>(() => getCachedList());

  const fetchList = useCallback(async () => {
    const res = await fetch(`/api/photo-sets?days=${HISTORY_RETENTION_DAYS}`);
    if (!res.ok) return;
    const data = await res.json();
    setSets(data.sets ?? []);
  }, []);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      void fetchList();
    }, 0);
    return () => window.clearTimeout(timeoutId);
  }, [fetchList]);

  const recent = (sets ?? []).slice(0, RECENT_LIMIT);
  if (!recent.length) return null;

  return (
    <section className="w-full">
      <div className="mb-4 flex items-end justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-foreground md:text-lg">Recently edited</h2>
          <p className="mt-0.5 text-sm text-muted-foreground">Pick up where you left off.</p>
        </div>
        <Link
          href="/history"
          className="shrink-0 text-sm font-medium text-foreground underline-offset-4 hover:underline"
        >
          View all
        </Link>
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {recent.map((set) => {
          const signature = getPhotoSetOriginalSignatureFromRow(set);
          const enhancedUrls = (set.enhanced_urls ?? []).filter((url): url is string => Boolean(url));
          const thumb =
            (typeof set.list_thumb_enhanced_url === "string" && set.list_thumb_enhanced_url.trim()) ||
            enhancedUrls[0] ||
            set.original_urls?.[0];
          const thumbUrl = thumb ? getHistoryListThumbnailUrl(thumb) : null;
          return (
            <Link
              key={set.id}
              href={`/history/${set.id}`}
              className="group overflow-hidden rounded-xl border border-border bg-card transition-colors hover:border-foreground/20"
            >
              <div className="relative aspect-[4/3] bg-muted/40">
                {thumbUrl ? (
                  <Image
                    src={thumbUrl}
                    alt={getDisplayTitle(set)}
                    fill
                    className="object-cover transition-transform group-hover:scale-[1.02]"
                    sizes="(min-width: 640px) 200px, 45vw"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center">
                    <ImageIcon className="h-8 w-8 text-muted-foreground/50" aria-hidden />
                  </div>
                )}
              </div>
              <div className="px-3 py-2.5">
                <p className="truncate text-sm font-medium text-foreground">{getDisplayTitle(set)}</p>
                <p className="truncate text-xs text-muted-foreground">
                  {signature ? "Listing session" : "Session"}
                </p>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
