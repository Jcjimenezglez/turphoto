import type { PhotoAnalysis, PhotoQa } from "@/lib/photo-analysis";

export type AdaptiveEnhanceModelId = "fal-ai/nano-banana-2/edit" | "fal-ai/flux-2-pro/edit";

export type AnalysisRoutingProfile = "fast" | "hard";

export type ShotContractId =
  | "full_exterior"
  | "tight_exterior"
  | "interior_cabin"
  | "dashboard_detail"
  | "trunk_opening"
  | "fragile_vehicle"
  | "generic";

export type RetryDriftClass =
  | "identity_drift"
  | "trim_mismatch"
  | "wheel_drift"
  | "crop_drift"
  | "location_dominant"
  | "lighting_mismatch"
  | "artifact"
  | "interior_layout_drift"
  | "unknown";

export type AnalysisRoutingDecision = {
  profile: AnalysisRoutingProfile;
  difficultyScore: number;
  escalationReasons: string[];
};

export type GenerationRoutingDecision = {
  model: AdaptiveEnhanceModelId;
  candidateCount: number;
  difficultyScore: number;
  fragilityScore: number;
  shotContractId: ShotContractId;
  authorityParts: string[];
  escalationReasons: string[];
  sessionReferenceLimit: number;
  trimReferenceLimit: number;
  retryBudget: number;
};

function clampScore(value: number, min = 0, max = 1) {
  return Math.max(min, Math.min(max, value));
}

function hasRiskFlag(analysis: PhotoAnalysis | null | undefined, pattern: RegExp) {
  return Boolean(analysis?.riskFlags.some((flag) => pattern.test(flag)));
}

function hasArtifactFlag(qa: PhotoQa | null | undefined, pattern: RegExp) {
  return Boolean(qa?.artifactFlags.some((flag) => pattern.test(flag)));
}

function hasHardBlock(qa: PhotoQa | null | undefined, pattern: RegExp) {
  return Boolean(qa?.hardBlockReasons.some((reason) => pattern.test(reason)));
}

export function deriveEditFragilityScore(
  analysis: PhotoAnalysis | null | undefined,
  options?: { lowInputQuality?: boolean }
) {
  if (!analysis) return options?.lowInputQuality ? 0.72 : 0.56;

  let score = 1 - analysis.editabilityScore;

  if (analysis.cropState === "tight_crop") score += 0.14;
  if (analysis.cropState === "partial_cutoff") score += 0.22;
  if (analysis.cropState === "occluded") score += 0.28;

  if (analysis.photoType === "interior" || analysis.photoType === "dashboard") score += 0.12;
  if (analysis.photoType === "trunk") score += 0.1;
  if (analysis.motionState !== "parked" && analysis.motionState !== "unknown") score += 0.08;
  if (analysis.surfaceState === "wet" || analysis.surfaceState === "rain_spots") score += 0.06;
  if (analysis.surfaceState === "dusty" || analysis.surfaceState === "road_spray") score += 0.04;

  if ((analysis.generationContract?.conflictFlags.length ?? 0) > 0) score += 0.08;
  if (analysis.customFeatures.some((feature) => feature.severity === "critical")) score += 0.14;
  if (analysis.customFeatures.some((feature) => feature.severity === "important")) score += 0.06;
  if (analysis.identityConfidence < 0.72) score += 0.12;
  if (analysis.identityConfidence < 0.56) score += 0.1;
  if (hasRiskFlag(analysis, /preserve_exact_shade|color_sensitive|generation_sensitive/i)) score += 0.08;
  if (options?.lowInputQuality) score += 0.12;

  return clampScore(score);
}

export function deriveAuthorityParts(analysis: PhotoAnalysis | null | undefined) {
  if (!analysis) return [];

  const parts = new Set<string>();
  const generationContract = analysis.generationContract;

  for (const part of generationContract?.mustPreserveParts ?? []) {
    if (part) parts.add(part);
  }
  for (const part of generationContract?.generationSensitiveParts ?? []) {
    if (part) parts.add(part);
  }

  const visibility = analysis.observedFacts?.vehicleAreaVisibility;
  if (visibility) {
    if (visibility.front >= 0.48) {
      parts.add("frontHeadlights");
      parts.add("frontFascia");
    }
    if (visibility.rear >= 0.48) parts.add("rearCabin");
    if (visibility.dashboard >= 0.42) {
      parts.add("dashboard");
      parts.add("centerConsole");
    }
    if (visibility.wheelFront >= 0.42 || visibility.wheelRear >= 0.42) {
      parts.add("wheels");
      parts.add("tires");
    }
  }

  if (analysis.photoType === "interior" || analysis.photoType === "dashboard") {
    parts.add("dashboard");
    parts.add("centerConsole");
    parts.add("doorPanels");
    parts.add("seats");
  }
  if (analysis.photoType === "trunk") {
    parts.add("rearCabin");
    parts.add("bodySurfacing");
  }
  if (analysis.viewAngle === "side" || analysis.shotType === "driver_side" || analysis.shotType === "passenger_side") {
    parts.add("glasshouse");
    parts.add("bodySurfacing");
  }
  if (analysis.customFeatures.some((feature) => /wheel|rim|cover/i.test(feature.label))) {
    parts.add("wheels");
  }

  return Array.from(parts).slice(0, 8);
}

export function deriveShotContractId(
  analysis: PhotoAnalysis | null | undefined,
  options?: { fragilityScore?: number }
): ShotContractId {
  const fragilityScore = options?.fragilityScore ?? deriveEditFragilityScore(analysis);
  if (!analysis) return fragilityScore >= 0.72 ? "fragile_vehicle" : "generic";
  if (fragilityScore >= 0.76) return "fragile_vehicle";
  if (analysis.photoType === "dashboard") return "dashboard_detail";
  if (analysis.photoType === "interior" || analysis.photoType === "seats") return "interior_cabin";
  if (analysis.photoType === "trunk") return "trunk_opening";
  if (analysis.photoType === "exterior" && analysis.cropState === "full_vehicle") return "full_exterior";
  if (analysis.photoType === "exterior") return "tight_exterior";
  return "generic";
}

export function getAnalysisRoutingDecision(analysis: PhotoAnalysis | null | undefined): AnalysisRoutingDecision {
  const escalationReasons: string[] = [];
  let difficultyScore = 0;

  if (!analysis) {
    return {
      profile: "hard",
      difficultyScore: 1,
      escalationReasons: ["analysis_missing"],
    };
  }

  if (analysis.identityConfidence < 0.75) {
    difficultyScore += 0.26;
    escalationReasons.push("identity_confidence_low");
  }
  if (analysis.identityConfidence < 0.58) {
    difficultyScore += 0.18;
    escalationReasons.push("identity_confidence_very_low");
  }
  if (analysis.model === "unknown" || analysis.viewAngle === "unknown" || analysis.shotType === "unknown") {
    difficultyScore += 0.14;
    escalationReasons.push("structural_fields_unknown");
  }
  if (analysis.cropState === "partial_cutoff" || analysis.cropState === "occluded") {
    difficultyScore += 0.16;
    escalationReasons.push("vehicle_visibility_fragile");
  }
  if ((analysis.generationContract?.conflictFlags.length ?? 0) > 0) {
    difficultyScore += 0.12;
    escalationReasons.push("generation_conflicts");
  }
  if (analysis.customFeatures.some((feature) => feature.severity === "critical")) {
    difficultyScore += 0.08;
    escalationReasons.push("critical_customizations");
  }
  if (hasRiskFlag(analysis, /tesla|trim|generation_sensitive|preserve_exact_shade/i)) {
    difficultyScore += 0.08;
    escalationReasons.push("risk_flags_present");
  }

  const profile: AnalysisRoutingProfile = difficultyScore >= 0.26 ? "hard" : "fast";
  return {
    profile,
    difficultyScore: clampScore(difficultyScore),
    escalationReasons,
  };
}

export function getGenerationRoutingDecision(options: {
  analysis: PhotoAnalysis | null | undefined;
  lowInputQuality?: boolean;
  retryMode?: boolean;
  requireStrictQa?: boolean;
  allowBackgroundSwap?: boolean;
  baseModel: AdaptiveEnhanceModelId;
  hardModel?: AdaptiveEnhanceModelId | null;
}): GenerationRoutingDecision {
  const fragilityScore = deriveEditFragilityScore(options.analysis, {
    lowInputQuality: options.lowInputQuality,
  });
  const authorityParts = deriveAuthorityParts(options.analysis);
  const shotContractId = deriveShotContractId(options.analysis, { fragilityScore });
  const frontVisibility = options.analysis?.observedFacts?.vehicleAreaVisibility.front ?? 0;
  const sensitiveTeslaExterior =
    options.analysis?.brandFamily === "tesla" &&
    options.analysis?.photoType === "exterior" &&
    (frontVisibility >= 0.48 ||
      hasRiskFlag(options.analysis, /tesla|trim|generation_sensitive|preserve_exact_shade|color_sensitive/i));
  const escalationReasons: string[] = [];
  const compositionSensitive =
    options.analysis?.cropState === "tight_crop" ||
    options.analysis?.cropState === "partial_cutoff" ||
    options.analysis?.cropState === "occluded";

  let difficultyScore = fragilityScore * 0.58;
  if (options.requireStrictQa) difficultyScore += 0.12;
  if (options.retryMode) difficultyScore += 0.1;
  if (options.lowInputQuality) difficultyScore += 0.08;
  if (compositionSensitive) difficultyScore += 0.08;
  if (options.allowBackgroundSwap === false) difficultyScore += 0.06;
  if (options.analysis?.identityConfidence && options.analysis.identityConfidence < 0.7) difficultyScore += 0.08;
  if (options.analysis?.photoType === "dashboard" || options.analysis?.photoType === "interior") {
    difficultyScore += 0.08;
  }
  if (options.analysis?.cropState === "full_vehicle" && options.analysis?.photoType === "exterior") {
    difficultyScore += 0.04;
  }

  if (fragilityScore >= 0.72) escalationReasons.push("fragile_vehicle");
  if (options.lowInputQuality) escalationReasons.push("low_input_quality");
  if (options.retryMode) escalationReasons.push("retry_mode");
  if (options.requireStrictQa) escalationReasons.push("strict_qa");
  if (compositionSensitive) escalationReasons.push("composition_sensitive");
  if (options.allowBackgroundSwap === false) escalationReasons.push("same_location_lock");
  if ((options.analysis?.generationContract?.conflictFlags.length ?? 0) > 0) {
    escalationReasons.push("generation_conflicts");
  }

  const boundedDifficulty = clampScore(difficultyScore);
  const defaultHardModel = options.hardModel ?? options.baseModel;
  const useHardModel =
    boundedDifficulty >= 0.68 &&
    Boolean(defaultHardModel) &&
    defaultHardModel !== options.baseModel;

  const candidateCount = sensitiveTeslaExterior
    ? options.retryMode
      ? 2
      : 1
    : options.retryMode || boundedDifficulty >= 0.72 || compositionSensitive || options.requireStrictQa
      ? 2
      : 1;

  return {
    model: useHardModel ? defaultHardModel : options.baseModel,
    candidateCount,
    difficultyScore: boundedDifficulty,
    fragilityScore,
    shotContractId,
    authorityParts,
    escalationReasons,
    sessionReferenceLimit: shotContractId === "fragile_vehicle" ? 2 : 3,
    trimReferenceLimit:
      shotContractId === "full_exterior" ? 3 : shotContractId === "tight_exterior" ? 2 : 1,
    retryBudget:
      sensitiveTeslaExterior
        ? 3
        : boundedDifficulty >= 0.68 || compositionSensitive || options.allowBackgroundSwap === false
          ? 2
          : 1,
  };
}

export function classifyRetryDrift(options: {
  analysis?: PhotoAnalysis | null;
  qa?: PhotoQa | null;
  finalQaBlockReason?: string | null;
  error?: string | null;
}): RetryDriftClass {
  const qa = options.qa;
  const errorText = [
    options.finalQaBlockReason ?? "",
    options.error ?? "",
    qa?.reason ?? "",
    ...(qa?.artifactFlags ?? []),
    ...(qa?.hardBlockReasons ?? []),
  ]
    .join(" ")
    .toLowerCase();

  if (
    /trim drift|juniper|highland|generation-sensitive|model s|model x|cybertruck|trim/i.test(errorText) ||
    hasArtifactFlag(qa, /tesla_trim_drift|plaid_trim_drift|performance_trim_drift|cyberbeast_trim_drift|generation_mismatch/i)
  ) {
    return "trim_mismatch";
  }
  if (hasArtifactFlag(qa, /wheel|tire|wheel_cover|wheel_detail_simplified/i)) {
    return "wheel_drift";
  }
  if (
    hasArtifactFlag(
      qa,
      /crop_tightened|vehicle_cut_off_more|background_overpowered_vehicle|interior_background_intrusion|angle_drift|pose_drift|camera_position_changed|view_angle_changed|framing_mismatch|zoom_drift|field_of_view_widened|off_center_became_centered|closeup_became_wide|detail_shot_regression|hero_shot_regression/i
    ) ||
    hasHardBlock(qa, /frontHeadlights_mismatch|frontFascia_mismatch|bodySurfacing_mismatch|glasshouse_mismatch/i)
  ) {
    return "crop_drift";
  }
  if (hasArtifactFlag(qa, /location|scene_anchor_drift|wrong_location|different_location|old_scene_reflection_persisted/i)) {
    return "location_dominant";
  }
  if (hasArtifactFlag(qa, /lighting|warmer_than_anchor|cooler_than_anchor|color_temperature_drift|yellow_cast|amber_cast|warm_white_balance_drift|neutral_surface_warmed|white_paint_warmed/i)) {
    return "lighting_mismatch";
  }
  if (hasArtifactFlag(qa, /interior_layout_drift|rear_screen_missing|rear_vents_invented|driver_view_became_centered|recentered_dashboard/i)) {
    return "interior_layout_drift";
  }
  if (
    hasArtifactFlag(
      qa,
      /geometry_deformation|warped_panels|artifact|reflection_became_graphic|reflection_became_text|reflection_removed|qa_error/i
    )
  ) {
    return "artifact";
  }
  if (
    /vehicle preservation|model preservation|customization preservation|same[- ]session|identity/i.test(errorText) ||
    hasHardBlock(qa, /generation_mismatch|rearCabin_mismatch|doorPanels_mismatch|centerConsole_mismatch/i)
  ) {
    return "identity_drift";
  }
  return "unknown";
}

export function isRetryClassWorthAnotherAttempt(retryClass: RetryDriftClass) {
  return retryClass !== "unknown";
}
