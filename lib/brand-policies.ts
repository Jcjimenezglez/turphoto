import type { CustomFeatureSeverity, PhotoAnalysis } from "@/lib/photo-analysis";

export type EditMode = "background_replace" | "cleanup_only";
export type PreservationRisk = "low" | "medium" | "high";

export type EditPolicy = {
  brandFamily: "tesla";
  mode: EditMode;
  allowBackgroundSwap: boolean;
  requireStrictQa: boolean;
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

function clamp(value: number) {
  return Math.min(1, Math.max(0, value));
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
  if (analysis.motionState === "moving" || analysis.motionState === "rolling_shot") score += 0.12;
  if (analysis.cropState === "tight_crop") score += 0.08;
  if (analysis.cropState === "partial_cutoff") score += 0.16;
  if (analysis.cropState === "occluded") score += 0.22;
  if (analysis.surfaceState === "wet" || analysis.surfaceState === "rain_spots") score += 0.08;
  if (analysis.surfaceState === "road_spray") score += 0.12;
  if (analysis.reflectionProfile && /strong|busy|skyline|tree|glare/i.test(analysis.reflectionProfile)) {
    score += 0.08;
  }

  score += Math.min(0.18, analysis.issues.length * 0.04);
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
      brandFamily: "tesla",
      mode: "cleanup_only",
      allowBackgroundSwap: false,
      requireStrictQa: true,
      preservationRisk,
      preservationRiskScore,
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
  const highRiskPhoto = preservationRisk === "high";

  if (!teslaKnown || interiorShot || lowConfidence || lowEditability || highRiskPhoto) {
    return {
      brandFamily: "tesla",
      mode: "cleanup_only",
      allowBackgroundSwap: false,
      requireStrictQa: true,
      preservationRisk,
      preservationRiskScore,
      preserveChecklist: checklist,
      reason: !teslaKnown
        ? "Vehicle identity not confident enough"
        : interiorShot
          ? "Interior or non-exterior shot"
          : lowConfidence
            ? "Identity confidence too low"
            : highRiskPhoto
              ? "Photo is high risk for identity-preserving background swap"
            : "Photo is risky for background swap",
    };
  }

  return {
    brandFamily: "tesla",
    mode: "background_replace",
    allowBackgroundSwap: true,
    requireStrictQa:
      criticalCustomizations || analysis.customFeatureConfidence >= 0.45 || preservationRisk !== "low",
    preservationRisk,
    preservationRiskScore,
    preserveChecklist: checklist,
    reason: criticalCustomizations
      ? "Exterior Tesla with critical customizations"
      : preservationRisk === "medium"
        ? "Exterior Tesla suitable for cautious background replacement"
      : "Exterior Tesla suitable for background replacement",
  };
}
