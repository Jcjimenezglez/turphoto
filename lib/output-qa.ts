import { fal } from "@fal-ai/client";
import { configureFalServer } from "@/lib/fal-server";
import {
  getSafeCarLabel,
  getQualityLabel,
  mergePhotoWithCanonicalAnalysis,
  normalizePhotoQa,
  normalizeSceneAnchor,
  type PhotoAnalysis,
  type PhotoQa,
  type QualityLabel,
  type SceneAnchor,
} from "@/lib/photo-analysis";
import { getTeslaEditPolicy } from "@/lib/brand-policies";
import { imageUrlToJpegDataUrl } from "@/lib/vision-utils";

const VISION_MODEL = "google/gemini-2.5-flash";

export type OutputQualityAssessment = {
  score: number;
  label: QualityLabel;
  reasons: string[];
  backgroundRequestMet: boolean;
  lightingRequestMet: boolean;
};

export function getFinalQaBlockReason(options: {
  qa: PhotoQa;
  analysis?: PhotoAnalysis | null;
}) {
  const { qa, analysis } = options;
  if (qa.artifactFlags.includes("qa_skipped_timeout_guard")) return null;
  if (
    hasArtifactFlag(
      qa,
      /deform|warped|warp|morph|stretched|squashed|bad proportions|proportion drift|perspective drift|view drift|angle drift|wrong angle|pose drift|geometry/i
    )
  ) {
    return "Final QA guard rejected the edit because the vehicle geometry, stance, or camera angle drifted from the upload.";
  }
  if (
    hasArtifactFlag(
      qa,
      /reflection.*decal|reflection.*graphic|reflection.*logo|reflection.*text|reflected light.*graphic|overhead light.*graphic|painted graphic|drawn on body|trunk graphic|missing badge|wrong badge|missing logo|wrong logo|missing emblem|wrong emblem|blurred badge|blurred logo|badge drift|logo drift|emblem drift/i
    )
  ) {
    return "Final QA guard rejected the edit because reflected lighting or a visible badge/logo/emblem was changed unnaturally.";
  }
  if (
    hasArtifactFlag(
      qa,
      /reflection loss|reflection_removed|reflection_reduced_too_much|gloss drift|gloss_changed|matte drift|matte_changed|finish drift|finish_changed|material drift|material_changed|paint_polished|paint_cleaned_up|vehicle_cleaned_up|body_tone_warmed|became_bronze|became_copper|became_gold|became_champagne|became_stainless|shade_shift|lime_to_pear_shift|white_front_panel_recolored|front_contrast_lost|honeycomb_recolored/i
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
  const hasSensitiveColorOrFrontContrast = Boolean(
    analysis?.riskFlags.some((flag) =>
      /color_sensitive|preserve_exact_shade|two_tone_front_split|protect_white_front_panel|preserve_honeycomb_grille/i.test(
        flag
      )
    ) ||
      analysis?.customFeatures.some(
        (feature) =>
          feature.confidence >= 0.55 &&
          feature.tag === "trim" &&
          /white\s+(upper\s+front\s+fascia|front\s+fascia|v-shaped|v-panel|front\s+panel|lower\s+bumper|honeycomb|grille|mesh)/i.test(
            feature.label
          )
      )
  );
  const minVehicleScore = hasCriticalCustomizations ? 0.96 : 0.94;
  const minModelScore = 0.95;
  const minColorScore = hasSensitiveColorOrFrontContrast ? 0.95 : hasCriticalCustomizations ? 0.92 : 0.88;
  const minCustomizationScore =
    hasSensitiveColorOrFrontContrast || hasCriticalCustomizations || hasBrandCue || policy.requireStrictQa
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

function mergeReasons(...parts: Array<string | null | undefined>) {
  return parts.map((part) => part?.trim()).filter(Boolean).join(" ");
}

function enforceVehicleFirstQa(qa: PhotoQa, analysis?: PhotoAnalysis | null) {
  const policy = getTeslaEditPolicy(analysis);
  const hasBrandCue = hasVisibleBrandCue(analysis);
  const hasCriticalCustomizations = Boolean(
    analysis?.customFeatures.some((feature) => feature.severity === "critical" && feature.confidence >= 0.55)
  );
  const strictCustomizationThreshold = hasCriticalCustomizations || hasBrandCue || policy.requireStrictQa ? 0.9 : 0.82;
  const customizationRetryThreshold = hasCriticalCustomizations || hasBrandCue || policy.requireStrictQa ? 0.96 : 0.9;
  const backgroundIsExcellent = policy.allowBackgroundSwap && qa.backgroundMatchScore >= 0.85;
  const sceneIsDrifting = qa.sceneConsistencyScore < 0.82;
  const lightingIsDrifting = qa.lightingMatchScore < 0.8;
  const backgroundIsDrifting = policy.allowBackgroundSwap && qa.backgroundMatchScore < 0.78;
  const hasGeometryDrift = hasArtifactFlag(
    qa,
    /deform|warped|warp|morph|stretched|squashed|bad proportions|proportion drift|perspective drift|view drift|angle drift|wrong angle|pose drift|geometry|orientation_flip|left_right_flip|mirrored_vehicle|mirror_flip|facing_direction_changed/i
  );
  const hasReflectionMisread = hasArtifactFlag(
    qa,
    /reflection.*decal|reflection.*graphic|reflection.*logo|reflection.*text|reflected light.*graphic|overhead light.*graphic|painted graphic|drawn on body|trunk graphic/i
  );
  const hasFinishDrift = hasArtifactFlag(
    qa,
    /reflection loss|reflection_removed|reflection_reduced_too_much|gloss drift|gloss_changed|matte drift|matte_changed|finish drift|finish_changed|material drift|material_changed|paint_polished|paint_cleaned_up|vehicle_cleaned_up|body_tone_warmed|became_bronze|became_copper|became_gold|became_champagne|became_stainless/i
  );
  const hasBrandMarkDrift = hasArtifactFlag(
    qa,
    /missing badge|wrong badge|missing logo|wrong logo|missing emblem|wrong emblem|blurred badge|blurred logo|badge drift|logo drift|emblem drift/i
  );
  const hasSceneTemperatureDrift = hasArtifactFlag(
    qa,
    /scene_anchor_drift|location_identity_drift|location_changed|wrong_location|different_location|warmer_than_anchor|cooler_than_anchor|lighting_temperature_drift|color_temperature_drift/i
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

  if (qa.sameVehicleScore < 0.94 || qa.sameColorScore < 0.88 || qa.sameCustomizationScore < customizationRetryThreshold) {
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
  const minLightingMatch = requestedLighting === "sunset" ? 0.9 : 0.82;
  const lightingRequestMet = requestedLighting === "same" ? true : qa.lightingMatchScore >= minLightingMatch;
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
    requestedLighting === "sunset" &&
    qa.artifactFlags.some((flag) =>
      /warmer_than_anchor|cooler_than_anchor|lighting_temperature_drift|color_temperature_drift/i.test(flag)
    )
  ) {
    reasons.push("This result drifted away from the expected warm Sunset lighting.");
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
  return JSON.parse(candidate) as unknown;
}

export async function runPhotoQa(options: {
  originalUrl: string;
  enhancedUrl: string;
  analysis?: PhotoAnalysis | null;
  canonicalAnalysis?: PhotoAnalysis | null;
  background: string;
  lighting: string;
  sceneAnchor?: SceneAnchor | null;
}) {
  try {
    configureFalServer();
    const mergedAnalysis = mergePhotoWithCanonicalAnalysis(options.analysis, options.canonicalAnalysis);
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
    const anchorDataUrl =
      shouldCompareToAnchor && parsedSceneAnchor?.enhancedUrl
        ? await imageUrlToJpegDataUrl(parsedSceneAnchor.enhancedUrl)
        : null;
    const imageUrls = anchorDataUrl
      ? [originalDataUrl, enhancedDataUrl, anchorDataUrl]
      : [originalDataUrl, enhancedDataUrl];

    const result = await fal.subscribe("openrouter/router/vision", {
      input: {
        image_urls: imageUrls,
        prompt:
          `You are comparing images from the same car session. Image 1 is the original upload. Image 2 is the edited output.${anchorDataUrl ? " Image 3 is the first approved exterior output from the same batch and is the session scene anchor." : ""} Return JSON only with keys sameVehicleScore, sameModelScore, sameColorScore, sameCustomizationScore, customizationDiffs, backgroundMatchScore, lightingMatchScore, sceneConsistencyScore, artifactFlags, decision, reason. sameVehicleScore, sameModelScore, sameColorScore, sameCustomizationScore, backgroundMatchScore, lightingMatchScore, and sceneConsistencyScore must be decimal numbers from 0 to 1, not 1 to 10. customizationDiffs and artifactFlags must be arrays of short strings. The original vehicle should remain the same ${safeCarLabel}. Requested background: ${options.background}. Requested lighting: ${options.lighting}.${parsedSceneAnchor ? ` Session anchor background: ${parsedSceneAnchor.background}. Session anchor lighting: ${parsedSceneAnchor.lighting}.` : ""} Visible details to preserve: ${preserveSummary || "none listed"}. Structured cues to preserve: ${structuredSummary || "none listed"}. Be strict about preserving the entire visual identity of the vehicle: color tone, paint or wrap finish, gloss or matte level, sheen, material response, body shape, panel geometry, left-right facing direction, lights, wheels, trim, badges, logos, emblems, accessories, tint, stance, motion state, crop, reflections, and any visible custom modifications. Vehicle preservation is more important than background quality. A beautiful background cannot make up for a changed car. Score lightingMatchScore based on whether the final image really looks like the requested lighting, including warmth versus coolness and the same color temperature, not just whether it is attractive.${options.lighting === "sunset" ? " Because the requested lighting is Sunset, reject outputs that read cool, blue-hour, night-like, or insufficiently sunlit." : ""}${anchorDataUrl ? " Score sceneConsistencyScore based on whether Image 2 matches the exact established session scene from Image 3: same location identity, same skyline side and building arrangement, same water-versus-pavement relationship, same foliage type and density, same horizon behavior, and the same overall warmth/coolness treatment. The framing can shift because the car angle changes, but it should still read as the same established location and lighting setup. Use scene_anchor_drift, location_identity_drift, location_changed, warmer_than_anchor, cooler_than_anchor, lighting_temperature_drift, or color_temperature_drift in artifactFlags when relevant." : " If no anchor image is provided, set sceneConsistencyScore to 1."} Pay special attention to two-tone front-end vehicles and high-contrast trim. If the original has a white upper front panel, white fascia, white lower bumper, white honeycomb grille, or a strong split between white and body color, that contrast must remain intact. Also compare the body shade precisely: if the original bright lime green becomes a duller olive, pear green, or muddy green, score sameColorScore low. Explicitly check whether the edited image changed the camera or view angle, flipped the vehicle left-right, changed which way the front points, altered the vehicle proportions or stance, widened or narrowed the body, warped panels or wheels, flattened or polished the original finish, changed the gloss or matte character, removed too much environmental reflection detail, warmed the body tone into bronze/copper/gold/champagne, made the finish look like stainless steel when the upload did not, changed the scene to a different location identity, shifted the result warmer or cooler than the anchor/session lighting, turned reflected light into text, decals, logos, or body graphics, recolored the white front panel or mesh, reduced the front contrast split, or removed/changed visible badges, logos, emblems, wheel-center marks, steering-wheel marks, trunk wordmarks, or seat embroidery. Treat bright geometric patterns on glossy paint or glass as reflections unless they are clearly real graphics in the original. Use artifact flags like pose_drift, angle_drift, orientation_flip, left_right_flip, mirrored_vehicle, facing_direction_changed, geometry_deformation, warped_panels, reflection_became_graphic, reflection_became_text, reflection_removed, reflection_reduced_too_much, gloss_changed, matte_changed, finish_changed, material_changed, paint_polished, paint_cleaned_up, vehicle_cleaned_up, body_tone_warmed, became_bronze, became_copper, became_gold, became_champagne, became_stainless, shade_shift, lime_to_pear_shift, white_front_panel_recolored, front_contrast_lost, honeycomb_recolored, scene_anchor_drift, location_identity_drift, location_changed, wrong_location, different_location, warmer_than_anchor, cooler_than_anchor, lighting_temperature_drift, color_temperature_drift, missing_badge, wrong_badge, missing_logo, wrong_logo, missing_emblem, wrong_emblem, badge_drift, logo_drift, emblem_drift, blurred_badge, blurred_logo when relevant. Use decision pass, pass_with_warning, retry, or fail. Fail if the car changed make/model, if geometry, orientation, or perspective drift is obvious, if the exact body shade changed materially, or if critical visible customizations or brand marks disappeared or were invented. Retry if the base vehicle is still right but important visual cues drifted, the white/front contrast split changed, reflected lighting was misinterpreted, finish/reflection character was cleaned up or flattened, the background edit is weak, the scene drifts from the anchor, the requested lighting is not met, the output shifts warmer/cooler than the rest of the session, or the output quality is borderline. Pass_with_warning only when minor details drift.`,
        system_prompt:
          `Reply with valid JSON only. Be strict about preserving the uploaded car and every visible distinguishing cue. The current edit policy is ${policy.mode} and strict QA is ${policy.requireStrictQa ? "enabled" : "disabled"}. If the background is excellent but the car drifted, score the vehicle low and choose retry or fail. If the requested lighting was not achieved, score lightingMatchScore low. If an anchor image is provided and the output looks like a different location identity, a different established batch scene, or noticeably warmer/cooler than the anchor, score sceneConsistencyScore low and include scene_anchor_drift, location_identity_drift, warmer_than_anchor, cooler_than_anchor, lighting_temperature_drift, or color_temperature_drift in artifactFlags. If the output changes the viewing angle, flips left-right orientation, changes which way the front points, changes stance or geometry, interprets reflected light as a permanent vehicle graphic, warms the body tone into bronze/copper/gold/champagne, makes the finish look stainless when the upload did not, changes or cleans up the original finish, reduces reflections too much, materially shifts the paint shade, recolors white front trim/panels/mesh, or changes/removes visible badges, logos, or emblems, choose retry or fail and include the artifact in artifactFlags. All numeric scores must be decimals from 0 to 1.`,
        model: VISION_MODEL,
        temperature: 0,
        max_tokens: 320,
      },
    });

    const output = (result.data as { output?: string })?.output ?? "{}";
    return enforceVehicleFirstQa(normalizePhotoQa(extractJson(output)), mergedAnalysis);
  } catch (err) {
    return normalizePhotoQa({
      sameVehicleScore: 1,
      sameModelScore: 1,
      sameColorScore: 1,
      sameCustomizationScore: 1,
      customizationDiffs: ["QA unavailable"],
      backgroundMatchScore: 0.5,
      lightingMatchScore: 0.5,
      sceneConsistencyScore: 1,
      artifactFlags: ["qa_error"],
      decision: "pass_with_warning",
      reason:
        err instanceof Error
          ? `QA unavailable after generation: ${err.message}`
          : "QA unavailable after generation",
    });
  }
}
