import { getDetailCloseupType } from "@/lib/vehicle-detail-closeup";
import { isInteriorThroughGlassEnhance, type PhotoAnalysis } from "@/lib/photo-analysis";

/**
 * Attach the Pick-location preview (or softReference) as fal image 2 when the edit
 * can actually use place identity: exterior heroes (not part macros) and through-glass interiors.
 */
export function shouldAttachLocationSoftReference(options: {
  softReferenceImage?: string | null;
  analysis?: PhotoAnalysis | null;
}): boolean {
  const { softReferenceImage, analysis } = options;
  if (!softReferenceImage || !analysis) return false;
  if (analysis.photoType === "exterior") {
    const detail = getDetailCloseupType(analysis);
    // Skip true part macros (wheel/badge/light/...). Keep refs for hero/3-4 shots even when
    // crop is tight or shotType was rewritten to exterior_detail (detail === "generic").
    if (detail && detail !== "generic") return false;
    if (analysis.shotType === "wheel_closeup") return false;
    return true;
  }
  return isInteriorThroughGlassEnhance(analysis);
}
