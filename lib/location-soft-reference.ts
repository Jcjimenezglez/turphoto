import { getDetailCloseupType } from "@/lib/vehicle-detail-closeup";
import { deriveEditStrategy, type PhotoAnalysis } from "@/lib/photo-analysis";

/**
 * Attach the Pick-location preview (or softReference) as fal image 2 for exterior
 * listing env-swaps only. Through-glass interiors must stay text-only for place identity —
 * attaching an outdoor hero reference caused gpt-image-2 to invent windshield/skyline
 * cabin compositions that ignore the uploaded crop (console macros → Miami dash heroes).
 */
export function shouldAttachLocationSoftReference(options: {
  softReferenceImage?: string | null;
  analysis?: PhotoAnalysis | null;
}): boolean {
  const { softReferenceImage, analysis } = options;
  if (!softReferenceImage || !analysis) return false;
  if (analysis.photoType !== "exterior") return false;
  // Strategy gate: never soft-ref interiors/trunk/cleanup-only routes even if photoType drifts.
  if (deriveEditStrategy(analysis) !== "EXTERIOR_ENV_SWAP") return false;
  const detail = getDetailCloseupType(analysis);
  // Skip true part macros (wheel/badge/light/...). Keep refs for hero/3-4 shots even when
  // crop is tight or shotType was rewritten to exterior_detail (detail === "generic").
  if (detail && detail !== "generic") return false;
  if (analysis.shotType === "wheel_closeup") return false;
  return true;
}
