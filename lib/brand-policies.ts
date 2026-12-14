import {
  deriveEditStrategy,
  getExteriorDetailShotType,
  isInteriorCompositionFragile,
  isInteriorLightingOnlyEnhance,
  isSidewaysContentOrientation,
  type CustomFeatureSeverity,
  type PhotoAnalysis,
} from "@/lib/photo-analysis";
import { getDetailCloseupType } from "@/lib/vehicle-detail-closeup";

export type EditMode = "background_replace" | "cleanup_only";
export type PreservationRisk = "low" | "medium" | "high";

export type EditPolicy = {
  brandFamily: "tesla" | "other";
  mode: EditMode;
  allowBackgroundSwap: boolean;
  requireStrictQa: boolean;
  fragileVehicleMode: boolean;
  preservationRisk: PreservationRisk;
  preservationRiskScore: number;
  preserveChecklist: string[];
  reason: string;
};

const TESLA_MODELS = new Set([
  "model_3",
  "model_y",
  "model_s",
  "model_x",
  "cybertruck",
  "roadster",
]);

function hasFeatureSeverity(analysis: PhotoAnalysis, severity: CustomFeatureSeverity) {
  return analysis.customFeatures.some((feature) => feature.severity === severity && feature.confidence >= 0.55);
}

function hasVisibleBrandCue(analysis: PhotoAnalysis) {
  return analysis.customFeatures.some(
    (feature) =>
      feature.confidence >= 0.55 &&
      (feature.tag === "logo" ||
        feature.tag === "emblem" ||
        feature.tag === "badge_change" ||
        /logo|badge|emblem|wordmark|crest/i.test(feature.label))
  );
}

function clamp(value: number) {
  return Math.min(1, Math.max(0, value));
}

function hasHighConfidenceBooleanFact(analysis: PhotoAnalysis, key: string, expected: boolean) {
  const observation = analysis.observedFacts?.exterior[key];
  return Boolean(observation && observation.confidence >= 0.72 && observation.value === expected);
}

function hasHighConfidenceFact(analysis: PhotoAnalysis, key: string, expected: string) {
  const observation = analysis.observedFacts?.exterior[key];
  return Boolean(observation && observation.confidence >= 0.72 && observation.value === expected);
}

function inferPreservationRisk(analysis?: PhotoAnalysis | null) {
  if (!analysis) {
    return { preservationRisk: "high" as const, preservationRiskScore: 1 };
  }

  let score = 0;
  score += (1 - analysis.identityConfidence) * 0.35;
  score += (1 - analysis.editabilityScore) * 0.25;

  if (hasFeatureSeverity(analysis, "critical")) score += 0.18;
  if (analysis.customFeatureConfidence >= 0.45) score += 0.08;
  if (hasVisibleBrandCue(analysis)) score += 0.1;
  if (analysis.motionState === "moving" || analysis.motionState === "rolling_shot") score += 0.12;
  if (analysis.cropState === "tight_crop") score += 0.08;
  if (analysis.cropState === "partial_cutoff") score += 0.16;
  if (analysis.cropState === "occluded") score += 0.22;
  if (analysis.surfaceState === "wet" || analysis.surfaceState === "rain_spots") score += 0.08;
  if (analysis.surfaceState === "road_spray") score += 0.12;
  if (analysis.reflectionProfile && /strong|busy|skyline|tree|glare/i.test(analysis.reflectionProfile)) {
    score += 0.08;
  }

  score += Math.min(
    0.18,
    analysis.issues.filter((issue) => issue !== "composition_from_photo_vision").length * 0.04
  );
  score += Math.min(0.24, analysis.riskFlags.length * 0.06);

  const preservationRiskScore = clamp(score);
  const preservationRisk: PreservationRisk =
    preservationRiskScore >= 0.72 ? "high" : preservationRiskScore >= 0.4 ? "medium" : "low";

  return { preservationRisk, preservationRiskScore };
}

export function getTeslaEditPolicy(analysis?: PhotoAnalysis | null): EditPolicy {
  const checklist = analysis?.customFeatures
    .filter((feature) => feature.severity !== "minor" && feature.confidence >= 0.55)
    .map((feature) => feature.label)
    .slice(0, 4) ?? [];
  const { preservationRisk, preservationRiskScore } = inferPreservationRisk(analysis);

  if (!analysis) {
    return {
      brandFamily: "other",
      mode: "background_replace",
      allowBackgroundSwap: true,
      requireStrictQa: true,
      fragileVehicleMode: false,
      preservationRisk,
      preservationRiskScore,
      preserveChecklist: checklist,
      reason: "No analysis available, so use strict vehicle-preservation QA",
    };
  }

  const criticalCustomizations = hasFeatureSeverity(analysis, "critical");
  const visibleBrandCue = hasVisibleBrandCue(analysis);
  const teslaKnown = analysis.brandFamily === "tesla" && TESLA_MODELS.has(analysis.model);
  const exteriorDetailShotType = getExteriorDetailShotType(analysis);
  const compositionLockedDetailShot = Boolean(exteriorDetailShotType) || analysis.photoType === "dashboard";
  const hasVisibleOpenPanel =
    hasHighConfidenceBooleanFact(analysis, "driverFrontDoorOpen", true) ||
    hasHighConfidenceBooleanFact(analysis, "passengerFrontDoorOpen", true) ||
    hasHighConfidenceBooleanFact(analysis, "driverRearDoorOpen", true) ||
    hasHighConfidenceBooleanFact(analysis, "passengerRearDoorOpen", true);
  const hasFrontSensitiveTeslaCues =
    analysis.photoType === "exterior" &&
    (analysis.observedFacts?.vehicleAreaVisibility.front ?? 0) >= 0.45 &&
    (hasHighConfidenceBooleanFact(analysis, "frontLightBarPresent", true) ||
      hasHighConfidenceBooleanFact(analysis, "lowerMainLampsPresent", true) ||
      hasHighConfidenceBooleanFact(analysis, "legacyUpperLampPodsPresent", true) ||
      hasHighConfidenceFact(analysis, "frontLampArchitecture", "split_lower_main_lamps") ||
      (analysis.observedFacts?.exterior.frontHeadlightShape?.confidence ?? 0) >= 0.72 ||
      (analysis.observedFacts?.exterior.frontFasciaContour?.confidence ?? 0) >= 0.72);
  const hasContractConflict = (analysis.generationContract?.conflictFlags.length ?? 0) > 0;
  const fragileVehicleMode =
    teslaKnown &&
    (hasVisibleOpenPanel ||
      hasFrontSensitiveTeslaCues ||
      analysis.cropState === "tight_crop" ||
      analysis.cropState === "partial_cutoff" ||
      analysis.cropState === "occluded" ||
      preservationRisk === "high" ||
      hasContractConflict);
  const requireStrictQa =
    !teslaKnown ||
    criticalCustomizations ||
    visibleBrandCue ||
    analysis.customFeatureConfidence >= 0.45 ||
    preservationRisk !== "low" ||
    fragileVehicleMode;
  const glass = analysis.sceneAndEditability?.glassExposure;
  const throughGlassEligible =
    deriveEditStrategy(analysis) === "INTERIOR_GLASS_ENV_SWAP" &&
    (glass === "large" || glass === "moderate");
  const cockpitScreenCloseup = getDetailCloseupType(analysis) === "screen";
  /** Macros / no-glass interiors: no catalog location. Through-glass overviews may swap only via glass. */
  const interiorCompositionFragile = isInteriorCompositionFragile(analysis);
  const interiorMacroLocationSwapUnsafe =
    !throughGlassEligible &&
    (cockpitScreenCloseup || isInteriorLightingOnlyEnhance(analysis) || interiorCompositionFragile);
  const sidewaysUnresolved =
    isSidewaysContentOrientation(analysis.sceneAndEditability?.contentOrientation) ||
    analysis.riskFlags.some((flag) => /sideways_content|content_orientation_unresolved/i.test(flag));
  const allowBackgroundSwap = !interiorMacroLocationSwapUnsafe && !sidewaysUnresolved;
  const mode: EditMode = allowBackgroundSwap ? "background_replace" : "cleanup_only";

  return {
    brandFamily: analysis.brandFamily === "tesla" ? "tesla" : "other",
    mode,
    allowBackgroundSwap,
    requireStrictQa,
    fragileVehicleMode,
    preservationRisk,
    preservationRiskScore,
    preserveChecklist: checklist,
    reason: sidewaysUnresolved
      ? "Photo content appears rotated sideways or upside-down: disable background swap until orientation is corrected"
      : throughGlassEligible
      ? "Through-glass interior: allow catalog location only behind real window glass while preserving the uploaded cabin"
      : interiorCompositionFragile
      ? "Oblique or wide-angle interior framing: disable catalog location swap; lighting and cleanup only to preserve cabin perspective"
      : interiorMacroLocationSwapUnsafe
      ? cockpitScreenCloseup
        ? "Cockpit screen/detail close-up: disable catalog location swap; preserve LCD/cluster pixels and enhance only"
        : "Interior with little or no outdoor background visible: disable catalog location swap; lighting and cleanup only"
      : compositionLockedDetailShot
      ? "Composition-locked detail shot: allow only constrained background replacement while preserving the uploaded framing"
      : !teslaKnown
      ? "Proceed with requested background but keep strict vehicle-preservation QA"
      : fragileVehicleMode
        ? "Requested background with fragile-shot Tesla preservation mode"
      : criticalCustomizations
      ? "Requested background with strict preservation for visible customizations"
      : visibleBrandCue
      ? "Requested background with strict preservation for visible brand identifiers"
      : preservationRisk === "medium"
        ? "Requested background with cautious preservation checks"
      : "Requested background with standard preservation checks",
  };
}
