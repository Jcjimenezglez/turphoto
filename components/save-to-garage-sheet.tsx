"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Warehouse } from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Input } from "@/components/ui/input";
import { getHistoryListThumbnailUrl } from "@/lib/photo-display-url";
import { garageIdentityFromPhotos, garagePhotosToSave, matchGarageCarId } from "@/lib/garage";
import { trackGarageSaved } from "@/lib/datadog-product";
import { cn } from "@/lib/utils";

export type SaveToGaragePhoto = {
  url: string;
  enhanced?: string;
  shotId?: string;
  analysis?: unknown;
  analysisPayload?: unknown;
  manualIdentity?: {
    make?: string | null;
    model?: string | null;
    year?: number | null;
    color?: string | null;
  } | null;
};

type GarageCarListItem = {
  id: string;
  title: string;
  make: string | null;
  model: string | null;
  year: number | null;
  coverUrl: string | null;
  photoCount: number;
};

export function SaveToGarageSheet({
  open,
  onOpenChange,
  photos,
  defaultPhotoIndex = 0,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  photos: SaveToGaragePhoto[];
  defaultPhotoIndex?: number;
}) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      {open ? (
        <SaveToGarageForm
          photos={photos}
          defaultPhotoIndex={defaultPhotoIndex}
          onOpenChange={onOpenChange}
        />
      ) : null}
    </Sheet>
  );
}

function SaveToGarageForm({
  photos,
  defaultPhotoIndex,
  onOpenChange,
}: {
  photos: SaveToGaragePhoto[];
  defaultPhotoIndex: number;
  onOpenChange: (open: boolean) => void;
}) {
  const router = useRouter();
  const keepable = photos.filter((photo) => photo.url && photo.enhanced);
  const [cars, setCars] = useState<GarageCarListItem[]>([]);
  const [loadingCars, setLoadingCars] = useState(true);
  const [carId, setCarId] = useState<string | "new">("new");
  const [keepEnhanced, setKeepEnhanced] = useState(true);
  const [keepOriginal, setKeepOriginal] = useState(false);
  const [selectedIndexes, setSelectedIndexes] = useState<Set<number>>(() => {
    const start = Math.max(0, Math.min(defaultPhotoIndex, Math.max(0, keepable.length - 1)));
    return new Set(keepable.length ? [start] : []);
  });
  const [listingUrl, setListingUrl] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const identity = useMemo(
    () =>
      garageIdentityFromPhotos(
        keepable.map((photo) => ({
          manualIdentity: photo.manualIdentity,
          analysis: photo.analysisPayload ?? photo.analysis,
          analysisPayload: photo.analysisPayload,
        }))
      ),
    [keepable]
  );

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch("/api/garage", { cache: "no-store" });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data.error || "Could not load Garage");
        if (cancelled) return;
        const list = (data.cars ?? []) as GarageCarListItem[];
        setCars(list);
        const matched = matchGarageCarId(list, identity);
        setCarId(matched ?? "new");
      } catch (err) {
        if (!cancelled) setError(err instanceof Error ? err.message : "Could not load Garage");
      } finally {
        if (!cancelled) setLoadingCars(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [identity]);

  const selectedPhotos = keepable.filter((_, index) => selectedIndexes.has(index));
  const toSave = garagePhotosToSave(
    selectedPhotos.map((photo) => ({
      originalUrl: photo.url,
      enhancedUrl: photo.enhanced,
      shotId: photo.shotId,
      analysis: photo.analysisPayload ?? photo.analysis,
    })),
    { keepOriginal, keepEnhanced }
  );

  const toggleIndex = (index: number) => {
    setSelectedIndexes((current) => {
      const next = new Set(current);
      if (next.has(index)) next.delete(index);
      else next.add(index);
      return next;
    });
  };

  const onSave = async () => {
    if (!toSave.length) return;
    setSaving(true);
    setError(null);
    try {
      const res = await fetch("/api/garage/save", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          carId: carId === "new" ? null : carId,
          listingUrl: carId === "new" ? listingUrl : undefined,
          keepOriginal,
          keepEnhanced,
          title: identity.title,
          make: identity.make,
          model: identity.model,
          year: identity.year,
          photos: toSave,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Could not save to Garage");
      trackGarageSaved({
        photo_count: toSave.length,
        new_car: carId === "new",
      });
      onOpenChange(false);
      if (data.car?.id) router.push(`/garage/${data.car.id}`);
      else router.push("/garage");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save to Garage");
    } finally {
      setSaving(false);
    }
  };

  return (
    <SheetContent side="bottom" className="max-h-[88dvh] gap-0 rounded-t-[20px] p-0">
      <SheetHeader className="border-b border-border px-4 py-4">
        <SheetTitle>Save to Garage</SheetTitle>
        <SheetDescription>
          Keep this car and the photos you choose. Saving is free — History jobs still expire after
          7 days.
        </SheetDescription>
      </SheetHeader>

      <div className="min-h-0 flex-1 overflow-y-auto px-4 py-4">
        <p className="mb-2 text-sm font-medium text-foreground">Car</p>
        {loadingCars ? (
          <p className="mb-4 text-sm text-muted-foreground">Loading Garage…</p>
        ) : (
          <div className="mb-4 grid gap-2">
            <button
              type="button"
              onClick={() => setCarId("new")}
              aria-pressed={carId === "new"}
              className={cn(
                "rounded-[12px] border-2 px-3 py-3 text-left",
                carId === "new" ? "border-foreground" : "border-border"
              )}
            >
              <p className="text-sm font-semibold text-foreground">New car</p>
              <p className="text-xs text-muted-foreground">{identity.title || "Untitled car"}</p>
            </button>
            {cars.map((car) => (
              <button
                key={car.id}
                type="button"
                onClick={() => setCarId(car.id)}
                aria-pressed={carId === car.id}
                className={cn(
                  "flex items-center gap-3 rounded-[12px] border-2 px-3 py-2 text-left",
                  carId === car.id ? "border-foreground" : "border-border"
                )}
              >
                <div className="h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-muted">
                  {car.coverUrl ? (
                    <img
                      src={getHistoryListThumbnailUrl(car.coverUrl)}
                      alt=""
                      className="h-full w-full object-cover"
                    />
                  ) : null}
                </div>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-foreground">{car.title}</p>
                  <p className="text-xs text-muted-foreground">
                    {car.photoCount} {car.photoCount === 1 ? "photo" : "photos"}
                  </p>
                </div>
              </button>
            ))}
          </div>
        )}

        {carId === "new" ? (
          <div className="mb-4">
            <label htmlFor="garage-listing-url" className="mb-1.5 block text-sm font-medium">
              Listing URL <span className="font-normal text-muted-foreground">(optional)</span>
            </label>
            <Input
              id="garage-listing-url"
              type="url"
              inputMode="url"
              placeholder="https://turo.com/..."
              value={listingUrl}
              onChange={(event) => setListingUrl(event.target.value)}
              className="h-11 text-base"
            />
            <p className="mt-1 text-xs text-muted-foreground">
              Paste where this car is listed. Shoturo does not post or scrape it for you.
            </p>
          </div>
        ) : null}

        <p className="mb-2 text-sm font-medium text-foreground">Photos to keep</p>
        <div className="mb-4 flex gap-2 overflow-x-auto pb-1">
          {keepable.map((photo, index) => {
            const selected = selectedIndexes.has(index);
            return (
              <button
                key={`${photo.enhanced}-${index}`}
                type="button"
                onClick={() => toggleIndex(index)}
                aria-pressed={selected}
                aria-label={`Photo ${index + 1}`}
                className={cn(
                  "relative h-20 w-20 shrink-0 overflow-hidden rounded-[12px] border-2",
                  selected ? "border-foreground" : "border-transparent"
                )}
              >
                <img
                  src={getHistoryListThumbnailUrl(photo.enhanced || photo.url)}
                  alt=""
                  className="h-full w-full object-cover"
                />
                <span className="absolute bottom-1 right-1 rounded-md bg-black/70 px-1.5 py-0.5 text-[10px] font-medium text-white">
                  {index + 1}
                </span>
              </button>
            );
          })}
        </div>

        <p className="mb-2 text-sm font-medium text-foreground">Keep</p>
        <div className="grid grid-cols-2 gap-2">
          <KeepChoice
            label="After"
            hint="Finished edit"
            selected={keepEnhanced}
            src={selectedPhotos[0]?.enhanced || keepable[0]?.enhanced}
            onClick={() => setKeepEnhanced((value) => !value)}
          />
          <KeepChoice
            label="Before"
            hint="Original"
            selected={keepOriginal}
            src={selectedPhotos[0]?.url || keepable[0]?.url}
            onClick={() => setKeepOriginal((value) => !value)}
          />
        </div>
        <p className="mt-3 text-xs text-muted-foreground">
          After is enough to keep editing later. Keep Before only if you still want the original.
        </p>
        {error ? <p className="mt-3 text-sm text-destructive">{error}</p> : null}
      </div>

      <SheetFooter className="border-t border-border">
        <button
          type="button"
          disabled={saving || toSave.length === 0}
          onClick={() => void onSave()}
          className={cn(
            "inline-flex min-h-[64px] w-full touch-manipulation items-center justify-center gap-3 rounded-[12px] px-8 py-5 text-base font-semibold",
            "bg-primary text-primary-foreground transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
          )}
        >
          <Warehouse className="h-5 w-5" />
          {saving ? "Saving…" : toSave.length <= 1 ? "Save photo" : `Save ${toSave.length} photos`}
        </button>
      </SheetFooter>
    </SheetContent>
  );
}

function KeepChoice({
  label,
  hint,
  selected,
  src,
  onClick,
}: {
  label: string;
  hint: string;
  selected: boolean;
  src?: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      className={cn(
        "overflow-hidden rounded-[12px] border-2 text-left",
        selected ? "border-foreground" : "border-border"
      )}
    >
      <div className="aspect-[4/3] bg-muted">
        {src ? (
          <img src={getHistoryListThumbnailUrl(src)} alt="" className="h-full w-full object-cover" />
        ) : null}
      </div>
      <div className="flex items-center justify-between gap-2 px-3 py-2">
        <div>
          <p className="text-sm font-semibold text-foreground">{label}</p>
          <p className="text-xs text-muted-foreground">{hint}</p>
        </div>
        <span
          className={cn(
            "h-5 w-5 rounded-full border",
            selected ? "border-foreground bg-foreground" : "border-border bg-background"
          )}
          aria-hidden
        />
      </div>
    </button>
  );
}
