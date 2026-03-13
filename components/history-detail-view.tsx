"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { SessionResultsView } from "@/components/session-results-view";

const CACHE_KEY_PREFIX = "turphoto-set-";
const CACHE_MAX_AGE_MS = 60 * 1000; // 1 minute while session metadata is still settling

type PhotoSet = Parameters<typeof SessionResultsView>[0]["set"];

function getCachedSet(id: string): PhotoSet | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(`${CACHE_KEY_PREFIX}${id}`);
    if (!raw) return null;
    const { set, cachedAt } = JSON.parse(raw) as { set: PhotoSet; cachedAt: number };
    if (Date.now() - cachedAt > CACHE_MAX_AGE_MS) return null;
    return set;
  } catch {
    return null;
  }
}

function setCachedSet(id: string, set: PhotoSet) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(`${CACHE_KEY_PREFIX}${id}`, JSON.stringify({ set, cachedAt: Date.now() }));
  } catch {
    // localStorage full or disabled
  }
}

export function HistoryDetailView({ id }: { id: string }) {
  const router = useRouter();
  const [set, setSet] = useState<PhotoSet | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const fetchSet = useCallback(async () => {
    const res = await fetch(`/api/photo-sets/${id}`, { cache: "no-store" });
    if (!res.ok) {
      setError(true);
      setLoading(false);
      return;
    }
    const data = await res.json();
    if (data.set) {
      setSet(data.set);
      setCachedSet(id, data.set);
    }
    setLoading(false);
  }, [id]);

  useEffect(() => {
    const cached = getCachedSet(id);
    if (cached) {
      setSet(cached);
      setLoading(false);
    }
    fetchSet();
  }, [id, fetchSet]);

  if (error) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-4 px-4 py-12 text-center">
        <p className="text-sm text-muted-foreground">Could not load this session.</p>
        <button
          type="button"
          onClick={() => router.push("/history")}
          className="text-sm font-medium text-primary hover:underline"
        >
          Back to History
        </button>
      </div>
    );
  }

  if (loading && !set) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-4 px-4 py-12">
        <div className="h-10 w-10 animate-spin rounded-full border-2 border-primary border-t-transparent" />
        <p className="text-sm text-muted-foreground">Loading...</p>
      </div>
    );
  }

  if (!set) return null;

  return <SessionResultsView set={set} />;
}
