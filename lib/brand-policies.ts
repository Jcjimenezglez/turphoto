import type { CustomFeatureSeverity, PhotoAnalysis } from "@/lib/photo-analysis";

export type EditMode = "background_replace" | "cleanup_only";

export type EditPolicy = {
  brandFamily: "tesla";
  mode: EditMode;
  allowBackgroundSwap: boolean;
  requireStrictQa: boolean;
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

export function getTeslaEditPolicy(analysis?: PhotoAnalysis | null): EditPolicy {
  const checklist = analysis?.customFeatures
    .filter((feature) => feature.severity !== "minor" && feature.confidence >= 0.55)
    .map((feature) => feature.label)
    .slice(0, 4) ?? [];

  if (!analysis) {
    return {
      brandFamily: "tesla",
      mode: "cleanup_only",
      allowBackgroundSwap: false,
      requireStrictQa: true,
      preserveChecklist: checklist,
      reason: "No analysis available",
    };
  }

  const teslaKnown = analysis.brandFamily === "tesla" && TESLA_MODELS.has(analysis.model);
  const criticalCustomizations = hasFeatureSeverity(analysis, "critical");
  const interiorShot =
    analysis.photoType !== "exterior" || analysis.viewAngle === "interior";
  const lowConfidence = analysis.identityConfidence < 0.72;
  const lowEditability = analysis.editabilityScore < 0.6;

  if (!teslaKnown || interiorShot || lowConfidence || lowEditability) {
    return {
      brandFamily: "tesla",
      mode: "cleanup_only",
      allowBackgroundSwap: false,
      requireStrictQa: true,
      preserveChecklist: checklist,
      reason: !teslaKnown
        ? "Vehicle identity not confident enough"
        : interiorShot
          ? "Interior or non-exterior shot"
          : lowConfidence
            ? "Identity confidence too low"
            : "Photo is risky for background swap",
    };
  }

  return {
    brandFamily: "tesla",
    mode: "background_replace",
    allowBackgroundSwap: true,
    requireStrictQa: criticalCustomizations || analysis.customFeatureConfidence >= 0.45,
    preserveChecklist: checklist,
    reason: criticalCustomizations
      ? "Exterior Tesla with critical customizations"
      : "Exterior Tesla suitable for background replacement",
  };
}
