"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ImageIcon, Plus } from "lucide-react";
import { getHistoryListThumbnailUrl } from "@/lib/photo-display-url";

const CACHE_KEY = "shoturo-history-list";
const CACHE_MAX_AGE_MS = 2 * 60 * 1000;
const HISTORY_RETENTION_DAYS = 7;
const RECENT_LIMIT = 8;

type PhotoSet = {
  id: string;
  title: string | null;
  original_urls: string[];
  enhanced_urls: string[] | null;
  list_thumb_enhanced_url?: string | null;
  enhanced_count?: number | null;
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

function hasEnhancedOutput(set: PhotoSet): boolean {
  const enhancedUrls = (set.enhanced_urls ?? []).filter((url): url is string => Boolean(url));
  if (enhancedUrls.length > 0) return true;
  if (typeof set.list_thumb_enhanced_url === "string" && set.list_thumb_enhanced_url.trim()) {
    return true;
  }
  if (typeof set.enhanced_count === "number" && set.enhanced_count > 0) return true;
  return false;
}

function getDisplayTitle(set: PhotoSet): string {
  const preferred = set.title?.trim();
  if (preferred) return preferred;
  const formattedDate = new Date(set.created_at).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
  return `Session ${formattedDate}`;
}

function getThumbSrc(set: PhotoSet): string | null {
  const enhancedUrls = (set.enhanced_urls ?? []).filter((url): url is string => Boolean(url));
  const thumb =
    (typeof set.list_thumb_enhanced_url === "string" && set.list_thumb_enhanced_url.trim()) ||
    enhancedUrls[0];
  if (!thumb) return null;
  return getHistoryListThumbnailUrl(thumb) || thumb;
}

function RecentSessionThumb({ set }: { set: PhotoSet }) {
  const [failed, setFailed] = useState(false);
  const thumbSrc = getThumbSrc(set);

  if (!thumbSrc || failed) {
    return (
      <div className="flex h-full w-full items-center justify-center bg-muted/40">
        <ImageIcon className="h-8 w-8 text-muted-foreground/50" aria-hidden />
      </div>
    );
  }

  return (
    <img
      src={thumbSrc}
      alt=""
      className="h-full w-full object-cover transition-transform group-hover:scale-[1.02]"
      loading="lazy"
      decoding="async"
      onError={() => setFailed(true)}
    />
  );
}

function HomeEmptyState() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center px-4 py-10 text-center md:py-16">
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#F6F5F2] text-muted-foreground">
        <ImageIcon className="h-8 w-8" aria-hidden />
      </div>
      <h2 className="mt-5 text-lg font-semibold tracking-tight text-foreground md:text-xl">
        Your edited photos appear here
      </h2>
      <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted-foreground">
        <span className="md:hidden">
          Tap the <Plus className="mx-0.5 inline h-4 w-4 align-text-bottom" aria-hidden /> button below
          to upload a car photo.
        </span>
        <span className="hidden md:inline">
          Click <Plus className="mx-0.5 inline h-4 w-4 align-text-bottom" aria-hidden /> in the sidebar
          to upload a car photo.
        </span>
      </p>
      <p className="mt-3 max-w-sm text-xs text-muted-foreground">
        Change the background and fix the light on the photo you already have — same car, listing-ready.
      </p>
    </div>
  );
}

export function HomeRecentSessions() {
  const [sets, setSets] = useState<PhotoSet[] | null>(null);
  const [loaded, setLoaded] = useState(false);

  const fetchList = useCallback(async () => {
    try {
      const res = await fetch(`/api/photo-sets?days=${HISTORY_RETENTION_DAYS}`);
      if (!res.ok) return;
      const data = await res.json();
      setSets(data.sets ?? []);
    } finally {
      setLoaded(true);
    }
  }, []);

  useEffect(() => {
    const cached = getCachedList();
    if (cached) {
      setSets(cached);
    }
    const timeoutId = window.setTimeout(() => {
      void fetchList();
    }, 0);
    return () => window.clearTimeout(timeoutId);
  }, [fetchList]);

  const recent = (sets ?? []).filter(hasEnhancedOutput).slice(0, RECENT_LIMIT);

  if (!loaded) {
    return (
      <div className="flex flex-1 items-center justify-center py-16">
        <p className="text-sm text-muted-foreground">Loading recent edits…</p>
      </div>
    );
  }

  if (!recent.length) {
    return <HomeEmptyState />;
  }

  return (
    <section className="w-full">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="text-base font-semibold text-foreground md:text-lg">Recently edited</h2>
        <Link
          href="/history"
          className="shrink-0 text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
        >
          View all
        </Link>
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {recent.map((set) => (
          <Link
            key={set.id}
            href={`/history/${set.id}`}
            className="group overflow-hidden rounded-xl border border-border bg-card transition-colors hover:border-foreground/20"
          >
            <div className="relative aspect-[4/3] overflow-hidden bg-muted/40">
              <RecentSessionThumb set={set} />
            </div>
            <div className="px-3 py-2.5">
              <p className="truncate text-sm font-medium text-foreground">{getDisplayTitle(set)}</p>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
