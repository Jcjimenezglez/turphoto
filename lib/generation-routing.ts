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

function getDetailCloseupType(
  analysis?: PhotoAnalysis | null
): "wheel" | "light" | "badge" | "screen" | "mirror" | "trim" | "rear_corner" | "charge_port" | "fender_marker" | "rear_badge_trunk" | "generic" | null {
  if (!analysis) return null;
  const cueText = [
    analysis.cameraProfile?.toLowerCase() ?? "",
    analysis.vehiclePose?.toLowerCase() ?? "",
    analysis.shotType?.toLowerCase() ?? "",
    analysis.wheelSpec?.toLowerCase() ?? "",
    analysis.customFeatures.map((feature) => feature.label.toLowerCase()).join(" "),
  ]
    .filter(Boolean)
    .join(" ");
  const compositionSensitive =
    analysis.cropState === "tight_crop" ||
    analysis.cropState === "partial_cutoff" ||
    analysis.cropState === "occluded" ||
    /close|closeup|close-up|detail|macro|tight|cropped|partial|cutoff|off-center|off center|oblique/i.test(
      cueText
    );
  const wheelVisibility = Math.max(
    analysis.observedFacts?.vehicleAreaVisibility.wheelFront ?? 0,
    analysis.observedFacts?.vehicleAreaVisibility.wheelRear ?? 0
  );
  const wheelFeaturePresent = analysis.customFeatures.some(
    (feature) => feature.confidence >= 0.55 && /wheel|rim|tire|tyre|wheel cover|aero cover/i.test(feature.label)
  );
  const wheelCuePresent =
    /wheel|rim|tire|tyre|wheel[\s_-]?cover|aero[\s_-]?cover|center[\s_-]?cap|hub|sidewall|wheel[\s_-]?arch|fender[\s_-]?arch/i.test(
      cueText
    );
  const mirrorCuePresent = /mirror|mirror cap|side mirror|wing mirror/i.test(cueText);
  const trimCuePresent =
    /door handle|handle|window trim|chrome delete|beltline|surround trim|side trim|applique|pillar trim/i.test(
      cueText
    );
  const rearCornerCuePresent =
    /rear quarter|rear-quarter|rear corner|bumper corner|rear bumper|rear fascia corner|quarter panel|rear valance/i.test(
      cueText
    );
  const chargePortCuePresent =
    /charge port|charge-port|charging port|charging-port|port door|charge door|charge flap/i.test(cueText);
  const fenderMarkerCuePresent =
    /side marker|side repeater|fender camera|fender marker|side camera|turn repeater|blinker repeater/i.test(
      cueText
    );
  const rearBadgeTrunkCuePresent =
    /rear badge|rear emblem|rear logo|trunk badge|liftgate badge|trunk shutline|liftgate shutline|rear wordmark/i.test(
      cueText
    );
  if (
    analysis.photoType === "exterior" &&
    ((wheelVisibility >= 0.34 &&
      (analysis.cropState !== "full_vehicle" || compositionSensitive || wheelFeaturePresent || wheelCuePresent)) ||
      (wheelVisibility >= 0.24 && (compositionSensitive || wheelFeaturePresent || wheelCuePresent)))
  ) {
    return "wheel";
  }
  if (
    analysis.photoType === "exterior" &&
    /headlight|taillight|tail light|lamp|light bar|lightbar|drl|daytime running/i.test(cueText) &&
    (compositionSensitive || analysis.cropState !== "full_vehicle")
  ) {
    return "light";
  }
  if (
    analysis.photoType === "exterior" &&
    /logo|badge|emblem|wordmark|crest/i.test(cueText) &&
    (compositionSensitive || analysis.cropState !== "full_vehicle")
  ) {
    return "badge";
  }
  if (
    analysis.photoType === "exterior" &&
    mirrorCuePresent &&
    (compositionSensitive || analysis.cropState !== "full_vehicle")
  ) {
    return "mirror";
  }
  if (
    analysis.photoType === "exterior" &&
    trimCuePresent &&
    (compositionSensitive || analysis.cropState !== "full_vehicle")
  ) {
    return "trim";
  }
  if (
    analysis.photoType === "exterior" &&
    rearCornerCuePresent &&
    (compositionSensitive || analysis.cropState !== "full_vehicle")
  ) {
    return "rear_corner";
  }
  if (
    analysis.photoType === "exterior" &&
    chargePortCuePresent &&
    (compositionSensitive || analysis.cropState !== "full_vehicle")
  ) {
    return "charge_port";
  }
  if (
    analysis.photoType === "exterior" &&
    fenderMarkerCuePresent &&
    (compositionSensitive || analysis.cropState !== "full_vehicle")
  ) {
    return "fender_marker";
  }
  if (
    analysis.photoType === "exterior" &&
    rearBadgeTrunkCuePresent &&
    (compositionSensitive || analysis.cropState !== "full_vehicle")
  ) {
    return "rear_badge_trunk";
  }
  if (
    (analysis.photoType === "dashboard" || analysis.photoType === "interior") &&
    (analysis.shotType === "dashboard_closeup" ||
      /screen|display|touchscreen|cluster|instrument|infotainment/i.test(cueText) ||
      compositionSensitive)
  ) {
    return "screen";
  }
  if (compositionSensitive) return "generic";
  return null;
}

function getSensitiveIdentityDetailType(
  analysis?: PhotoAnalysis | null
): "wheel" | "front_light" | "rear_light" | "badge" | "screen" | "mirror" | "trim" | "rear_corner" | "charge_port" | "fender_marker" | "rear_badge_trunk" | null {
  const detailType = getDetailCloseupType(analysis);
  if (
    !analysis ||
    (detailType !== "wheel" &&
      detailType !== "light" &&
      detailType !== "badge" &&
      detailType !== "screen" &&
      detailType !== "mirror" &&
      detailType !== "trim" &&
      detailType !== "rear_corner" &&
      detailType !== "charge_port" &&
      detailType !== "fender_marker" &&
      detailType !== "rear_badge_trunk")
  ) {
    return null;
  }

  const resolvedDetailType =
    detailType === "light"
      ? analysis.viewAngle === "rear" ||
        analysis.viewAngle === "rear_three_quarter" ||
        (analysis.observedFacts?.exterior.taillightSignature?.confidence ?? 0) >= 0.72
        ? "rear_light"
        : "front_light"
      : detailType;

  const hasCriticalDetailFeature = analysis.customFeatures.some(
    (feature) =>
      feature.confidence >= 0.55 &&
      (feature.severity === "critical" || feature.severity === "important") &&
      (resolvedDetailType === "wheel"
        ? /wheel|rim|tire|tyre|wheel cover|aero cover|center cap|hub|sidewall/i.test(feature.label)
        : resolvedDetailType === "front_light" || resolvedDetailType === "rear_light"
        ? /headlight|taillight|tail light|lamp|light bar|lightbar|drl/i.test(feature.label)
        : resolvedDetailType === "badge"
        ? /logo|badge|emblem|wordmark|crest/i.test(feature.label)
        : resolvedDetailType === "screen"
        ? /screen|display|touchscreen|cluster|instrument|infotainment/i.test(feature.label)
        : resolvedDetailType === "mirror"
        ? /mirror|mirror cap|side mirror|wing mirror/i.test(feature.label)
        : resolvedDetailType === "rear_corner"
        ? /rear quarter|rear-quarter|rear corner|bumper corner|rear bumper|rear fascia corner|quarter panel|rear valance/i.test(
            feature.label
          )
        : resolvedDetailType === "charge_port"
        ? /charge port|charge-port|charging port|charging-port|port door|charge door|charge flap/i.test(
            feature.label
          )
        : resolvedDetailType === "fender_marker"
        ? /side marker|side repeater|fender camera|fender marker|side camera|turn repeater|blinker repeater/i.test(
            feature.label
          )
        : resolvedDetailType === "rear_badge_trunk"
        ? /rear badge|rear emblem|rear logo|trunk badge|liftgate badge|trunk shutline|liftgate shutline|rear wordmark/i.test(
            feature.label
          )
        : /door handle|handle|window trim|chrome delete|beltline|surround trim|side trim|applique|pillar trim/i.test(
            feature.label
          ))
  );
  const hasSensitiveRisk = hasRiskFlag(
    analysis,
    resolvedDetailType === "wheel"
      ? /wheel|rim|tire|tyre|wheel_cover|aero_cover|center_cap|hub|sidewall/i
      : resolvedDetailType === "front_light" || resolvedDetailType === "rear_light"
      ? /tesla|trim|generation_sensitive|preserve_exact_shade|color_sensitive/i
      : resolvedDetailType === "badge"
      ? /tesla|trim|generation_sensitive|badge|logo|emblem/i
      : resolvedDetailType === "screen"
      ? /dashboard|screen|interior_layout|generation_sensitive/i
      : resolvedDetailType === "mirror"
      ? /mirror|trim|generation_sensitive/i
      : resolvedDetailType === "rear_corner"
      ? /rear|bumper|taillight|generation_sensitive/i
      : resolvedDetailType === "charge_port"
      ? /charge_port|charge-port|charging_port|port_door|rear|generation_sensitive/i
      : resolvedDetailType === "fender_marker"
      ? /marker|repeater|camera|fender|generation_sensitive/i
      : resolvedDetailType === "rear_badge_trunk"
      ? /rear_badge|trunk|liftgate|badge|generation_sensitive/i
      : /trim|door_handle|chrome_delete|generation_sensitive/i
  );
  const detailObservationConfidence =
    resolvedDetailType === "wheel"
      ? Math.max(
          analysis.observedFacts?.vehicleAreaVisibility.wheelFront ?? 0,
          analysis.observedFacts?.vehicleAreaVisibility.wheelRear ?? 0,
          analysis.observedFacts?.wheelAndTire.wheelDesign?.confidence ?? 0,
          analysis.observedFacts?.wheelAndTire.wheelCoverType?.confidence ?? 0,
          analysis.observedFacts?.wheelAndTire.wheelFinish?.confidence ?? 0,
          analysis.observedFacts?.wheelAndTire.tireBrandVisible?.confidence ?? 0
        )
      : resolvedDetailType === "front_light"
      ? Math.max(
          analysis.observedFacts?.exterior.frontHeadlightShape?.confidence ?? 0,
          analysis.observedFacts?.exterior.frontLightBarPresent?.confidence ?? 0,
          analysis.observedFacts?.exterior.lowerMainLampsPresent?.confidence ?? 0
        )
      : resolvedDetailType === "rear_light"
      ? Math.max(
          analysis.observedFacts?.exterior.taillightSignature?.confidence ?? 0
        )
      : resolvedDetailType === "badge"
      ? Math.max(
          analysis.observedFacts?.exterior.frontBrandLogoPresent?.confidence ?? 0,
          analysis.observedFacts?.exterior.frontBrandLogoAbsent?.confidence ?? 0,
          analysis.observedFacts?.exterior.frontTeslaBadgePresent?.confidence ?? 0,
          analysis.observedFacts?.exterior.frontTeslaBadgeAbsent?.confidence ?? 0,
          analysis.observedFacts?.exterior.badgeAndEmblemLayout?.confidence ?? 0
        )
      : resolvedDetailType === "screen"
      ? Math.max(
          analysis.observedFacts?.interior.dashboardLayout?.confidence ?? 0,
          analysis.observedFacts?.interior.consoleGeneration?.confidence ?? 0,
          analysis.observedFacts?.interior.rearScreenPresent?.confidence ?? 0
        )
      : resolvedDetailType === "mirror"
      ? Math.max(
          analysis.observedFacts?.exterior.mirrorCapColor?.confidence ?? 0,
          analysis.observedFacts?.exterior.mirrorCapFinish?.confidence ?? 0
        )
      : resolvedDetailType === "rear_corner"
      ? Math.max(
          analysis.observedFacts?.exterior.taillightSignature?.confidence ?? 0,
          analysis.observedFacts?.exterior.bodySurfacingProfile?.confidence ?? 0
        )
      : resolvedDetailType === "charge_port"
      ? Math.max(
          analysis.observedFacts?.exterior.taillightSignature?.confidence ?? 0,
          analysis.observedFacts?.exterior.bodySurfacingProfile?.confidence ?? 0
        )
      : resolvedDetailType === "fender_marker"
      ? Math.max(
          analysis.observedFacts?.exterior.frontFasciaContour?.confidence ?? 0,
          analysis.observedFacts?.exterior.bodySurfacingProfile?.confidence ?? 0
        )
      : resolvedDetailType === "rear_badge_trunk"
      ? Math.max(
          analysis.observedFacts?.exterior.badgeAndEmblemLayout?.confidence ?? 0,
          analysis.observedFacts?.exterior.taillightSignature?.confidence ?? 0,
          analysis.observedFacts?.exterior.bodySurfacingProfile?.confidence ?? 0
        )
      : Math.max(
          analysis.observedFacts?.exterior.windowTrimFinish?.confidence ?? 0,
          analysis.observedFacts?.exterior.bodySurfacingProfile?.confidence ?? 0
        );

  return hasCriticalDetailFeature || hasSensitiveRisk || detailObservationConfidence >= 0.72
    ? resolvedDetailType
    : null;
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
  if (getSensitiveIdentityDetailType(analysis) === "front_light") {
    parts.add("frontHeadlights");
    parts.add("frontFascia");
  }
  if (getSensitiveIdentityDetailType(analysis) === "wheel") {
    parts.add("wheels");
    parts.add("tires");
    parts.add("bodySurfacing");
  }
  if (getSensitiveIdentityDetailType(analysis) === "rear_light") {
    parts.add("taillights");
    parts.add("bodySurfacing");
  }
  if (getSensitiveIdentityDetailType(analysis) === "badge") {
    parts.add("badges");
    parts.add("frontFascia");
  }
  if (getSensitiveIdentityDetailType(analysis) === "screen") {
    parts.add("dashboard");
    parts.add("centerConsole");
  }
  if (getSensitiveIdentityDetailType(analysis) === "mirror") {
    parts.add("mirrorCaps");
    parts.add("windowTrim");
  }
  if (getSensitiveIdentityDetailType(analysis) === "trim") {
    parts.add("windowTrim");
    parts.add("doorPanels");
  }
  if (getSensitiveIdentityDetailType(analysis) === "rear_corner") {
    parts.add("taillights");
    parts.add("bodySurfacing");
    parts.add("rearCabin");
  }
  if (getSensitiveIdentityDetailType(analysis) === "charge_port") {
    parts.add("taillights");
    parts.add("bodySurfacing");
  }
  if (getSensitiveIdentityDetailType(analysis) === "fender_marker") {
    parts.add("frontFascia");
    parts.add("bodySurfacing");
  }
  if (getSensitiveIdentityDetailType(analysis) === "rear_badge_trunk") {
    parts.add("badges");
    parts.add("rearCabin");
    parts.add("bodySurfacing");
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
  const sensitiveIdentityDetailType = getSensitiveIdentityDetailType(options.analysis);
  const compositionSensitive =
    options.analysis?.cropState === "tight_crop" ||
    options.analysis?.cropState === "partial_cutoff" ||
    options.analysis?.cropState === "occluded";

  let difficultyScore = fragilityScore * 0.58;
  if (options.requireStrictQa) difficultyScore += 0.12;
  if (options.retryMode) difficultyScore += 0.1;
  if (options.lowInputQuality) difficultyScore += 0.08;
  if (compositionSensitive) difficultyScore += 0.08;
  if (sensitiveIdentityDetailType) difficultyScore += 0.12;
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
  if (sensitiveIdentityDetailType) escalationReasons.push(`sensitive_${sensitiveIdentityDetailType}_detail`);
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

  const candidateCount = sensitiveIdentityDetailType ? 3 : 1;

  return {
    model: useHardModel ? defaultHardModel : options.baseModel,
    candidateCount,
    difficultyScore: boundedDifficulty,
    fragilityScore,
    shotContractId,
    authorityParts,
    escalationReasons,
    sessionReferenceLimit:
      sensitiveIdentityDetailType === "wheel" ? 0 : sensitiveIdentityDetailType ? 4 : shotContractId === "fragile_vehicle" ? 2 : 3,
    trimReferenceLimit:
      sensitiveIdentityDetailType === "wheel"
        ? 2
        : sensitiveIdentityDetailType
        ? 4
        : shotContractId === "full_exterior"
        ? 3
        : shotContractId === "tight_exterior"
        ? 2
        : 1,
    retryBudget: 0,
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
  if (hasArtifactFlag(qa, /wheel|tire|wheel_cover|wheel_detail_simplified|wheel_detail_crop_drift|wheel_detail_became_hero|wheel_arch_spacing_drift|extra_bodywork_revealed/i)) {
    return "wheel_drift";
  }
  if (
    hasArtifactFlag(
      qa,
      /crop_tightened|vehicle_cut_off_more|background_overpowered_vehicle|interior_background_intrusion|angle_drift|pose_drift|camera_position_changed|view_angle_changed|framing_mismatch|zoom_drift|field_of_view_widened|off_center_became_centered|closeup_became_wide|detail_shot_regression|hero_shot_regression|wheel_detail_crop_drift|wheel_detail_became_hero|wheel_arch_spacing_drift|extra_bodywork_revealed|detail_light_crop_drift|detail_rear_light_crop_drift|detail_badge_crop_drift|detail_screen_crop_drift|detail_mirror_crop_drift|detail_trim_crop_drift|detail_rear_corner_crop_drift|detail_charge_port_crop_drift|detail_fender_marker_crop_drift|detail_rear_badge_trunk_crop_drift/i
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
  if (hasArtifactFlag(qa, /interior_layout_drift|rear_screen_missing|rear_vents_invented|driver_view_became_centered|recentered_dashboard|detail_screen_crop_drift/i)) {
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
