"use client";

import { useEffect, useCallback, useState } from "react";
import { useRouter } from "next/navigation";
import { useUser } from "@clerk/nextjs";
import { ResultsSection } from "@/components/results-section";
import { useToolHeader } from "@/contexts/tool-header-context";
import {
  TURO_BACKGROUND_OPTIONS,
  TURO_LIGHTING_OPTIONS,
} from "@/lib/create-options";
const TURO_SHOT_IDS = [
  "front_3_4", "rear_3_4", "front", "passengerside", "rear", "driverside",
  "fromfrontdoor", "frontseats", "dashboardbackseat", "dashboardcloseup",
  "backseats", "trunk", "hero1", "hero2", "hero3", "hero4", "hero5",
];

type PhotoSet = {
  id: string;
  title: string | null;
  original_urls: string[];
  enhanced_urls: string[] | null;
  background_preset: string | null;
  photos_json?: Array<{
    shot_id?: string;
    inputs?: { background?: string; lighting?: string };
    analysis?: {
      carLabel?: string | null;
      shotType?: string | null;
      viewAngle?: string | null;
      photoType?: string | null;
    } | null;
    set_context?: {
      canonical_analysis?: {
        carLabel?: string | null;
      } | null;
    } | null;
  }>;
};

function sanitizeDownloadName(value: string | undefined, fallback: string) {
  const clean = (value ?? "")
    .replace(/[<>:"/\\|?*\u0000-\u001f]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  return clean || fallback;
}

function getLocationLabel(preset: string | null): string {
  if (!preset || preset === "auto") return "Pick for me";
  const opt = TURO_BACKGROUND_OPTIONS.find((o) => o.id === preset);
  return opt?.label ?? preset;
}

function getLightingLabel(lightingId: string | undefined): string {
  if (!lightingId || lightingId === "auto") return "Pick for me";
  const opt = TURO_LIGHTING_OPTIONS.find((o) => o.id === lightingId);
  return opt?.label ?? lightingId;
}

export function SessionResultsView({ set }: { set: PhotoSet }) {
  const router = useRouter();
  const { user } = useUser();
  const toolHeader = useToolHeader();
  const [downloading, setDownloading] = useState(false);

  const photos = set.original_urls.map((url, i) => ({
    url,
    enhanced: set.enhanced_urls?.[i] ?? undefined,
    analysis: set.photos_json?.[i]?.analysis
      ? {
          viewAngle: set.photos_json[i]?.analysis?.viewAngle ?? undefined,
          shotType: set.photos_json[i]?.analysis?.shotType ?? undefined,
          photoType: set.photos_json[i]?.analysis?.photoType ?? undefined,
        }
      : undefined,
  }));

  const locationLabel = getLocationLabel(set.background_preset);
  const lightingId = set.photos_json?.[0]?.inputs?.lighting;
  const lightingLabel = getLightingLabel(lightingId);

  const filePrefix = (() => {
    const first = user?.firstName?.trim() ?? "";
    const last = user?.lastName?.trim() ?? "";
    const email = user?.emailAddresses?.[0]?.emailAddress ?? "";
    if (first && last) return `${first[0]}${last}`.toLowerCase().replace(/[^a-z0-9]/g, "");
    if (first) return first.slice(0, 2).toLowerCase().replace(/[^a-z0-9]/g, "");
    if (email) {
      const local = email.split("@")[0] ?? "";
      return local.slice(0, 2).toLowerCase().replace(/[^a-z0-9]/g, "") || "session";
    }
    return "session";
  })();
  const archiveBaseName =
    sanitizeDownloadName(
      set.photos_json?.[0]?.set_context?.canonical_analysis?.carLabel ??
        set.photos_json?.find((photo) => photo.analysis?.carLabel)?.analysis?.carLabel ??
        set.title ??
        undefined,
      "TurPhoto Export"
    );

  const onDownload = useCallback(async () => {
    const enhanced = photos.filter((p) => p.enhanced);
    if (!enhanced.length) return;
    setDownloading(true);
    try {
      if (enhanced.length > 1) {
        const res = await fetch("/api/export-turo", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            archiveName: `${archiveBaseName}.zip`,
            images: photos
              .map((p, i) => ({ photo: p, index: i }))
              .filter(({ photo }) => photo.enhanced)
              .map(({ photo, index }) => {
                const shotId = set.photos_json?.[index]?.shot_id ?? TURO_SHOT_IDS[Math.min(index, TURO_SHOT_IDS.length - 1)];
                return {
                  imageUrl: photo.enhanced,
                  fileName: `${filePrefix}_${shotId}.jpg`,
                };
              }),
          }),
        });
        if (!res.ok) throw new Error("Failed to export ZIP");
        const blob = await res.blob();
        const a = document.createElement("a");
        a.href = URL.createObjectURL(blob);
        a.download = `${archiveBaseName}.zip`;
        a.click();
        URL.revokeObjectURL(a.href);
        return;
      }

      for (let i = 0; i < photos.length; i++) {
        const p = photos[i];
        if (!p.enhanced) continue;
        const url = p.enhanced;
        const shotId = TURO_SHOT_IDS[Math.min(i, TURO_SHOT_IDS.length - 1)];
        const fileName = `${filePrefix}_${shotId}.jpg`;
        const res = await fetch("/api/export-turo", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ imageUrl: url, fileName }),
        });
        if (!res.ok) {
          const a = document.createElement("a");
          a.href = url;
          a.download = fileName;
          a.click();
          continue;
        }
        const blob = await res.blob();
        const a = document.createElement("a");
        a.href = URL.createObjectURL(blob);
        a.download = fileName;
        a.click();
        URL.revokeObjectURL(a.href);
      }
    } finally {
      setDownloading(false);
    }
  }, [archiveBaseName, filePrefix, photos, set.photos_json]);

  useEffect(() => {
    const setState = toolHeader?.setHeaderState;
    if (!setState) return;
    setState({
      type: "results",
      title: archiveBaseName,
      onClose: () => router.push("/history"),
      onShare: async () => {
        const url = typeof window !== "undefined" ? window.location.href : "";
        const enhanced = photos.find((p) => p.enhanced)?.enhanced;
        if (typeof navigator !== "undefined" && navigator.share) {
          try {
            if (enhanced) {
              const res = await fetch(enhanced);
              const blob = await res.blob();
              const file = new File([blob], "turphoto-enhanced.jpg", { type: blob.type });
              await navigator.share({
                title: "TurPhoto",
                text: "Check out my enhanced car photos!",
                files: [file],
              });
            } else {
              await navigator.share({
                title: "TurPhoto",
                text: "Check out my enhanced car photos!",
                url,
              });
            }
          } catch (err) {
            if ((err as Error).name !== "AbortError" && navigator.clipboard) {
              await navigator.clipboard.writeText(url);
            }
          }
        } else if (typeof navigator !== "undefined" && navigator.clipboard) {
          await navigator.clipboard.writeText(url);
        }
      },
    });
    return () => setState({ type: "default" });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- photos from set is stable; setHeaderState identity causes loop
  }, [set.id]);

  if (photos.filter((p) => p.enhanced).length === 0) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-4 px-4 py-12 text-center">
        <p className="text-sm text-muted-foreground">This session has no improved photos yet.</p>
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

  return (
    <div className="flex flex-1 flex-col min-h-0 overflow-hidden px-4 sm:px-6 py-4">
      <ResultsSection
        photos={photos}
        processingIndices={[]}
        processing={false}
        processingStartTime={null}
        onStop={() => {}}
        onDownload={onDownload}
        downloading={downloading}
        locationLabel={locationLabel}
        lightingLabel={lightingLabel}
      />
    </div>
  );
}
