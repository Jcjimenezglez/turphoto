"use client";

import { useState, useEffect, useMemo } from "react";
import { ChevronLeft } from "lucide-react";
import { cn } from "@/lib/utils";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { useMediaQuery } from "@/lib/use-media-query";
import type { PhotoAnalysis } from "@/lib/photo-analysis";
import { TURO_REQUIRED_SHOTS } from "@/lib/turo-shots";

type GuidePhoto = { url: string; analysis?: PhotoAnalysis };

const EXTERIOR_SHOTS = TURO_REQUIRED_SHOTS.filter((shot) => shot.group === "exterior");
const INTERIOR_SHOTS = TURO_REQUIRED_SHOTS.filter((shot) => shot.group === "interior");

function matchesShotId(analysis: PhotoAnalysis, slotId: string) {
  switch (slotId) {
    case "front_3_4":
      return analysis.shotType === "front_3_4" || (analysis.photoType === "exterior" && analysis.viewAngle === "front_three_quarter");
    case "rear_3_4":
      return analysis.shotType === "rear_3_4" || (analysis.photoType === "exterior" && analysis.viewAngle === "rear_three_quarter");
    case "front":
      return analysis.shotType === "front" || (analysis.photoType === "exterior" && analysis.viewAngle === "front");
    case "rear":
      return analysis.shotType === "rear" || (analysis.photoType === "exterior" && analysis.viewAngle === "rear");
    case "passengerside":
      return analysis.shotType === "passenger_side";
    case "driverside":
      return analysis.shotType === "driver_side";
    case "fromfrontdoor":
      return analysis.shotType === "view_from_front_door" || analysis.photoType === "interior";
    case "frontseats":
      return analysis.shotType === "front_seats";
    case "backseats":
      return analysis.shotType === "back_seats_from_front_side";
    case "dashboardbackseat":
      return analysis.shotType === "dashboard_mid_backseat";
    case "dashboardcloseup":
      return analysis.shotType === "dashboard_closeup";
    case "trunk":
      return analysis.shotType === "trunk" || analysis.photoType === "trunk";
    default:
      return false;
  }
}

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

const EXTERIOR_MATCHES = EXTERIOR_SHOTS.map((shot) => ({
  id: shot.id,
  match: (analysis: PhotoAnalysis) => matchesShotId(analysis, shot.id),
}));

const INTERIOR_MATCHES = INTERIOR_SHOTS.map((shot) => ({
  id: shot.id,
  match: (analysis: PhotoAnalysis) => matchesShotId(analysis, shot.id),
}));

const GUIDE_IMAGE_SRC_BY_SLOT_ID: Record<string, string> = {
  front_3_4: "/photo-guide/front_3_4.png",
  rear_3_4: "/photo-guide/rear_3_4.png",
  front: "/photo-guide/front.png",
  driverside: "/photo-guide/driverside.png",
  rear: "/photo-guide/rear.png",
  passengerside: "/photo-guide/passengerside.png",
  fromfrontdoor: "/photo-guide/fromfrontdoor.png",
  frontseats: "/photo-guide/frontseats.png",
  dashboardbackseat: "/photo-guide/dashboardbackseat.png",
  dashboardcloseup: "/photo-guide/dashboardcloseup.png",
  backseats: "/photo-guide/backseats.png",
  trunk: "/photo-guide/trunk.png",
};

function getGuideImageSrc(slotId: string) {
  return GUIDE_IMAGE_SRC_BY_SLOT_ID[slotId] ?? `/photo-guide/${slotId}.png`;
}

function GuideContent({ photos }: { photos: GuidePhoto[] }) {
  const { exteriorUrls, interiorUrls } = useMemo(() => {
    const list = Array.isArray(photos) ? photos : [];
    const allAnalyzed = list.length === 0 || list.every((p) => p.analysis != null);
    if (!allAnalyzed) {
      return { exteriorUrls: new Map<string, string>(), interiorUrls: new Map<string, string>() };
    }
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
        These are the ideal photos to have for each car. Your uploaded photos appear in the matching slots, and empty slots show the shots you still need.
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
                    src={getGuideImageSrc(EXTERIOR_SHOTS[i]!.id)}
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
                    src={getGuideImageSrc(INTERIOR_SHOTS[i]!.id)}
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
                className="-ml-1 flex min-w-[36px] min-h-[36px] items-center justify-center rounded-[12px] hover:bg-muted touch-manipulation"
                aria-label="Back"
              >
                <ChevronLeft className="h-5 w-5 text-muted-foreground" />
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
