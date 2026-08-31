"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ResultsSection } from "@/components/results-section";
import { useToolHeader } from "@/contexts/tool-header-context";
import { garagePhotosToResults } from "@/lib/garage";
import { getResizePreset, type ResizePresetId } from "@/lib/resize-presets";
import { getTuroExportShotName } from "@/lib/turo-shots";

type GaragePhoto = {
  original_url?: string | null;
  enhanced_url?: string | null;
  source_original_url?: string | null;
  source_enhanced_url?: string | null;
  shot_id?: string | null;
};

export function GarageCarResultsView({
  title,
  photos: garagePhotos,
}: {
  title: string;
  photos: GaragePhoto[];
}) {
  const router = useRouter();
  const toolHeader = useToolHeader();
  const [downloading, setDownloading] = useState(false);
  const photos = useMemo(() => garagePhotosToResults(garagePhotos), [garagePhotos]);
  const displayTitle = title.trim() || "Untitled";
  const close = useCallback(() => router.push("/garage"), [router]);

  const onDownload = useCallback(async (resizePresetId?: ResizePresetId) => {
    setDownloading(true);
    try {
      const preset = getResizePreset(resizePresetId ?? "turo");
      const resizePayload =
        preset.width && preset.height
          ? { width: preset.width, height: preset.height, fit: preset.fit }
          : {};
      for (let i = 0; i < photos.length; i++) {
        const photo = photos[i];
        const url = photo.enhanced || photo.url;
        if (!url) continue;
        const exportName = getTuroExportShotName(photo.shotId ?? "hero1");
        const fileName = `${displayTitle.replace(/\s+/g, "_")}_${exportName}.jpg`;
        const res = await fetch("/api/export-turo", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ imageUrl: url, fileName, ...resizePayload }),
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
  }, [displayTitle, photos]);

  useEffect(() => {
    const setState = toolHeader?.setHeaderState;
    if (!setState) return;
    setState({
      type: "results",
      title: displayTitle,
      onDownload: (preset) => {
        void onDownload(preset);
      },
      downloadDisabled: downloading,
    });
    return () => setState({ type: "default" });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- setHeaderState identity causes loop
  }, [displayTitle, downloading, onDownload]);

  if (photos.length === 0) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-4 px-4 py-12 text-center">
        <p className="text-sm text-muted-foreground">This car has no photos yet.</p>
        <button type="button" onClick={close} className="text-sm font-medium text-primary hover:underline">
          Back to Garage
        </button>
      </div>
    );
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-hidden p-0">
      <ResultsSection
        photos={photos}
        processingIndices={[]}
        processing={false}
        processingStartTime={null}
        onStop={() => {}}
        onDownload={onDownload}
        downloading={downloading}
        locationLabel="—"
        lightingLabel="—"
        title={displayTitle}
        onClose={close}
      />
    </div>
  );
}
