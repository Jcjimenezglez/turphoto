import { fal } from "@fal-ai/client";
import { configureFalServer } from "@/lib/fal-server";
import { getTeslaTrimQaGuidance } from "@/lib/tesla-model-reference-library";
import { formatTeslaPaintLabel } from "@/lib/tesla-paint-codes";
import {
  formatVehicleTrimDisplayLabel,
  getPreferredTeslaTrimId,
  getSafeCarLabel,
  getQualityLabel,
  mergePhotoWithCanonicalAnalysis,
  normalizePhotoQa,
  normalizeSceneAnchor,
  type PhotoAnalysis,
  type PhotoQa,
  type QualityLabel,
} from "@/lib/photo-analysis";
import { getTeslaEditPolicy } from "@/lib/brand-policies";
import { classifyRetryDrift, type RetryDriftClass } from "@/lib/generation-routing";
import { getDetailCloseupType } from "@/lib/vehicle-detail-closeup";
import { getFalRequestHeaders } from "@/lib/fal-lifecycle";
import {
  getTeslaTrimExteriorIdentityDetailCropDataUrls,
  getTeslaTrimFrontFasciaTopologyCropDataUrls,
  getTeslaTrimFrontIdentityCropDataUrls,
  imageUrlToExteriorIdentityDetailCropDataUrl,
  getTeslaTrimReferenceDataUrls,
  imageUrlToFrontFasciaTopologyCropDataUrl,
  imageUrlToFrontIdentityCropDataUrl,
  imageUrlToJpegDataUrl,
} from "@/lib/vision-utils";
import { getSessionReferenceContextFromSceneAnchor } from "@/lib/session-360-references";

const VISION_MODEL = "google/gemini-3.1-flash-lite-preview";

export type OutputQualityAssessment = {
  score: number;
  label: QualityLabel;
  reasons: string[];
  backgroundRequestMet: boolean;
  lightingRequestMet: boolean;
};

export type QaCandidateScore = {
  total: number;
  subscores: {
    identity: number;
    geometry: number;
    shotCompliance: number;
    visualQuality: number;
    sceneConsistency: number;
  };
};

export function getFinalQaBlockReason(options: {
  qa: PhotoQa;
  analysis?: PhotoAnalysis | null;
}) {
  const { qa, analysis } = options;
  if (qa.artifactFlags.includes("qa_skipped_timeout_guard")) return null;
  if (qa.hardBlockReasons.includes("generation_mismatch")) {
    return "Final QA guard rejected the edit because a generation-sensitive part drifted toward the wrong year or refresh family.";
  }
  if (
    qa.hardBlockReasons.some((reason) =>
      /frontHeadlights_mismatch|frontFascia_mismatch|taillights_mismatch|badges_mismatch|mirrorCaps_mismatch|windowTrim_mismatch|rearCabin_mismatch|doorPanels_mismatch|wheels_mismatch|centerConsole_mismatch|bodySurfacing_mismatch|glasshouse_mismatch/i.test(
        reason
      )
    )
  ) {
    return "Final QA guard rejected the edit because a critical visible vehicle part no longer matches the uploaded car closely enough.";
  }
  if (
    hasArtifactFlag(
      qa,
      /deform|warped|warp|morph|stretched|squashed|bad proportions|proportion drift|perspective drift|view drift|angle drift|wrong angle|pose drift|geometry|crop_tightened|vehicle_cut_off_more|background_overpowered_vehicle|interior_background_intrusion|juniper_model3_highland_drift|modely_became_model3|model_s_proportion_drift|models_became_model3|model_x_proportion_drift|modelx_became_modely|cybertruck_softened_body|cybertruck_generic_pickup_drift|cybertruck_became_generic_pickup|tesla_trim_drift|plaid_trim_drift|performance_trim_drift|cyberbeast_trim_drift|front_fascia_volume_drift|center_nose_shape_drift|lower_intake_shape_drift|hood_to_bumper_intersection_drift|sensor_circle_drift|horizontal_fascia_crease_drift|front_fascia_topology_crop_drift/i
    )
  ) {
    return "Final QA guard rejected the edit because the vehicle geometry, stance, or camera angle drifted from the upload.";
  }
  if (
    hasArtifactFlag(
      qa,
      /juniper_light_bar_removed|juniper_split_headlights_lost|juniper_legacy_front_regression|modely_juniper_regression|front_light_bar_broken|lower_main_lamps_missing|legacy_upper_lamp_pods_added|side_profile_front_signature_drift|front_corner_identity_drift|front_identity_crop_drift|front_fascia_volume_drift|center_nose_shape_drift|lower_intake_shape_drift|hood_to_bumper_intersection_drift|sensor_circle_drift|horizontal_fascia_crease_drift|front_fascia_topology_crop_drift/i
    )
  ) {
    return "Final QA guard rejected the edit because the refreshed Model Y / Juniper front-end identity drifted toward the wrong design language.";
  }
  if (
    hasArtifactFlag(
      qa,
      /front_passenger_door_closed_from_open|front_driver_door_closed_from_open|rear_passenger_door_closed_from_open|rear_driver_door_closed_from_open|door_state_changed/i
    )
  ) {
    return "Final QA guard rejected the edit because an opened door or other visible panel state changed from the upload.";
  }
  if (hasArtifactFlag(qa, /highland_front_regression|highland_interior_regression|highland_became_model_s|model3_highland_regression|model3_became_models/i)) {
    return "Final QA guard rejected the edit because the Tesla Model 3 Highland identity drifted toward the wrong Tesla generation or body family.";
  }
  if (hasArtifactFlag(qa, /model_s_became_model_3|model_s_generic_tesla_front|model_s_proportion_drift|models_became_model3|models_plaid_drift/i)) {
    return "Final QA guard rejected the edit because the Tesla Model S lost its full-size Model S identity.";
  }
  if (hasArtifactFlag(qa, /model_x_became_model_y|model_x_glasshouse_drift|model_x_proportion_drift|modelx_became_modely|modelx_falconwing_drift/i)) {
    return "Final QA guard rejected the edit because the Tesla Model X lost its Model X-specific greenhouse or proportions.";
  }
  if (hasArtifactFlag(qa, /cybertruck_softened_body|cybertruck_stainless_drift|cybertruck_lightbar_drift|cybertruck_generic_pickup_drift|cybertruck_became_generic_pickup/i)) {
    return "Final QA guard rejected the edit because the Cybertruck drifted toward a softer or more generic pickup design.";
  }
  if (
    hasArtifactFlag(
      qa,
      /reflection.*decal|reflection.*graphic|reflection.*logo|reflection.*text|reflected light.*graphic|overhead light.*graphic|painted graphic|drawn on body|trunk graphic|front_badge_missing|front_tesla_badge_missing|front_tesla_badge_added|front_badge_added_when_absent|missing badge|wrong badge|missing logo|wrong logo|missing emblem|wrong emblem|blurred badge|blurred logo|badge drift|logo drift|emblem drift|invented_logo|invented_emblem|invented_badge|badge_added_when_absent|logo_added_when_absent|emblem_added_when_absent/i
    )
  ) {
    return "Final QA guard rejected the edit because reflected lighting or a visible badge/logo/emblem was changed unnaturally.";
  }
  if (
    hasArtifactFlag(
      qa,
      /reflection loss|reflection_removed|reflection_reduced_too_much|gloss drift|gloss_changed|matte drift|matte_changed|finish drift|finish_changed|material drift|material_changed|paint_polished|paint_cleaned_up|vehicle_cleaned_up|body_tone_warmed|became_bronze|became_copper|became_gold|became_champagne|became_stainless|yellow_cast_too_strong|amber_cast|warm_white_balance_drift|neutral_surface_warmed|white_paint_warmed|shade_shift|lime_to_pear_shift|tesla_paint_family_drift|tesla_gray_warmed|stealth_gray_became_brown|stealth_gray_became_green|midnight_silver_became_brown|midnight_silver_became_green/i
    )
  ) {
    return "Final QA guard rejected the edit because the vehicle finish, gloss or matte character, or environmental reflections changed too much from the upload.";
  }
  if (
    hasArtifactFlag(
      qa,
      /scene_anchor_drift|location_identity_drift|location_changed|wrong_location|different_location|warmer_than_anchor|cooler_than_anchor|lighting_temperature_drift|color_temperature_drift/i
    )
  ) {
    return "Final QA guard rejected the edit because the session scene drifted in location identity or warmth/coolness from the established look.";
  }
  const policy = getTeslaEditPolicy(analysis);
  const hasBrandCue = hasVisibleBrandCue(analysis);
  const hasCriticalCustomizations = Boolean(
    analysis?.customFeatures.some((feature) => feature.severity === "critical" && feature.confidence >= 0.55)
  );
  const hasSensitiveColor = Boolean(
    analysis?.riskFlags.some((flag) => /color_sensitive|preserve_exact_shade/i.test(flag))
  );
  const hasTeslaPaintLock = Boolean(analysis?.teslaPaint);
  const hasTeslaDarkGrayLock = Boolean(
    analysis?.teslaPaint?.family === "gray" && analysis.teslaPaint.darkTone
  );
  const minVehicleScore = hasCriticalCustomizations ? 0.96 : 0.94;
  const minModelScore = 0.95;
  const minColorScore = hasTeslaDarkGrayLock
    ? 0.97
    : hasTeslaPaintLock
      ? 0.96
      : hasSensitiveColor
        ? 0.95
        : hasCriticalCustomizations
          ? 0.92
          : 0.88;
  const minCustomizationScore =
    hasSensitiveColor || hasCriticalCustomizations || hasBrandCue || policy.requireStrictQa
      ? 0.97
      : 0.92;

  if (qa.sameVehicleScore < minVehicleScore) {
    return `Final QA guard rejected the edit because vehicle preservation scored ${qa.sameVehicleScore.toFixed(2)} and must be at least ${minVehicleScore.toFixed(2)}.`;
  }

  if (qa.sameModelScore < minModelScore) {
    return `Final QA guard rejected the edit because model preservation scored ${qa.sameModelScore.toFixed(2)} and must be at least ${minModelScore.toFixed(2)}.`;
  }

  if (qa.sameColorScore < minColorScore) {
    return `Final QA guard rejected the edit because color preservation scored ${qa.sameColorScore.toFixed(2)} and must be at least ${minColorScore.toFixed(2)}.`;
  }

  if (qa.sameCustomizationScore < minCustomizationScore) {
    return `Final QA guard rejected the edit because customization preservation scored ${qa.sameCustomizationScore.toFixed(2)} and must be at least ${minCustomizationScore.toFixed(2)}.`;
  }
  if (qa.lightingMatchScore < 0.82) {
    return `Final QA guard rejected the edit because lighting consistency scored ${qa.lightingMatchScore.toFixed(2)} and must be at least 0.82.`;
  }
  if (qa.sceneConsistencyScore < 0.84) {
    return `Final QA guard rejected the edit because session scene consistency scored ${qa.sceneConsistencyScore.toFixed(2)} and must be at least 0.84.`;
  }

  return null;
}

export function getImprovementBlock(options: {
  inputScore: number;
  outputScore: number;
  inputIsStrong: boolean;
  skipComparison?: boolean;
}) {
  if (options.skipComparison) return null;
  const delta = options.outputScore - options.inputScore;
  if (delta >= 3) return null;

  if (delta < 0) {
    return `Output quality scored ${options.outputScore}/100 versus ${options.inputScore}/100 for the upload, so it is worse than the original.`;
  }

  if (options.inputIsStrong) {
    return `The upload already scored ${options.inputScore}/100, so this result is not a meaningful improvement at ${options.outputScore}/100.`;
  }

  return `Output quality scored ${options.outputScore}/100, which is not a meaningful improvement over the upload score of ${options.inputScore}/100.`;
}

function hasArtifactFlag(qa: PhotoQa, pattern: RegExp) {
  return qa.artifactFlags.some((flag) => pattern.test(flag));
}

function hasVisibleBrandCue(analysis?: PhotoAnalysis | null) {
  return Boolean(
    analysis?.customFeatures.some(
      (feature) =>
        feature.confidence >= 0.55 &&
        (feature.tag === "logo" ||
          feature.tag === "emblem" ||
          feature.tag === "badge_change" ||
          /logo|badge|emblem|wordmark|crest/i.test(feature.label))
    )
  );
}

function getFrontBadgeLayoutText(analysis?: PhotoAnalysis | null) {
  const observation = analysis?.observedFacts?.exterior?.badgeAndEmblemLayout;
  if (!observation || observation.confidence < 0.72 || typeof observation.value !== "string") return null;
  return observation.value.toLowerCase();
}

function frontBadgeExpectedPresent(analysis?: PhotoAnalysis | null) {
  const brandPresent = analysis?.observedFacts?.exterior?.frontBrandLogoPresent;
  if (brandPresent && brandPresent.confidence >= 0.72 && brandPresent.value === true) return true;
  const brandAbsent = analysis?.observedFacts?.exterior?.frontBrandLogoAbsent;
  if (brandAbsent && brandAbsent.confidence >= 0.72 && brandAbsent.value === true) return false;
  const presentObservation = analysis?.observedFacts?.exterior?.frontTeslaBadgePresent;
  if (presentObservation && presentObservation.confidence >= 0.72 && presentObservation.value === true) return true;
  const absentObservation = analysis?.observedFacts?.exterior?.frontTeslaBadgeAbsent;
  if (absentObservation && absentObservation.confidence >= 0.72 && absentObservation.value === true) return false;
  const badgeLayout = getFrontBadgeLayoutText(analysis);
  if (!badgeLayout) return false;
  return /front tesla badge present|front tesla emblem present|tesla badge present|tesla emblem present|visible front badge|visible front emblem|hood_center|hood_mounted|emblem on hood|logo on hood|brand emblem|brand logo/i.test(
    badgeLayout
  );
}

function frontBadgeExpectedAbsent(analysis?: PhotoAnalysis | null) {
  const brandAbsent = analysis?.observedFacts?.exterior?.frontBrandLogoAbsent;
  if (brandAbsent && brandAbsent.confidence >= 0.72 && brandAbsent.value === true) return true;
  const brandPresent = analysis?.observedFacts?.exterior?.frontBrandLogoPresent;
  if (brandPresent && brandPresent.confidence >= 0.72 && brandPresent.value === true) return false;
  const absentObservation = analysis?.observedFacts?.exterior?.frontTeslaBadgeAbsent;
  if (absentObservation && absentObservation.confidence >= 0.72 && absentObservation.value === true) return true;
  const presentObservation = analysis?.observedFacts?.exterior?.frontTeslaBadgePresent;
  if (presentObservation && presentObservation.confidence >= 0.72 && presentObservation.value === true) return false;
  const badgeLayout = getFrontBadgeLayoutText(analysis);
  if (!badgeLayout) return false;
  return /debadged|no front (badge|logo|emblem)|front (badge|logo|emblem) absent|without front (badge|logo|emblem)|smooth nose without badge|clean nose without badge|no tesla badge|no tesla emblem/i.test(
    badgeLayout
  );
}

function isModelYJuniper(analysis?: PhotoAnalysis | null) {
  return analysis?.resolvedIdentity?.generationCode === "model_y_juniper";
}

function isModel3Highland(analysis?: PhotoAnalysis | null) {
  return analysis?.resolvedIdentity?.generationCode === "model_3_highland";
}

function isModelSFamily(analysis?: PhotoAnalysis | null) {
  return analysis?.resolvedIdentity?.modelFamily === "model_s";
}

function isModelXFamily(analysis?: PhotoAnalysis | null) {
  return analysis?.resolvedIdentity?.modelFamily === "model_x";
}

function isCybertruckFamily(analysis?: PhotoAnalysis | null) {
  return analysis?.resolvedIdentity?.modelFamily === "cybertruck";
}

function buildTeslaPaintQaPrompt(analysis?: PhotoAnalysis | null) {
  if (!analysis?.teslaPaint) return "";
  const label = formatTeslaPaintLabel(analysis.teslaPaint);
  let instruction = ` This Tesla paint is locked to ${label}. Be strict about preserving that exact factory shade family, not just a generic color word.`;
  if (analysis.teslaPaint.family === "gray") {
    instruction +=
      " Do not let this gray drift greener, browner, olive, bronze, or muddy. Use artifact flags tesla_paint_family_drift, tesla_gray_warmed, stealth_gray_became_brown, stealth_gray_became_green, midnight_silver_became_brown, or midnight_silver_became_green when relevant.";
  }
  return instruction;
}

function buildTeslaTrimQaPrompt(analysis?: PhotoAnalysis | null) {
  const trimId = getPreferredTeslaTrimId({
    model: analysis?.model,
    resolvedIdentity: analysis?.resolvedIdentity,
    identityHypotheses: analysis?.identityHypotheses,
    rawTrimLabel: analysis?.rawIdentitySuggestions?.trimSuggestion,
  });
  const trimLabel = formatVehicleTrimDisplayLabel(trimId);
  if (!trimLabel) return "";
  const trimGuidance = getTeslaTrimQaGuidance(trimId);
  return ` This Tesla trim is locked to ${trimLabel}. Be strict about preserving the uploaded trim-specific exterior language. Reject edits that remove clearly visible ${trimLabel} cues or invent higher/lower trim hardware that was not present in the upload. Use artifact flags tesla_trim_drift, plaid_trim_drift, performance_trim_drift, or cyberbeast_trim_drift when relevant.${trimGuidance ? ` ${trimGuidance}` : ""}`;
}

function buildBadgeAbsenceQaPrompt(analysis?: PhotoAnalysis | null) {
  if (!frontBadgeExpectedAbsent(analysis)) return "";
  return " The original front end appears debadged with no visible front logo/emblem. Fail or retry if the edit invents or restores any front badge, emblem, or wordmark that was absent in the upload. Use artifact flags invented_logo, invented_emblem, invented_badge, badge_added_when_absent, logo_added_when_absent, or emblem_added_when_absent when relevant.";
}

function buildBadgePresenceQaPrompt(analysis?: PhotoAnalysis | null) {
  if (!frontBadgeExpectedPresent(analysis)) return "";
  return " The original front end has a visible front brand logo/emblem. Fail or retry if the edit removes it, relocates it, changes its finish, or blurs it away. Use artifact flags front_badge_missing, front_tesla_badge_missing, missing_logo, wrong_logo, missing_emblem, or emblem_drift when relevant.";
}

function isModelYBaseRwdJuniper(analysis?: PhotoAnalysis | null) {
  if (!analysis || analysis.resolvedIdentity?.generationCode !== "model_y_juniper") return false;
  const trimId = getPreferredTeslaTrimId({
    model: analysis.model,
    resolvedIdentity: analysis.resolvedIdentity,
    identityHypotheses: analysis.identityHypotheses,
    rawTrimLabel: analysis.rawIdentitySuggestions?.trimSuggestion,
  });
  return trimId === "model_y_base";
}

function buildIdentitySpecificQaPrompt(analysis?: PhotoAnalysis | null) {
  if (isModelYJuniper(analysis)) {
    if (isModelYBaseRwdJuniper(analysis)) {
      return ` This vehicle is a refreshed Tesla Model Y Juniper Base RWD. Be extra strict about preserving the Base RWD front-end identity exactly as uploaded: slim upper light treatment that can read more segmented or less continuously illuminated than Premium, split headlight architecture with the main lamps lower in the fascia, cleaner debadged nose area, the exact center nose volume, hood-to-bumper shutline behavior, lower intake opening shape, subtle horizontal fascia crease behavior, sensor-circle placement when visible, and Model Y SUV front proportions. Also preserve any visible open-door state exactly as uploaded. Reject outputs that revert it to the legacy Model Y front with larger separated headlights or the old fascia, drift toward a generic rounded Tesla nose or a Model 3 Highland-style sedan front, force a Premium-style continuous upper light bar, add legacy upper lamp pods, remove the lower main lamps, puff out the front bumper volume, change the center nose shape, change the hood-to-bumper intersection, change the lower intake slot geometry, change the sensor-circle placement or visibility unnaturally, add a front badge on a clean nose, or close a clearly open front door. Use artifact flags modely_juniper_regression, modely_became_model3, juniper_light_bar_removed, juniper_split_headlights_lost, juniper_legacy_front_regression, juniper_model3_highland_drift, legacy_upper_lamp_pods_added, lower_main_lamps_missing, front_light_bar_broken, front_identity_crop_drift, front_fascia_topology_crop_drift, front_fascia_volume_drift, center_nose_shape_drift, lower_intake_shape_drift, hood_to_bumper_intersection_drift, sensor_circle_drift, horizontal_fascia_crease_drift, front_passenger_door_closed_from_open, or front_driver_door_closed_from_open when relevant.${buildTeslaTrimQaPrompt(analysis)}${buildTeslaPaintQaPrompt(analysis)}${buildBadgePresenceQaPrompt(analysis)}${buildBadgeAbsenceQaPrompt(analysis)}`;
    }
    return ` This vehicle is a refreshed Tesla Model Y / Juniper. Be extra strict about preserving the continuous front light-bar look, the slim upper light signature, the split headlight architecture with the main lamps lower in the fascia, the smoother minimal front bumper language, the exact center nose volume, the hood-to-bumper shutline behavior, the lower intake opening shape, and the Model Y SUV front proportions. Also preserve any visible open-door state exactly as uploaded. Reject outputs that revert it to the legacy Model Y front with larger separated headlights or the old fascia, drift toward a generic rounded Tesla nose or a Model 3 Highland-style sedan front, add legacy upper lamp pods, remove the lower main lamps, puff out the front bumper volume, change the center nose shape, change the hood-to-bumper intersection, change the lower intake slot geometry, break the front light bar, or close a clearly open front door. Use artifact flags modely_juniper_regression, modely_became_model3, juniper_light_bar_removed, juniper_split_headlights_lost, juniper_legacy_front_regression, juniper_model3_highland_drift, legacy_upper_lamp_pods_added, lower_main_lamps_missing, front_light_bar_broken, front_fascia_volume_drift, center_nose_shape_drift, lower_intake_shape_drift, hood_to_bumper_intersection_drift, front_passenger_door_closed_from_open, or front_driver_door_closed_from_open when relevant.${buildTeslaTrimQaPrompt(analysis)}${buildTeslaPaintQaPrompt(analysis)}${buildBadgePresenceQaPrompt(analysis)}${buildBadgeAbsenceQaPrompt(analysis)}`;
  }

  if (isModel3Highland(analysis)) {
    return ` This vehicle is a Tesla Model 3 Highland. Be extra strict about preserving the slimmer Highland headlight signature, the clean Highland front fascia language, and Highland interior/control cues when visible. Reject outputs that revert it to the pre-Highland front or invent older steering-column stalk/dashboard cues, or that drift into Model S scale. Use artifact flags model3_highland_regression, model3_became_models, highland_front_regression, highland_interior_regression, highland_became_model_s, or highland_stalk_drift when relevant.${buildTeslaTrimQaPrompt(analysis)}${buildTeslaPaintQaPrompt(analysis)}${buildBadgePresenceQaPrompt(analysis)}${buildBadgeAbsenceQaPrompt(analysis)}`;
  }

  if (isModelSFamily(analysis)) {
    return ` This vehicle is a Tesla Model S. Preserve full-size liftback sedan proportions, Model S glasshouse, and Model S-specific front/rear identity. Reject outputs that shrink it into Model 3 proportions, drift toward a generic Tesla nose, lose the larger Model S body surfacing, or hallucinate Plaid-only aero when it is not visible. Use artifact flags models_became_model3, models_plaid_drift, model_s_became_model_3, model_s_generic_tesla_front, or model_s_proportion_drift when relevant.${buildTeslaTrimQaPrompt(analysis)}${buildTeslaPaintQaPrompt(analysis)}${buildBadgePresenceQaPrompt(analysis)}${buildBadgeAbsenceQaPrompt(analysis)}`;
  }

  if (isModelXFamily(analysis)) {
    return ` This vehicle is a Tesla Model X. Preserve the taller Model X greenhouse, windshield-to-roof flow, overall larger SUV/MPV identity, and Falcon Wing-door architecture cues when visible. Reject outputs that drift into Model Y-like proportions or lose key Model X roofline/glasshouse/Falcon-Wing cues. Use artifact flags modelx_falconwing_drift, modelx_became_modely, model_x_became_model_y, model_x_glasshouse_drift, or model_x_proportion_drift when relevant.${buildTeslaTrimQaPrompt(analysis)}${buildTeslaPaintQaPrompt(analysis)}${buildBadgePresenceQaPrompt(analysis)}${buildBadgeAbsenceQaPrompt(analysis)}`;
  }

  if (isCybertruckFamily(analysis)) {
    return ` This vehicle is a Tesla Cybertruck. Preserve the sharply angular wedge-like body planes, stainless-steel character, and Cybertruck-specific front light-bar language. Reject outputs that round the body, paint it like a normal truck, or turn it into a generic pickup. Use artifact flags cybertruck_softened_body, cybertruck_stainless_drift, cybertruck_lightbar_drift, cybertruck_generic_pickup_drift, or cybertruck_became_generic_pickup when relevant.${buildTeslaTrimQaPrompt(analysis)}${buildTeslaPaintQaPrompt(analysis)}${buildBadgePresenceQaPrompt(analysis)}${buildBadgeAbsenceQaPrompt(analysis)}`;
  }

  return `${buildTeslaTrimQaPrompt(analysis)}${buildTeslaPaintQaPrompt(analysis)}${buildBadgePresenceQaPrompt(analysis)}${buildBadgeAbsenceQaPrompt(analysis)}`;
}

function shouldForceModelYBaseRwdQaIdentityRefs(analysis?: PhotoAnalysis | null) {
  const trimId = getPreferredTeslaTrimId({
    model: analysis?.model,
    resolvedIdentity: analysis?.resolvedIdentity,
    identityHypotheses: analysis?.identityHypotheses,
    rawTrimLabel: analysis?.rawIdentitySuggestions?.trimSuggestion,
  });
  return trimId === "model_y_base" && analysis?.photoType === "exterior";
}

function shouldUseFrontIdentityCropQa(analysis?: PhotoAnalysis | null) {
  return (
    isModelYBaseRwdJuniper(analysis) &&
    analysis?.photoType === "exterior" &&
    (analysis.viewAngle === "front" || analysis.viewAngle === "front_three_quarter")
  );
}

function shouldUseModelYBaseRwdDarkFrontOnlyQaRefs(analysis?: PhotoAnalysis | null) {
  return (
    isModelYBaseRwdJuniper(analysis) &&
    analysis?.photoType === "exterior" &&
    (analysis.viewAngle === "front" || analysis.viewAngle === "front_three_quarter") &&
    analysis.teslaPaint?.darkTone === true
  );
}

function shouldUseModelYBaseRwdFrontFasciaTopologyQa(analysis?: PhotoAnalysis | null) {
  return shouldUseModelYBaseRwdDarkFrontOnlyQaRefs(analysis);
}

function mergeReasons(...parts: Array<string | null | undefined>) {
  return parts.map((part) => part?.trim()).filter(Boolean).join(" ");
}

function clamp01(value: number) {
  return Math.max(0, Math.min(1, value));
}

export function buildRetryInstructions(options: {
  analysis?: PhotoAnalysis | null;
  qa?: PhotoQa | null;
  finalQaBlockReason?: string | null;
}) {
  const instructions: string[] = [];
  const qa = options.qa;
  const analysis = options.analysis;

  if (!qa && !analysis) return instructions;

  const retryClass = classifyRetryDrift({
    analysis,
    qa,
    finalQaBlockReason: options.finalQaBlockReason,
  });
  const retryClassPrompts: Partial<Record<RetryDriftClass, string>> = {
    identity_drift:
      "Use the uploaded car and same-session identity refs as the authority. If identity and scene conflict, preserve the car and weaken the scene edit.",
    trim_mismatch:
      "Keep the detected trim and generation exact. Do not borrow fascia, lamp, wheel, or badge cues from a neighboring trim or year family.",
    wheel_drift:
      "Preserve the original wheels and tires exactly, including cover geometry, finish, sidewall detail, and visible proportions.",
    crop_drift:
      "Lock framing and camera geometry. Keep the same crop, field of view, camera distance, and horizon; replace environment pixels only.",
    location_dominant:
      "Reduce location influence. Keep the car authoritative and make the background more generic/secondary when it starts to rewrite vehicle identity or reflections.",
    lighting_mismatch:
      "Match the requested lighting more precisely, but do not warm/cool the vehicle finish into a different paint family or scene temperature.",
    artifact:
      "Favor a cleaner, more conservative edit. Avoid masking artifacts, warped panels, text-like reflections, and over-smoothed surfaces.",
    interior_layout_drift:
      "Preserve the exact cabin architecture and camera angle. Keep dashboard, center console, rear-screen layout, and seat geometry fixed.",
    interior_scene_contract_drift:
      "Edit strategy was interior: keep the cabin as the locked base image. Do not generate an exterior hero shot, do not widen a close-up, and only place the requested location through real window glass or as very soft ambient/reflection per INTERIOR_GLASS_ENV_SWAP or INTERIOR_CONSTRAINED_AMBIENT. Never shrink how much of the frame the interior occupies, never crop tighter on seats or dash to expand the outside view, and never push the cabin off-center so the background wins.",
  };
  const retryClassPrompt = retryClassPrompts[retryClass];
  if (retryClassPrompt) {
    instructions.push(retryClassPrompt);
  }

  if (qa?.hardBlockReasons.includes("generation_mismatch")) {
    instructions.push(
      "Preserve the detected vehicle generation exactly. Do not drift into another year family, refresh, or pre-refresh design."
    );
  }

  const partFixes: Array<[string, string]> = [
    ["frontHeadlights", "Preserve the exact front headlight shape, width, taper, and generation-specific signature."],
    ["frontFascia", "Preserve the exact front fascia contour, openings, trim layout, and bumper surfacing."],
    ["rearCabin", "Preserve the rear-cabin layout exactly, including rear screen presence versus vents-only layout, the rear-screen housing position, and the trim directly around it."],
    ["doorPanels", "Preserve the exact door-panel generation, geometry, trim lines, handle-area shape, material breakup, and original colors."],
    ["wheels", "Preserve the exact wheel design, wheel-cover style, finish, and visible proportions."],
    ["tires", "Preserve the visible tire sidewall details, tire profile, and any readable tire specification cues."],
    ["mirrorCaps", "Preserve the mirror-cap color, finish, and shape exactly as uploaded."],
    ["windowTrim", "Preserve the exact window-trim finish and chrome-delete style."],
    ["dashboard", "Preserve the dashboard layout, camera angle, and generation-specific screen/dashboard arrangement."],
    ["seats", "Preserve the seat pattern, upholstery shape, original seat color, and visible stitching/perforation cues."],
    ["bodySurfacing", "Preserve the exact body surfacing, panel curvature, stance, and crease geometry."],
  ];

  for (const [part, instruction] of partFixes) {
    if (
      qa?.hardBlockReasons.includes(`${part}_mismatch`) ||
      qa?.partFailures.some((failure) => failure.startsWith(`${part}:`))
    ) {
      instructions.push(instruction);
    }
  }

  if (qa?.artifactFlags.some((flag) => /orientation_flip|left_right_flip|mirrored_vehicle|facing_direction_changed/i.test(flag))) {
    instructions.push("Do not mirror, flip, or reverse the car. Keep the original left-right facing direction exactly.");
  }

  if (qa?.artifactFlags.some((flag) => /geometry|deform|warped|pose_drift|angle_drift/i.test(flag))) {
    instructions.push(
      "Lock the original camera angle, stance, proportions, and panel geometry. Do not widen, narrow, rotate, or reshape the vehicle."
    );
  }

  if (
    qa?.artifactFlags.some((flag) =>
      /crop_tightened|vehicle_cut_off_more|background_overpowered_vehicle|interior_background_intrusion|field_of_view_widened|off_center_became_centered|closeup_became_wide|detail_shot_regression|hero_shot_regression|wheel_detail_crop_drift|wheel_detail_became_hero|wheel_arch_spacing_drift|extra_bodywork_revealed|detail_light_crop_drift|detail_rear_light_crop_drift|detail_badge_crop_drift|detail_screen_crop_drift|detail_mirror_crop_drift|detail_trim_crop_drift|detail_rear_corner_crop_drift|detail_charge_port_crop_drift|detail_fender_marker_crop_drift|detail_rear_badge_trunk_crop_drift/i.test(
        flag
      )
    )
  ) {
    instructions.push(
      "Keep the vehicle as the primary subject and preserve the original framing priority. Do not crop the car tighter, cut off more of it, widen a close-up into a generic wide shot, recenter an intentionally off-center composition, or let the replacement background dominate the composition."
    );
  }

  if (qa?.artifactFlags.some((flag) => /shade_shift|lime_to_pear_shift|body_tone_warmed/i.test(flag))) {
    instructions.push("Match the uploaded body shade exactly. Do not shift the paint tone warmer, duller, muddier, or toward another shade.");
  }
  if (qa?.artifactFlags.some((flag) => /yellow_cast_too_strong|amber_cast|warm_white_balance_drift|neutral_surface_warmed|white_paint_warmed/i.test(flag))) {
    instructions.push(
      "Keep white balance realistic and neutral. Do not warm the entire image into a yellow/orange grade, and do not turn white, silver, grey, concrete, or trim surfaces creamy, amber, or golden."
    );
  }
  if (
    qa?.artifactFlags.some((flag) =>
      /tesla_paint_family_drift|tesla_gray_warmed|stealth_gray_became_brown|stealth_gray_became_green|midnight_silver_became_brown|midnight_silver_became_green/i.test(
        flag
      )
    )
  ) {
    instructions.push(
      `Keep the Tesla paint identity exact${analysis?.teslaPaint ? `: ${formatTeslaPaintLabel(analysis.teslaPaint)}` : ""}. Do not let the body tone drift greener, browner, bronze, olive, or muddier than the upload.`
    );
  }
  if (qa?.artifactFlags.some((flag) => /tesla_trim_drift|plaid_trim_drift|performance_trim_drift|cyberbeast_trim_drift/i.test(flag))) {
    const preferredTrimLabel = formatVehicleTrimDisplayLabel(
      getPreferredTeslaTrimId({
        model: analysis?.model,
        resolvedIdentity: analysis?.resolvedIdentity,
        identityHypotheses: analysis?.identityHypotheses,
        rawTrimLabel: analysis?.rawIdentitySuggestions?.trimSuggestion,
      })
    );
    instructions.push(
      `Keep the Tesla trim identity exact${preferredTrimLabel ? `: ${preferredTrimLabel}` : ""}. Do not invent trim-specific hardware that was not visible, and do not remove trim-specific cues that were visible in the upload.`
    );
  }

  if (
    qa?.artifactFlags.some((flag) =>
      /pasted_composite_look|upload_lighting_carried_over|shadow_direction_mismatch|missing_ground_shadow|car_flatter_than_scene|old_scene_reflection_persisted|reflection_scene_mismatch/i.test(
        flag
      )
    )
  ) {
    instructions.push(
      "Fully relight the vehicle into the new scene: light the car from the same sun direction implied by the scene's other shadows, cast a ground shadow that matches those shadows in direction, length, hardness, and darkness, match the car's exposure and contrast to the environment, and replace all paint/glass reflections with the new surroundings. The car must look genuinely photographed in place, never like a cutout composited over a backdrop."
    );
  }

  if (qa?.artifactFlags.some((flag) => /reflection_became_graphic|reflection_became_text|reflection_removed|reflection_reduced_too_much/i.test(flag))) {
    instructions.push(
      "Treat bright patterns on paint and glass as reflections only. Do not turn them into graphics or text, and do not flatten or remove them excessively."
    );
  }

  if (qa?.artifactFlags.some((flag) => /old_scene_reflection_persisted|reflection_scene_mismatch/i.test(flag))) {
    instructions.push(
      "Update reflections to match the requested scene. Do not keep reflections from the original location when the new background is different."
    );
  }

  if (qa?.artifactFlags.some((flag) => /front_badge_missing|front_tesla_badge_missing|front_tesla_badge_added|front_badge_added_when_absent|missing_badge|wrong_badge|missing_logo|wrong_logo|missing_emblem|wrong_emblem|invented_logo|invented_emblem|invented_badge|badge_added_when_absent|logo_added_when_absent|emblem_added_when_absent|detail_badge_crop_drift|badges_mismatch/i.test(flag))) {
    instructions.push("Preserve all visible badges, logos, emblems, and wheel-center marks exactly in shape, position, and legibility.");
  }
  if (qa?.artifactFlags.some((flag) => /detail_rear_light_crop_drift|taillights_mismatch/i.test(flag))) {
    instructions.push("Preserve the exact rear-light crop and taillight signature. Keep the same taillight size in frame, local rear-panel seams, and the same crop tension.");
  }
  if (qa?.artifactFlags.some((flag) => /detail_screen_crop_drift|dashboard_mismatch|centerConsole_mismatch/i.test(flag))) {
    instructions.push("Preserve the exact screen close-up composition, including screen size in frame, bezel visibility, nearby trim geometry, and any steering-wheel/dashboard obstruction.");
  }
  if (qa?.artifactFlags.some((flag) => /detail_mirror_crop_drift|mirrorCaps_mismatch|windowTrim_mismatch/i.test(flag))) {
    instructions.push("Preserve the exact mirror close-up composition, including mirror size in frame, mirror-cap geometry, nearby glass/window-trim relationship, and local crop tension.");
  }
  if (qa?.artifactFlags.some((flag) => /detail_trim_crop_drift|windowTrim_mismatch|doorPanels_mismatch|chrome_delete_drift|door_handle_drift/i.test(flag))) {
    instructions.push("Preserve the exact trim or door-handle close-up composition, including local trim size in frame, nearby seams, chrome-delete/window-trim finish, and crop tension.");
  }
  if (qa?.artifactFlags.some((flag) => /detail_rear_corner_crop_drift|taillights_mismatch|rearCabin_mismatch|bodySurfacing_mismatch/i.test(flag))) {
    instructions.push("Preserve the exact rear-corner / bumper-corner close-up composition, including taillight-to-bumper relationship, quarter-panel seams, lower bumper visibility, and crop tension.");
  }
  if (qa?.artifactFlags.some((flag) => /detail_charge_port_crop_drift|charge_port_drift|bodySurfacing_mismatch/i.test(flag))) {
    instructions.push("Preserve the exact charge-port close-up composition, including port-door size in frame, local cutlines, nearby rear-quarter geometry, and crop tension.");
  }
  if (qa?.artifactFlags.some((flag) => /detail_fender_marker_crop_drift|frontFascia_mismatch|bodySurfacing_mismatch/i.test(flag))) {
    instructions.push("Preserve the exact front-fender side-marker / camera close-up composition, including local marker-or-camera size in frame, nearby fender seam relationships, wheel-arch proximity, and crop tension.");
  }
  if (qa?.artifactFlags.some((flag) => /detail_rear_badge_trunk_crop_drift|badges_mismatch|rearCabin_mismatch|bodySurfacing_mismatch/i.test(flag))) {
    instructions.push("Preserve the exact rear badge / trunk-shutline close-up composition, including badge size in frame, local shutline placement, nearby rear-panel geometry, and crop tension.");
  }
  if (qa?.artifactFlags.some((flag) => /detail_fender_marker_crop_drift|frontFascia_mismatch|bodySurfacing_mismatch/i.test(flag))) {
    instructions.push("Preserve the exact front-fender side-marker / camera close-up composition, including local marker-or-camera size in frame, nearby fender seam relationships, and crop tension.");
  }
  if (qa?.artifactFlags.some((flag) => /detail_rear_badge_trunk_crop_drift|badges_mismatch|rearCabin_mismatch|bodySurfacing_mismatch/i.test(flag))) {
    instructions.push("Preserve the exact rear badge / trunk-shutline close-up composition, including badge scale, trunk or liftgate shutline placement, nearby rear-panel relationships, and crop tension.");
  }
  if (frontBadgeExpectedAbsent(analysis) && qa?.artifactFlags.some((flag) => /invented_logo|invented_emblem|invented_badge|badge_added_when_absent|logo_added_when_absent|emblem_added_when_absent/i.test(flag))) {
    instructions.push("Keep the front fascia debadged exactly as uploaded. Do not add or restore any Tesla front logo, emblem, badge, or wordmark when the source front end is clean.");
  }
  if (frontBadgeExpectedPresent(analysis) && qa?.artifactFlags.some((flag) => /front_badge_missing|front_tesla_badge_missing|missing_logo|wrong_logo|missing_emblem|wrong_emblem/i.test(flag))) {
    instructions.push("Keep the visible front Tesla badge/emblem exactly as uploaded. Do not remove it, move it, blur it away, or change its finish.");
  }

  if (qa?.artifactFlags.some((flag) => /logo_finish_changed|badge_finish_changed|emblem_finish_changed/i.test(flag))) {
    instructions.push("Preserve the original badge, logo, and emblem finish exactly, including blacked-out, satin, dark chrome, or metallic appearance.");
  }

  if (qa?.artifactFlags.some((flag) => /invented_person|invented_driver|invented_passenger|occupant_added/i.test(flag))) {
    instructions.push("Do not add any people, drivers, passengers, or silhouettes unless they are clearly present in the original upload.");
  }

  if (qa?.artifactFlags.some((flag) => /rear_screen_missing|rear_screen_removed|rear_vents_invented/i.test(flag))) {
    instructions.push("Keep the rear-cabin screen on the back of the front center console and its surrounding trim exactly as uploaded. Do not replace a rear screen with vents-only trim or move it to a different position.");
  }

  if (qa?.artifactFlags.some((flag) => /stalk_invented|steering_stalk_invented|highland_stalk_drift/i.test(flag))) {
    instructions.push("Do not invent steering-column stalks. Preserve the refreshed steering and control layout exactly as uploaded.");
  }

  if (
    qa?.artifactFlags.some((flag) =>
      /juniper_light_bar_removed|juniper_split_headlights_lost|juniper_legacy_front_regression|juniper_model3_highland_drift|modely_juniper_regression|modely_became_model3|front_light_bar_broken|lower_main_lamps_missing|legacy_upper_lamp_pods_added|side_profile_front_signature_drift|front_corner_identity_drift|front_identity_crop_drift|front_fascia_topology_crop_drift|sensor_circle_drift|horizontal_fascia_crease_drift/i.test(
        flag
      )
    )
  ) {
    instructions.push(
      isModelYBaseRwdJuniper(analysis)
        ? "Keep the Model Y Base RWD Juniper front exactly: preserve the slim upper light treatment that can read more segmented than Premium, the lower main lamps in the fascia, the clean debadged nose, and the exact Base front geometry. Do not drift to the legacy Model Y front, a Premium-style continuous upper light bar, or a Model 3 Highland-style nose."
        : "Keep the refreshed Model Y / Juniper front exactly: preserve the continuous front light-bar look, slim upper light signature, lower main lamps in the fascia, and smooth minimal bumper. Do not drift to the legacy Model Y front or to a Model 3 Highland-style nose."
    );
  }

  if (
    qa?.artifactFlags.some((flag) =>
      /session_reference_drift|side_profile_front_signature_drift|front_corner_identity_drift|interior_layout_drift|same_session_identity_drift/i.test(
        flag
      )
    )
  ) {
    instructions.push(
      "Use the attached same-session vehicle references as the identity authority. Preserve their matching fascia geometry, lamp signatures, greenhouse, wheel design, dashboard layout, seat forms, and trim structure while keeping this shot's own composition."
    );
  }

  if (
    qa?.artifactFlags.some((flag) =>
      /highland_front_regression|highland_interior_regression|highland_became_model_s|highland_stalk_drift|model3_highland_regression|model3_became_models/i.test(
        flag
      )
    )
  ) {
    instructions.push(
      "Keep the Tesla Model 3 Highland identity exactly: preserve the slim Highland front-end language and the Highland interior/control layout. Do not revert to pre-Highland cues or invent older stalk/dashboard hardware."
    );
  }

  if (
    qa?.artifactFlags.some((flag) =>
      /model_s_became_model_3|model_s_generic_tesla_front|model_s_proportion_drift|models_became_model3|models_plaid_drift/i.test(flag)
    )
  ) {
    instructions.push(
      "Keep the Tesla Model S full-size liftback identity: preserve Model S proportions, greenhouse, and front/rear language. Do not shrink it into Model 3 proportions or a generic Tesla nose."
    );
  }

  if (
    qa?.artifactFlags.some((flag) =>
      /model_x_became_model_y|model_x_glasshouse_drift|model_x_proportion_drift|modelx_became_modely|modelx_falconwing_drift/i.test(flag)
    )
  ) {
    instructions.push(
      "Keep the Tesla Model X identity exactly: preserve the taller greenhouse, windshield-to-roof flow, larger Model X proportions, and Falcon Wing-door architecture cues when visible. Do not drift into a Model Y-like body."
    );
  }

  if (
    qa?.artifactFlags.some((flag) =>
      /cybertruck_softened_body|cybertruck_stainless_drift|cybertruck_lightbar_drift|cybertruck_generic_pickup_drift|cybertruck_became_generic_pickup/i.test(
        flag
      )
    )
  ) {
    instructions.push(
      "Keep the Cybertruck exactly: preserve the sharp wedge body planes, stainless-steel character, and Cybertruck front light-bar language. Do not round it off or turn it into a generic painted pickup."
    );
  }

  if (qa?.artifactFlags.some((flag) => /tire_sidewall_blurred|wheel_detail_simplified|wheel_cover_simplified/i.test(flag))) {
    instructions.push("Preserve wheel-cover geometry and any readable tire sidewall lettering or numbering with higher clarity.");
  }
  if (
    qa?.artifactFlags.some((flag) =>
      /wheel_detail_crop_drift|wheel_detail_became_hero|wheel_arch_spacing_drift|extra_bodywork_revealed|field_of_view_widened|closeup_became_wide|detail_shot_regression|hero_shot_regression/i.test(
        flag
      )
    )
  ) {
    instructions.push("Keep the output as the same wheel-led close-up. Do not zoom out, reveal more bodywork, recenter the wheel, or turn it into a broader exterior hero composition.");
  }

  if (
    qa?.artifactFlags.some((flag) =>
      /interior_trim_recolored|door_panel_recolored|dashboard_trim_recolored|console_trim_recolored|seat_recolored/i.test(
        flag
      )
    )
  ) {
    instructions.push("Preserve the original interior colors and materials exactly. Do not recolor door panels, dashboard trim, console trim, rear-console trim, or seats to match the body or the new background.");
  }

  if (
    qa?.artifactFlags.some((flag) =>
      /interior_angle_drift|driver_view_became_centered|passenger_view_became_centered|recentered_dashboard|camera_position_changed|cabin_perspective_warped|steering_wheel_angle_changed/i.test(
        flag
      )
    )
  ) {
    instructions.push(
      "Keep the same interior camera position and angle as the upload. Do not recenter an oblique driver/passenger view into a centered cabin shot. Preserve dutch tilt, wide-angle distortion, dash-to-steering geometry, and steering-wheel obstruction exactly—do not level the horizon or straighten the cockpit."
    );
  }

  if (qa?.artifactFlags.some((flag) => /hood_opened|hood_closed|frunk_opened|frunk_closed|trunk_opened|trunk_closed|liftgate_opened|liftgate_closed|door_state_changed/i.test(flag))) {
    instructions.push("Preserve the exact open-versus-closed state of the hood, frunk, trunk, liftgate, doors, and windows. Do not open or close panels that were not changed in the source photo.");
  }
  if (
    qa?.artifactFlags.some((flag) =>
      /front_passenger_door_closed_from_open|front_driver_door_closed_from_open|rear_passenger_door_closed_from_open|rear_driver_door_closed_from_open/i.test(
        flag
      )
    )
  ) {
    instructions.push("Keep every visible door state exactly as uploaded. If a specific Tesla door is open in the source image, keep that same door open in the result.");
  }
  if (
    qa?.artifactFlags.some((flag) =>
      /legacy_upper_lamp_pods_added|lower_main_lamps_missing|front_light_bar_broken/i.test(flag)
    )
  ) {
    instructions.push("Keep the Juniper front-lamp architecture exactly: preserve the continuous upper light bar, the lower main lamps, and do not add legacy upper headlamp pods.");
  }

  if (analysis?.resolvedIdentity?.yearRange && !analysis.resolvedIdentity.exactYear) {
    instructions.push(
      `Stay within the detected year range ${analysis.resolvedIdentity.yearRange[0]}-${analysis.resolvedIdentity.yearRange[1]} and avoid cues from outside that generation window.`
    );
  }

  if (options.finalQaBlockReason) {
    instructions.push(`Fix the specific QA block reason: ${options.finalQaBlockReason}`);
  }

  return Array.from(new Set(instructions)).slice(0, 8);
}

export function scoreQaCandidate(options: {
  qa: PhotoQa;
  outputQuality: OutputQualityAssessment;
  betterThanInput: boolean;
  analysis?: PhotoAnalysis | null;
}) {
  const { qa, outputQuality } = options;
  const sensitiveIdentityDetailType = getSensitiveIdentityDetailType(options.analysis);
  const sensitiveDetailPenalty = sensitiveIdentityDetailType
    ? Number(
        qa.artifactFlags.some((flag) =>
          sensitiveIdentityDetailType === "wheel"
            ? /wheel_detail_crop_drift|wheel_detail_became_hero|wheel_arch_spacing_drift|extra_bodywork_revealed|field_of_view_widened|closeup_became_wide|detail_shot_regression|hero_shot_regression|wheels_mismatch|wheel_detail_simplified|wheel_cover_simplified|tire_sidewall_blurred/i.test(
                flag
              )
            : sensitiveIdentityDetailType === "front_light"
              ? /detail_light_crop_drift|front_identity_crop_drift|front_corner_identity_drift|frontHeadlights_mismatch|front_light_bar_broken|lower_main_lamps_missing|legacy_upper_lamp_pods_added/i.test(
                  flag
                )
              : sensitiveIdentityDetailType === "rear_light"
                ? /detail_rear_light_crop_drift|taillights_mismatch|rear_to_front_swap/i.test(flag)
                : sensitiveIdentityDetailType === "badge"
                  ? /detail_badge_crop_drift|missing_badge|wrong_badge|missing_logo|wrong_logo|missing_emblem|wrong_emblem|badge_drift|logo_drift|emblem_drift|badge_finish_changed|logo_finish_changed|emblem_finish_changed/i.test(
                      flag
                    )
                  : sensitiveIdentityDetailType === "screen"
                    ? /detail_screen_crop_drift|dashboard_mismatch|centerConsole_mismatch|rear_screen_missing|recentered_dashboard|interior_layout_drift/i.test(
                        flag
                      )
                    : sensitiveIdentityDetailType === "mirror"
                      ? /detail_mirror_crop_drift|mirrorCaps_mismatch|windowTrim_mismatch|mirror_flip|orientation_flip/i.test(
                          flag
                        )
                      : sensitiveIdentityDetailType === "trim"
                        ? /detail_trim_crop_drift|windowTrim_mismatch|doorPanels_mismatch|chrome_delete_drift|door_handle_drift/i.test(
                            flag
                          )
                        : sensitiveIdentityDetailType === "rear_corner"
                          ? /detail_rear_corner_crop_drift|taillights_mismatch|rearCabin_mismatch|bodySurfacing_mismatch|rear_to_front_swap/i.test(
                              flag
                            )
                          : sensitiveIdentityDetailType === "charge_port"
                            ? /detail_charge_port_crop_drift|charge_port_drift|bodySurfacing_mismatch|taillights_mismatch/i.test(
                                flag
                              )
                            : sensitiveIdentityDetailType === "fender_marker"
                              ? /detail_fender_marker_crop_drift|frontFascia_mismatch|bodySurfacing_mismatch|front_to_rear_swap/i.test(
                                  flag
                                )
                              : /detail_rear_badge_trunk_crop_drift|badges_mismatch|rearCabin_mismatch|bodySurfacing_mismatch/i.test(
                                  flag
                                )
        )
      ) * (sensitiveIdentityDetailType === "wheel" ? 0.14 : 0.08)
    : 0;
  const decisionBonus =
    qa.decision === "pass" ? 0.08 : qa.decision === "pass_with_warning" ? 0.03 : qa.decision === "retry" ? -0.05 : -0.12;
  const artifactPenalty = Math.min(0.18, qa.artifactFlags.length * 0.02);
  const identity = clamp01(
    qa.sameVehicleScore * 0.42 +
      qa.sameModelScore * 0.28 +
      qa.sameCustomizationScore * 0.2 +
      qa.sameColorScore * 0.1 -
      artifactPenalty -
      sensitiveDetailPenalty
  );
  const geometry = clamp01(
    qa.sameVehicleScore * 0.4 +
      (1 - Number(qa.artifactFlags.some((flag) => /geometry|warp|proportion|pose_drift|angle_drift|wheel_arch_spacing_drift/i.test(flag)))) * 0.2 +
      (1 - Number(qa.artifactFlags.some((flag) => /crop_tightened|vehicle_cut_off_more|view_angle_changed|framing_mismatch|zoom_drift|wheel_detail_crop_drift|wheel_detail_became_hero|extra_bodywork_revealed/i.test(flag)))) * 0.2 +
      (1 - Number(qa.hardBlockReasons.some((reason) => /frontHeadlights_mismatch|frontFascia_mismatch|bodySurfacing_mismatch|glasshouse_mismatch/i.test(reason)))) *
        0.2 -
      sensitiveDetailPenalty
  );
  const shotCompliance = clamp01(
    qa.lightingMatchScore * 0.25 +
      qa.backgroundMatchScore * 0.2 +
      qa.sceneConsistencyScore * 0.25 +
      qa.sameCustomizationScore * 0.15 +
      (1 - Number(qa.artifactFlags.some((flag) => /crop_tightened|background_overpowered_vehicle|interior_background_intrusion/i.test(flag)))) *
        0.15
  );
  const visualQuality = clamp01(outputQuality.score / 100 + (options.betterThanInput ? 0.05 : -0.02) + decisionBonus);
  const sceneConsistency = clamp01(qa.sceneConsistencyScore * 0.6 + qa.lightingMatchScore * 0.4);
  const total = clamp01(
    identity * (sensitiveIdentityDetailType ? 0.39 : 0.34) +
      geometry * (sensitiveIdentityDetailType ? 0.24 : 0.21) +
      shotCompliance * (sensitiveIdentityDetailType ? 0.12 : 0.18) +
      visualQuality * 0.15 +
      sceneConsistency * (sensitiveIdentityDetailType ? 0.1 : 0.12)
  );

  return {
    total,
    subscores: {
      identity,
      geometry,
      shotCompliance,
      visualQuality,
      sceneConsistency,
    },
  } satisfies QaCandidateScore;
}

function getExpectedQaParts(analysis?: PhotoAnalysis | null) {
  const parts = new Set<string>();
  const observed = analysis?.observedFacts;
  const resolved = analysis?.resolvedIdentity;
  const sensitiveDetailType = getSensitiveIdentityDetailType(analysis);

  if (sensitiveDetailType === "wheel") {
    parts.add("wheels");
    parts.add("tires");
    parts.add("bodySurfacing");
  }

  if (resolved?.generationCode) {
    parts.add("generation");
  }

  const maybeAdd = (section: Record<string, { confidence: number }>, key: string, partName: string) => {
    if ((section[key]?.confidence ?? 0) >= 0.72) parts.add(partName);
  };

  if (observed) {
    maybeAdd(observed.exterior, "frontHeadlightShape", "frontHeadlights");
    maybeAdd(observed.exterior, "frontLightBarPresent", "frontHeadlights");
    maybeAdd(observed.exterior, "lowerMainLampsPresent", "frontHeadlights");
    maybeAdd(observed.exterior, "legacyUpperLampPodsPresent", "frontHeadlights");
    maybeAdd(observed.exterior, "frontLampArchitecture", "frontHeadlights");
    maybeAdd(observed.exterior, "frontBrandLogoPresent", "badges");
    maybeAdd(observed.exterior, "frontBrandLogoAbsent", "badges");
    maybeAdd(observed.exterior, "frontBrandLogoColor", "badges");
    maybeAdd(observed.exterior, "frontTeslaBadgePresent", "badges");
    maybeAdd(observed.exterior, "frontTeslaBadgeAbsent", "badges");
    maybeAdd(observed.exterior, "badgeAndEmblemLayout", "badges");
    maybeAdd(observed.exterior, "frontFasciaContour", "frontFascia");
    maybeAdd(observed.exterior, "taillightSignature", "taillights");
    maybeAdd(observed.exterior, "driverFrontDoorOpen", "doorPanels");
    maybeAdd(observed.exterior, "passengerFrontDoorOpen", "doorPanels");
    maybeAdd(observed.exterior, "driverRearDoorOpen", "doorPanels");
    maybeAdd(observed.exterior, "passengerRearDoorOpen", "doorPanels");
    maybeAdd(observed.exterior, "hoodOpen", "bodySurfacing");
    maybeAdd(observed.exterior, "frunkOpen", "bodySurfacing");
    maybeAdd(observed.exterior, "trunkOpen", "bodySurfacing");
    maybeAdd(observed.exterior, "liftgateOpen", "bodySurfacing");
    maybeAdd(observed.exterior, "mirrorCapColor", "mirrorCaps");
    maybeAdd(observed.exterior, "mirrorCapFinish", "mirrorCaps");
    maybeAdd(observed.exterior, "windowTrimFinish", "windowTrim");
    maybeAdd(observed.exterior, "bodySurfacingProfile", "bodySurfacing");
    maybeAdd(observed.exterior, "glasshouseShape", "glasshouse");
    maybeAdd(observed.wheelAndTire, "wheelDesign", "wheels");
    maybeAdd(observed.wheelAndTire, "wheelCoverType", "wheels");
    maybeAdd(observed.wheelAndTire, "tireBrandVisible", "tires");
    maybeAdd(observed.wheelAndTire, "tireModelVisible", "tires");
    maybeAdd(observed.interior, "dashboardLayout", "dashboard");
    maybeAdd(observed.interior, "doorPanelGeneration", "doorPanels");
    maybeAdd(observed.interior, "rearScreenPresent", "rearCabin");
    maybeAdd(observed.interior, "rearVentsOnly", "rearCabin");
    maybeAdd(observed.interior, "seatPattern", "seats");
    maybeAdd(observed.interior, "consoleGeneration", "centerConsole");
  }

  if (sensitiveDetailType === "rear_corner") {
    parts.add("taillights");
    parts.add("rearCabin");
    parts.add("bodySurfacing");
  }
  if (sensitiveDetailType === "charge_port") {
    parts.add("taillights");
    parts.add("bodySurfacing");
  }
  if (sensitiveDetailType === "fender_marker") {
    parts.add("frontFascia");
    parts.add("bodySurfacing");
  }
  if (sensitiveDetailType === "rear_badge_trunk") {
    parts.add("badges");
    parts.add("rearCabin");
    parts.add("bodySurfacing");
  }

  return Array.from(parts);
}

function buildPartFailureMap(qa: PhotoQa) {
  const failures = new Map<string, string[]>();
  const push = (part: string, reason: string) => {
    failures.set(part, [...(failures.get(part) ?? []), reason]);
  };

  for (const flag of qa.artifactFlags) {
    if (/headlight|frontHeadlight|wrong angle.*front|detail_light_crop_drift/i.test(flag)) push("frontHeadlights", flag);
    if (/taillight|rear_light|detail_rear_light_crop_drift/i.test(flag)) push("taillights", flag);
    if (/front_identity_crop_drift/i.test(flag)) {
      push("frontHeadlights", flag);
      push("frontFascia", flag);
      push("bodySurfacing", flag);
    }
    if (/front_fascia_topology_crop_drift|sensor_circle_drift|horizontal_fascia_crease_drift/i.test(flag)) {
      push("frontFascia", flag);
      push("bodySurfacing", flag);
    }
    if (/front_fascia|fascia/i.test(flag))
      push("frontFascia", flag);
    if (/front_badge|badge_added_when_absent|logo_added_when_absent|emblem_added_when_absent|invented_logo|invented_emblem|invented_badge|missing_logo|wrong_logo|missing_badge|wrong_badge|missing_emblem|wrong_emblem|badge_drift|logo_drift|emblem_drift|detail_badge_crop_drift|badges_mismatch/i.test(flag))
      push("badges", flag);
    if (/rear_screen|rearScreen|rear_vents|rearCabin/i.test(flag)) push("rearCabin", flag);
    if (/doorPanel|door_panel|interior_trim_recolored|console_trim_recolored/i.test(flag)) push("doorPanels", flag);
    if (/wheel|rim|wheel_cover/i.test(flag)) push("wheels", flag);
    if (/tire|sidewall/i.test(flag)) push("tires", flag);
    if (/wheel_detail_crop_drift|wheel_detail_became_hero|wheel_arch_spacing_drift|extra_bodywork_revealed/i.test(flag)) {
      push("wheels", flag);
      push("tires", flag);
      push("bodySurfacing", flag);
    }
    if (/mirror_cap|mirror/i.test(flag)) push("mirrorCaps", flag);
    if (/window_trim|chrome_delete|trim/i.test(flag)) push("windowTrim", flag);
    if (/detail_mirror_crop_drift/i.test(flag)) {
      push("mirrorCaps", flag);
      push("windowTrim", flag);
    }
    if (/detail_trim_crop_drift|door_handle_drift/i.test(flag)) {
      push("windowTrim", flag);
      push("doorPanels", flag);
    }
    if (/detail_rear_corner_crop_drift/i.test(flag)) {
      push("taillights", flag);
      push("rearCabin", flag);
      push("bodySurfacing", flag);
    }
    if (/detail_charge_port_crop_drift|charge_port_drift/i.test(flag)) {
      push("taillights", flag);
      push("bodySurfacing", flag);
    }
    if (/detail_fender_marker_crop_drift/i.test(flag)) {
      push("frontFascia", flag);
      push("bodySurfacing", flag);
    }
    if (/detail_rear_badge_trunk_crop_drift/i.test(flag)) {
      push("badges", flag);
      push("rearCabin", flag);
      push("bodySurfacing", flag);
    }
    if (/dashboard|stalk|steering_stalk|rear_screen_missing|rear_screen_removed|interior_angle_drift|recentered_dashboard|camera_position_changed/i.test(flag)) push("dashboard", flag);
    if (/detail_screen_crop_drift/i.test(flag)) {
      push("dashboard", flag);
      push("centerConsole", flag);
    }
    if (/hood_opened|hood_closed|frunk_opened|frunk_closed|trunk_opened|trunk_closed|liftgate_opened|liftgate_closed|door_state_changed/i.test(flag))
      push("bodySurfacing", flag);
    if (/front_passenger_door_closed_from_open|front_driver_door_closed_from_open|rear_passenger_door_closed_from_open|rear_driver_door_closed_from_open/i.test(flag)) {
      push("doorPanels", flag);
      push("bodySurfacing", flag);
    }
    if (/seat|upholstery|seat_recolored/i.test(flag)) push("seats", flag);
    if (/geometry|proportion|stance|bodySurfacing|warp/i.test(flag)) push("bodySurfacing", flag);
    if (/generation|pre_refresh|refresh|highland|model3_|modely_|models_|modelx_|cybertruck_/i.test(flag)) push("generation", flag);
    if (/juniper_light_bar_removed|juniper_split_headlights_lost/i.test(flag)) push("frontHeadlights", flag);
    if (/front_light_bar_broken|lower_main_lamps_missing|legacy_upper_lamp_pods_added/i.test(flag)) push("frontHeadlights", flag);
    if (/juniper_legacy_front_regression|modely_juniper_regression/i.test(flag)) push("frontFascia", flag);
    if (/juniper_model3_highland_drift|modely_became_model3/i.test(flag)) {
      push("frontFascia", flag);
      push("generation", flag);
      push("bodySurfacing", flag);
    }
    if (/highland_front_regression|model3_highland_regression/i.test(flag)) {
      push("frontHeadlights", flag);
      push("frontFascia", flag);
      push("generation", flag);
    }
    if (/highland_interior_regression|highland_stalk_drift|model3_became_models/i.test(flag)) {
      push("dashboard", flag);
      push("centerConsole", flag);
      push("generation", flag);
    }
    if (/model_s_became_model_3|model_s_generic_tesla_front|model_s_proportion_drift|models_became_model3/i.test(flag)) {
      push("bodySurfacing", flag);
      push("glasshouse", flag);
      push("generation", flag);
    }
    if (/models_plaid_drift/i.test(flag)) {
      push("bodySurfacing", flag);
      push("generation", flag);
    }
    if (/model_x_became_model_y|model_x_glasshouse_drift|model_x_proportion_drift|modelx_became_modely/i.test(flag)) {
      push("glasshouse", flag);
      push("bodySurfacing", flag);
      push("generation", flag);
    }
    if (/modelx_falconwing_drift/i.test(flag)) {
      push("glasshouse", flag);
      push("bodySurfacing", flag);
      push("generation", flag);
    }
    if (/cybertruck_softened_body|cybertruck_stainless_drift|cybertruck_lightbar_drift|cybertruck_generic_pickup_drift|cybertruck_became_generic_pickup/i.test(flag)) {
      push("frontHeadlights", flag);
      push("bodySurfacing", flag);
      push("generation", flag);
    }
    if (/badge|logo|emblem/i.test(flag)) push("badges", flag);
  }

  return failures;
}

function withHeuristicPartFeedback(qa: PhotoQa, analysis?: PhotoAnalysis | null): PhotoQa {
  const expectedParts = getExpectedQaParts(analysis);
  const failureMap = buildPartFailureMap(qa);
  const partScores = { ...qa.partScores };
  const partFailures = [...qa.partFailures];
  const hardBlockReasons = [...qa.hardBlockReasons];

  for (const part of expectedParts) {
    if (partScores[part] !== undefined) continue;
    const failures = failureMap.get(part) ?? [];
    if (failures.length) {
      partScores[part] = part === "generation" ? 0.75 : 0.82;
      partFailures.push(...failures.map((failure) => `${part}:${failure}`));
    } else {
      partScores[part] = null;
    }
  }

  const criticalParts = [
    "frontHeadlights",
    "frontFascia",
    "taillights",
    "badges",
    "mirrorCaps",
    "windowTrim",
    "rearCabin",
    "doorPanels",
    "wheels",
    "dashboard",
    "centerConsole",
    "bodySurfacing",
    "glasshouse",
    "generation",
  ];
  for (const part of criticalParts) {
    const score = partScores[part];
    if (score !== null && score !== undefined && score < (part === "generation" ? 0.95 : 0.92)) {
      hardBlockReasons.push(`${part}_mismatch`);
    }
  }

  return {
    ...qa,
    partScores,
    partFailures: Array.from(new Set(partFailures)).slice(0, 12),
    hardBlockReasons: Array.from(new Set(hardBlockReasons)).slice(0, 8),
  };
}

function enforceVehicleFirstQa(qa: PhotoQa, analysis?: PhotoAnalysis | null) {
  const policy = getTeslaEditPolicy(analysis);
  const hasBrandCue = hasVisibleBrandCue(analysis);
  const hasCriticalCustomizations = Boolean(
    analysis?.customFeatures.some((feature) => feature.severity === "critical" && feature.confidence >= 0.55)
  );
  const hasTeslaPaintLock = Boolean(analysis?.teslaPaint);
  const hasTeslaDarkGrayLock = Boolean(
    analysis?.teslaPaint?.family === "gray" && analysis.teslaPaint.darkTone
  );
  const strictCustomizationThreshold = hasCriticalCustomizations || hasBrandCue || policy.requireStrictQa ? 0.9 : 0.82;
  const customizationRetryThreshold = hasCriticalCustomizations || hasBrandCue || policy.requireStrictQa ? 0.96 : 0.9;
  const colorRetryThreshold = hasTeslaDarkGrayLock ? 0.96 : hasTeslaPaintLock ? 0.94 : 0.88;
  const backgroundIsExcellent = policy.allowBackgroundSwap && qa.backgroundMatchScore >= 0.85;
  const sceneIsDrifting = qa.sceneConsistencyScore < 0.82;
  const lightingIsDrifting = qa.lightingMatchScore < 0.8;
  const backgroundIsDrifting = policy.allowBackgroundSwap && qa.backgroundMatchScore < 0.78;
  const hasGeometryDrift = hasArtifactFlag(
    qa,
    /deform|warped|warp|morph|stretched|squashed|bad proportions|proportion drift|perspective drift|view drift|angle drift|wrong angle|pose drift|geometry|orientation_flip|left_right_flip|mirrored_vehicle|mirror_flip|facing_direction_changed/i
  );
  const hasCompositionDrift = hasArtifactFlag(
    qa,
    /crop_tightened|vehicle_cut_off_more|background_overpowered_vehicle|interior_background_intrusion|field_of_view_widened|off_center_became_centered|closeup_became_wide|detail_shot_regression|hero_shot_regression|wheel_detail_crop_drift|wheel_detail_became_hero|wheel_arch_spacing_drift|extra_bodywork_revealed|detail_light_crop_drift|detail_rear_light_crop_drift|detail_badge_crop_drift|detail_screen_crop_drift|detail_mirror_crop_drift|detail_trim_crop_drift|detail_rear_corner_crop_drift|detail_charge_port_crop_drift|detail_fender_marker_crop_drift|detail_rear_badge_trunk_crop_drift|framing_mismatch|zoom_drift|camera_position_changed/i
  );
  const hasPanelStateDrift = hasArtifactFlag(
    qa,
    /hood_opened|hood_closed|frunk_opened|frunk_closed|trunk_opened|trunk_closed|liftgate_opened|liftgate_closed|door_state_changed|front_passenger_door_closed_from_open|front_driver_door_closed_from_open|rear_passenger_door_closed_from_open|rear_driver_door_closed_from_open/i
  );
  const hasReflectionMisread = hasArtifactFlag(
    qa,
    /reflection.*decal|reflection.*graphic|reflection.*logo|reflection.*text|reflected light.*graphic|overhead light.*graphic|painted graphic|drawn on body|trunk graphic/i
  );
  const hasSceneReflectionMismatch = hasArtifactFlag(
    qa,
    /old_scene_reflection_persisted|reflection_scene_mismatch/i
  );
  const hasFinishDrift = hasArtifactFlag(
    qa,
    /reflection loss|reflection_removed|reflection_reduced_too_much|gloss drift|gloss_changed|matte drift|matte_changed|finish drift|finish_changed|material drift|material_changed|paint_polished|paint_cleaned_up|vehicle_cleaned_up|body_tone_warmed|became_bronze|became_copper|became_gold|became_champagne|became_stainless|tesla_paint_family_drift|tesla_gray_warmed|stealth_gray_became_brown|stealth_gray_became_green|midnight_silver_became_brown|midnight_silver_became_green/i
  );
  const hasBrandMarkDrift = hasArtifactFlag(
    qa,
    /missing badge|wrong badge|missing logo|wrong logo|missing emblem|wrong emblem|blurred badge|blurred logo|badge drift|logo drift|emblem drift|detail_badge_crop_drift|badges_mismatch/i
  );
  const hasScreenDetailDrift = hasArtifactFlag(
    qa,
    /detail_screen_crop_drift|dashboard_mismatch|centerConsole_mismatch|rear_screen_missing|recentered_dashboard|interior_layout_drift/i
  );
  const hasMirrorDetailDrift = hasArtifactFlag(
    qa,
    /detail_mirror_crop_drift|mirrorCaps_mismatch|windowTrim_mismatch|mirror_flip|orientation_flip/i
  );
  const hasTrimDetailDrift = hasArtifactFlag(
    qa,
    /detail_trim_crop_drift|windowTrim_mismatch|doorPanels_mismatch|chrome_delete_drift|door_handle_drift/i
  );
  const hasRearCornerDetailDrift = hasArtifactFlag(
    qa,
    /detail_rear_corner_crop_drift|taillights_mismatch|rearCabin_mismatch|bodySurfacing_mismatch/i
  );
  const hasChargePortDetailDrift = hasArtifactFlag(
    qa,
    /detail_charge_port_crop_drift|charge_port_drift|bodySurfacing_mismatch/i
  );
  const hasFenderMarkerDetailDrift = hasArtifactFlag(
    qa,
    /detail_fender_marker_crop_drift|frontFascia_mismatch|bodySurfacing_mismatch/i
  );
  const hasRearBadgeTrunkDetailDrift = hasArtifactFlag(
    qa,
    /detail_rear_badge_trunk_crop_drift|badges_mismatch|rearCabin_mismatch|bodySurfacing_mismatch/i
  );
  const hasSceneTemperatureDrift = hasArtifactFlag(
    qa,
    /scene_anchor_drift|location_identity_drift|location_changed|wrong_location|different_location|warmer_than_anchor|cooler_than_anchor|lighting_temperature_drift|color_temperature_drift/i
  );
  const hasTeslaIdentityDrift = hasArtifactFlag(
    qa,
      /juniper_light_bar_removed|juniper_split_headlights_lost|juniper_legacy_front_regression|juniper_model3_highland_drift|modely_juniper_regression|modely_became_model3|front_light_bar_broken|lower_main_lamps_missing|legacy_upper_lamp_pods_added|front_identity_crop_drift|front_fascia_topology_crop_drift|sensor_circle_drift|horizontal_fascia_crease_drift|highland_front_regression|highland_interior_regression|highland_became_model_s|model3_highland_regression|model3_became_models|model_s_became_model_3|model_s_generic_tesla_front|model_s_proportion_drift|models_became_model3|models_plaid_drift|model_x_became_model_y|model_x_glasshouse_drift|model_x_proportion_drift|modelx_became_modely|modelx_falconwing_drift|cybertruck_softened_body|cybertruck_stainless_drift|cybertruck_lightbar_drift|cybertruck_generic_pickup_drift|cybertruck_became_generic_pickup/i
  );
  const hasSessionIdentityDrift = hasArtifactFlag(
    qa,
    /session_reference_drift|side_profile_front_signature_drift|front_corner_identity_drift|interior_layout_drift|same_session_identity_drift/i
  );

  if (hasGeometryDrift) {
    return {
      ...qa,
      decision: "fail" as const,
      reason: mergeReasons(
        qa.reason,
        "Vehicle-first QA override: the edited output changed the vehicle geometry, proportions, stance, or camera angle."
      ),
    };
  }

  const interiorEditStrategy =
    analysis?.editStrategy === "INTERIOR_GLASS_ENV_SWAP" ||
    analysis?.editStrategy === "INTERIOR_CONSTRAINED_AMBIENT";
  const interiorBecameExteriorHero =
    interiorEditStrategy &&
    hasArtifactFlag(
      qa,
      /hero_shot_regression|front_to_rear_swap|rear_to_front_swap|detail_shot_regression|field_of_view_widened|closeup_became_wide|rear_to_front|front_to_rear/i
    );
  if (interiorBecameExteriorHero) {
    return {
      ...qa,
      decision: "retry" as const,
      hardBlockReasons: Array.from(new Set([...qa.hardBlockReasons, "interior_edit_became_exterior_hero"])).slice(0, 8),
      reason: mergeReasons(
        qa.reason,
        "Vehicle-first QA override: interior edit drifted into an exterior hero shot or widened composition. Preserve the cabin and only change through-glass scenery per editStrategy."
      ),
    };
  }

  const interiorCabinAngleDrift =
    interiorEditStrategy &&
    hasArtifactFlag(
      qa,
      /interior_angle_drift|driver_view_became_centered|passenger_view_became_centered|recentered_dashboard|cabin_perspective_warped|steering_wheel_angle_changed/i
    );
  if (interiorCabinAngleDrift) {
    return {
      ...qa,
      decision: "retry" as const,
      hardBlockReasons: Array.from(new Set([...qa.hardBlockReasons, "interior_cabin_angle_drift"])).slice(0, 8),
      reason: mergeReasons(
        qa.reason,
        "Vehicle-first QA override: interior camera angle or asymmetric cabin viewpoint drifted. Keep the same dash, steering wheel, and cabin perspective as the upload."
      ),
    };
  }

  if (hasCompositionDrift) {
    return {
      ...qa,
      decision: "fail" as const,
      reason: mergeReasons(
        qa.reason,
        "Vehicle-first QA override: the edited output let the background take priority and cropped or displaced too much of the vehicle."
      ),
    };
  }

  if (hasPanelStateDrift) {
    return {
      ...qa,
      decision: "fail" as const,
      reason: mergeReasons(
        qa.reason,
        "Vehicle-first QA override: the edited output changed the open-versus-closed state of a visible door or panel."
      ),
    };
  }

  if (hasReflectionMisread) {
    return {
      ...qa,
      decision: "retry" as const,
      reason: mergeReasons(
        qa.reason,
        "Vehicle-first QA override: reflected lighting was misread as a graphic or permanent body marking."
      ),
    };
  }

  if (hasSceneReflectionMismatch) {
    return {
      ...qa,
      decision: "retry" as const,
      reason: mergeReasons(
        qa.reason,
        "Vehicle-first QA override: reflections on the vehicle still read like the old location instead of the requested scene."
      ),
    };
  }

  if (hasFinishDrift) {
    return {
      ...qa,
      decision: "retry" as const,
      reason: mergeReasons(
        qa.reason,
        "Vehicle-first QA override: the edited output changed the original finish, gloss or matte character, or environmental reflections too much."
      ),
    };
  }

  if (hasBrandMarkDrift) {
    return {
      ...qa,
      decision: hasBrandCue ? ("fail" as const) : ("retry" as const),
      reason: mergeReasons(
        qa.reason,
        "Vehicle-first QA override: a visible badge, logo, or emblem was lost, changed, or became unreadable."
      ),
    };
  }

  if (hasScreenDetailDrift) {
    return {
      ...qa,
      decision: "retry" as const,
      reason: mergeReasons(
        qa.reason,
        "Vehicle-first QA override: a screen/dashboard close-up drifted from the uploaded local cabin geometry."
      ),
    };
  }

  if (hasMirrorDetailDrift) {
    return {
      ...qa,
      decision: "retry" as const,
      reason: mergeReasons(
        qa.reason,
        "Vehicle-first QA override: a mirror close-up drifted from the uploaded local mirror and trim geometry."
      ),
    };
  }

  if (hasTrimDetailDrift) {
    return {
      ...qa,
      decision: "retry" as const,
      reason: mergeReasons(
        qa.reason,
        "Vehicle-first QA override: a trim or door-handle close-up drifted from the uploaded local panel and trim geometry."
      ),
    };
  }

  if (hasRearCornerDetailDrift) {
    return {
      ...qa,
      decision: "retry" as const,
      reason: mergeReasons(
        qa.reason,
        "Vehicle-first QA override: a rear-corner / bumper-corner close-up drifted from the uploaded local rear-quarter geometry."
      ),
    };
  }

  if (hasChargePortDetailDrift) {
    return {
      ...qa,
      decision: "retry" as const,
      reason: mergeReasons(
        qa.reason,
        "Vehicle-first QA override: a charge-port close-up drifted from the uploaded local rear-quarter geometry."
      ),
    };
  }

  if (hasFenderMarkerDetailDrift) {
    return {
      ...qa,
      decision: "retry" as const,
      reason: mergeReasons(
        qa.reason,
        "Vehicle-first QA override: a front-fender side-marker / camera close-up drifted from the uploaded local fender geometry."
      ),
    };
  }

  if (hasRearBadgeTrunkDetailDrift) {
    return {
      ...qa,
      decision: "retry" as const,
      reason: mergeReasons(
        qa.reason,
        "Vehicle-first QA override: a rear badge / trunk-shutline close-up drifted from the uploaded local rear-panel geometry."
      ),
    };
  }

  if (hasSceneTemperatureDrift) {
    return {
      ...qa,
      decision: "retry" as const,
      reason: mergeReasons(
        qa.reason,
        "Vehicle-first QA override: this image drifted in location identity or warmth/coolness from the established session scene."
      ),
    };
  }

  if (hasTeslaIdentityDrift) {
    return {
      ...qa,
      decision: "fail" as const,
      reason: mergeReasons(
        qa.reason,
        "Vehicle-first QA override: the Tesla generation or model-family identity drifted toward the wrong design."
      ),
    };
  }

  if (hasSessionIdentityDrift) {
    return {
      ...qa,
      decision: "fail" as const,
      reason: mergeReasons(
        qa.reason,
        "Vehicle-first QA override: this shot drifted away from the same-session identity anchors for the same car."
      ),
    };
  }

  if (sceneIsDrifting) {
    return {
      ...qa,
      decision: "retry" as const,
      reason: mergeReasons(
        qa.reason,
        "Vehicle-first QA override: this image drifted too far from the established session scene."
      ),
    };
  }

  if (lightingIsDrifting) {
    return {
      ...qa,
      decision: "retry" as const,
      reason: mergeReasons(
        qa.reason,
        "Vehicle-first QA override: this image does not match the requested lighting strongly enough for session consistency."
      ),
    };
  }

  if (backgroundIsDrifting) {
    return {
      ...qa,
      decision: "retry" as const,
      reason: mergeReasons(
        qa.reason,
        "Vehicle-first QA override: this image does not match the requested location strongly enough for session consistency."
      ),
    };
  }

  if (qa.sameVehicleScore < 0.88 || qa.sameModelScore < 0.9) {
    return {
      ...qa,
      decision: "fail" as const,
      reason: mergeReasons(
        qa.reason,
        "Vehicle-first QA override: the edited output does not preserve the same vehicle strongly enough."
      ),
    };
  }

  if (qa.sameCustomizationScore < strictCustomizationThreshold) {
    return {
      ...qa,
      decision: hasCriticalCustomizations ? ("fail" as const) : ("retry" as const),
      reason: mergeReasons(
        qa.reason,
        "Vehicle-first QA override: important visible customizations drifted too much."
      ),
    };
  }

  if (
    qa.sameVehicleScore < 0.94 ||
    qa.sameColorScore < colorRetryThreshold ||
    qa.sameCustomizationScore < customizationRetryThreshold
  ) {
    return {
      ...qa,
      decision: "retry" as const,
      reason: mergeReasons(
        qa.reason,
        "Vehicle-first QA override: preserve the car more strictly before accepting this edit."
      ),
    };
  }

  if (backgroundIsExcellent && (qa.sameVehicleScore < 0.97 || qa.sameCustomizationScore < 0.97)) {
    return {
      ...qa,
      decision: "retry" as const,
      reason: mergeReasons(
        qa.reason,
        "Vehicle-first QA override: strong background match cannot compensate for drift in the vehicle."
      ),
    };
  }

  if (qa.decision === "pass" && (qa.sameVehicleScore < 0.98 || qa.sameCustomizationScore < 0.98)) {
    return {
      ...qa,
      decision: "pass_with_warning" as const,
      reason: mergeReasons(
        qa.reason,
        "Vehicle-first QA note: accepted, but the car is not preserved perfectly."
      ),
    };
  }

  return qa;
}

function clampPercent(value: number) {
  return Math.min(100, Math.max(0, Math.round(value)));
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
  const hasSensitiveRisk = Boolean(
    analysis.riskFlags.some((flag) =>
      resolvedDetailType === "wheel"
        ? /wheel|rim|tire|tyre|wheel_cover|aero_cover|center_cap|hub|sidewall/i.test(flag)
        : resolvedDetailType === "front_light" || resolvedDetailType === "rear_light"
        ? /tesla|trim|generation_sensitive|preserve_exact_shade|color_sensitive/i.test(flag)
        : resolvedDetailType === "badge"
        ? /tesla|trim|generation_sensitive|badge|logo|emblem/i.test(flag)
        : resolvedDetailType === "screen"
        ? /dashboard|screen|interior_layout|generation_sensitive/i.test(flag)
        : resolvedDetailType === "mirror"
        ? /mirror|trim|generation_sensitive/i.test(flag)
        : resolvedDetailType === "rear_corner"
        ? /rear|bumper|taillight|generation_sensitive/i.test(flag)
        : resolvedDetailType === "charge_port"
        ? /charge_port|charge-port|charging_port|port_door|rear|generation_sensitive/i.test(flag)
        : resolvedDetailType === "fender_marker"
        ? /marker|repeater|camera|fender|generation_sensitive/i.test(flag)
        : resolvedDetailType === "rear_badge_trunk"
        ? /rear_badge|trunk|liftgate|badge|generation_sensitive/i.test(flag)
        : /trim|door_handle|chrome_delete|generation_sensitive/i.test(flag)
    )
  );

  return hasCriticalDetailFeature || detailObservationConfidence >= 0.72 || hasSensitiveRisk
    ? resolvedDetailType
    : null;
}

function buildQaViewAngleStrictnessPrompt(analysis?: PhotoAnalysis | null) {
  if (!analysis) return "";
  if (getDetailCloseupType(analysis)) return "";

  if (analysis.viewAngle === "front_three_quarter" || analysis.shotType === "front_3_4") {
    return " VIEW-ANGLE LOCK: Image 1 is a front three-quarter shot. Image 2 must remain front three-quarter, with the front corner and front fascia still the dominant visible end. Fail or retry if Image 2 becomes rear three-quarter, side, rear, or otherwise front-to-rear swapped. Use artifact flags view_angle_changed, angle_drift, pose_drift, front_to_rear_swap, or hero_shot_regression when relevant.";
  }
  if (analysis.viewAngle === "rear_three_quarter" || analysis.shotType === "rear_3_4") {
    return " VIEW-ANGLE LOCK: Image 1 is a rear three-quarter shot. Image 2 must remain rear three-quarter, with the rear corner, taillights, liftgate/trunk area, and rear bumper still the dominant visible end. Fail or retry if Image 2 becomes front three-quarter, side, front, or otherwise rear-to-front swapped. Use artifact flags view_angle_changed, angle_drift, pose_drift, rear_to_front_swap, or hero_shot_regression when relevant.";
  }
  if (analysis.viewAngle === "front" || analysis.shotType === "front") {
    return " VIEW-ANGLE LOCK: Image 1 is a front view. Image 2 must stay front-facing and must not become rear, side, or three-quarter.";
  }
  if (analysis.viewAngle === "rear" || analysis.shotType === "rear") {
    return " VIEW-ANGLE LOCK: Image 1 is a rear view. Image 2 must stay rear-facing and must not become front, side, or three-quarter.";
  }
  if (analysis.viewAngle === "side" || analysis.shotType === "driver_side" || analysis.shotType === "passenger_side") {
    return " VIEW-ANGLE LOCK: Image 1 is a side-profile / side-biased shot. Image 2 must stay in the same side-view family and must not rotate into front or rear three-quarter.";
  }
  return "";
}

export function deriveOutputQualityAssessment(options: {
  qa: PhotoQa;
  requestedBackground: string;
  requestedLighting: string;
  allowBackgroundSwap: boolean;
}) {
  const { qa, requestedBackground, requestedLighting, allowBackgroundSwap } = options;
  const carPreservation =
    qa.sameVehicleScore * 0.4 +
    qa.sameCustomizationScore * 0.3 +
    qa.sameColorScore * 0.15 +
    qa.sameModelScore * 0.15;
  const backgroundRequestMet =
    requestedBackground === "none" ? true : allowBackgroundSwap && qa.backgroundMatchScore >= 0.82;
  const warmLateDayLighting = requestedLighting === "sunset" || requestedLighting === "golden_hour";
  const minLightingMatch = warmLateDayLighting ? 0.9 : 0.82;
  const lightingRequestMet = /^(same|keep_same)$/i.test(requestedLighting)
    ? true
    : qa.lightingMatchScore >= minLightingMatch;
  const artifactPenalty = Math.min(1, qa.artifactFlags.length * 0.12);
  const cleanlinessScore = Math.max(0, 1 - artifactPenalty);

  const score = clampPercent(
    carPreservation * 45 +
      ((qa.backgroundMatchScore * 0.45 + qa.lightingMatchScore * 0.25 + qa.sceneConsistencyScore * 0.3) * 20) +
      cleanlinessScore * 20 +
      (1 - artifactPenalty) * 15
  );

  const reasons: string[] = [];
  if (qa.sameVehicleScore >= 0.97 && qa.sameCustomizationScore >= 0.95) {
    reasons.push("The car itself is preserved very faithfully.");
  } else if (qa.sameVehicleScore < 0.94 || qa.sameCustomizationScore < 0.92) {
    reasons.push("The output drifts from the uploaded car more than desired.");
  }

  if (requestedBackground !== "none") {
    reasons.push(
      backgroundRequestMet
        ? "The requested background change was meaningfully achieved."
        : "The requested background does not look close enough to the selected scene."
    );
  }

  if (qa.sceneConsistencyScore < 0.84) {
    reasons.push("This result does not stay close enough to the established scene from the same batch.");
  }
  if (
    warmLateDayLighting &&
    qa.artifactFlags.some((flag) =>
      /warmer_than_anchor|cooler_than_anchor|lighting_temperature_drift|color_temperature_drift|yellow_cast_too_strong|amber_cast|warm_white_balance_drift|neutral_surface_warmed|white_paint_warmed/i.test(
        flag
      )
    )
  ) {
    reasons.push("This result drifted away from the expected warm late-day lighting.");
  }
  if (
    qa.artifactFlags.some((flag) =>
      /yellow_cast_too_strong|amber_cast|warm_white_balance_drift|neutral_surface_warmed|white_paint_warmed/i.test(flag)
    )
  ) {
    reasons.push("The result looks too warm or yellow compared with a realistic Turo photo.");
  }

  reasons.push(
    lightingRequestMet
      ? "The requested lighting direction is largely respected."
      : "The requested lighting was not matched strongly enough."
  );

  if (qa.artifactFlags.length > 0) {
    reasons.push("Artifacts or masking issues are still visible in the result.");
  }

  return {
    score,
    label: getQualityLabel(score),
    reasons: Array.from(new Set(reasons)).slice(0, 5),
    backgroundRequestMet,
    lightingRequestMet,
  } satisfies OutputQualityAssessment;
}

function extractJson(output: string) {
  const trimmed = output.trim();
  const fenced = trimmed.match(/```json\s*([\s\S]*?)```/i) ?? trimmed.match(/```\s*([\s\S]*?)```/);
  const candidate = fenced?.[1] ?? trimmed;
  return JSON.parse(candidate.trim()) as unknown;
}

function buildQaFramingStrictnessPrompt(analysis?: PhotoAnalysis | null, lowInputQuality?: boolean) {
  const cameraProfile = analysis?.cameraProfile?.toLowerCase() ?? "";
  const vehiclePose = analysis?.vehiclePose?.toLowerCase() ?? "";
  const detailType = getDetailCloseupType(analysis);
  const wheelDetail = detailType === "wheel";
  const compositionSensitive =
    lowInputQuality ||
    Boolean(detailType) ||
    analysis?.photoType === "dashboard" ||
    analysis?.photoType === "trunk" ||
    analysis?.cropState === "tight_crop" ||
    analysis?.cropState === "partial_cutoff" ||
    analysis?.cropState === "occluded" ||
    /close|detail|macro|tight|cropped|partial|cutoff|off-center|off center|oblique|steering|cluster|badge|wheel|headlight|taillight|mirror|screen|door handle|trim|rear quarter|rear corner|bumper|charge port|port door|side marker|repeater|fender camera|rear badge|trunk shutline|liftgate shutline/i.test(
      `${cameraProfile} ${vehiclePose}`
    );

  if (!compositionSensitive) {
    return " FRAMING LOCK: Image 2 must preserve Image 1's field of view, camera distance, zoom/crop, horizon placement, and viewing angle. Fail or retry if Image 2 recenters an intentionally offset composition, widens into a more generic hero shot, or changes the original framing intent.";
  }

  if (wheelDetail) {
    return " WHEEL-DETAIL FRAMING LOCK: Image 1 is a wheel-led close-up/detail composition. Image 2 must preserve the exact wheel size in frame, wheel-center placement, wheel-to-fender relationship, visible body cutoffs, negative-space balance around the wheel, field of view, camera distance, and zoom/crop from Image 1. Do not widen to reveal more of the vehicle, do not move the wheel to a nicer centered position, and do not transform a wheel detail into a broader exterior hero shot. Fail or retry if Image 2 reframes, zooms out, reveals substantially more bodywork or scenery, or changes the wheel-led composition intent. Use artifact flags wheel_detail_crop_drift, wheel_detail_became_hero, wheel_arch_spacing_drift, extra_bodywork_revealed, framing_mismatch, zoom_drift, crop_tightened, angle_drift, view_angle_changed, field_of_view_widened, off_center_became_centered, closeup_became_wide, or detail_shot_regression when relevant.";
  }
  if (detailType === "light") {
    return " LIGHT-DETAIL FRAMING LOCK: Image 1 is a headlight/taillight/light-bar close-up. Image 2 must preserve the exact lamp size in frame, surrounding body seams, local crop tension, subject placement, and zoom/crop from Image 1. Do not widen into a broader exterior composition.";
  }
  if (detailType === "badge") {
    return " BADGE-DETAIL FRAMING LOCK: Image 1 is a badge/logo/emblem close-up. Image 2 must preserve the exact badge size in frame, badge placement, surrounding panel crop, and negative-space balance from Image 1. Do not widen or recenter into a broader vehicle shot.";
  }
  if (detailType === "screen") {
    return " SCREEN-DETAIL FRAMING LOCK: Image 1 is a screen/dashboard close-up. Image 2 must preserve the exact screen size in frame, bezel visibility, nearby dashboard trim, steering-wheel obstruction when present, and zoom/crop from Image 1. Do not widen or recenter into a generic cabin hero shot.";
  }
  if (detailType === "mirror") {
    return " MIRROR-DETAIL FRAMING LOCK: Image 1 is a mirror close-up. Image 2 must preserve the exact mirror size in frame, mirror-cap placement, nearby glass/window-trim relationship, local crop tension, and zoom/crop from Image 1. Do not widen into a broader exterior or side-profile shot.";
  }
  if (detailType === "trim") {
    return " TRIM-DETAIL FRAMING LOCK: Image 1 is a trim or door-handle close-up. Image 2 must preserve the exact local trim size in frame, handle/trim placement, surrounding seams, local finish cues, and zoom/crop from Image 1. Do not widen into a broader exterior composition.";
  }
  if (detailType === "rear_corner") {
    return " REAR-CORNER DETAIL FRAMING LOCK: Image 1 is a rear-quarter / bumper-corner close-up. Image 2 must preserve the exact taillight-to-bumper relationship, rear-quarter seam placement, lower bumper visibility, local crop tension, and zoom/crop from Image 1. Do not widen into a broader rear three-quarter hero shot.";
  }
  if (detailType === "charge_port") {
    return " CHARGE-PORT DETAIL FRAMING LOCK: Image 1 is a charge-port close-up. Image 2 must preserve the exact port-door size in frame, local cutlines, nearby rear-quarter geometry, and zoom/crop from Image 1. Do not widen into a broader rear-corner composition.";
  }
  if (detailType === "fender_marker") {
    return " FENDER-MARKER DETAIL FRAMING LOCK: Image 1 is a front-fender side-marker / camera close-up. Image 2 must preserve the exact local marker-or-camera size in frame, nearby fender seam relationships, wheel-arch proximity, and zoom/crop from Image 1. Do not widen into a broader side-profile or front-quarter shot.";
  }
  if (detailType === "rear_badge_trunk") {
    return " REAR-BADGE-TRUNK DETAIL FRAMING LOCK: Image 1 is a rear badge / trunk-shutline close-up. Image 2 must preserve the exact badge size in frame, trunk or liftgate shutline placement, nearby taillight relationship, and zoom/crop from Image 1. Do not widen into a broader rear view.";
  }
  if (detailType === "generic") {
    return " DETAIL FRAMING LOCK: Image 1 is a close-up/detail-led composition. Image 2 must preserve the exact local subject scale, visible cutoffs, negative-space balance, field of view, camera distance, and zoom/crop from Image 1. Do not widen or normalize it into a broader beauty shot.";
  }

  return " COMPOSITION-SENSITIVE FRAMING LOCK: Image 1 is a tight, close, partial, detail-led, off-center, or otherwise non-standard composition. Image 2 must preserve the exact crop tension, field of view, camera distance, zoom/crop, steering/foreground obstruction, subject placement, and viewing angle from Image 1. Do not widen to reveal more of the car, do not transform a detail shot into a centered beauty shot, and do not normalize an oblique or off-center framing. Fail or retry if Image 2 reframes, zooms out, widens the lens, recenters the subject, reveals substantially more scenery, or changes a close-up/detail composition into a generic wide shot. Use artifact flags framing_mismatch, zoom_drift, crop_tightened, angle_drift, view_angle_changed, pose_drift, field_of_view_widened, off_center_became_centered, closeup_became_wide, detail_shot_regression, or hero_shot_regression when relevant.";
}

export async function runPhotoQa(options: {
  originalUrl: string;
  enhancedUrl: string;
  analysis?: PhotoAnalysis | null;
  canonicalAnalysis?: PhotoAnalysis | null;
  background: string;
  lighting: string;
  sceneAnchor?: unknown;
  /** Stricter framing checks when the upload scored as weak (low light, resolution, etc.). */
  lowInputQuality?: boolean;
}) {
  const mergedAnalysis = mergePhotoWithCanonicalAnalysis(options.analysis, options.canonicalAnalysis);
  try {
    configureFalServer();
    const policy = getTeslaEditPolicy(mergedAnalysis);
    const originalDataUrl = await imageUrlToJpegDataUrl(options.originalUrl);
    const enhancedDataUrl = await imageUrlToJpegDataUrl(options.enhancedUrl);
    const parsedSceneAnchor = normalizeSceneAnchor(options.sceneAnchor);
    const shouldCompareToAnchor =
      Boolean(parsedSceneAnchor?.enhancedUrl) &&
      parsedSceneAnchor?.enhancedUrl !== options.enhancedUrl &&
      mergedAnalysis?.photoType === "exterior";
    const preserveSummary = mergedAnalysis?.customFeatures
      .filter((feature) => feature.severity !== "minor")
      .map((feature) => feature.label)
      .join(", ");
    const structuredSummary = [
      mergedAnalysis?.materialProfile,
      mergedAnalysis?.wheelSpec,
      mergedAnalysis?.accessorySummary,
      mergedAnalysis?.vehiclePose,
      mergedAnalysis?.cameraProfile,
      mergedAnalysis?.facingDirection !== "unknown" ? `facing ${mergedAnalysis?.facingDirection}` : null,
      mergedAnalysis?.reflectionProfile,
    ]
      .filter(Boolean)
      .join(", ");
    const safeCarLabel = getSafeCarLabel(mergedAnalysis) ?? "Tesla vehicle";
    const sessionReferenceContext = getSessionReferenceContextFromSceneAnchor(options.sceneAnchor);
    const anchorDataUrl =
      shouldCompareToAnchor && parsedSceneAnchor?.enhancedUrl
        ? await imageUrlToJpegDataUrl(parsedSceneAnchor.enhancedUrl)
        : null;
    const sessionReferenceDataUrls = await Promise.all(
      (sessionReferenceContext?.selectedReferences ?? [])
        .slice(0, 2)
        .map((reference) => imageUrlToJpegDataUrl(reference.referenceUrl))
    );
    const lockedTeslaTrimId = getPreferredTeslaTrimId({
      model: mergedAnalysis?.model,
      resolvedIdentity: mergedAnalysis?.resolvedIdentity,
      identityHypotheses: mergedAnalysis?.identityHypotheses,
      rawTrimLabel: mergedAnalysis?.rawIdentitySuggestions?.trimSuggestion,
    });
    const sensitiveIdentityDetailType = getSensitiveIdentityDetailType(mergedAnalysis);
    const trimReferenceLimit = shouldForceModelYBaseRwdQaIdentityRefs(mergedAnalysis) ? 6 : 3;
    const trimReferenceDataUrls = lockedTeslaTrimId
      ? await getTeslaTrimReferenceDataUrls(lockedTeslaTrimId, {
          limit: shouldUseModelYBaseRwdDarkFrontOnlyQaRefs(mergedAnalysis) ? 2 : trimReferenceLimit,
          viewAngle: shouldUseModelYBaseRwdDarkFrontOnlyQaRefs(mergedAnalysis)
            ? "side"
            : mergedAnalysis?.viewAngle,
          preferredColorHint: mergedAnalysis?.teslaPaint?.darkTone ? "dark" : null,
        })
      : [];
    const useFrontIdentityCropQa = shouldUseFrontIdentityCropQa(mergedAnalysis);
    const originalFrontIdentityCropDataUrl = useFrontIdentityCropQa
      ? await imageUrlToFrontIdentityCropDataUrl(options.originalUrl, {
          facingDirection: mergedAnalysis?.facingDirection,
          viewAngle: mergedAnalysis?.viewAngle,
        })
      : null;
    const enhancedFrontIdentityCropDataUrl = useFrontIdentityCropQa
      ? await imageUrlToFrontIdentityCropDataUrl(options.enhancedUrl, {
          facingDirection: mergedAnalysis?.facingDirection,
          viewAngle: mergedAnalysis?.viewAngle,
        })
      : null;
    const useFrontFasciaTopologyQa = shouldUseModelYBaseRwdFrontFasciaTopologyQa(mergedAnalysis);
    const originalFrontFasciaTopologyCropDataUrl = useFrontFasciaTopologyQa
      ? await imageUrlToFrontFasciaTopologyCropDataUrl(options.originalUrl, {
          facingDirection: mergedAnalysis?.facingDirection,
          viewAngle: mergedAnalysis?.viewAngle,
        })
      : null;
    const enhancedFrontFasciaTopologyCropDataUrl = useFrontFasciaTopologyQa
      ? await imageUrlToFrontFasciaTopologyCropDataUrl(options.enhancedUrl, {
          facingDirection: mergedAnalysis?.facingDirection,
          viewAngle: mergedAnalysis?.viewAngle,
        })
      : null;
    const trimFrontIdentityCropDataUrls =
      useFrontIdentityCropQa && lockedTeslaTrimId
        ? await getTeslaTrimFrontIdentityCropDataUrls(lockedTeslaTrimId, {
            limit: 2,
            viewAngle: mergedAnalysis?.viewAngle,
            preferredColorHint: shouldUseModelYBaseRwdDarkFrontOnlyQaRefs(mergedAnalysis) ? "light" : undefined,
            preferredColorways: shouldUseModelYBaseRwdDarkFrontOnlyQaRefs(mergedAnalysis)
              ? ["Pearl White Multi-Coat"]
              : undefined,
          })
        : [];
    const trimFrontFasciaTopologyCropDataUrls =
      useFrontFasciaTopologyQa && lockedTeslaTrimId
        ? await getTeslaTrimFrontFasciaTopologyCropDataUrls(lockedTeslaTrimId, {
            limit: 2,
            viewAngle: mergedAnalysis?.viewAngle,
            preferredColorHint: "light",
            preferredColorways: ["Pearl White Multi-Coat"],
          })
        : [];
    const originalSensitiveIdentityDetailCropDataUrl = sensitiveIdentityDetailType
      ? await imageUrlToExteriorIdentityDetailCropDataUrl(options.originalUrl, {
          detailType: sensitiveIdentityDetailType,
          facingDirection: mergedAnalysis?.facingDirection,
          viewAngle: mergedAnalysis?.viewAngle,
          shotType: mergedAnalysis?.shotType,
          photoType: mergedAnalysis?.photoType,
        })
      : null;
    const enhancedSensitiveIdentityDetailCropDataUrl = sensitiveIdentityDetailType
      ? await imageUrlToExteriorIdentityDetailCropDataUrl(options.enhancedUrl, {
          detailType: sensitiveIdentityDetailType,
          facingDirection: mergedAnalysis?.facingDirection,
          viewAngle: mergedAnalysis?.viewAngle,
          shotType: mergedAnalysis?.shotType,
          photoType: mergedAnalysis?.photoType,
        })
      : null;
    const trimSensitiveIdentityDetailCropDataUrls =
      sensitiveIdentityDetailType && lockedTeslaTrimId
        ? await getTeslaTrimExteriorIdentityDetailCropDataUrls(lockedTeslaTrimId, {
            detailType: sensitiveIdentityDetailType,
            limit: 3,
            viewAngle: mergedAnalysis?.viewAngle,
            shotType: mergedAnalysis?.shotType,
            photoType: mergedAnalysis?.photoType,
            preferredColorHint: mergedAnalysis?.teslaPaint?.darkTone ? "dark" : null,
          })
        : [];
    const identitySpecificQaPrompt = buildIdentitySpecificQaPrompt(mergedAnalysis);
    const framingStrictnessPrompt = buildQaFramingStrictnessPrompt(
      mergedAnalysis,
      options.lowInputQuality
    );
    const viewAngleStrictnessPrompt = buildQaViewAngleStrictnessPrompt(mergedAnalysis);
    const editStrategyQaPrompt =
      mergedAnalysis?.editStrategy === "INTERIOR_GLASS_ENV_SWAP"
        ? " EDIT STRATEGY LOCK (INTERIOR_GLASS_ENV_SWAP): Image 1 is an interior cabin photo. Image 2 must remain an interior cabin photo with the same cockpit geometry and the same approximate share of the frame occupied by seats, dash, and door panels versus glass. Fail or retry if Image 2 becomes an exterior three-quarter, rear hero, or full-vehicle listing shot, if major cabin surfaces disappear leaving isolated controls floating on a new scene, or if the cabin is visibly shrunk, tight-cropped, or pushed aside so the outside view dominates. Scenery from the requested location must appear only through real side/rear/windshield glass (not as a replacement for dashboard materials)."
        : mergedAnalysis?.editStrategy === "INTERIOR_CONSTRAINED_AMBIENT"
        ? " EDIT STRATEGY LOCK (INTERIOR_CONSTRAINED_AMBIENT): Image 1 is a tight interior or dashboard-led composition. Image 2 must keep the same close crop and local subject scale, with physical controls and trim keeping at least the same visual weight versus any windshield or screen content. Fail or retry if Image 2 widens into a generic exterior hero shot, reframes as a full-car beauty image, or crops tighter on the dash/stalk/seats to show more exterior scenery."
        : "";
    const imageUrls = [
      originalDataUrl,
      enhancedDataUrl,
      ...(originalSensitiveIdentityDetailCropDataUrl ? [originalSensitiveIdentityDetailCropDataUrl] : []),
      ...(enhancedSensitiveIdentityDetailCropDataUrl ? [enhancedSensitiveIdentityDetailCropDataUrl] : []),
      ...(originalFrontIdentityCropDataUrl ? [originalFrontIdentityCropDataUrl] : []),
      ...(enhancedFrontIdentityCropDataUrl ? [enhancedFrontIdentityCropDataUrl] : []),
      ...(originalFrontFasciaTopologyCropDataUrl ? [originalFrontFasciaTopologyCropDataUrl] : []),
      ...(enhancedFrontFasciaTopologyCropDataUrl ? [enhancedFrontFasciaTopologyCropDataUrl] : []),
      ...sessionReferenceDataUrls,
      ...trimSensitiveIdentityDetailCropDataUrls,
      ...trimReferenceDataUrls,
      ...trimFrontIdentityCropDataUrls,
      ...trimFrontFasciaTopologyCropDataUrls,
      ...(anchorDataUrl ? [anchorDataUrl] : []),
    ];
    const sensitiveDetailCropStartIndex =
      originalSensitiveIdentityDetailCropDataUrl && enhancedSensitiveIdentityDetailCropDataUrl ? 3 : null;
    const sensitiveDetailCropPrompt =
      sensitiveDetailCropStartIndex !== null
        ? ` Images ${sensitiveDetailCropStartIndex}-${sensitiveDetailCropStartIndex + 1} are high-priority ${
            sensitiveIdentityDetailType === "wheel"
              ? "wheel-detail"
              : sensitiveIdentityDetailType === "front_light"
              ? "front-lamp-detail"
              : sensitiveIdentityDetailType === "rear_light"
              ? "rear-light-detail"
              : sensitiveIdentityDetailType === "badge"
              ? "badge/logo-detail"
              : sensitiveIdentityDetailType === "screen"
              ? "screen-detail"
              : sensitiveIdentityDetailType === "mirror"
              ? "mirror-detail"
              : sensitiveIdentityDetailType === "trim"
              ? "trim-detail"
              : sensitiveIdentityDetailType === "rear_corner"
              ? "rear-corner-detail"
              : sensitiveIdentityDetailType === "charge_port"
              ? "charge-port-detail"
              : sensitiveIdentityDetailType === "fender_marker"
              ? "fender-marker-detail"
              : "rear-badge-trunk-detail"
          } identity crops from Image 1 and Image 2. Treat them as the most local identity authority for this shot. If these crops drift even when the full-frame scene looks plausible, score the vehicle low and use artifact flags ${
            sensitiveIdentityDetailType === "wheel"
              ? "wheel_detail_crop_drift, wheel_detail_became_hero, wheel_arch_spacing_drift, extra_bodywork_revealed, wheels_mismatch, or tire_sidewall_blurred"
              : sensitiveIdentityDetailType === "front_light"
              ? "detail_light_crop_drift, front_identity_crop_drift, or frontHeadlights_mismatch"
              : sensitiveIdentityDetailType === "rear_light"
              ? "detail_rear_light_crop_drift or taillights_mismatch"
              : sensitiveIdentityDetailType === "badge"
              ? "detail_badge_crop_drift, missing_logo, wrong_logo, missing_badge, wrong_badge, or badges_mismatch"
              : sensitiveIdentityDetailType === "screen"
              ? "detail_screen_crop_drift, dashboard_mismatch, or centerConsole_mismatch"
              : sensitiveIdentityDetailType === "mirror"
              ? "detail_mirror_crop_drift, mirrorCaps_mismatch, or windowTrim_mismatch"
              : sensitiveIdentityDetailType === "trim"
              ? "detail_trim_crop_drift, windowTrim_mismatch, doorPanels_mismatch, chrome_delete_drift, or door_handle_drift"
              : sensitiveIdentityDetailType === "rear_corner"
              ? "detail_rear_corner_crop_drift, taillights_mismatch, rearCabin_mismatch, or bodySurfacing_mismatch"
              : sensitiveIdentityDetailType === "charge_port"
              ? "detail_charge_port_crop_drift, charge_port_drift, or bodySurfacing_mismatch"
              : sensitiveIdentityDetailType === "fender_marker"
              ? "detail_fender_marker_crop_drift, frontFascia_mismatch, or bodySurfacing_mismatch"
              : "detail_rear_badge_trunk_crop_drift, badges_mismatch, rearCabin_mismatch, or bodySurfacing_mismatch"
          } when relevant.`
        : "";
    const frontIdentityCropStartIndex =
      originalFrontIdentityCropDataUrl && enhancedFrontIdentityCropDataUrl
        ? 3 + (sensitiveDetailCropStartIndex !== null ? 2 : 0)
        : null;
    const frontIdentityCropPrompt =
      frontIdentityCropStartIndex !== null
        ? ` Images ${frontIdentityCropStartIndex}-${frontIdentityCropStartIndex + 1} are tight front-identity crops from Image 1 and Image 2. Use them to compare the hood leading edge, slim upper light treatment, outer-eye signature, center nose volume, lower intake geometry, fascia contour, and front badge absence or presence. If the crop shows drift even when the full-frame scene looks plausible, score the vehicle low and use artifact flags front_identity_crop_drift, front_corner_identity_drift, juniper_legacy_front_regression, or tesla_trim_drift when relevant.`
        : "";
    const frontFasciaTopologyCropStartIndex =
      originalFrontFasciaTopologyCropDataUrl && enhancedFrontFasciaTopologyCropDataUrl
        ? 3 + (sensitiveDetailCropStartIndex !== null ? 2 : 0) + (frontIdentityCropStartIndex !== null ? 2 : 0)
        : null;
    const frontFasciaTopologyCropPrompt =
      frontFasciaTopologyCropStartIndex !== null
        ? ` Images ${frontFasciaTopologyCropStartIndex}-${frontFasciaTopologyCropStartIndex + 1} are tighter front-fascia topology crops from Image 1 and Image 2. Use them to compare the hood-to-bumper shutline, center nose volume, horizontal fascia crease behavior, sensor-circle placement or visibility, and lower intake opening shape. If those local fascia crops drift even when the full-frame scene looks plausible, score the vehicle low and use artifact flags front_fascia_topology_crop_drift, front_fascia_volume_drift, center_nose_shape_drift, hood_to_bumper_intersection_drift, lower_intake_shape_drift, sensor_circle_drift, or horizontal_fascia_crease_drift when relevant.`
        : "";
    const sessionReferenceStartIndex =
      3 +
      (sensitiveDetailCropStartIndex !== null ? 2 : 0) +
      (frontIdentityCropStartIndex !== null ? 2 : 0) +
      (frontFasciaTopologyCropStartIndex !== null ? 2 : 0);
    const sessionReferencePrompt =
      sessionReferenceContext?.selectedReferences.length
        ? ` Images ${sessionReferenceStartIndex}-${sessionReferenceStartIndex + sessionReferenceDataUrls.length - 1} are same-session identity references of the exact same car from other uploaded angles. Use them to catch cross-shot drift in front-corner light signatures, fascia geometry, greenhouse, wheels, dashboard, seats, and trim layout. If Image 2 drifts away from those identity anchors, use artifact flags session_reference_drift, side_profile_front_signature_drift, front_corner_identity_drift, interior_layout_drift, or same_session_identity_drift when relevant.`
        : "";
    const trimSensitiveDetailStartIndex = sessionReferenceStartIndex + sessionReferenceDataUrls.length;
    const trimSensitiveDetailPrompt = trimSensitiveIdentityDetailCropDataUrls.length
      ? ` Images ${trimSensitiveDetailStartIndex}-${trimSensitiveDetailStartIndex + trimSensitiveIdentityDetailCropDataUrls.length - 1} are official trim-reference ${
          sensitiveIdentityDetailType === "front_light"
            ? "front-lamp-detail"
            : sensitiveIdentityDetailType === "rear_light"
            ? "rear-light-detail"
            : sensitiveIdentityDetailType === "badge"
            ? "badge/logo-detail"
            : sensitiveIdentityDetailType === "screen"
            ? "screen-detail"
            : sensitiveIdentityDetailType === "mirror"
            ? "mirror-detail"
            : sensitiveIdentityDetailType === "trim"
            ? "trim-detail"
            : sensitiveIdentityDetailType === "rear_corner"
            ? "rear-corner-detail"
            : sensitiveIdentityDetailType === "charge_port"
            ? "charge-port-detail"
            : sensitiveIdentityDetailType === "fender_marker"
            ? "fender-marker-detail"
            : "rear-badge-trunk-detail"
        } crops. Treat them as secondary structural truth anchors for reranking and retries. If Image 2 matches the scene but not these local detail crops, score identity low.`
      : "";
    const trimReferenceStartIndex =
      trimSensitiveDetailStartIndex + trimSensitiveIdentityDetailCropDataUrls.length;
    const trimReferenceEndIndex = trimReferenceStartIndex + trimReferenceDataUrls.length - 1;
    const trimReferencePrompt = trimReferenceDataUrls.length
      ? ` Images ${trimReferenceStartIndex}-${trimReferenceEndIndex} are official trim identity references for the detected Tesla trim. Use them as hard structural truth for generation-sensitive design cues such as front geometry, fascia contour, lamp architecture, wheel language, and badge presence or absence. If Image 2 drifts toward a neighboring trim, older year, legacy front, or different Tesla body family, score sameModelScore low and use artifact flags tesla_trim_drift, generation_mismatch, juniper_legacy_front_regression, modely_juniper_regression, side_profile_front_signature_drift, or front_corner_identity_drift when relevant.`
      : "";
    const trimFrontIdentityCropStartIndex = trimReferenceStartIndex + trimReferenceDataUrls.length;
    const trimFrontIdentityCropPrompt = trimFrontIdentityCropDataUrls.length
      ? ` Images ${trimFrontIdentityCropStartIndex}-${trimFrontIdentityCropStartIndex + trimFrontIdentityCropDataUrls.length - 1} are official front-identity crop references for the detected Tesla trim${shouldUseModelYBaseRwdDarkFrontOnlyQaRefs(mergedAnalysis) ? ", using Pearl White shape anchors for this dark Model Y Base shot," : ""}. Use them as the highest-sensitivity check for nose shape, hood line, upper-light behavior, eye signature, lower intake structure, and badge absence or presence. If Image 2 matches the scene but not these front crops, fail or retry it as vehicle drift.`
      : "";
    const trimFrontFasciaTopologyCropStartIndex =
      trimFrontIdentityCropStartIndex + trimFrontIdentityCropDataUrls.length;
    const trimFrontFasciaTopologyCropPrompt = trimFrontFasciaTopologyCropDataUrls.length
      ? ` Images ${trimFrontFasciaTopologyCropStartIndex}-${trimFrontFasciaTopologyCropStartIndex + trimFrontFasciaTopologyCropDataUrls.length - 1} are official Pearl White front-fascia topology crops for this dark Model Y Base shot. Treat them as the most local truth for hood-to-bumper shutline, center nose volume, subtle fascia crease behavior, sensor-circle placement when visible, and lower intake shape. If Image 2 misses these local fascia relationships, fail or retry it as front-end drift even if the lights look correct.`
      : "";
    const anchorImageIndex =
      anchorDataUrl
        ? 2 +
          (sensitiveDetailCropStartIndex !== null ? 2 : 0) +
          (frontIdentityCropStartIndex !== null ? 2 : 0) +
          (frontFasciaTopologyCropStartIndex !== null ? 2 : 0) +
          sessionReferenceDataUrls.length +
          trimSensitiveIdentityDetailCropDataUrls.length +
          trimReferenceDataUrls.length +
          trimFrontIdentityCropDataUrls.length +
          trimFrontFasciaTopologyCropDataUrls.length +
          1
        : null;

    const result = await fal.subscribe("openrouter/router/vision", {
      input: {
        image_urls: imageUrls,
        prompt:
          `You are comparing images from the same car session. Image 1 is the original upload. Image 2 is the edited output.${sensitiveDetailCropPrompt}${frontIdentityCropPrompt}${frontFasciaTopologyCropPrompt}${sessionReferencePrompt}${trimSensitiveDetailPrompt}${trimReferencePrompt}${trimFrontIdentityCropPrompt}${trimFrontFasciaTopologyCropPrompt}${anchorDataUrl && anchorImageIndex ? ` Image ${anchorImageIndex} is the first approved exterior output from the same batch and is the session scene anchor.` : ""}${editStrategyQaPrompt}${framingStrictnessPrompt}${viewAngleStrictnessPrompt} Return JSON only with keys sameVehicleScore, sameModelScore, sameColorScore, sameCustomizationScore, customizationDiffs, backgroundMatchScore, lightingMatchScore, sceneConsistencyScore, artifactFlags, partScores, partFailures, hardBlockReasons, decision, reason. sameVehicleScore, sameModelScore, sameColorScore, sameCustomizationScore, backgroundMatchScore, lightingMatchScore, and sceneConsistencyScore must be decimal numbers from 0 to 1, not 1 to 10. customizationDiffs, artifactFlags, partFailures, and hardBlockReasons must be arrays of short strings. partScores must be an object with part names as keys and decimal values from 0 to 1 or null when that part is not visible. The original vehicle should remain the same ${safeCarLabel}. Requested background: ${options.background}. Requested lighting: ${options.lighting}.${parsedSceneAnchor ? ` Session anchor background: ${parsedSceneAnchor.background}. Session anchor lighting: ${parsedSceneAnchor.lighting}.` : ""}${options.background === "none" ? " Because the requested background is Keep same, Image 2 must preserve the same location identity, the same general layout, and the same lighting character from Image 1. Background cleanup is allowed and encouraged when it improves the photo: removing distracting vehicles, clutter, harsh utility elements, or minor scene noise is valid as long as the result still clearly reads as the same place. Score backgroundMatchScore and sceneConsistencyScore low only when the edit invents a different place, a wider or materially different view, a different scene structure, or a noticeably reinterpreted background." : ""} Visible details to preserve: ${preserveSummary || "none listed"}. Structured cues to preserve: ${structuredSummary || "none listed"}. Be strict about preserving the entire visual identity of the vehicle: color tone, paint or wrap finish, gloss or matte level, sheen, material response, body shape, panel geometry, left-right facing direction, lights, wheels, trim, badges, logos, emblems, accessories, tint, stance, motion state, crop, reflections, and any visible custom modifications. Preserve the exact open-versus-closed state of the hood, frunk, trunk, liftgate, doors, and windows exactly as shown in the original. Vehicle preservation is more important than background quality. A beautiful background cannot make up for a changed car. The vehicle must remain the main subject in the same framing priority as the upload. Reject outputs that crop the car more tightly, cut off more of the vehicle, push the subject toward the frame edge, or reveal extra scenery at the expense of the car. For interior photos, reject outputs where the replacement background dominates the cabin instead of staying secondary through existing glass or openings. Score lightingMatchScore based on whether the final image really looks like the requested lighting, including warmth versus coolness and the same color temperature, not just whether it is attractive.${options.background !== "none" ? " Because the background was replaced, also judge scene integration as part of lightingMatchScore: the vehicle must look genuinely photographed in the new scene, not composited onto it. Check that the light direction on the car matches the sun/shadow direction visible elsewhere in the scene, that the car casts a ground shadow with the same direction, length, hardness, and darkness as other shadows in the scene, that the car's exposure and contrast match the surroundings (not flatter, softer, or dimmer than the environment), and that paint/glass reflections show the new environment instead of the upload's studio or old location. If the car keeps soft studio-style lighting or the upload's original shadow inside a sunny outdoor scene, score lightingMatchScore low and include pasted_composite_look, upload_lighting_carried_over, shadow_direction_mismatch, missing_ground_shadow, or car_flatter_than_scene in artifactFlags." : ""} Be strict about realism for Turo-style listing photography: neutral surfaces like white paint, white walls, silver trim, chrome, concrete, pavement, and headliners should stay believable and not shift into creamy yellow, amber, or orange from an editorial grade.${options.lighting === "sunset" ? " Because the requested lighting is Sunset, reject outputs that read cool, blue-hour, night-like, insufficiently sunlit, unnaturally yellow/orange filtered, or globally warmed beyond realistic late-day sunlight." : ""}${anchorDataUrl && anchorImageIndex ? ` Score sceneConsistencyScore based on whether Image 2 matches the exact established session scene from Image ${anchorImageIndex}: same location identity, same skyline side and building arrangement, same water-versus-pavement relationship, same foliage type and density, same horizon behavior, and the same overall warmth/coolness treatment. The framing can shift because the car angle changes, but it should still read as the same established location and lighting setup. Use scene_anchor_drift, location_identity_drift, location_changed, warmer_than_anchor, cooler_than_anchor, lighting_temperature_drift, or color_temperature_drift in artifactFlags when relevant.` : " If no anchor image is provided, set sceneConsistencyScore to 1."}${identitySpecificQaPrompt} Pay special attention to preserving front-end trim layout and overall contrast exactly as shown in the upload. If a front logo, emblem, or badge is not clearly visible in the original, treat any invented front logo/emblem in the edit as drift and score the badges/logo preservation low. Also compare the body shade precisely: if the original bright lime green becomes a duller olive, pear green, or muddy green, score sameColorScore low. If white, silver, grey, or neutral surfaces in the original become noticeably warmer, creamier, yellower, amber, or more orange in the edited image, score sameColorScore and lightingMatchScore low. If a rear screen is visible in the original, preserve it as a glossy reflective display on the back of the front center console between the two front seats instead of replacing it with vents-only trim, padding, or matte plastic. If the original interior is viewed from the driver side, passenger side, or another oblique cabin angle, keep that same interior camera position instead of recentering it into a symmetric dashboard view. If the original upload is a close-up, detail shot, partial crop, off-center composition, dashboard cluster crop, wheel close-up, badge close-up, headlight detail, rear-light detail, screen close-up, or any other intentionally non-standard framing, keep that same composition intent instead of widening or centering it. Explicitly check whether the edited image changed the camera or view angle, flipped the vehicle left-right, changed which way the front points, altered the vehicle proportions or stance, widened or narrowed the body, warped panels or wheels, flattened or polished the original finish, changed the gloss or matte character, removed too much environmental reflection detail, kept reflections from the old location when they no longer fit the requested scene, warmed the image into an unrealistic yellow/amber cast, warmed neutral surfaces into a creamy or golden cast, warmed the body tone into bronze/copper/gold/champagne, made the finish look like stainless steel when the upload did not, changed the scene to a different location identity, shifted the result warmer or cooler than the anchor/session lighting, turned reflected light into text, decals, logos, or body graphics, altered the front trim layout or fascia contrast incorrectly, changed the hood-to-bumper shutline, changed the center nose volume, erased or misplaced the sensor circle when it should still read similarly, changed the subtle horizontal fascia crease, changed the finish of a visible badge/logo/emblem, blurred tire sidewall detail, simplified wheel-cover geometry, removed a visible rear screen, invented vents-only trim where a screen existed, moved the rear-screen housing, recolored door panels, dashboard trim, console trim, rear-console trim, or seats, invented steering-column stalks on a refreshed Tesla interior, opened a hood/frunk/trunk/liftgate that was closed, closed a hood/frunk/trunk/liftgate that was open, changed door state, closed a clearly open Tesla door, added legacy upper lamp pods to a Juniper front, removed the lower main lamps from a Juniper front, broke the continuous front light bar, drifted away from same-session side-visible front-corner identity, drifted away from the official trim references on year/trim-specific front geometry, drifted in the dedicated detail-identity crops, drifted in the dedicated front-identity crops, drifted in the dedicated front-fascia topology crops, changed dashboard or seat layout versus the same-session cabin references, added a driver/passenger/person who was not in the original, removed/changed visible badges, logos, emblems, wheel-center marks, steering-wheel marks, trunk wordmarks, or seat embroidery, cropped the car more tightly than the upload, let the background overpower the vehicle, let the replacement scenery intrude too much into an interior composition, recentred an off-center composition, widened a close-up into a wide shot, converted a detail-led crop into a generic hero image, or swapped a rear three-quarter into a front three-quarter view or vice versa. When visible, also score key parts individually such as frontHeadlights, taillights, frontFascia, rearCabin, doorPanels, badges, wheels, tires, mirrorCaps, windowTrim, dashboard, centerConsole, seats, bodySurfacing, glasshouse, and generation. Use hardBlockReasons when a generation-sensitive or critical part drifted. Treat bright geometric patterns on glossy paint or glass as reflections unless they are clearly real graphics in the original. Use artifact flags like pose_drift, angle_drift, orientation_flip, left_right_flip, mirrored_vehicle, facing_direction_changed, geometry_deformation, warped_panels, crop_tightened, vehicle_cut_off_more, background_overpowered_vehicle, interior_background_intrusion, field_of_view_widened, off_center_became_centered, closeup_became_wide, detail_shot_regression, hero_shot_regression, front_to_rear_swap, rear_to_front_swap, detail_light_crop_drift, detail_rear_light_crop_drift, detail_badge_crop_drift, detail_screen_crop_drift, old_scene_reflection_persisted, reflection_scene_mismatch, reflection_became_graphic, reflection_became_text, reflection_removed, reflection_reduced_too_much, gloss_changed, matte_changed, finish_changed, material_changed, paint_polished, paint_cleaned_up, vehicle_cleaned_up, body_tone_warmed, became_bronze, became_copper, became_gold, became_champagne, became_stainless, yellow_cast_too_strong, amber_cast, warm_white_balance_drift, neutral_surface_warmed, white_paint_warmed, shade_shift, lime_to_pear_shift, scene_anchor_drift, location_identity_drift, location_changed, wrong_location, different_location, warmer_than_anchor, cooler_than_anchor, lighting_temperature_drift, color_temperature_drift, session_reference_drift, side_profile_front_signature_drift, front_corner_identity_drift, front_identity_crop_drift, front_fascia_topology_crop_drift, front_fascia_volume_drift, center_nose_shape_drift, hood_to_bumper_intersection_drift, lower_intake_shape_drift, sensor_circle_drift, horizontal_fascia_crease_drift, interior_layout_drift, same_session_identity_drift, missing_badge, wrong_badge, missing_logo, wrong_logo, missing_emblem, wrong_emblem, badge_drift, logo_drift, emblem_drift, badge_finish_changed, logo_finish_changed, emblem_finish_changed, blurred_badge, blurred_logo, tire_sidewall_blurred, wheel_detail_simplified, wheel_cover_simplified, rear_screen_missing, rear_screen_removed, rear_vents_invented, rear_screen_position_changed, interior_trim_recolored, door_panel_recolored, dashboard_trim_recolored, console_trim_recolored, seat_recolored, interior_angle_drift, driver_view_became_centered, passenger_view_became_centered, recentered_dashboard, camera_position_changed, stalk_invented, steering_stalk_invented, highland_stalk_drift, highland_front_regression, highland_interior_regression, highland_became_model_s, hood_opened, hood_closed, frunk_opened, frunk_closed, trunk_opened, trunk_closed, liftgate_opened, liftgate_closed, door_state_changed, front_passenger_door_closed_from_open, front_driver_door_closed_from_open, rear_passenger_door_closed_from_open, rear_driver_door_closed_from_open, legacy_upper_lamp_pods_added, lower_main_lamps_missing, front_light_bar_broken, invented_person, invented_driver, invented_passenger, occupant_added, juniper_light_bar_removed, juniper_split_headlights_lost, juniper_legacy_front_regression, juniper_model3_highland_drift, modely_juniper_regression, tesla_trim_drift, model_s_became_model_3, model_s_generic_tesla_front, model_s_proportion_drift, model_x_became_model_y, model_x_glasshouse_drift, model_x_proportion_drift, cybertruck_softened_body, cybertruck_stainless_drift, cybertruck_lightbar_drift, cybertruck_generic_pickup_drift, frontHeadlights_mismatch, taillights_mismatch, frontFascia_mismatch, rearCabin_mismatch, doorPanels_mismatch, badges_mismatch, wheels_mismatch, tires_mismatch, mirrorCaps_mismatch, windowTrim_mismatch, dashboard_mismatch, centerConsole_mismatch, seats_mismatch, bodySurfacing_mismatch, glasshouse_mismatch, generation_mismatch when relevant. Use decision pass, pass_with_warning, retry, or fail. Fail if the car changed make/model, if geometry, orientation, perspective, framing priority, or front-versus-rear view family drift is obvious, if the exact body shade changed materially, if neutral surfaces were globally warmed into an unrealistic cast, if same-session anchor identity cues are contradicted, if the output contradicts the official trim identity references, if the detail-identity crops contradict the original or trim anchors, if the front-identity crops contradict the original or trim anchors, if the front-fascia topology crops contradict the original or white topology anchors, or if critical visible customizations, brand marks, occupancy state, panel-open state, or generation-defining interior cues disappeared or were invented. Retry if the base vehicle is still right but important visual cues drifted, important front-end or rear-light trim cues changed, same-session references show softer drift that may be recoverable, reflected lighting was misinterpreted, reflections still read like the old location, finish/reflection character was cleaned up or flattened, the background edit is weak, the scene drifts from the anchor, the requested lighting is not met, the output shifts warmer/cooler than the rest of the session, the white balance is too warm/yellow for a realistic listing photo, or the output quality is borderline. Pass_with_warning only when minor details drift.`,
        system_prompt:
          `Reply with valid JSON only. Be strict about preserving the uploaded car and every visible distinguishing cue. The current edit policy is ${policy.mode} and strict QA is ${policy.requireStrictQa ? "enabled" : "disabled"}. If the background is excellent but the car drifted, score the vehicle low and choose retry or fail. If the requested lighting was not achieved, score lightingMatchScore low.${options.background === "none" ? " When requested background is Keep same, accept selective cleanup of distracting background elements if the image still clearly reads as the same location and same view. Do not punish the edit for removing a secondary parked car or similar clutter. Do punish clear background relocation, widened scene, major layout changes, or a different scene interpretation." : ""} If same-session reference images are provided and the output contradicts them on the same car's identity cues, score the vehicle low and include session_reference_drift or a more specific same-session drift flag. If an anchor image is provided and the output looks like a different location identity, a different established batch scene, or noticeably warmer/cooler than the anchor, score sceneConsistencyScore low and include scene_anchor_drift, location_identity_drift, warmer_than_anchor, cooler_than_anchor, lighting_temperature_drift, or color_temperature_drift in artifactFlags. If a front logo, badge, or emblem is not clearly visible in the original upload, treat any newly added front logo/emblem in the edit as invented drift rather than an improvement. ${isModelYJuniper(mergedAnalysis) ? "For a refreshed Model Y / Juniper, fail or retry if the output loses the continuous light-bar look, loses the split headlight arrangement with the main lamps lower in the fascia, regresses to the legacy Model Y front, drifts into a Model 3 Highland-style front, adds legacy upper lamp pods, removes the lower main lamps, breaks the light bar, changes the hood-to-bumper shutline, changes the center nose volume, loses the subtle fascia crease, erases or misplaces the sensor circle, or closes a clearly open front door. Use juniper_light_bar_removed, juniper_split_headlights_lost, juniper_legacy_front_regression, juniper_model3_highland_drift, legacy_upper_lamp_pods_added, lower_main_lamps_missing, front_light_bar_broken, front_fascia_topology_crop_drift, sensor_circle_drift, horizontal_fascia_crease_drift, side_profile_front_signature_drift, front_corner_identity_drift, front_passenger_door_closed_from_open, or front_driver_door_closed_from_open when relevant. " : ""}${isModel3Highland(mergedAnalysis) ? "For a Model 3 Highland, fail or retry if the output regresses to a pre-Highland front or interior/control layout. Use highland_front_regression, highland_interior_regression, highland_became_model_s, or highland_stalk_drift when relevant. " : ""}${isModelSFamily(mergedAnalysis) ? "For a Model S, fail or retry if the output shrinks into Model 3-like proportions or a generic Tesla front. Use model_s_became_model_3, model_s_generic_tesla_front, or model_s_proportion_drift when relevant. " : ""}${isModelXFamily(mergedAnalysis) ? "For a Model X, fail or retry if the output becomes Model Y-like or loses its taller greenhouse/windshield proportions. Use model_x_became_model_y, model_x_glasshouse_drift, or model_x_proportion_drift when relevant. " : ""}${isCybertruckFamily(mergedAnalysis) ? "For a Cybertruck, fail or retry if the output rounds the body, loses the stainless-steel character, loses the front light bar, or turns into a generic pickup. Use cybertruck_softened_body, cybertruck_stainless_drift, cybertruck_lightbar_drift, or cybertruck_generic_pickup_drift when relevant. " : ""}If the output changes the viewing angle, flips left-right orientation, changes which way the front points, changes stance or geometry, interprets reflected light as a permanent vehicle graphic, keeps reflections from the old location, warms the image too yellow or amber, globally warms neutral surfaces like white paint, white walls, chrome, silver trim, pavement, or concrete into creamy/golden/orange tones, warms the body tone into bronze/copper/gold/champagne, makes the finish look stainless when the upload did not, changes or cleans up the original finish, reduces reflections too much, materially shifts the paint shade, alters front-end trim incorrectly, drifts away from same-session front-corner identity or interior layout anchors, crops the vehicle more tightly, lets the background overpower the subject, changes/removes visible badges, logos, or emblems, invents people, removes a visible rear screen, invents steering-column stalks on a refreshed Tesla, adds legacy upper lamp pods to a Juniper front, removes the lower main lamps from a Juniper front, breaks the Juniper light bar, or changes the open/closed state of the hood, frunk, trunk, liftgate, or doors, choose retry or fail and include the artifact in artifactFlags. Prefer artifact flags yellow_cast_too_strong, amber_cast, warm_white_balance_drift, neutral_surface_warmed, or white_paint_warmed for these unrealistic Turo color-grade failures. All numeric scores must be decimals from 0 to 1.`,
        model: VISION_MODEL,
        temperature: 0,
        max_tokens: 320,
      },
      headers: getFalRequestHeaders(),
    });

    const output = (result.data as { output?: string })?.output ?? "{}";
    return withHeuristicPartFeedback(
      enforceVehicleFirstQa(normalizePhotoQa(extractJson(output)), mergedAnalysis),
      mergedAnalysis
    );
  } catch (err) {
    return withHeuristicPartFeedback(normalizePhotoQa({
      sameVehicleScore: 0.45,
      sameModelScore: 0.45,
      sameColorScore: 0.5,
      sameCustomizationScore: 0.5,
      customizationDiffs: ["QA unavailable"],
      backgroundMatchScore: 0.5,
      lightingMatchScore: 0.5,
      sceneConsistencyScore: 1,
      artifactFlags: ["qa_error"],
      partScores: {},
      partFailures: [],
      hardBlockReasons: ["generation_mismatch"],
      decision: "retry",
      reason:
        err instanceof Error
          ? `QA unavailable after generation: ${err.message}`
          : "QA unavailable after generation",
    }), mergedAnalysis);
  }
}
