"use client";

import { useEffect, useCallback, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useUser } from "@clerk/nextjs";
import { ResultsSection } from "@/components/results-section";
import { TitleRenameDialog } from "@/components/title-rename-dialog";
import { useToolHeader } from "@/contexts/tool-header-context";
import { ShareModal } from "@/components/share-modal";
import { sessionPath } from "@/lib/session-url";
import { notifyPhotoSetsChanged } from "@/lib/photo-set-list-events";
import {
  getLightingDisplayLabel,
} from "@/lib/create-options";
import { getResolvedLocationDisplayLabel } from "@/lib/location-catalog";
import { getPreferredSetTitle } from "@/lib/photo-set-title";
import { getResizePreset, type ResizePresetId } from "@/lib/resize-presets";
import { getTuroExportShotName } from "@/lib/turo-shots";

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
    enhanced_url?: string | null;
    shot_id?: string;
    inputs?: { background?: string; lighting?: string };
    manual_identity?: {
      make?: string | null;
      model?: string | null;
      year?: number | null;
      color?: string | null;
      interiorColor?: string | null;
    } | null;
    feedback_summary?: {
      priority?: string | null;
      needsReview?: boolean | null;
      topCodes?: string[] | null;
      analysisSignals?: Array<{
        code?: string | null;
        severity?: string | null;
        message?: string | null;
      }> | null;
      qaSignals?: Array<{
        code?: string | null;
        severity?: string | null;
        message?: string | null;
      }> | null;
    } | null;
    cue_tuning_hints?: string[] | null;
    retry_instructions?: string[] | null;
    analysis?: {
      make?: string | null;
      model?: string | null;
      modelLabel?: string | null;
      yearGuess?: number | null;
      color?: string | null;
      carLabel?: string | null;
      shotType?: string | null;
      viewAngle?: string | null;
      photoType?: string | null;
      resolvedIdentity?: {
        generationCode?: string | null;
        exactYear?: number | null;
        yearRange?: [number, number] | null;
        resolutionMode?: string | null;
        needsUserConfirmation?: boolean | null;
      } | null;
    } | null;
    set_context?: {
      canonical_analysis?: {
        make?: string | null;
        model?: string | null;
        modelLabel?: string | null;
        yearGuess?: number | null;
        color?: string | null;
        carLabel?: string | null;
      } | null;
      canonical_feedback?: {
        priority?: string | null;
        needsReview?: boolean | null;
        topCodes?: string[] | null;
        analysisSignals?: Array<{
          code?: string | null;
          severity?: string | null;
          message?: string | null;
        }> | null;
      } | null;
      resolved_scene?: {
        background?: string | null;
        lighting?: string | null;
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

export function SessionResultsView({ set }: { set: PhotoSet }) {
  const router = useRouter();
  const { user } = useUser();
  const toolHeader = useToolHeader();
  const [downloading, setDownloading] = useState(false);
  const [shareModalOpen, setShareModalOpen] = useState(false);
  const [renameOpen, setRenameOpen] = useState(false);
  const [renaming, setRenaming] = useState(false);
  const preferredTitle = useMemo(() => getPreferredSetTitle(set), [set]);
  const [displayTitle, setDisplayTitle] = useState<string>(() => preferredTitle);
  const shareUrl = typeof window !== "undefined" ? `${window.location.origin}${sessionPath(set.id)}` : "";

  useEffect(() => {
    setDisplayTitle(preferredTitle);
  }, [preferredTitle]);

  const saveTitle = useCallback(
    async (nextTitle: string) => {
      setRenaming(true);
      try {
        const response = await fetch(`/api/photo-sets/${set.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ title: nextTitle }),
        });
        if (!response.ok) {
          throw new Error("Could not rename");
        }
        setDisplayTitle(nextTitle);
        notifyPhotoSetsChanged();
        setRenameOpen(false);
      } finally {
        setRenaming(false);
      }
    },
    [set.id]
  );

  const photos = set.original_urls.map((url, i) => {
    const entry = set.photos_json?.[i];
    const manual = entry?.manual_identity;
    return {
      url,
      enhanced: entry?.enhanced_url ?? set.enhanced_urls?.[i] ?? undefined,
      shotId: entry?.shot_id,
      analysis: entry?.analysis
        ? {
            viewAngle: entry.analysis.viewAngle ?? undefined,
            shotType: entry.analysis.shotType ?? undefined,
            photoType: entry.analysis.photoType ?? undefined,
          }
        : undefined,
      analysisPayload: entry?.analysis ?? undefined,
      manualIdentity:
        manual?.make && manual?.model
          ? {
              make: manual.make,
              model: manual.model,
              year: manual.year ?? null,
              color: manual.color ?? null,
              interiorColor: manual.interiorColor ?? null,
            }
          : undefined,
    };
  });

  const resolvedScene = set.photos_json?.find((photo) => photo.set_context?.resolved_scene)?.set_context?.resolved_scene;
  const resolvedBackground = resolvedScene?.background ?? set.photos_json?.[0]?.inputs?.background;
  const lightingId = resolvedScene?.lighting ?? set.photos_json?.[0]?.inputs?.lighting;
  const locationLabel = getResolvedLocationDisplayLabel(set.background_preset, resolvedBackground);
  const lightingLabel = getLightingDisplayLabel(lightingId);

  const filePrefix = (() => {
    const first = (user?.firstName ?? "").trim();
    const last = (user?.lastName ?? "").trim();
    const email = user?.emailAddresses?.[0]?.emailAddress ?? "";
    if (first && last) {
      const initial = first[0]!.toLowerCase();
      const lastClean = last.toLowerCase().replace(/[^a-z0-9]/g, "");
      return `${initial}${lastClean}` || "session";
    }
    if (first) return first.slice(0, 2).toLowerCase().replace(/[^a-z0-9]/g, "") || "session";
    if (email) {
      const local = (email.split("@")[0] ?? "").replace(/[^a-z0-9]/gi, "");
      return local.slice(0, 6).toLowerCase() || "session";
    }
    return "session";
  })();
  const archiveBaseName = sanitizeDownloadName(displayTitle, "Shoturo Export");

  const onDownload = useCallback(async (resizePresetId?: ResizePresetId) => {
    const enhanced = photos.filter((p) => p.enhanced);
    if (!enhanced.length) return;
    setDownloading(true);
    try {
      const preset = getResizePreset(resizePresetId ?? "turo");
      const resizePayload =
        preset.width && preset.height
          ? { width: preset.width, height: preset.height, fit: preset.fit }
          : {};
      if (enhanced.length > 1) {
        const res = await fetch("/api/export-turo", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            archiveName: `${archiveBaseName}.zip`,
            ...resizePayload,
            images: photos
              .map((p, i) => ({ photo: p, index: i }))
              .filter(({ photo }) => photo.enhanced)
              .map(({ photo, index }) => {
                const shotId = set.photos_json?.[index]?.shot_id ?? TURO_SHOT_IDS[Math.min(index, TURO_SHOT_IDS.length - 1)];
                const exportName = getTuroExportShotName(shotId);
                return {
                  imageUrl: photo.enhanced,
                  fileName: `${filePrefix}_${exportName}.jpg`,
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
        const exportName = getTuroExportShotName(shotId);
        const fileName = `${filePrefix}_${exportName}.jpg`;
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
  }, [archiveBaseName, filePrefix, photos, set.photos_json]);

  useEffect(() => {
    const setState = toolHeader?.setHeaderState;
    if (!setState) return;
    setState({
      type: "results",
      title: displayTitle,
      onEditTitle: () => setRenameOpen(true),
      onShare: () => setShareModalOpen(true),
      onDownload: (preset) => {
        void onDownload(preset);
      },
      downloadDisabled: downloading,
    });
    return () => setState({ type: "default" });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- photos from set is stable; setHeaderState identity causes loop
  }, [set.id, displayTitle, downloading, onDownload]);

  if (photos.filter((p) => p.enhanced).length === 0) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-4 px-4 py-12 text-center">
        <p className="text-sm text-muted-foreground">This session has no improved photos yet.</p>
        <button
          type="button"
          onClick={() => router.push("/uploads")}
          className="text-sm font-medium text-primary hover:underline"
        >
          Back to Uploads
        </button>
      </div>
    );
  }

  return (
    <>
      <div className="flex flex-1 flex-col min-h-0 overflow-hidden p-0">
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
          onShare={() => setShareModalOpen(true)}
          title={displayTitle}
          onClose={() => router.push("/uploads")}
        />
      </div>
      <ShareModal
        open={shareModalOpen}
        onOpenChange={setShareModalOpen}
        shareUrl={shareUrl || null}
      />
      <TitleRenameDialog
        open={renameOpen}
        title={displayTitle}
        onOpenChange={setRenameOpen}
        onSave={saveTitle}
        saving={renaming}
      />
    </>
  );
}
