"use client";

import { useState, useEffect, useMemo } from "react";
import { ArrowLeft } from "lucide-react";
import { cn } from "@/lib/utils";
import { Dialog, DialogContent } from "@/components/ui/dialog";

import { useMediaQuery } from "@/lib/use-media-query";
import type { PhotoAnalysis } from "@/lib/photo-analysis";

type GuidePhoto = { url: string; analysis?: PhotoAnalysis };

const EXTERIOR_SHOTS = [
  { id: "front_3_4", label: "Front 3/4 angle" },
  { id: "rear_3_4", label: "Rear 3/4 angle" },
  { id: "front", label: "Front" },
  { id: "rear", label: "Rear" },
  { id: "passengerside", label: "Passenger's side" },
  { id: "driverside", label: "Driver's side" },
] as const;

const INTERIOR_SHOTS = [
  { id: "fromfrontdoor", label: "View from front door" },
  { id: "frontseats", label: "Front seats" },
  { id: "backseats", label: "Back seats, from front side" },
  { id: "dashboardbackseat", label: "Dashboard, from mid-backseat" },
  { id: "dashboardcloseup", label: "Dashboard, close-up" },
  { id: "trunk", label: "Trunk" },
] as const;

function assignPhotosToSlots(
  photos: GuidePhoto[],
  slotSpecs: readonly { id: string; match: (a: PhotoAnalysis) => boolean }[]
): Map<string, string> {
  const assigned = new Map<string, string>();
  const used = new Set<number>();

  for (const slot of slotSpecs) {
    for (let i = 0; i < photos.length; i++) {
      if (used.has(i)) continue;
      const a = photos[i]?.analysis;
      if (!a || !slot.match(a)) continue;
      assigned.set(slot.id, photos[i]!.url);
      used.add(i);
      break;
    }
  }
  return assigned;
}

function fillEmptySlotsWithRemainingPhotos(
  photos: GuidePhoto[],
  exteriorUrls: Map<string, string>,
  interiorUrls: Map<string, string>
): { exterior: Map<string, string>; interior: Map<string, string> } {
  const usedUrls = new Set([
    ...exteriorUrls.values(),
    ...interiorUrls.values(),
  ]);
  const unassigned = photos.filter((p) => !usedUrls.has(p.url));
  if (unassigned.length === 0) return { exterior: exteriorUrls, interior: interiorUrls };

  const ext = new Map(exteriorUrls);
  const int = new Map(interiorUrls);
  const exteriorIds = EXTERIOR_SHOTS.map((s) => s.id);
  const interiorIds = INTERIOR_SHOTS.map((s) => s.id);
  const emptyExt = exteriorIds.filter((id) => !ext.has(id));
  const emptyInt = interiorIds.filter((id) => !int.has(id));
  const emptySlots = [...emptyExt, ...emptyInt];

  let idx = 0;
  for (const photo of unassigned) {
    if (idx >= emptySlots.length) break;
    const slotId = emptySlots[idx];
    if ((exteriorIds as readonly string[]).includes(slotId)) {
      ext.set(slotId, photo.url);
    } else {
      int.set(slotId, photo.url);
    }
    idx += 1;
  }
  return { exterior: ext, interior: int };
}

const EXTERIOR_MATCHES = [
  { id: "front_3_4", match: (a: PhotoAnalysis) => a.viewAngle === "front_three_quarter" && a.photoType === "exterior" },
  { id: "rear_3_4", match: (a: PhotoAnalysis) => a.viewAngle === "rear_three_quarter" && a.photoType === "exterior" },
  { id: "front", match: (a: PhotoAnalysis) => a.viewAngle === "front" && a.photoType === "exterior" },
  { id: "rear", match: (a: PhotoAnalysis) => a.viewAngle === "rear" && a.photoType === "exterior" },
  { id: "passengerside", match: (a: PhotoAnalysis) => a.viewAngle === "side" && a.photoType === "exterior" },
  { id: "driverside", match: (a: PhotoAnalysis) => a.viewAngle === "side" && a.photoType === "exterior" },
];

const INTERIOR_MATCHES = [
  { id: "fromfrontdoor", match: (a: PhotoAnalysis) => a.photoType === "interior" },
  { id: "frontseats", match: (a: PhotoAnalysis) => a.photoType === "seats" },
  { id: "backseats", match: (a: PhotoAnalysis) => a.photoType === "seats" },
  { id: "dashboardbackseat", match: (a: PhotoAnalysis) => a.photoType === "dashboard" },
  { id: "dashboardcloseup", match: (a: PhotoAnalysis) => a.photoType === "dashboard" },
  { id: "trunk", match: (a: PhotoAnalysis) => a.photoType === "trunk" },
];

function GuideContent({ photos }: { photos: GuidePhoto[] }) {
  const { exteriorUrls, interiorUrls } = useMemo(() => {
    const list = Array.isArray(photos) ? photos : [];
    const ext = assignPhotosToSlots(list, EXTERIOR_MATCHES);
    const int = assignPhotosToSlots(list, INTERIOR_MATCHES);
    const result = fillEmptySlotsWithRemainingPhotos(list, ext, int);
    return {
      exteriorUrls: result.exterior ?? new Map<string, string>(),
      interiorUrls: result.interior ?? new Map<string, string>(),
    };
  }, [photos]);

  return (
    <div className="flex flex-col gap-4 text-left">
      <p className="text-sm text-muted-foreground">
        Turo requires at least 12 photos. You can add extras if you like. Your uploaded photos appear in the matching slots—empty slots show what you still need.
      </p>
      <div
        className="grid grid-cols-2"
        style={{
          rowGap: "calc(var(--spacing) * 5)",
          columnGap: "calc(var(--spacing) * 5)",
        }}
      >
        <p className="text-xs font-medium text-muted-foreground text-left">Exterior</p>
        <p className="text-xs font-medium text-muted-foreground text-left">Interior</p>
        {EXTERIOR_SHOTS.map((_, i) => [
          <div
            key={`ext-${i}`}
            className="flex flex-col"
            style={{ gap: "calc(var(--spacing) * 1)" }}
          >
              <div className="rounded-[12px] border border-border bg-muted/30 aspect-[4/3] overflow-hidden flex items-center justify-center text-muted-foreground">
                {exteriorUrls.get(EXTERIOR_SHOTS[i]!.id) ? (
                  <img
                    src={exteriorUrls.get(EXTERIOR_SHOTS[i]!.id)!}
                    alt={EXTERIOR_SHOTS[i]!.label}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <img
                    src={`/photo-guide/${EXTERIOR_SHOTS[i]!.id}.png`}
                    alt={EXTERIOR_SHOTS[i]!.label}
                    className="w-full h-full object-cover opacity-35"
                  />
                )}
              </div>
              <p className="text-xs font-medium text-foreground text-center min-h-[2rem]">
                {EXTERIOR_SHOTS[i]!.label}
              </p>
            </div>,
          <div
            key={`int-${i}`}
            className="flex flex-col"
            style={{ gap: "calc(var(--spacing) * 1)" }}
          >
              <div className="rounded-[12px] border border-border bg-muted/30 aspect-[4/3] overflow-hidden flex items-center justify-center text-muted-foreground">
                {interiorUrls.get(INTERIOR_SHOTS[i]!.id) ? (
                  <img
                    src={interiorUrls.get(INTERIOR_SHOTS[i]!.id)!}
                    alt={INTERIOR_SHOTS[i]!.label}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <img
                    src={`/photo-guide/${INTERIOR_SHOTS[i]!.id}.png`}
                    alt={INTERIOR_SHOTS[i]!.label}
                    className="w-full h-full object-cover opacity-35"
                  />
                )}
              </div>
              <p className="text-xs font-medium text-foreground text-center min-h-[2rem]">
                {INTERIOR_SHOTS[i]!.label}
              </p>
            </div>,
        ])}
      </div>
    </div>
  );
}

export function PhotoGuideTrigger({
  photos,
  className,
}: {
  photos: { url: string; analysis?: PhotoAnalysis }[];
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const [closing, setClosing] = useState(false);
  const isDesktop = useMediaQuery("(min-width: 768px)");

  const handleBack = () => {
    if (isDesktop) {
      setOpen(false);
    } else {
      setClosing(true);
    }
  };

  const handleAnimationEnd = () => {
    if (closing) {
      setOpen(false);
      setClosing(false);
    }
  };

  useEffect(() => {
    if (open && !isDesktop) {
      document.body.style.overflow = "hidden";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [open, isDesktop]);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={cn(
          "text-left text-[12px] text-primary hover:text-primary/90 underline underline-offset-2",
          className
        )}
      >
        View photo guide
      </button>

      {isDesktop ? (
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
            <h2 className="text-base font-semibold -mt-1">Photo guide</h2>
            <GuideContent photos={photos} />
          </DialogContent>
        </Dialog>
      ) : (
        open && (
          <div
            className={cn(
              "fixed inset-0 z-50 flex flex-col bg-background",
              closing ? "picker-slide-out-right" : "picker-slide-in-right"
            )}
            onAnimationEnd={handleAnimationEnd}
          >
            <header className="flex shrink-0 items-center gap-3 border-b border-border px-4 py-3">
              <button
                type="button"
                onClick={handleBack}
                className="-ml-1 flex h-10 w-10 items-center justify-center rounded-[12px] hover:bg-muted"
                aria-label="Back"
              >
                <ArrowLeft className="h-5 w-5" />
              </button>
              <h2 className="text-base font-semibold">Photo guide</h2>
            </header>
            <div className="flex-1 min-h-0 overflow-y-auto p-4">
              <GuideContent photos={photos} />
            </div>
          </div>
        )
      )}
    </>
  );
}
