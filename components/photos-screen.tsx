"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ChevronLeft, Images, MoreHorizontal } from "lucide-react";
import { HistoryPhotoSheet } from "@/components/history-photo-sheet";
import { PhotosMoveToSheet, type MoveToFolderItem } from "@/components/photos-move-to-sheet";
import { LazyMount } from "@/components/lazy-mount";
import { useAddPhotos } from "@/contexts/add-photos-context";
import {
  buildContinueEditInputs,
  defaultContinueEditSelection,
  listContinueEditPhotosFromGarage,
} from "@/lib/continue-edit";
import { garageIdentityFromPhotos } from "@/lib/garage";
import { formatGarageQuotaLine } from "@/lib/garage-quota";
import {
  flattenHistoryPhotos,
  HISTORY_RETENTION_DAYS,
  type HistoryPhoto,
} from "@/lib/history-photos";
import {
  trackContinueEditStarted,
  trackHistoryPhotoDeleted,
  trackHistoryPhotoMoved,
  trackPhotosTabViewed,
} from "@/lib/datadog-product";
import { getHistoryListThumbnailUrl } from "@/lib/photo-display-url";
import { cn } from "@/lib/utils";

const HISTORY_CACHE_KEY = "shoturo-history-list";
const HISTORY_CACHE_MAX_AGE_MS = 2 * 60 * 1000;
const EAGER_ITEMS = 8;

type GarageCarListItem = {
  id: string;
  title: string;
  make: string | null;
  model: string | null;
  year: number | null;
  coverUrl: string | null;
  photoCount: number;
};

type GarageQuotaPayload = {
  planKey?: string;
  planName?: string;
  maxPhotos?: number;
  carCount?: number;
  photoCount?: number;
};

type HistorySet = {
  id: string;
  title: string | null;
  original_urls: string[];
  enhanced_urls: string[] | null;
  created_at: string;
};

function getCachedHistory(): HistorySet[] | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(HISTORY_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { sets?: HistorySet[]; cachedAt?: number };
    if (!parsed.sets || Date.now() - (parsed.cachedAt ?? 0) > HISTORY_CACHE_MAX_AGE_MS) return null;
    return parsed.sets;
  } catch {
    return null;
  }
}

function setCachedHistory(sets: HistorySet[]) {
  try {
    localStorage.setItem(HISTORY_CACHE_KEY, JSON.stringify({ sets, cachedAt: Date.now() }));
  } catch {
    // ignore quota
  }
}

export function PhotosScreen() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const addPhotos = useAddPhotos();
  const tab = searchParams.get("tab") === "history" ? "history" : "garage";
  const folderId = searchParams.get("folder");

  const [cars, setCars] = useState<GarageCarListItem[] | null>(null);
  const [quota, setQuota] = useState<GarageQuotaPayload | null>(null);
  const [garageLoading, setGarageLoading] = useState(true);
  const [garageError, setGarageError] = useState<string | null>(null);

  const [sets, setSets] = useState<HistorySet[] | null>(() => getCachedHistory());
  const [historyLoading, setHistoryLoading] = useState(() => !getCachedHistory()?.length);

  const [folderTitle, setFolderTitle] = useState<string | null>(null);
  const [folderPhotos, setFolderPhotos] = useState<
    Array<{ id: string; original_url: string | null; enhanced_url: string | null }>
  >([]);
  const [folderLoading, setFolderLoading] = useState(Boolean(folderId));

  const [activePhoto, setActivePhoto] = useState<HistoryPhoto | null>(null);
  const [moveOpen, setMoveOpen] = useState(false);
  const [selectedFolderId, setSelectedFolderId] = useState<string | null>(null);
  const [moving, setMoving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  const historyPhotos = useMemo(() => flattenHistoryPhotos(sets ?? []), [sets]);

  const quotaLine = useMemo(() => {
    if (!quota) return null;
    return formatGarageQuotaLine({
      carCount: quota.carCount ?? cars?.length ?? 0,
      photoCount: quota.photoCount ?? 0,
      maxPhotos: quota.maxPhotos ?? 35,
      planName: quota.planName ?? "Casual host",
    });
  }, [quota, cars]);

  const fetchGarage = useCallback(async () => {
    const res = await fetch("/api/garage", { cache: "no-store" });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setGarageError(data.error || "Could not load Garage");
      setGarageLoading(false);
      return [] as GarageCarListItem[];
    }
    const nextCars = (data.cars ?? []) as GarageCarListItem[];
    setCars(nextCars);
    setQuota(data.quota ?? null);
    setGarageError(null);
    setGarageLoading(false);
    return nextCars;
  }, []);

  const fetchHistory = useCallback(async () => {
    const res = await fetch(`/api/photo-sets?days=${HISTORY_RETENTION_DAYS}`);
    if (!res.ok) {
      setHistoryLoading(false);
      return;
    }
    const data = await res.json();
    const list = (data.sets ?? []) as HistorySet[];
    setSets(list);
    setCachedHistory(list);
    setHistoryLoading(false);
  }, []);

  const fetchFolder = useCallback(async (id: string) => {
    setFolderLoading(true);
    const res = await fetch(`/api/garage/${id}`, { cache: "no-store" });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setFolderTitle(null);
      setFolderPhotos([]);
      setFolderLoading(false);
      return;
    }
    setFolderTitle(data.car?.title ?? "Untitled car");
    setFolderPhotos(data.photos ?? []);
    setFolderLoading(false);
  }, []);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      void fetchGarage();
      void fetchHistory();
    }, 0);
    return () => window.clearTimeout(timeoutId);
  }, [fetchGarage, fetchHistory]);

  useEffect(() => {
    trackPhotosTabViewed({ tab });
  }, [tab]);

  useEffect(() => {
    if (!folderId) {
      setFolderTitle(null);
      setFolderPhotos([]);
      setFolderLoading(false);
      return;
    }
    void fetchFolder(folderId);
  }, [folderId, fetchFolder]);

  const setTab = useCallback(
    (next: "garage" | "history") => {
      const params = new URLSearchParams();
      if (next === "history") params.set("tab", "history");
      router.replace(params.size ? `/photos?${params}` : "/photos");
    },
    [router]
  );

  const openFolder = useCallback(
    (id: string) => {
      router.push(`/photos?folder=${encodeURIComponent(id)}`);
    },
    [router]
  );

  const closeFolder = useCallback(() => {
    router.push("/photos");
  }, [router]);

  const handleEdit = useCallback(() => {
    if (!activePhoto) return;
    const sources = listContinueEditPhotosFromGarage([
      {
        originalUrl: activePhoto.originalUrl,
        enhancedUrl: activePhoto.enhancedUrl,
      },
    ]);
    const inputs = buildContinueEditInputs(sources[0], defaultContinueEditSelection());
    if (!inputs.length) return;
    addPhotos?.queueContinueEdit(inputs, "history");
    trackContinueEditStarted({
      photo_count: inputs.length,
      sources: inputs.map((input) => input.from),
    });
    setActivePhoto(null);
    router.push("/home");
  }, [activePhoto, addPhotos, router]);

  const handleDelete = useCallback(async () => {
    if (!activePhoto || deleting) return;
    setDeleting(true);
    setActionError(null);
    try {
      const res = await fetch(
        `/api/photo-sets/${encodeURIComponent(activePhoto.setId)}?index=${activePhoto.index}`,
        { method: "DELETE" }
      );
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Could not delete photo");
      trackHistoryPhotoDeleted({ photo_count: 1 });
      setSets((current) => {
        const next = (current ?? []).map((set) => {
          if (set.id !== activePhoto.setId) return set;
          const originals = [...(set.original_urls ?? [])];
          const enhanced = [...(set.enhanced_urls ?? [])];
          if (activePhoto.index < originals.length) originals.splice(activePhoto.index, 1);
          if (activePhoto.index < enhanced.length) enhanced.splice(activePhoto.index, 1);
          return { ...set, original_urls: originals, enhanced_urls: enhanced };
        });
        setCachedHistory(next);
        return next;
      });
      setActivePhoto(null);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : "Could not delete photo");
    } finally {
      setDeleting(false);
    }
  }, [activePhoto, deleting]);

  const openMove = useCallback(async () => {
    setActionError(null);
    const list = cars ?? (await fetchGarage());
    const matched =
      list.find((car) =>
        activePhoto?.title
          ? car.title.toLowerCase() === activePhoto.title.toLowerCase()
          : false
      )?.id ?? list[0]?.id ?? null;
    setSelectedFolderId(matched);
    setMoveOpen(true);
  }, [activePhoto, cars, fetchGarage]);

  const handleMove = useCallback(async () => {
    if (!activePhoto || moving) return;
    setMoving(true);
    setActionError(null);
    try {
      let analysis: unknown = null;
      let title: string | null = activePhoto.title;
      const detailRes = await fetch(`/api/photo-sets/${encodeURIComponent(activePhoto.setId)}`, {
        cache: "no-store",
      });
      if (detailRes.ok) {
        const detail = await detailRes.json();
        const entry = Array.isArray(detail.set?.photos_json)
          ? detail.set.photos_json[activePhoto.index]
          : null;
        analysis = entry?.analysis ?? entry?.set_context?.canonical_analysis ?? null;
        title =
          (typeof detail.set?.title === "string" && detail.set.title.trim()) || title;
      }

      const identity = garageIdentityFromPhotos([
        { analysis, analysisPayload: analysis },
      ]);
      if (title && identity.title === "Untitled car") {
        identity.title = title;
      }

      const body: Record<string, unknown> = {
        keepEnhanced: true,
        keepOriginal: Boolean(activePhoto.originalUrl),
        title: identity.title,
        make: identity.make,
        model: identity.model,
        year: identity.year,
        photos: [
          {
            originalUrl: activePhoto.originalUrl,
            enhancedUrl: activePhoto.enhancedUrl,
            analysis,
          },
        ],
      };
      if (selectedFolderId) body.carId = selectedFolderId;

      const res = await fetch("/api/garage/save", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Could not move photo");
      trackHistoryPhotoMoved({
        photo_count: 1,
        new_car: !selectedFolderId,
      });
      setMoveOpen(false);
      setActivePhoto(null);
      await fetchGarage();
    } catch (err) {
      setActionError(err instanceof Error ? err.message : "Could not move photo");
    } finally {
      setMoving(false);
    }
  }, [activePhoto, fetchGarage, moving, selectedFolderId]);

  const folders: MoveToFolderItem[] = (cars ?? []).map((car) => ({
    id: car.id,
    title: car.title,
    photoCount: car.photoCount,
    coverUrl: car.coverUrl,
  }));

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      {!folderId ? (
        <div className="shrink-0 border-b border-border">
          <div className="grid grid-cols-2">
            <button
              type="button"
              onClick={() => setTab("garage")}
              className={cn(
                "relative min-h-[44px] text-sm font-semibold",
                tab === "garage" ? "text-foreground" : "text-muted-foreground"
              )}
            >
              Garage
              {tab === "garage" ? (
                <span className="absolute inset-x-0 bottom-0 h-[3px] bg-foreground" />
              ) : null}
            </button>
            <button
              type="button"
              onClick={() => setTab("history")}
              className={cn(
                "relative min-h-[44px] text-sm font-semibold",
                tab === "history" ? "text-foreground" : "text-muted-foreground"
              )}
            >
              History
              {tab === "history" ? (
                <span className="absolute inset-x-0 bottom-0 h-[3px] bg-foreground" />
              ) : null}
            </button>
          </div>
        </div>
      ) : null}

      {tab === "garage" && !folderId && quotaLine ? (
        <p className="shrink-0 px-4 pb-1 pt-3 text-xs text-muted-foreground">{quotaLine}</p>
      ) : null}
      {tab === "history" && !folderId ? (
        <p className="shrink-0 px-4 pb-1 pt-3 text-xs text-muted-foreground">Last {HISTORY_RETENTION_DAYS} days</p>
      ) : null}

      {folderId ? (
        <div className="flex min-h-12 shrink-0 items-center gap-1 px-2">
          <button
            type="button"
            onClick={closeFolder}
            className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-full text-foreground"
            aria-label="Back to Garage"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <h1 className="truncate text-base font-semibold">{folderTitle || "Folder"}</h1>
        </div>
      ) : null}

      <div className="min-h-0 flex-1 overflow-y-auto scrollbar-hide">
        {folderId ? (
          folderLoading ? (
            <GridSkeleton />
          ) : folderPhotos.length === 0 ? (
            <EmptyState
              title="No photos in this folder"
              body="Move photos here from History. History is not wiped when you keep a photo."
            />
          ) : (
            <PhotoOnlyGrid
              items={folderPhotos.map((photo) => ({
                id: photo.id,
                url: photo.enhanced_url || photo.original_url || "",
              }))}
            />
          )
        ) : tab === "garage" ? (
          garageLoading && !cars?.length ? (
            <FolderGridSkeleton />
          ) : garageError ? (
            <EmptyState title="Could not load Garage" body={garageError} />
          ) : (cars ?? []).length === 0 ? (
            <EmptyState
              title="No cars in Garage yet"
              body="Choose photos in History and move them into a folder. Kept photos are not deleted with 7-day History."
            />
          ) : (
            <div className="px-4 pb-8 pt-3">
              <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
                {(cars ?? []).map((car, i) => {
                  const thumb = car.coverUrl ? getHistoryListThumbnailUrl(car.coverUrl) : null;
                  const photoLabel = car.photoCount === 1 ? "photo" : "photos";
                  return (
                    <LazyMount
                      key={car.id}
                      eager={i < EAGER_ITEMS}
                      rootMargin="500px"
                      fallback={<FolderCardSkeleton />}
                    >
                      <button
                        type="button"
                        onClick={() => openFolder(car.id)}
                        className="flex flex-col gap-1.5 text-left"
                      >
                        <div className="aspect-[4/3] w-full overflow-hidden rounded-2xl bg-muted">
                          {thumb ? (
                            <img
                              src={thumb}
                              alt=""
                              className="h-full w-full object-cover"
                              loading={i < EAGER_ITEMS ? "eager" : "lazy"}
                            />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center">
                              <Images className="h-8 w-8 text-muted-foreground" />
                            </div>
                          )}
                        </div>
                        <p className="line-clamp-2 px-0.5 text-sm font-semibold leading-snug text-foreground">
                          {car.title}
                        </p>
                        <p className="px-0.5 text-xs text-muted-foreground">
                          {car.photoCount} {photoLabel}
                        </p>
                      </button>
                    </LazyMount>
                  );
                })}
              </div>
            </div>
          )
        ) : historyLoading && !historyPhotos.length ? (
          <GridSkeleton />
        ) : historyPhotos.length === 0 ? (
          <EmptyState
            title="No improved photos yet"
            body={`Upload a car photo — your edits show up here for ${HISTORY_RETENTION_DAYS} days.`}
          />
        ) : (
          <div className="px-4 pb-8 pt-3">
            <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
              {historyPhotos.map((photo, i) => {
                const thumb = getHistoryListThumbnailUrl(photo.displayUrl);
                const selected = activePhoto?.id === photo.id;
                return (
                  <LazyMount
                    key={photo.id}
                    eager={i < EAGER_ITEMS}
                    rootMargin="500px"
                    fallback={<div className="aspect-[4/3] animate-pulse rounded-2xl bg-muted/70" />}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setActionError(null);
                        setActivePhoto(photo);
                      }}
                      className={cn(
                        "relative aspect-[4/3] w-full overflow-hidden rounded-2xl bg-muted",
                        selected && "ring-2 ring-foreground ring-offset-2 ring-offset-background"
                      )}
                    >
                      <img
                        src={thumb || photo.displayUrl}
                        alt=""
                        className="h-full w-full object-cover"
                        loading={i < EAGER_ITEMS ? "eager" : "lazy"}
                      />
                      {selected ? (
                        <span className="absolute right-2 top-2 inline-flex h-7 w-7 items-center justify-center rounded-full bg-white text-foreground shadow">
                          <MoreHorizontal className="h-4 w-4" />
                        </span>
                      ) : null}
                    </button>
                  </LazyMount>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {actionError ? (
        <p className="shrink-0 px-4 pb-2 text-center text-xs text-destructive">{actionError}</p>
      ) : null}

      <HistoryPhotoSheet
        open={Boolean(activePhoto) && !moveOpen}
        onClose={() => setActivePhoto(null)}
        onMove={() => void openMove()}
        onEdit={handleEdit}
        onDelete={() => void handleDelete()}
        deleting={deleting}
      />
      <PhotosMoveToSheet
        open={moveOpen}
        folders={folders}
        selectedId={selectedFolderId}
        onSelect={setSelectedFolderId}
        onMove={() => void handleMove()}
        onClose={() => setMoveOpen(false)}
        moving={moving}
        emptyHint={
          activePhoto?.title
            ? `Moving this photo will create a folder named ${activePhoto.title}.`
            : null
        }
      />
    </div>
  );
}

function EmptyState({ title, body }: { title: string; body: string }) {
  return (
    <div className="flex min-h-[240px] flex-col items-center justify-center gap-2 px-6 py-16 text-center">
      <Images className="h-10 w-10 text-muted-foreground" aria-hidden />
      <p className="text-sm font-medium text-foreground">{title}</p>
      <p className="max-w-xs text-xs text-muted-foreground">{body}</p>
    </div>
  );
}

function FolderCardSkeleton() {
  return (
    <div className="flex flex-col gap-1.5">
      <div className="aspect-[4/3] animate-pulse rounded-2xl bg-muted/70" />
      <div className="h-3.5 w-2/3 animate-pulse rounded bg-muted/70" />
      <div className="h-3 w-1/3 animate-pulse rounded bg-muted/50" />
    </div>
  );
}

function FolderGridSkeleton() {
  return (
    <div className="grid grid-cols-2 gap-3 px-4 pb-8 pt-3 sm:gap-4">
      {Array.from({ length: 4 }).map((_, i) => (
        <FolderCardSkeleton key={i} />
      ))}
    </div>
  );
}

function GridSkeleton() {
  return (
    <div className="grid grid-cols-2 gap-3 px-4 pb-8 pt-3 sm:gap-4">
      {Array.from({ length: 8 }).map((_, i) => (
        <div key={i} className="aspect-[4/3] animate-pulse rounded-2xl bg-muted/70" />
      ))}
    </div>
  );
}

function PhotoOnlyGrid({ items }: { items: Array<{ id: string; url: string }> }) {
  return (
    <div className="px-4 pb-8 pt-3">
      <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
        {items.map((item, i) => {
          const thumb = item.url ? getHistoryListThumbnailUrl(item.url) : null;
          return (
            <LazyMount
              key={item.id}
              eager={i < EAGER_ITEMS}
              rootMargin="500px"
              fallback={<div className="aspect-[4/3] animate-pulse rounded-2xl bg-muted/70" />}
            >
              <div className="aspect-[4/3] overflow-hidden rounded-2xl bg-muted">
                {thumb ? (
                  <img
                    src={thumb}
                    alt=""
                    className="h-full w-full object-cover"
                    loading={i < EAGER_ITEMS ? "eager" : "lazy"}
                  />
                ) : null}
              </div>
            </LazyMount>
          );
        })}
      </div>
    </div>
  );
}
