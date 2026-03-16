"use client";

import Link from "next/link";
import { ResultsSection } from "@/components/results-section";
import {
  getLightingDisplayLabel,
  TURO_BACKGROUND_OPTIONS,
} from "@/lib/create-options";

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
    analysis?: {
      carLabel?: string | null;
      shotType?: string | null;
      viewAngle?: string | null;
      photoType?: string | null;
    } | null;
    set_context?: {
      canonical_analysis?: { carLabel?: string | null } | null;
      resolved_scene?: {
        background?: string | null;
        lighting?: string | null;
      } | null;
    } | null;
  }>;
};

function getLocationLabel(preset: string | null, resolvedFromInputs?: string | null): string {
  const toUse = preset && preset !== "auto" ? preset : resolvedFromInputs;
  if (!toUse || toUse === "auto") return "Pick for me";
  const opt = TURO_BACKGROUND_OPTIONS.find((o) => o.id === toUse);
  return opt?.label ?? toUse;
}

export function PublicResultsView({ set }: { set: PhotoSet }) {
  const photos = set.original_urls.map((url, i) => ({
    url,
    enhanced: set.photos_json?.[i]?.enhanced_url ?? set.enhanced_urls?.[i] ?? undefined,
    analysis: set.photos_json?.[i]?.analysis
      ? {
          viewAngle: set.photos_json[i]?.analysis?.viewAngle ?? undefined,
          shotType: set.photos_json[i]?.analysis?.shotType ?? undefined,
          photoType: set.photos_json[i]?.analysis?.photoType ?? undefined,
        }
      : undefined,
  }));

  const resolvedScene = set.photos_json?.find((photo) => photo.set_context?.resolved_scene)?.set_context?.resolved_scene;
  const resolvedBackground = resolvedScene?.background ?? set.photos_json?.[0]?.inputs?.background;
  const lightingId = resolvedScene?.lighting ?? set.photos_json?.[0]?.inputs?.lighting;
  const locationLabel = getLocationLabel(set.background_preset, resolvedBackground);
  const lightingLabel = getLightingDisplayLabel(lightingId);

  const enhancedPhotos = photos.filter((p) => p.enhanced);
  if (enhancedPhotos.length === 0) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-4 px-4 py-12 text-center">
        <p className="text-sm text-muted-foreground">This session has no improved photos.</p>
        <Link
          href="/"
          className="text-sm font-medium text-primary hover:underline"
        >
          Go to Shoturo
        </Link>
      </div>
    );
  }

  return (
    <div className="flex flex-1 flex-col min-h-0 overflow-hidden p-0">
      <ResultsSection
        photos={photos}
        processingIndices={[]}
        processing={false}
        processingStartTime={null}
        onStop={() => {}}
        onDownload={() => {}}
        downloading={false}
        locationLabel={locationLabel}
        lightingLabel={lightingLabel}
        hideDownloadButton
      />
      <div className="flex-shrink-0 pt-4 border-t border-border">
        <Link
          href="/pricing"
          className="block w-full text-center rounded-[12px] border border-border bg-muted/50 px-8 py-4 text-sm font-medium hover:bg-muted transition-colors"
        >
          Choose a package to create your own enhanced car photos
        </Link>
      </div>
    </div>
  );
}
