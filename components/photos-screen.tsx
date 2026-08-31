"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { ChevronLeft, Images, MoreHorizontal } from "lucide-react";
import type { MoveToFolderItem } from "@/components/photos-move-to-sheet";
import { LazyMount } from "@/components/lazy-mount";
import { TitleRenameDialog } from "@/components/title-rename-dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useAddPhotos } from "@/contexts/add-photos-context";
import { createDraftPhotoSet, newPhotoSetId } from "@/lib/create-draft-session";
import { rememberEditReturnPath } from "@/lib/edit-return";
import { sessionPath } from "@/lib/session-url";
import {
  buildContinueEditInputs,
  defaultContinueEditSelection,
  listContinueEditPhotosFromGarage,
} from "@/lib/continue-edit";
import { garageCarResultsPath, garageIdentityFromPhotos, historyPhotoResultsPath } from "@/lib/garage";
import {
  flattenHistoryPhotos,
  HISTORY_RETENTION_DAYS,
  type HistoryPhoto,
} from "@/lib/history-photos";
import { photosTabFetchPlan, photosTabNeedsClientFetch } from "@/lib/photos-tab-fetch";
import { toFolderGridPhotos, type PhotosInitialData } from "@/lib/photos-initial";
import {
  trackContinueEditStarted,
  trackGarageCoverSet,
  trackGarageFolderDeleted,
  trackGarageFolderRenamed,
  trackHistoryPhotoDeleted,
  trackHistoryPhotoMoved,
  trackPhotosTabViewed,
} from "@/lib/datadog-product-lazy";
import { getHistoryListThumbnailUrl } from "@/lib/photo-display-url";
import { toPublicApiError } from "@/lib/public-api-error";
import { ToolPageHeader } from "@/components/tool-page-header";

const HISTORY_CACHE_KEY = "shoturo-history-list";
const HISTORY_CACHE_MAX_AGE_MS = 2 * 60 * 1000;
/** First row on a 2-col phone / 4-col desktop. Extra cards lazy-load via IntersectionObserver. */
const EAGER_ITEMS = 4;
/** Same shell as Examples on /home. Four columns on desktop (ChatGPT uses five square tiles). */
const PHOTOS_SHELL = "mx-auto flex min-h-0 w-full max-w-6xl flex-1 flex-col px-4 md:px-6";
const PHOTOS_GRID = "grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-4";
const OVERFLOW_BTN_CLASS =
  "absolute right-1.5 top-1.5 z-10 h-7 w-7 items-center justify-center rounded-md bg-background/90 text-foreground ring-1 ring-border";

const HistoryPhotoSheet = dynamic(
  () =>
    import(
      /* webpackPrefetch: false, webpackPreload: false */ "@/components/history-photo-sheet"
    ).then((mod) => ({ default: mod.HistoryPhotoSheet })),
  { ssr: false }
);
const FolderActionsSheet = dynamic(
  () =>
    import(
      /* webpackPrefetch: false, webpackPreload: false */ "@/components/folder-actions-sheet"
    ).then((mod) => ({ default: mod.FolderActionsSheet })),
  { ssr: false }
);
const SetCoverSheet = dynamic(
  () =>
    import(
      /* webpackPrefetch: false, webpackPreload: false */ "@/components/set-cover-sheet"
    ).then((mod) => ({ default: mod.SetCoverSheet })),
  { ssr: false }
);
const PhotosMoveToSheet = dynamic(
  () =>
    import(
      /* webpackPrefetch: false, webpackPreload: false */ "@/components/photos-move-to-sheet"
    ).then((mod) => ({ default: mod.PhotosMoveToSheet })),
  { ssr: false }
);

type GarageCarListItem = {
  id: string;
  title: string;
  make: string | null;
  model: string | null;
  year: number | null;
  coverUrl: string | null;
  photoCount: number;
};

type HistorySet = {
  id: string;
  title: string | null;
  original_urls?: string[] | null;
  enhanced_urls?: string[] | null;
  enhanced_photos?: Array<{ index: number; url: string }>;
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

export function PhotosScreen({
  initial,
  section,
  folderId: folderIdProp = null,
}: {
  initial?: PhotosInitialData;
  section: "garage" | "history";
  folderId?: string | null;
}) {
  const router = useRouter();
  const addPhotos = useAddPhotos();
  const tab = section;
  const folderId = folderIdProp;

  const [cars, setCars] = useState<GarageCarListItem[] | null>(
    initial?.kind === "garage" ? initial.cars : null
  );
  const [garageLoading, setGarageLoading] = useState(initial?.kind !== "garage");
  const [garageError, setGarageError] = useState<string | null>(
    initial?.kind === "garage" ? initial.error ?? null : null
  );

  const [sets, setSets] = useState<HistorySet[] | null>(() =>
    initial?.kind === "history" ? initial.sets : getCachedHistory()
  );
  const [historyLoading, setHistoryLoading] = useState(() => {
    if (initial?.kind === "history") return false;
    return !getCachedHistory()?.length;
  });
  const [historyError, setHistoryError] = useState<string | null>(
    initial?.kind === "history" ? initial.error ?? null : null
  );

  const [folderTitle, setFolderTitle] = useState<string | null>(
    initial?.kind === "folder" ? initial.title : null
  );
  const [folderPhotos, setFolderPhotos] = useState<Array<{ id: string; url: string }>>(
    initial?.kind === "folder" ? initial.photos : []
  );
  const [folderCoverPhotoId, setFolderCoverPhotoId] = useState<string | null>(
    initial?.kind === "folder" ? initial.coverPhotoId : null
  );
  const [folderLoading, setFolderLoading] = useState(
    Boolean(folderId) && initial?.kind !== "folder"
  );

  const skipGarageFetchRef = useRef(initial?.kind === "garage");
  const skipHistoryFetchRef = useRef(initial?.kind === "history");
  const skipFolderIdRef = useRef(initial?.kind === "folder" ? initial.folderId : null);
  const loadedFolderIdRef = useRef(initial?.kind === "folder" ? initial.folderId : null);

  const [activePhoto, setActivePhoto] = useState<HistoryPhoto | null>(null);
  const [moveOpen, setMoveOpen] = useState(false);
  const [selectedFolderId, setSelectedFolderId] = useState<string | null>(null);
  const [moving, setMoving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [folderSheetOpen, setFolderSheetOpen] = useState(false);
  const [renamingFolder, setRenamingFolder] = useState(false);
  const [deletingFolder, setDeletingFolder] = useState(false);
  const [coverTargetId, setCoverTargetId] = useState<string | null>(null);
  const [savingCover, setSavingCover] = useState(false);
  const [manageCarId, setManageCarId] = useState<string | null>(null);
  const [renameDialogOpen, setRenameDialogOpen] = useState(false);

  const historyPhotos = useMemo(() => flattenHistoryPhotos(sets ?? []), [sets]);

  const fetchGarage = useCallback(async () => {
    const res = await fetch("/api/garage", { cache: "no-store" });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setGarageError(toPublicApiError(data.error, "Could not load Garage"));
      setGarageLoading(false);
      return [] as GarageCarListItem[];
    }
    const nextCars = (data.cars ?? []) as GarageCarListItem[];
    setCars(nextCars);
    setGarageError(null);
    setGarageLoading(false);
    return nextCars;
  }, []);

  const fetchHistory = useCallback(async () => {
    setHistoryError(null);
    const res = await fetch(`/api/photo-sets?days=${HISTORY_RETENTION_DAYS}`, { cache: "no-store" });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setHistoryError(toPublicApiError(data.error, "Could not load History"));
      setHistoryLoading(false);
      return;
    }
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
      setFolderCoverPhotoId(null);
      loadedFolderIdRef.current = null;
      setFolderLoading(false);
      return;
    }
    setFolderTitle(data.car?.title ?? "Untitled car");
    setFolderPhotos(toFolderGridPhotos(data.photos ?? []));
    setFolderCoverPhotoId(
      typeof data.car?.cover_photo_id === "string" ? data.car.cover_photo_id : null
    );
    loadedFolderIdRef.current = id;
    setFolderLoading(false);
  }, []);

  useEffect(() => {
    if (initial?.kind === "history" && initial.sets.length) {
      setCachedHistory(initial.sets);
    }
  }, [initial]);

  useEffect(() => {
    const plan = photosTabFetchPlan(tab, folderId);
    if (plan.folder) return;
    const skipGarage = skipGarageFetchRef.current;
    const skipHistory = skipHistoryFetchRef.current;
    if (skipGarage) skipGarageFetchRef.current = false;
    if (skipHistory) skipHistoryFetchRef.current = false;
    const needs = photosTabNeedsClientFetch({
      tab,
      folderId,
      skipGarage,
      skipHistory,
      garageLoaded: cars !== null,
      historyLoaded: sets !== null,
    });
    if (!needs.garage && !needs.history) return;
    const timeoutId = window.setTimeout(() => {
      if (needs.history) void fetchHistory();
      if (needs.garage) void fetchGarage();
    }, 0);
    return () => window.clearTimeout(timeoutId);
  }, [tab, folderId, fetchGarage, fetchHistory]);

  useEffect(() => {
    trackPhotosTabViewed({ tab });
  }, [tab]);

  useEffect(() => {
    if (!folderId) {
      setFolderSheetOpen(false);
      setCoverTargetId(null);
      setFolderLoading(false);
      skipFolderIdRef.current = null;
      return;
    }
    if (skipFolderIdRef.current === folderId) {
      skipFolderIdRef.current = null;
      loadedFolderIdRef.current = folderId;
      return;
    }
    if (loadedFolderIdRef.current === folderId) return;
    void fetchFolder(folderId);
  }, [folderId, fetchFolder]);

  const openFolder = useCallback(
    (id: string) => {
      router.push(garageCarResultsPath(id));
    },
    [router]
  );

  const closeFolder = useCallback(() => {
    router.push("/garage");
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
    rememberEditReturnPath(tab === "garage" ? "/garage" : "/history");
    addPhotos?.queueContinueEdit(inputs, "history");
    trackContinueEditStarted({
      photo_count: inputs.length,
      sources: inputs.map((input) => input.from),
    });
    setActivePhoto(null);
    const id = newPhotoSetId();
    router.push(sessionPath(id));
    void createDraftPhotoSet(id).catch(() => {
      // Stay on /c/[id]; persist will create the row if this insert is still in flight.
    });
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

      const distinctOriginal =
        activePhoto.originalUrl && activePhoto.originalUrl !== activePhoto.enhancedUrl
          ? activePhoto.originalUrl
          : null;
      const body: Record<string, unknown> = {
        keepEnhanced: true,
        keepOriginal: Boolean(distinctOriginal),
        title: identity.title,
        make: identity.make,
        model: identity.model,
        year: identity.year,
        photos: [
          {
            originalUrl: distinctOriginal,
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

  const effectiveCoverId = folderCoverPhotoId || folderPhotos[0]?.id || null;

  const handleRenameFolder = useCallback(
    async (title: string, carIdOverride?: string) => {
      const carId = carIdOverride || folderId || manageCarId;
      if (!carId || renamingFolder) return;
      setRenamingFolder(true);
      setActionError(null);
      try {
        const res = await fetch(`/api/garage/${encodeURIComponent(carId)}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ title }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data.error || "Could not rename folder");
        const nextTitle = typeof data.car?.title === "string" ? data.car.title : title;
        setFolderTitle(nextTitle);
        setCars((current) =>
          (current ?? []).map((car) => (car.id === carId ? { ...car, title: nextTitle } : car))
        );
        trackGarageFolderRenamed();
        setFolderSheetOpen(false);
        setManageCarId(null);
        setRenameDialogOpen(false);
      } catch (err) {
        setActionError(err instanceof Error ? err.message : "Could not rename folder");
      } finally {
        setRenamingFolder(false);
      }
    },
    [folderId, manageCarId, renamingFolder]
  );

  const handleDeleteFolder = useCallback(async (carIdOverride?: string) => {
    const carId = carIdOverride || folderId || manageCarId;
    if (!carId || deletingFolder) return;
    setDeletingFolder(true);
    setActionError(null);
    try {
      const res = await fetch(`/api/garage/${encodeURIComponent(carId)}`, { method: "DELETE" });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Could not delete folder");
      trackGarageFolderDeleted({ photo_count: folderPhotos.length });
      setFolderSheetOpen(false);
      setManageCarId(null);
      loadedFolderIdRef.current = null;
      setFolderPhotos([]);
      setFolderTitle(null);
      setFolderCoverPhotoId(null);
      setCars((current) => (current ?? []).filter((car) => car.id !== carId));
      if (folderId) closeFolder();
      await fetchGarage();
    } catch (err) {
      setActionError(err instanceof Error ? err.message : "Could not delete folder");
    } finally {
      setDeletingFolder(false);
    }
  }, [closeFolder, deletingFolder, fetchGarage, folderId, folderPhotos.length, manageCarId]);

  const handleSetCover = useCallback(
    async (photoId?: string) => {
      const targetId = photoId ?? coverTargetId;
      if (!folderId || !targetId || savingCover) return;
      setSavingCover(true);
      setActionError(null);
      try {
        const res = await fetch(`/api/garage/${encodeURIComponent(folderId)}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ coverPhotoId: targetId }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data.error || "Could not set cover");
        setFolderCoverPhotoId(targetId);
        const coverPhoto = folderPhotos.find((photo) => photo.id === targetId);
        const coverUrl = coverPhoto?.url || null;
        setCars((current) =>
          (current ?? []).map((car) => (car.id === folderId ? { ...car, coverUrl } : car))
        );
        trackGarageCoverSet();
        setCoverTargetId(null);
      } catch (err) {
        setActionError(err instanceof Error ? err.message : "Could not set cover");
      } finally {
        setSavingCover(false);
      }
    },
    [coverTargetId, folderId, folderPhotos, savingCover]
  );

  const folders: MoveToFolderItem[] = (cars ?? []).map((car) => ({
    id: car.id,
    title: car.title,
    photoCount: car.photoCount,
    coverUrl: car.coverUrl,
  }));

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className={PHOTOS_SHELL}>
      {!folderId ? (
        <div className="flex shrink-0 flex-col gap-3 pt-4 md:pt-6">
          <ToolPageHeader
            className="hidden md:block"
            title={tab === "history" ? "History" : "Garage"}
          />
          {tab === "history" ? (
            <p className="text-xs text-muted-foreground">Last {HISTORY_RETENTION_DAYS} days</p>
          ) : null}
        </div>
      ) : null}

      {folderId ? (
        <div className="flex min-h-12 shrink-0 items-center gap-1">
          <button
            type="button"
            onClick={closeFolder}
            className="inline-flex size-8 items-center justify-center rounded-md text-foreground hover:bg-muted"
            aria-label="Back to Garage"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <h1 className="min-w-0 flex-1 truncate text-base font-semibold">{folderTitle || "Folder"}</h1>
          <button
            type="button"
            onClick={() => {
              setActionError(null);
              setFolderSheetOpen(true);
            }}
            className="inline-flex size-8 items-center justify-center rounded-md text-foreground hover:bg-muted md:hidden"
            aria-label="Folder actions"
          >
            <MoreHorizontal className="h-5 w-5" />
          </button>
          <DropdownMenu>
            <DropdownMenuTrigger
              aria-label="Folder actions"
              className="hidden size-8 items-center justify-center rounded-md text-foreground hover:bg-muted md:inline-flex"
            >
              <MoreHorizontal className="h-5 w-5" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="min-w-36 w-auto rounded-lg p-1">
              <DropdownMenuItem
                onClick={() => {
                  setActionError(null);
                  setRenameDialogOpen(true);
                }}
              >
                Rename
              </DropdownMenuItem>
              <DropdownMenuItem
                variant="destructive"
                disabled={deletingFolder}
                onClick={() => void handleDeleteFolder()}
              >
                {deletingFolder ? "Deleting…" : "Delete"}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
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
                url: photo.url,
              }))}
              onOpen={() => {
                if (folderId) router.push(garageCarResultsPath(folderId));
              }}
              coverPhotoId={effectiveCoverId}
              savingCover={savingCover}
              onMobileOverflow={(id) => {
                setActionError(null);
                setCoverTargetId(id);
              }}
              onSetCover={(id) => void handleSetCover(id)}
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
            <div className="pb-8 pt-3">
              <div className={PHOTOS_GRID}>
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
                      <div className="relative">
                      <button
                        type="button"
                        onClick={() => openFolder(car.id)}
                        className="flex w-full flex-col gap-1.5 text-left"
                      >
                        <div className="aspect-[4/3] w-full overflow-hidden rounded-lg bg-muted">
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
                      <GarageCardOverflow
                        label="Folder actions"
                        onMobileOpen={() => {
                          setActionError(null);
                          setManageCarId(car.id);
                          setFolderTitle(car.title);
                          setFolderSheetOpen(true);
                        }}
                        desktopItems={[
                          {
                            label: "Rename",
                            onSelect: () => {
                              setActionError(null);
                              setManageCarId(car.id);
                              setFolderTitle(car.title);
                              setRenameDialogOpen(true);
                            },
                          },
                          {
                            label: deletingFolder ? "Deleting…" : "Delete",
                            destructive: true,
                            disabled: deletingFolder,
                            onSelect: () => void handleDeleteFolder(car.id),
                          },
                        ]}
                      />
                      </div>
                    </LazyMount>
                  );
                })}
              </div>
            </div>
          )
        ) : historyLoading && !historyPhotos.length ? (
          <GridSkeleton />
        ) : historyError && !historyPhotos.length ? (
          <EmptyState
            title="Could not load History"
            body={historyError}
            actionLabel="Try again"
            onAction={() => {
              setHistoryLoading(true);
              void fetchHistory();
            }}
          />
        ) : historyPhotos.length === 0 ? (
          <EmptyState
            title="No improved photos yet"
            body={`Upload a car photo — your edits show up here for ${HISTORY_RETENTION_DAYS} days.`}
          />
        ) : (
          <div className="pb-8 pt-3">
            <div className={PHOTOS_GRID}>
              {historyPhotos.map((photo, i) => {
                const thumb = getHistoryListThumbnailUrl(photo.displayUrl);
                return (
                  <LazyMount
                    key={photo.id}
                    eager={i < EAGER_ITEMS}
                    rootMargin="500px"
                    fallback={<div className="aspect-[4/3] animate-pulse rounded-lg bg-muted/70" />}
                  >
                    <div className="relative">
                      <button
                        type="button"
                        onClick={() => router.push(historyPhotoResultsPath(photo.setId))}
                        className="aspect-[4/3] w-full overflow-hidden rounded-lg bg-muted"
                      >
                        <img
                          src={thumb || photo.displayUrl}
                          alt=""
                          className="h-full w-full object-cover"
                          loading={i < EAGER_ITEMS ? "eager" : "lazy"}
                        />
                      </button>
                      <OverflowButton
                        label="Photo actions"
                        onClick={() => {
                          setActionError(null);
                          setActivePhoto(photo);
                        }}
                      />
                    </div>
                  </LazyMount>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {actionError ? (
        <p className="shrink-0 pb-2 text-center text-xs text-destructive">{actionError}</p>
      ) : null}

      {activePhoto && !moveOpen ? (
        <HistoryPhotoSheet
          open
          onClose={() => setActivePhoto(null)}
          onMove={() => void openMove()}
          onEdit={handleEdit}
          onDelete={() => void handleDelete()}
          deleting={deleting}
        />
      ) : null}
      {folderSheetOpen ? (
        <FolderActionsSheet
          open
          currentTitle={folderTitle || ""}
          onClose={() => {
            setFolderSheetOpen(false);
            setManageCarId(null);
          }}
          onRename={(title) => void handleRenameFolder(title)}
          onDelete={() => void handleDeleteFolder()}
          deleting={deletingFolder}
          renaming={renamingFolder}
        />
      ) : null}
      {coverTargetId ? (
        <SetCoverSheet
          open
          isCover={coverTargetId === effectiveCoverId}
          onClose={() => setCoverTargetId(null)}
          onSetCover={() => void handleSetCover()}
          saving={savingCover}
        />
      ) : null}
      <TitleRenameDialog
        open={renameDialogOpen}
        title={folderTitle || ""}
        onOpenChange={(open) => {
          setRenameDialogOpen(open);
          if (!open && !folderId) setManageCarId(null);
        }}
        onSave={(title) => handleRenameFolder(title)}
        saving={renamingFolder}
      />
      {moveOpen ? (
        <PhotosMoveToSheet
          open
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
      ) : null}
      </div>
    </div>
  );
}

function EmptyState({
  title,
  body,
  actionLabel,
  onAction,
}: {
  title: string;
  body: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  return (
    <div className="flex min-h-[240px] flex-col items-center justify-center gap-2 px-6 py-16 text-center">
      <Images className="h-10 w-10 text-muted-foreground" aria-hidden />
      <p className="text-sm font-medium text-foreground">{title}</p>
      <p className="max-w-xs text-xs text-muted-foreground">{body}</p>
      {actionLabel && onAction ? (
        <button
          type="button"
          onClick={onAction}
          className="mt-2 h-8 rounded-md bg-primary px-3 text-[13px] font-medium text-primary-foreground"
        >
          {actionLabel}
        </button>
      ) : null}
    </div>
  );
}

function FolderCardSkeleton() {
  return (
    <div className="flex flex-col gap-1.5">
      <div className="aspect-[4/3] animate-pulse rounded-lg bg-muted/70" />
      <div className="h-3.5 w-2/3 animate-pulse rounded bg-muted/70" />
      <div className="h-3 w-1/3 animate-pulse rounded bg-muted/50" />
    </div>
  );
}

function FolderGridSkeleton() {
  return (
    <div className={`${PHOTOS_GRID} pb-8 pt-3`}>
      {Array.from({ length: 4 }).map((_, i) => (
        <FolderCardSkeleton key={i} />
      ))}
    </div>
  );
}

function GridSkeleton() {
  return (
    <div className={`${PHOTOS_GRID} pb-8 pt-3`}>
      {Array.from({ length: 8 }).map((_, i) => (
        <div key={i} className="aspect-[4/3] animate-pulse rounded-lg bg-muted/70" />
      ))}
    </div>
  );
}

function OverflowButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className={`inline-flex ${OVERFLOW_BTN_CLASS}`}
    >
      <MoreHorizontal className="h-4 w-4" />
    </button>
  );
}

function GarageCardOverflow({
  label,
  onMobileOpen,
  desktopItems,
}: {
  label: string;
  onMobileOpen: () => void;
  desktopItems: Array<{
    label: string;
    onSelect: () => void;
    destructive?: boolean;
    disabled?: boolean;
  }>;
}) {
  return (
    <>
      <div className="md:hidden">
        <OverflowButton label={label} onClick={onMobileOpen} />
      </div>
      <DropdownMenu>
        <DropdownMenuTrigger
          aria-label={label}
          className={`hidden md:inline-flex ${OVERFLOW_BTN_CLASS}`}
          onClick={(event) => event.stopPropagation()}
          onPointerDown={(event) => event.stopPropagation()}
        >
          <MoreHorizontal className="h-4 w-4" />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="min-w-36 w-auto rounded-lg p-1">
          {desktopItems.map((item) => (
            <DropdownMenuItem
              key={item.label}
              variant={item.destructive ? "destructive" : "default"}
              disabled={item.disabled}
              onClick={(event) => {
                event.stopPropagation();
                item.onSelect();
              }}
            >
              {item.label}
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
    </>
  );
}

function PhotoOnlyGrid({
  items,
  onOpen,
  coverPhotoId,
  savingCover,
  onMobileOverflow,
  onSetCover,
}: {
  items: Array<{ id: string; url: string }>;
  onOpen: () => void;
  coverPhotoId: string | null;
  savingCover: boolean;
  onMobileOverflow: (id: string) => void;
  onSetCover: (id: string) => void;
}) {
  return (
    <div className="pb-8 pt-3">
      <div className={PHOTOS_GRID}>
        {items.map((item, i) => {
          const thumb = item.url ? getHistoryListThumbnailUrl(item.url) : null;
          const isCover = item.id === coverPhotoId;
          return (
            <LazyMount
              key={item.id}
              eager={i < EAGER_ITEMS}
              rootMargin="500px"
              fallback={<div className="aspect-[4/3] animate-pulse rounded-lg bg-muted/70" />}
            >
              <div className="relative aspect-[4/3] overflow-hidden rounded-lg bg-muted">
                <button type="button" onClick={onOpen} className="h-full w-full">
                  {thumb ? (
                    <img
                      src={thumb}
                      alt=""
                      className="h-full w-full object-cover"
                      loading={i < EAGER_ITEMS ? "eager" : "lazy"}
                    />
                  ) : null}
                </button>
                <GarageCardOverflow
                  label="Set cover"
                  onMobileOpen={() => onMobileOverflow(item.id)}
                  desktopItems={[
                    {
                      label: isCover ? "Already the cover" : savingCover ? "Saving…" : "Set as cover",
                      disabled: isCover || savingCover,
                      onSelect: () => onSetCover(item.id),
                    },
                  ]}
                />
              </div>
            </LazyMount>
          );
        })}
      </div>
    </div>
  );
}
