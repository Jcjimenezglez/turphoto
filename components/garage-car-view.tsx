"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Pencil, Warehouse } from "lucide-react";
import { ContinueEditSheet } from "@/components/continue-edit-sheet";
import { Input } from "@/components/ui/input";
import { useAddPhotos } from "@/contexts/add-photos-context";
import {
  listContinueEditPhotosFromGarage,
  type ContinueEditInput,
} from "@/lib/continue-edit";
import { getHistoryListThumbnailUrl, getResultsScreenPreviewUrl } from "@/lib/photo-display-url";
import { cn } from "@/lib/utils";

type GaragePhoto = {
  id: string;
  original_url: string | null;
  enhanced_url: string | null;
  shot_id: string | null;
  analysis: unknown;
  sort_index: number;
};

type GarageCar = {
  id: string;
  title: string;
  make: string | null;
  model: string | null;
  year: number | null;
  listing_url: string | null;
};

export function GarageCarView({ id }: { id: string }) {
  const router = useRouter();
  const addPhotos = useAddPhotos();
  const [car, setCar] = useState<GarageCar | null>(null);
  const [photos, setPhotos] = useState<GaragePhoto[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [listingUrl, setListingUrl] = useState("");
  const [listingSaving, setListingSaving] = useState(false);
  const [listingMessage, setListingMessage] = useState<string | null>(null);
  const [continueOpen, setContinueOpen] = useState(false);
  const [continueIndex, setContinueIndex] = useState(0);

  const [deleting, setDeleting] = useState(false);

  const fetchCar = useCallback(async () => {
    const res = await fetch(`/api/garage/${id}`, { cache: "no-store" });
    if (!res.ok) {
      setError(true);
      setLoading(false);
      return;
    }
    const data = await res.json();
    setCar(data.car);
    setPhotos(data.photos ?? []);
    setListingUrl(data.car?.listing_url ?? "");
    setLoading(false);
  }, [id]);

  useEffect(() => {
    void fetchCar();
  }, [fetchCar]);

  const continuePhotos = useMemo(
    () =>
      listContinueEditPhotosFromGarage(
        photos.map((photo) => ({
          originalUrl: photo.original_url,
          enhancedUrl: photo.enhanced_url,
          shotId: photo.shot_id,
          analysis: photo.analysis,
        }))
      ),
    [photos]
  );

  const handleContinueEdit = useCallback(
    (inputs: ContinueEditInput[]) => {
      if (!inputs.length) return;
      addPhotos?.queueContinueEdit(inputs, "garage");
      router.push("/home");
    },
    [addPhotos, router]
  );

  const saveListingUrl = useCallback(async () => {
    if (!car) return;
    setListingSaving(true);
    setListingMessage(null);
    try {
      const res = await fetch(`/api/garage/${car.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ listingUrl: listingUrl.trim() || null }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Could not save listing URL");
      setCar(data.car);
      setListingUrl(data.car?.listing_url ?? "");
      setListingMessage(data.car?.listing_url ? "Listing URL saved" : "Listing URL removed");
    } catch (err) {
      setListingMessage(err instanceof Error ? err.message : "Could not save listing URL");
    } finally {
      setListingSaving(false);
    }
  }, [car, listingUrl]);

  const removeCar = useCallback(async () => {
    if (!car || deleting) return;
    const confirmed = window.confirm("Remove this car from Garage? Kept photos will be deleted. History is unchanged.");
    if (!confirmed) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/garage/${car.id}`, { method: "DELETE" });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Could not remove car");
      router.push("/garage");
    } catch (err) {
      setListingMessage(err instanceof Error ? err.message : "Could not remove car");
      setDeleting(false);
    }
  }, [car, deleting, router]);

  if (error) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-4 px-4 py-12 text-center">
        <p className="text-sm text-muted-foreground">Could not load this car.</p>
        <button
          type="button"
          onClick={() => router.push("/garage")}
          className="text-sm font-medium text-primary hover:underline"
        >
          Back to Garage
        </button>
      </div>
    );
  }

  if (loading && !car) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-4 px-4 py-12">
        <div className="h-10 w-10 animate-spin rounded-full border-2 border-primary border-t-transparent" />
        <p className="text-sm text-muted-foreground">Loading...</p>
      </div>
    );
  }

  if (!car) return null;

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="shrink-0 border-b border-border/60 px-4 py-3 sm:px-6">
        <button
          type="button"
          onClick={() => router.push("/garage")}
          className="mb-1 text-xs font-medium text-muted-foreground hover:text-foreground"
        >
          Garage
        </button>
        <h1 className="text-lg font-semibold text-foreground">{car.title}</h1>
        <p className="mt-0.5 text-sm text-muted-foreground">
          {photos.length} {photos.length === 1 ? "photo" : "photos"} kept with this car
        </p>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto scrollbar-hide">
        <div className="space-y-5 px-4 py-4 sm:px-6">
          <form
            className="space-y-2"
            onSubmit={(event) => {
              event.preventDefault();
              void saveListingUrl();
            }}
          >
            <label htmlFor="car-listing-url" className="block text-sm font-medium text-foreground">
              Listing URL
            </label>
            <Input
              id="car-listing-url"
              type="url"
              inputMode="url"
              placeholder="https://turo.com/..."
              value={listingUrl}
              onChange={(event) => setListingUrl(event.target.value)}
              className="h-11 text-base"
            />
            <div className="flex items-center gap-3">
              <button
                type="submit"
                disabled={listingSaving}
                className="inline-flex min-h-[44px] items-center rounded-[12px] border border-border bg-background px-4 text-sm font-medium hover:bg-muted disabled:opacity-50"
              >
                {listingSaving ? "Saving…" : "Save URL"}
              </button>
              {listingMessage ? (
                <p className="text-xs text-muted-foreground">{listingMessage}</p>
              ) : (
                <p className="text-xs text-muted-foreground">
                  Where this car is published. We do not post it for you.
                </p>
              )}
            </div>
          </form>

          {photos.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-3 py-12 text-center">
              <Warehouse className="h-10 w-10 text-muted-foreground" />
              <p className="text-sm text-muted-foreground">No photos saved to this car yet.</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {photos.map((photo, index) => {
                const src = photo.enhanced_url || photo.original_url;
                if (!src) return null;
                return (
                  <button
                    key={photo.id}
                    type="button"
                    onClick={() => {
                      setContinueIndex(index);
                      setContinueOpen(true);
                    }}
                    className="group overflow-hidden rounded-xl bg-muted text-left ring-1 ring-border/30"
                  >
                    <img
                      src={getResultsScreenPreviewUrl(src, { width: 900, quality: 82 }) || getHistoryListThumbnailUrl(src)}
                      alt=""
                      className="aspect-[4/3] w-full object-cover"
                    />
                    <p className="px-2 py-2 text-xs font-medium text-foreground">Keep editing</p>
                  </button>
                );
              })}
            </div>
          )}

          <button
            type="button"
            onClick={() => void removeCar()}
            disabled={deleting}
            className="text-sm text-muted-foreground underline-offset-4 hover:text-destructive hover:underline disabled:opacity-50"
          >
            {deleting ? "Removing…" : "Remove from Garage"}
          </button>
        </div>
      </div>

      {continuePhotos.length > 0 ? (
        <div className="shrink-0 border-t border-border bg-background p-4">
          <button
            type="button"
            onClick={() => {
              setContinueIndex(0);
              setContinueOpen(true);
            }}
            className={cn(
              "inline-flex min-h-[64px] w-full touch-manipulation items-center justify-center gap-3 rounded-[12px] px-8 py-5 text-base font-semibold",
              "border border-border bg-background text-foreground hover:bg-muted"
            )}
          >
            <Pencil className="h-5 w-5" />
            Keep editing
          </button>
        </div>
      ) : null}

      <ContinueEditSheet
        open={continueOpen}
        onOpenChange={setContinueOpen}
        photos={continuePhotos}
        defaultPhotoIndex={continueIndex}
        onConfirm={handleContinueEdit}
      />
    </div>
  );
}
