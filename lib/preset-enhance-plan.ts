import { resolveEnhanceShotKind, type EnhanceShotKind, type PhotoAnalysis } from "@/lib/photo-analysis";

export type PresetEnhancePlan = {
  shotKind: EnhanceShotKind;
  /** The chosen location replaces the background (confirmed exterior / trunk only). */
  locationSwap: boolean;
  /** Attach the location preview image (never for interiors or unknown shots). */
  attachLocationPreview: boolean;
  /** Interiors: never send a location scene text to the prompt. */
  includeLocationScene: boolean;
};

/**
 * Pure routing for submitEnhanceJob. `ownAnalysis` must be the photo's OWN vision analysis,
 * never the batch-merged one: composition must not come from another photo in the batch.
 */
export function planPresetEnhance(options: {
  ownAnalysis: PhotoAnalysis | null | undefined;
  keepSameBackground: boolean;
  hasLocationPreview: boolean;
}): PresetEnhancePlan {
  const shotKind = resolveEnhanceShotKind(options.ownAnalysis);
  const locationSwap = !options.keepSameBackground && (shotKind === "exterior" || shotKind === "trunk");
  return {
    shotKind,
    locationSwap,
    attachLocationPreview: locationSwap && options.hasLocationPreview,
    includeLocationScene: !options.keepSameBackground && shotKind !== "interior",
  };
}

/**
 * The image list sent to the edit model. The first image is ALWAYS this job's own upload (the
 * photo being edited); the only other image allowed is the location preview for exterior swaps.
 * No canonical / batch / same-session photo is ever sent, so the model cannot copy another car
 * or angle.
 */
export function buildPresetEnhanceImageUrls(ownSourceImageUrl: string, locationPreviewUrls: string[]): string[] {
  const source = ownSourceImageUrl.trim();
  if (!source) throw new Error("Missing source image for enhance job.");
  return [source, ...locationPreviewUrls.filter((url) => url && url.trim() && url.trim() !== source).slice(0, 1)];
}
