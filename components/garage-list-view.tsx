"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Plus, Warehouse } from "lucide-react";
import { LazyMount } from "@/components/lazy-mount";
import { getHistoryListThumbnailUrl } from "@/lib/photo-display-url";
import { useAddPhotos } from "@/contexts/add-photos-context";

type GarageCarListItem = {
  id: string;
  title: string;
  make: string | null;
  model: string | null;
  year: number | null;
  listing_url: string | null;
  coverUrl: string | null;
  photoCount: number;
  updated_at: string;
};

export function GarageListView() {
  const addPhotos = useAddPhotos();
  const [cars, setCars] = useState<GarageCarListItem[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchList = useCallback(async () => {
    const res = await fetch("/api/garage", { cache: "no-store" });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setError(data.error || "Could not load Garage");
      setLoading(false);
      return;
    }
    setCars(data.cars ?? []);
    setError(null);
    setLoading(false);
  }, []);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      void fetchList();
    }, 0);
    return () => window.clearTimeout(timeoutId);
  }, [fetchList]);

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="shrink-0 border-b border-border/60 px-4 py-3 sm:px-6">
        <h1 className="text-lg font-semibold text-foreground">Garage</h1>
        <p className="mt-0.5 text-sm text-foreground">
          Cars you keep. History is still the 7-day job log.
        </p>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto scrollbar-hide">
        {loading && !cars?.length ? (
          <div className="flex min-h-[200px] flex-1 flex-col items-center justify-center gap-4 px-4 py-12">
            <div className="h-10 w-10 animate-spin rounded-full border-2 border-primary border-t-transparent" />
            <p className="text-sm text-foreground">Loading...</p>
          </div>
        ) : error ? (
          <div className="flex min-h-[200px] flex-col items-center justify-center gap-3 px-4 py-16 text-center">
            <p className="text-sm text-destructive">{error}</p>
          </div>
        ) : (cars ?? []).length === 0 ? (
          <div className="flex min-h-[240px] flex-col items-center justify-center gap-3 px-4 py-16 text-center">
            <Warehouse className="h-12 w-12 text-muted-foreground" aria-hidden />
            <p className="text-sm font-medium text-foreground">No cars in Garage yet</p>
            <p className="max-w-xs text-xs text-muted-foreground">
              Finish an edit, then tap Save to Garage. Those photos stay with the car — they are not
              deleted with 7-day History.
            </p>
            <button
              type="button"
              onClick={() => addPhotos?.invokeAddPhotos?.()}
              className="mt-2 inline-flex min-h-[48px] items-center gap-2 rounded-[12px] bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground"
            >
              <Plus className="h-4 w-4" />
              Add photos
            </button>
          </div>
        ) : (
          <div className="px-4 py-4 sm:px-6">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {(cars ?? []).map((car, i) => {
                const thumbSrc = car.coverUrl ? getHistoryListThumbnailUrl(car.coverUrl) : null;
                const photoLabel = car.photoCount === 1 ? "photo" : "photos";
                return (
                  <LazyMount
                    key={car.id}
                    eager={i < 6}
                    rootMargin="500px"
                    fallback={
                      <div className="flex flex-col gap-2">
                        <div className="aspect-[16/10] w-full animate-pulse rounded-xl bg-muted/70" />
                        <div className="h-3.5 w-2/3 animate-pulse rounded bg-muted/70" />
                      </div>
                    }
                  >
                    <Link
                      href={`/garage/${car.id}`}
                      prefetch={false}
                      className="group flex flex-col gap-2 rounded-xl text-foreground outline-none transition-colors hover:bg-muted/40 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                    >
                      <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl bg-muted ring-1 ring-border/30 transition-shadow group-hover:ring-border/50">
                        {thumbSrc ? (
                          <img
                            src={thumbSrc}
                            alt=""
                            className="h-full w-full object-cover"
                            loading={i < 6 ? "eager" : "lazy"}
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center">
                            <Warehouse className="h-10 w-10 text-muted-foreground" />
                          </div>
                        )}
                      </div>
                      <div className="min-w-0 px-0.5 pb-0.5">
                        <p className="line-clamp-2 text-sm font-medium leading-snug text-foreground">
                          {car.title}
                        </p>
                        <p className="mt-1 text-xs text-muted-foreground">
                          {car.photoCount} {photoLabel}
                          {car.listing_url ? " · Listing saved" : ""}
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
