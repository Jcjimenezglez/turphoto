/**
 * Turo photography rules - from official Turo photographer guidelines.
 * Curated North American backgrounds. Car details: minimal reflections, steering straight.
 */

import { getTeslaEditPolicy } from "@/lib/brand-policies";
import { getTeslaTrimPromptLock } from "@/lib/tesla-model-reference-library";
import { formatTeslaPaintLabel } from "@/lib/tesla-paint-codes";
import {
  buildCustomLocationPrompt,
  getLocationLabel,
  LOCATION_GROUPS,
  LOCATION_PROMPTS,
} from "@/lib/location-catalog";
import {
  buildGenerationContract,
  buildPreserveSummary,
  deriveEditStrategy,
  deriveEnhanceFrameKind,
  describeInteriorCameraRoll,
  formatVehicleTrimDisplayLabel,
  getLockedTrimConfidence,
  getLockedTrimId,
  getPreferredTeslaTrimConfidence,
  getPreferredTeslaTrimId,
  getSafeCarLabel,
  isInteriorCompositionFragile,
  type EditStrategy,
  type PhotoAnalysis,
  type SceneAnchor,
} from "@/lib/photo-analysis";
import { deriveAuthorityParts, deriveShotContractId } from "@/lib/generation-routing";
import { getDetailCloseupType } from "@/lib/vehicle-detail-closeup";
import { type SessionReferenceContext } from "@/lib/session-360-references";

function hashString(value: string) {
  let hash = 0;
  for (let i = 0; i < value.length; i += 1) {
    hash = (hash * 31 + value.charCodeAt(i)) >>> 0;
  }
  return hash;
}

function pickStableOption(options: readonly string[], seed: string, fallback: string) {
  if (!options.length) return fallback;
  return options[hashString(seed) % options.length] ?? fallback;
}

function buildLocationSeed(analysis?: Partial<PhotoAnalysis> | null) {
  return [
    getSafeCarLabel(analysis),
    analysis?.photoType,
    analysis?.viewAngle,
    analysis?.shotType,
    analysis?.color,
    analysis?.surfaceState,
    analysis?.motionState,
  ]
    .filter(Boolean)
    .join("|");
}

export function normalizeLightingPresetId(lightingId: string | null | undefined) {
  if (!lightingId) return "keep_same";
  return lightingId;
}

function resolveBackgroundPrompt(backgroundId: string) {
  return buildCustomLocationPrompt(backgroundId) ?? BACKGROUNDS[backgroundId] ?? BACKGROUNDS.miami_beach;
}

function humanizePromptToken(value: string) {
  return value
    .replace(/^custom_city:/, "")
    .replaceAll("_", " ")
    .replaceAll("-", " ")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

export function resolvePromptLocationLabelText(
  backgroundId: string,
  options?: { backgroundLabel?: string | null }
) {
  if (backgroundId === KEEP_SAME_BACKGROUND_ID) return "the original uploaded location";
  const resolvedLabel = options?.backgroundLabel?.trim() || getLocationLabel(backgroundId);
  if (!resolvedLabel) return "the chosen location";
  return resolvedLabel === backgroundId ? humanizePromptToken(backgroundId) : resolvedLabel;
}

export function resolvePromptLocationSceneText(
  backgroundId: string,
  options?: { backgroundPrompt?: string | null; backgroundLabel?: string | null }
) {
  if (backgroundId === KEEP_SAME_BACKGROUND_ID) return "the uploaded original location and background";
  return (
    options?.backgroundPrompt?.trim() ||
    resolveBackgroundPrompt(backgroundId) ||
    options?.backgroundLabel?.trim() ||
    "the chosen location"
  );
}

export function resolvePromptLightingText(lightingId: string | null | undefined) {
  const normalized = normalizeLightingPresetId(lightingId);
  switch (normalized) {
    case "keep_same":
      return "the original uploaded lighting";
    case "daytime":
      return "neutral daytime lighting with realistic white balance";
    case "dawn":
      return "soft, neutral morning lighting";
    case "sunset":
      return "natural late-afternoon / golden-hour sunlight (directional warm sun, not flat overcast)";
    case "golden_hour":
      return "golden-hour directional sun with warm highlights, cooler shadows, and a believable sky gradient";
    case "blue_hour":
      return "cool blue-hour twilight with no warm global cast";
    case "night":
      return "realistic night lighting with localized lamp warmth only—no global yellow haze";
    case "studio":
      return "clean neutral studio lighting";
    default:
      return `${normalized.replaceAll("_", " ")} lighting`;
  }
}

/** Pick best location per Turo: interiors → studio, exteriors → varied city scenes. */
export function pickBestLocation(analysis?: Partial<PhotoAnalysis> | null): string {
  if (!analysis) return "new_york_brooklyn_waterfront_dumbo_waterfront";
  const photoType = (analysis.photoType ?? "").toLowerCase();
  const isInterior = ["interior", "dashboard", "trunk", "seats"].includes(photoType);
  if (isInterior) return "studio";

  const cues = [
    analysis.viewAngle,
    analysis.shotType,
    analysis.reflectionProfile,
    analysis.materialProfile,
    ...(analysis.riskFlags ?? []),
    ...(analysis.issues ?? []),
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();

  const seed = buildLocationSeed(analysis);

  if (analysis.motionState === "moving" || analysis.motionState === "rolling_shot") {
    return pickStableOption(LOCATION_GROUPS.bridge, seed, "watson_island_macarthur_causeway_bridge_view");
  }

  if (
    analysis.surfaceState === "wet" ||
    analysis.surfaceState === "rain_spots" ||
    analysis.surfaceState === "road_spray" ||
    /wet pavement|skyline|city|high-rise|urban|downtown|parking garage/i.test(cues)
  ) {
    return pickStableOption(
      [...LOCATION_GROUPS.urban, ...LOCATION_GROUPS.bridge],
      seed,
      "brickell"
    );
  }

  if (/boat|marina|dock|yacht|bay/i.test(cues)) {
    return pickStableOption(LOCATION_GROUPS.marina, seed, "coconut_grove");
  }

  if (/tree|banyan|green|park|nature|foliage/i.test(cues)) {
    return pickStableOption(LOCATION_GROUPS.nature, seed, "coral_way_coral_way_tree_canopy");
  }

  if (
    analysis.viewAngle === "front_three_quarter" ||
    analysis.viewAngle === "rear_three_quarter" ||
    analysis.shotType === "front_3_4" ||
    analysis.shotType === "rear_3_4"
  ) {
    return pickStableOption(
      [...LOCATION_GROUPS.ocean, ...LOCATION_GROUPS.urban, ...LOCATION_GROUPS.bridge],
      seed,
      "downtown_miami_bayside_marketplace"
    );
  }

  return pickStableOption(
    [...LOCATION_GROUPS.ocean, ...LOCATION_GROUPS.urban, ...LOCATION_GROUPS.nature],
    seed,
    "wynwood_wynwood_walls"
  );
}

/** Pick best lighting per Turo: default to neutral daytime to avoid yellow cast. */
export function pickBestLighting(
  analysis?: Partial<PhotoAnalysis> | null
): string {
  if (!analysis) return "daytime";

  const photoType = (analysis.photoType ?? "").toLowerCase();
  const isInterior = ["interior", "dashboard", "trunk", "seats"].includes(photoType);

  if (isInterior) return "studio";

  return "daytime";
}

// Task: BACKGROUND REPLACEMENT ONLY. The car stays exactly as in the photo.
export const TURO_PRESERVE =
  "TASK: Replace ONLY the background. The car in the photo must stay IDENTICAL. Do NOT replace, change, or swap the vehicle. Keep the exact same car—same make, model, body, color. Do not generate a Lucid, Mercedes, or any other brand. Only change the background and environment behind the car.";

export const SAME_CAR_PRIORITY =
  "PRIMARY RULE: SAME CAR ABOVE ALL ELSE. The uploaded vehicle is the anchor of the image and is non-negotiable. Do not redesign, restyle, idealize, clean up into a stock version, or reinterpret any part of the vehicle. Do not polish the paint, flatten gloss, or make the vehicle look cleaner or newer than the upload. When the background or lighting preset changes, update environmental reflections, specular highlights, and shadow direction on the vehicle so they match the new scene — that is required, not a violation of this rule. If any requested background or lighting change would alter vehicle geometry, badges, or paint color, reduce the edit strength and preserve the car instead. It is better to keep more of the original photo than to change the car's identity. Never trade vehicle accuracy for a prettier scene. The body color and front-end details must match the upload exactly (e.g. bright lime green must not become dull pear green).";

// Pro: soft lighting, flat horizon, sharp, no grain
export const TURO_BASE_PROMPT =
  "Professional automotive photography. Vehicle centered, flat horizon, no wide-angle distortion, sharp focus, no grain, consistent color, realistic white balance, and realistic camera response. Preserve the vehicle's original finish, gloss or matte level, and metallic or stainless response. When the background is replaced, **update reflection content** on glossy paint and glass so mirrors and speculars show the **new** surroundings (sky, water, skyline, pavement, local vegetation)—not the trees, stripes, or structures from the source photo—while keeping the same material sharpness and believability as the upload. Preserve neutral surfaces realistically: white paint, silver trim, grey pavement, beige concrete, and white walls should stay neutral and believable instead of shifting to creamy yellow, amber, bronze, or orange from an editorial grade. Sunset warmth should come from believable light direction and highlights, not from a global yellow/orange filter. Preserve the exact open-versus-closed state of the hood, frunk, trunk, liftgate, doors, windows, and other movable panels exactly as uploaded. Never open a closed panel and never close an opened panel unless the user explicitly asked for that transformation. Background free of distractions. Do not generate readable text, letters, signs, store names, or words in the background—keep sky, buildings, foliage, water, and pavement text-free. Text on the vehicle (badges, logos, emblems) must be preserved only when they are actually visible in the upload; if a front logo, emblem, or badge is not clearly visible in the source, do not invent or restore one. Text behind the car tends to look bad and should be avoided. Do not invent people, drivers, passengers, pedestrians, or silhouettes unless they are clearly visible in the original upload.";

// Curated locations (catalog-driven)
export const BACKGROUNDS: Record<string, string> = {
  ...LOCATION_PROMPTS,
  studio_white: "Professional studio, white seamless background, clean automotive product shot.",
  studio_grey: "Professional studio, grey seamless background, neutral automotive product shot.",
};
const KEEP_SAME_BACKGROUND_ID = "none";

// Lighting presets - neutral white balance, no yellow cast
export const LIGHTING: Record<string, string> = {
  keep_same:
    "Preserve the original lighting from the upload exactly. Only improve clarity, sharpness, and color consistency. Do not add new lighting direction, warmth, yellow cast, orange cast, or new shadows that were not in the original. Keep the original white balance faithful to the upload.",
  sunset:
    "Natural late-afternoon / golden-hour light. Low sun direction with soft long shadows; sun-facing foliage and building edges may read warm where the light actually hits; open sky shows peach, coral, and soft pink near the horizon fading upward. Avoid a flat overcast look and avoid a heavy global orange paste over the whole frame—warmth should come from believable directional sun and sky color, like a real camera at sunset.",
  daytime:
    "Bright neutral daylight. NEUTRAL white balance with no yellow or warm tint. Whites stay white, greys stay grey, skies stay natural blue or overcast grey. Clean natural contrast and realistic soft shadows. No amber or golden filter.",
  golden_hour:
    "Natural golden-hour / late-day directional sun. Warm highlights where light strikes surfaces; cooler shadows; sky shows a sunset gradient. Avoid flat overcast and avoid a single global orange filter.",
  blue_hour: "Cool neutral twilight, before sunrise or after sunset. No yellow or warm tint.",
  night: "Night lighting, neutral and realistic. No yellow or sodium-vapor filter over the image.",
  dawn: "Soft morning light with NEUTRAL white balance. No yellow, warm, or amber cast.",
};

/**
 * Swap-aware variant of LIGHTING.keep_same. When the background is replaced, the strict
 * "preserve original lighting exactly / no new shadows" wording must NOT be used: it directly
 * contradicts the exterior relight mandate and makes the model carry studio/soft upload lighting
 * into a sunny outdoor scene, producing a pasted-composite look.
 */
const LIGHTING_KEEP_SAME_ON_BACKGROUND_SWAP =
  "Keep a similar overall time-of-day, exposure level, and white-balance character as the upload, but the vehicle must be relit to physically belong to the new scene: derive the light direction, shadow behavior, and reflection content from the new environment, not from the upload. Do not carry over the upload's studio softness, original shadow direction, or original environmental reflections.";

export const STYLES: Record<string, string> = {
  turo:
    "Clean, neutral, realistic automotive photo. NEUTRAL white balance. No yellow, amber, orange, gold, or warm color cast. Looks like a real unfiltered photo, not an editorial grade.",
  natural: "Natural tones with neutral white balance and no warm filter.",
  cinematic: "Cinematic contrast, dramatic lighting, magazine quality.",
  premium: "Luxury premium look, clean polished, high-end automotive.",
};

type SimpleEnhancePromptOptions = {
  background: string;
  lighting?: string;
  analysis?: PhotoAnalysis | null;
  backgroundLabel?: string | null;
  backgroundPrompt?: string | null;
  locationLabelText?: string | null;
  locationSceneText?: string | null;
  lightingText?: string | null;
  hasBackgroundReference?: boolean;
  sessionReferenceContext?: SessionReferenceContext | null;
  retryMode?: boolean;
  retryInstructions?: string[];
  lowInputQuality?: boolean;
};

function getObservedFactValue(
  analysis: PhotoAnalysis | null | undefined,
  section: "exterior" | "wheelAndTire" | "interior",
  key: string
) {
  const observation = analysis?.observedFacts?.[section]?.[key];
  if (!observation || observation.confidence < 0.72) return null;
  if (observation.value === null || observation.value === "unknown") return null;
  return observation.value;
}

function getBadgeLayoutText(analysis: PhotoAnalysis | null | undefined) {
  const value = getObservedFactValue(analysis, "exterior", "badgeAndEmblemLayout");
  return typeof value === "string" ? value.toLowerCase() : null;
}

function frontTeslaBadgePresent(analysis: PhotoAnalysis | null | undefined) {
  return getObservedFactValue(analysis, "exterior", "frontTeslaBadgePresent") === true;
}

function frontTeslaBadgeAbsent(analysis: PhotoAnalysis | null | undefined) {
  return getObservedFactValue(analysis, "exterior", "frontTeslaBadgeAbsent") === true;
}

function frontBrandLogoPresent(analysis: PhotoAnalysis | null | undefined) {
  return getObservedFactValue(analysis, "exterior", "frontBrandLogoPresent") === true;
}

function frontBrandLogoAbsent(analysis: PhotoAnalysis | null | undefined) {
  return getObservedFactValue(analysis, "exterior", "frontBrandLogoAbsent") === true;
}

function getFrontBrandLogoColor(analysis: PhotoAnalysis | null | undefined) {
  const value = getObservedFactValue(analysis, "exterior", "frontBrandLogoColor");
  return typeof value === "string" ? value : null;
}

function frontBadgeLooksAbsent(analysis: PhotoAnalysis | null | undefined) {
  if (frontBrandLogoAbsent(analysis)) return true;
  if (frontBrandLogoPresent(analysis)) return false;
  if (frontTeslaBadgeAbsent(analysis)) return true;
  if (frontTeslaBadgePresent(analysis)) return false;
  const badgeLayout = getBadgeLayoutText(analysis);
  if (!badgeLayout) return false;
  return /debadged|no front (badge|logo|emblem)|front (badge|logo|emblem) absent|without front (badge|logo|emblem)|smooth nose without badge|clean nose without badge|no tesla badge|no tesla emblem/i.test(
    badgeLayout
  );
}

function frontBadgeLooksPresent(analysis: PhotoAnalysis | null | undefined) {
  if (frontBrandLogoPresent(analysis)) return true;
  if (frontBrandLogoAbsent(analysis)) return false;
  if (frontTeslaBadgePresent(analysis)) return true;
  if (frontTeslaBadgeAbsent(analysis)) return false;
  const badgeLayout = getBadgeLayoutText(analysis);
  if (!badgeLayout) return false;
  return /front tesla badge present|front tesla emblem present|tesla badge present|tesla emblem present|visible front badge|visible front emblem|hood_center|hood_mounted|emblem on hood|logo on hood|brand emblem|brand logo/i.test(
    badgeLayout
  );
}

function buildPanelStateFingerprint(analysis?: PhotoAnalysis | null) {
  const states: string[] = [];
  const panelLabels: Array<[string, string]> = [
    ["driverFrontDoorOpen", "driver front door"],
    ["passengerFrontDoorOpen", "front passenger door"],
    ["driverRearDoorOpen", "driver rear door"],
    ["passengerRearDoorOpen", "rear passenger door"],
    ["hoodOpen", "hood"],
    ["frunkOpen", "frunk"],
    ["trunkOpen", "trunk"],
    ["liftgateOpen", "liftgate"],
  ];

  for (const [key, label] of panelLabels) {
    const value = getObservedFactValue(analysis, "exterior", key);
    if (typeof value !== "boolean") continue;
    states.push(`${label} ${value ? "open" : "closed"}`);
  }

  return states.length ? `Panel state lock: keep the ${states.join(", ")} exactly as uploaded.` : "";
}

type FacingDirection = PhotoAnalysis["facingDirection"];

function inferFacingFromVehiclePose(vehiclePose: string | null | undefined): FacingDirection | null {
  if (!vehiclePose || typeof vehiclePose !== "string") return null;
  const lower = vehiclePose.toLowerCase();
  // Nose/tail toward right edge → facing right; tail toward left → nose points right
  if (
    /facing\s+right|nose\s+(pointing\s+)?(toward\s+)?the\s+right|points?\s+right|toward\s+the\s+right\s+edge|right\s+edge\s+of\s+the\s+frame|tail\s+toward\s+the\s+left|tail\s+toward\s+left/.test(
      lower
    )
  )
    return "right";
  if (
    /facing\s+left|nose\s+(pointing\s+)?(toward\s+)?the\s+left|points?\s+left|toward\s+the\s+left\s+edge|left\s+edge\s+of\s+the\s+frame|tail\s+toward\s+the\s+right|tail\s+toward\s+right/.test(
      lower
    )
  )
    return "left";
  if (/head[- ]?on|straight|centered|nose\s+straight|rear\s+straight|straight[- ]?on/.test(lower))
    return "straight";
  return null;
}

function getEffectiveFacingDirection(analysis?: PhotoAnalysis | null): FacingDirection | null {
  if (!analysis) return null;
  if (analysis.facingDirection && analysis.facingDirection !== "unknown")
    return analysis.facingDirection;
  const inferred = inferFacingFromVehiclePose(analysis.vehiclePose);
  return inferred ?? null;
}

function buildFacingDirectionLock(analysis?: PhotoAnalysis | null): string {
  const facing = getEffectiveFacingDirection(analysis);
  if (facing === "straight") {
    return "Keep the vehicle head-on and centered; the nose must keep pointing straight toward the viewer.";
  }
  if (facing === "left" || facing === "right") {
    return `Keep the vehicle pointing toward the ${facing} side of the frame exactly as uploaded—whether front 3/4, rear 3/4, side, or rear view. Do not mirror, flip, or reverse that orientation.`;
  }
  if (analysis?.photoType === "exterior") {
    return "Preserve the exact pose and left-right orientation from the upload—whether front 3/4, rear 3/4, side, or rear. Do not mirror or flip the image.";
  }
  return "";
}

function isWheelDetailShot(analysis?: PhotoAnalysis | null) {
  return getDetailCloseupType(analysis) === "wheel";
}

function buildViewAngleLockInstruction(analysis?: PhotoAnalysis | null) {
  if (!analysis) return "";
  const detailType = getDetailCloseupType(analysis);
  if (detailType) {
    return "View-angle lock: this is a local close-up/detail viewpoint. Preserve the exact local detail viewpoint and local subject relationship from the upload. Do not reinterpret it as a full-vehicle front three-quarter, rear three-quarter, side-profile, or rear hero shot.";
  }

  if (analysis.viewAngle === "front_three_quarter" || analysis.shotType === "front_3_4") {
    return "View-angle lock: keep this as a front three-quarter photo. The front corner and front fascia must remain the dominant visible end of the vehicle. Do not reinterpret, rotate, or regenerate it as a rear three-quarter, side, or rear view.";
  }
  if (analysis.viewAngle === "rear_three_quarter" || analysis.shotType === "rear_3_4") {
    return "View-angle lock: keep this as a rear three-quarter photo. The rear corner, taillights, liftgate/trunk area, and rear bumper must remain the dominant visible end of the vehicle. Do not reinterpret, rotate, or regenerate it as a front three-quarter, side, or front view.";
  }
  if (analysis.viewAngle === "front" || analysis.shotType === "front") {
    return "View-angle lock: keep this as a front view. Do not convert it into any rear-facing, side, or three-quarter angle.";
  }
  if (analysis.viewAngle === "rear" || analysis.shotType === "rear") {
    return "View-angle lock: keep this as a rear view. Do not convert it into any front-facing, side, or three-quarter angle.";
  }
  if (analysis.viewAngle === "side" || analysis.shotType === "driver_side" || analysis.shotType === "passenger_side") {
    return "View-angle lock: keep this as the same side-profile / side-biased view from the upload. Do not rotate it into a front or rear three-quarter shot.";
  }
  return "";
}

function buildSensitiveDetailLockInstruction(analysis?: PhotoAnalysis | null) {
  const detailType = getDetailCloseupType(analysis);
  switch (detailType) {
    case "wheel":
      return " Sensitive detail lock: preserve the exact wheel close-up composition, including wheel size in frame, wheel-center placement, tire profile, wheel-to-arch spacing, and the same visible surrounding bodywork.";
    case "light":
      return " Sensitive detail lock: preserve the exact headlight / taillight / light-bar close-up. Keep the same lamp size in frame, the same visible body seams around it, the same internal light signature, and the same crop tension. Do not widen into a broader exterior shot.";
    case "badge":
      return " Sensitive detail lock: preserve the exact logo / badge / emblem close-up. Keep the same badge scale, placement, finish, legibility, and surrounding body-panel crop. Do not recenter it, widen the shot, or invent extra car body around it.";
    case "screen":
      return " Sensitive detail lock: preserve the exact screen/detail composition, including screen size in frame, bezel thickness, nearby dashboard geometry, steering-wheel obstruction when present, and the same crop tension. Do not recenter or widen into a generic cabin shot.";
    case "mirror":
      return " Sensitive detail lock: preserve the exact mirror close-up, including mirror size in frame, mirror-cap geometry, nearby window trim/body-panel relationship, and the same crop tension. Do not widen into a broader side-view shot.";
    case "trim":
      return " Sensitive detail lock: preserve the exact trim / door-handle close-up, including handle or trim size in frame, nearby panel seams, local chrome-delete or surround finish, and the same crop tension. Do not widen into a broader exterior composition.";
    case "rear_corner":
      return " Sensitive detail lock: preserve the exact rear-corner / bumper-corner close-up, including taillight-to-bumper relationship, quarter-panel seams, lower bumper surfacing, and the same crop tension. Do not widen into a broader rear three-quarter beauty shot.";
    case "charge_port":
      return " Sensitive detail lock: preserve the exact charge-port close-up, including port-door size in frame, hinge/cutline placement, nearby taillight or quarter-panel relationship, and the same crop tension. Do not widen or normalize it into a broader rear-quarter shot.";
    case "fender_marker":
      return " Sensitive detail lock: preserve the exact front-fender side-marker / camera close-up, including marker-or-camera size in frame, nearby fender seam, wheel-arch relationship, and the same crop tension. Do not widen into a broader side profile or front-quarter shot.";
    case "rear_badge_trunk":
      return " Sensitive detail lock: preserve the exact rear badge / trunk-shutline close-up, including badge scale, trunk or liftgate shutline placement, nearby taillight relationship, and the same crop tension. Do not widen into a broader rear shot.";
    case "generic":
      return " Sensitive detail lock: this is a close-up/detail-led composition. Preserve the same subject scale, same surrounding cutoffs, and same negative-space balance. Do not widen, reveal extra bodywork, or normalize it into a generic beauty shot.";
    default:
      return "";
  }
}

function buildVehicleFingerprintInstruction(analysis?: PhotoAnalysis | null) {
  if (!analysis) return "";

  const lines: string[] = [];
  const carLabel = getSafeCarLabel(analysis);
  const lockedTrimId = getPreferredTeslaTrimId({
    model: analysis.model,
    resolvedIdentity: analysis.resolvedIdentity,
    identityHypotheses: analysis.identityHypotheses,
    rawTrimLabel: analysis.rawIdentitySuggestions?.trimSuggestion,
  });
  if (carLabel) {
    lines.push(`Vehicle fingerprint: same exact ${carLabel}.`);
  } else if (analysis.resolvedIdentity?.generationCode) {
    lines.push(`Vehicle fingerprint: preserve the exact ${analysis.resolvedIdentity.generationCode} identity.`);
  }

  const frontLightBarPresent = getObservedFactValue(analysis, "exterior", "frontLightBarPresent");
  const lowerMainLampsPresent = getObservedFactValue(analysis, "exterior", "lowerMainLampsPresent");
  const legacyUpperLampPodsPresent = getObservedFactValue(analysis, "exterior", "legacyUpperLampPodsPresent");
  const frontLampArchitecture = getObservedFactValue(analysis, "exterior", "frontLampArchitecture");
  const panelStateInstruction = buildPanelStateFingerprint(analysis);

  if (analysis.resolvedIdentity?.generationCode === "model_y_juniper") {
    if (frontLightBarPresent === true) lines.push("Keep the continuous upper front light bar.");
    if (lowerMainLampsPresent === true) lines.push("Keep the lower main lamps in the fascia.");
    if (legacyUpperLampPodsPresent === false) lines.push("Do not add legacy upper headlamp pods.");
    if (frontLampArchitecture === "split_lower_main_lamps") {
      lines.push("Keep the split lower-main-lamp Juniper front architecture.");
    }
    if (lockedTrimId === "model_y_base") {
      lines.push("Base RWD front-corner lock: preserve the outer-eye detail exactly, including the two slim parallel lateral lines / layered side signature when visible. Do not simplify that area into a single blade, single slit, or generic smooth lamp edge.");
      lines.push("Base RWD hood/nose lock: keep the front hood area clean and unbadged. Do not add a Tesla logo, emblem, badge, or hood mark on the front nose when the uploaded Base RWD appears smooth.");
    }
  }

  if (panelStateInstruction) lines.push(panelStateInstruction);
  if (frontBadgeLooksPresent(analysis)) {
    const color = getFrontBrandLogoColor(analysis);
    const colorHint = color ? ` (${color} finish)` : "";
    lines.push(`Front badge lock: keep the visible front brand logo/emblem exactly where it is and in the same finish${colorHint}. Do not remove it, blur it, or change its color.`);
  }
  if (frontBadgeLooksAbsent(analysis)) {
    lines.push("Front badge lock: the uploaded front end appears debadged. Do not add any brand logo, emblem, badge, or hood/trunk-style mark to the front fascia.");
  }
  const facingDirectionLock = buildFacingDirectionLock(analysis);
  if (facingDirectionLock) lines.push(facingDirectionLock);
  if (analysis.cropState !== "unknown") {
    lines.push(`Keep the ${analysis.cropState.replaceAll("_", " ")} framing priority.`);
  }

  return lines.length ? ` ${lines.slice(0, 8).join(" ")}` : "";
}

function buildVisualPreservationInstruction(
  analysis?: PhotoAnalysis | null,
  paintReferenceHex?: string | null
) {
  if (!analysis) return "";

  const relevantFeatures = analysis.customFeatures.filter((feature) => feature.confidence >= 0.55);
  const featureLabels = relevantFeatures.map((feature) => feature.label).slice(0, 5);
  const identityMarks = relevantFeatures
    .filter(
      (feature) =>
        feature.tag === "logo" ||
        feature.tag === "emblem" ||
        feature.tag === "badge_change" ||
        /logo|badge|emblem|wordmark|crest/i.test(feature.label)
    )
    .map((feature) => feature.label)
    .slice(0, 4);
  const finishLabels = relevantFeatures
    .filter((feature) =>
      /matte|gloss|glossy|satin|sheen|metallic|pearlescent|brushed|stainless|chrome|paint|wrap|finish/i.test(
        feature.label
      )
    )
    .map((feature) => feature.label)
    .slice(0, 3);
  const isCybertruck = analysis.model === "cybertruck";

  if (!featureLabels.length && !analysis.color && !isCybertruck) return "";

  let instruction =
    " Preserve the vehicle's exact visual identity from the upload: body shape, stance, panel proportions, lights, wheels, trim, glass, badges, logos, emblems, accessories, and all visible customizations.";
  instruction +=
    " Preserve model-defining details exactly, including the front fascia, grille or intake openings, headlight and taillight shapes, hood lines, bumper surfacing, fender vents, mirror shape, window outline, door cuts, side skirts, wheel design, tire profile, and body creases.";

  if (analysis.color) {
    const colorLower = analysis.color.toLowerCase();
    instruction += ` Keep the exact visible color and tone: ${analysis.color}.`;
    if (analysis.teslaPaint) {
      instruction += ` Tesla paint lock: preserve ${formatTeslaPaintLabel(analysis.teslaPaint)} exactly.`;
      if (analysis.teslaPaint.family === "gray") {
        instruction +=
          " Keep this Tesla gray neutral and true to the upload. Do not drift greener, browner, bronze, olive, or muddy under the new scene.";
      }
    }
    if (paintReferenceHex) {
      instruction += ` Approximate sampled body-paint reference from the upload: ${paintReferenceHex}. Match painted exterior panels to that hue family closely while preserving the original trim, chrome, black, metallic, and glass areas from the upload.`;
    }
    if (/lime\s*green|bright\s*green|vivid\s*green|electric\s*green/i.test(colorLower)) {
      instruction +=
        " This is bright lime green (similar to #81D930)—keep it that vibrant. Do NOT shift to pear green (#A2B73C), muted green, or yellowish-green.";
    } else {
      instruction += " Do not shift to a different shade (e.g. lime green to pear green, racing red to burgundy).";
    }
  } else {
    instruction += " Keep the exact uploaded body tone without renaming or reinterpreting it from the new lighting.";
  }

  if (analysis.motionState !== "unknown") {
    instruction += ` Preserve the original motion state: ${analysis.motionState.replaceAll("_", " ")}.`;
  }

  if (analysis.materialProfile) {
    instruction += ` Preserve the original body material exactly: ${analysis.materialProfile}.`;
  }

  if (analysis.wheelSpec) {
    instruction += ` Preserve the exact wheel setup: ${analysis.wheelSpec}.`;
  }

  if (analysis.accessorySummary) {
    instruction += ` Preserve the exact accessory setup: ${analysis.accessorySummary}.`;
  }

  if (identityMarks.length) {
    instruction += ` Preserve these visible brand identifiers exactly: ${identityMarks.join(", ")}. Keep their shape, placement, scale, finish, and legibility unchanged.`;
  }
  if (frontBadgeLooksPresent(analysis)) {
    const color = getFrontBrandLogoColor(analysis);
    const colorHint = color ? ` in ${color} finish` : "";
    instruction +=
      ` A front brand logo/emblem is visibly present in the upload${colorHint}. Preserve that exact front badge, its placement, its scale, and its finish. Do not remove it or change its color.`;
  }
  if (frontBadgeLooksAbsent(analysis)) {
    instruction +=
      " The original front fascia appears intentionally debadged with no visible front logo/emblem. Preserve that exact debadged state. Do not invent, restore, or add any front badge, emblem, crest, or wordmark.";
  } else {
    instruction +=
      " If the front logo/emblem area is not clearly readable in the upload, leave it absent rather than inventing a badge, logo, crest, or wordmark.";
  }

  if (analysis.vehiclePose) {
    instruction += ` Preserve the vehicle pose: ${analysis.vehiclePose}.`;
  }

  if (analysis.cameraProfile) {
    instruction += ` Preserve the original camera geometry and lens feel: ${analysis.cameraProfile}.`;
  }

  if (analysis.viewAngle !== "unknown") {
    instruction += ` Keep the exact viewing angle classification: ${analysis.viewAngle.replaceAll("_", " ")}.`;
  }

  const facingDirectionLock = buildFacingDirectionLock(analysis);
  if (facingDirectionLock) {
    instruction += ` ${facingDirectionLock}`;
  }

  if (analysis.cropState !== "unknown") {
    instruction += ` Respect the original crop state: ${analysis.cropState.replaceAll("_", " ")}.`;
  }

  if (analysis.surfaceState !== "unknown") {
    instruction += ` Keep the original surface/weather state: ${analysis.surfaceState.replaceAll("_", " ")}.`;
  }

  if (analysis.reflectionProfile) {
    instruction += ` Preserve the material response and reflection character from the upload: ${analysis.reflectionProfile}.`;
    instruction +=
      " When the background changes, update reflections so they plausibly match the new scene instead of keeping reflections from the old location. Do not carry over tree canopy, buildings, streets, or other old-environment reflections if they would not exist in the requested scene.";
  }

  instruction +=
    " Preserve the original paint or wrap material response exactly, including gloss level, matte level, satin sheen, metallic or pearlescent character, texture, contrast, and how reflections roll across the panels. Do not reinterpret the finish into a different material or a cleaner stock factory look.";
  instruction +=
    " Do not let warm sunset or skyline reflections turn the body tone into bronze, copper, gold, amber, or champagne if the upload did not already look that way. Do not flatten a matte or satin reflective finish into raw stainless steel or a brighter metallic finish.";
  instruction +=
    " Keep neutral surfaces realistic under the requested lighting: avoid yellowing whites, warming silver/chrome into gold, or pushing concrete, walls, trim, dashboards, and headliners into an editorial amber cast just to make the image feel more cinematic.";
  instruction +=
    " Preserve the original interior materials and colors exactly when visible: door panels, door inserts, armrests, seat upholstery, dashboard trim, center-console trim, rear-console housing, and bezels. Do not recolor white, grey, black, or metallic interior parts to match the body, background, or lighting.";
  instruction +=
    " Keep the car's true body proportions, wheel size, width, height, stance, and perspective exactly as uploaded. Do not rotate the vehicle, widen it, narrow it, stretch panels, change the front-to-rear proportion, or convert a front view into a three-quarter or other camera angle.";
  if (analysis.photoType === "interior" || analysis.photoType === "dashboard" || analysis.photoType === "seats") {
    instruction +=
      " Interior composition lock: keep the same cabin camera position, same seat-to-console relationship, and the same door-versus-dashboard visibility as the upload. Do not recenter a driver-side or passenger-side cabin view into a symmetric dashboard shot, and do not convert a close oblique view into a wide centered interior.";
  }
  instruction +=
    " Preserve all visible badges, logos, emblems, wheel-center marks, steering-wheel marks, seat embroidery, and trunk or grille wordmarks exactly as photographed. Do not blur them away, simplify them, replace them, move them, or invent cleaner stock versions.";
  instruction +=
    " Treat bright lines, ceiling strips, skylight shapes, trees, and other high-contrast patterns on glossy paint or glass as environmental reflections, not decals, vinyl graphics, text, logos, artwork, or body graphics. If the scene changes, update those reflections so they remain physically plausible reflections of the new environment instead of copying them as painted shapes on the vehicle.";
  instruction +=
    " Do not preserve reflections from the original location when they conflict with the requested new scene. For example, do not keep overhead tree-canopy reflections on the body or glass if the requested scene is open sky or unobstructed waterfront.";

  if (isCybertruck) {
    instruction +=
      " Keep the exact Cybertruck body geometry, panel breaks, and the original material response on its large flat side panels and front fascia.";
  }

  if (featureLabels.length) {
    instruction += ` Keep these visible cues unchanged: ${featureLabels.join(", ")}.`;
  }

  if (finishLabels.length) {
    instruction += ` Finish and surface cues to preserve exactly: ${finishLabels.join(", ")}.`;
  }

  instruction +=
    " Do not simplify, upgrade, normalize, or beautify the car into a different trim, cleaner body spec, fresher paint, different wheel design, or more generic showroom version.";

  return instruction;
}

function buildRiskInstruction(analysis: PhotoAnalysis | null | undefined, requireStrictQa: boolean, retryMode?: boolean) {
  const warnings = [...(analysis?.issues ?? []), ...(analysis?.riskFlags ?? [])].slice(0, 6);
  if (!warnings.length && !requireStrictQa && !retryMode) return "";
  const hasExactShadeRisk =
    Boolean(analysis?.riskFlags.some((flag) => /color_sensitive|preserve_exact_shade/i.test(flag))) ||
    Boolean(analysis?.color && /lime\s*green|pear\s*green|burgundy|navy|powder\s*blue/i.test(analysis.color));

  let instruction =
    " Make the edit conservative and anchored to the uploaded car. Preserve the original vehicle identity, edges, stance, finish, and visible details whenever possible while allowing only the reflection and lighting updates needed for the requested scene.";

  if (warnings.length) {
    instruction += ` Known risk factors from the input: ${warnings.join(", ")}.`;
  }

  if (analysis?.motionState === "moving" || analysis?.motionState === "rolling_shot") {
    instruction +=
      " Keep the original motion cues, wheel blur, and any background motion blur consistent with the upload instead of turning it into a static parked vehicle.";
  }

  if (analysis?.cropState === "partial_cutoff" || analysis?.cropState === "occluded") {
    instruction +=
      " Do not invent missing body panels, wheels, or accessories where the upload is cropped or partially blocked.";
  }

  if (analysis?.surfaceState === "wet" || analysis?.surfaceState === "rain_spots" || analysis?.surfaceState === "road_spray") {
    instruction +=
      " Preserve wet-surface cues, droplets, and road spray instead of drying or cleaning them away.";
  }

  if (analysis?.reflectionProfile && /strong|busy|glare|ceiling|overhead|strip|light bar|skylight/i.test(analysis.reflectionProfile)) {
    instruction +=
      " The upload contains strong reflected light patterns on the vehicle. Read them as environmental reflections from the original scene — when the background changes, replace that reflection content with the new environment instead of copying studio strips, ceiling lights, or buildings from the source. Never turn bright patterns into paint, decals, trunk graphics, text, or permanent markings on the body, and do not flatten the original material finish.";
  }

  if (hasExactShadeRisk) {
    instruction +=
      " The exact body shade is preservation-sensitive. Match the uploaded hue and saturation closely instead of approximating it. Do not drift toward a duller, muddier, warmer, cooler, or more olive version of the paint.";
  }
  if (analysis?.teslaPaint) {
    instruction += ` Tesla paint-specific risk: ${formatTeslaPaintLabel(analysis.teslaPaint)} must stay exact.`;
    if (analysis.teslaPaint.family === "gray" && analysis.teslaPaint.darkTone) {
      instruction +=
        " For this dark Tesla gray, do not let lighting or scene reflections turn the body greener, browner, bronze, or warmer than the original upload.";
    }
  }
  const lockedTrimId = getPreferredTeslaTrimId({
    model: analysis?.model,
    resolvedIdentity: analysis?.resolvedIdentity,
    identityHypotheses: analysis?.identityHypotheses,
    rawTrimLabel: analysis?.rawIdentitySuggestions?.trimSuggestion,
  });
  const resolvedTrimLabel = formatVehicleTrimDisplayLabel(lockedTrimId);
  const resolvedTrimConfidence = getPreferredTeslaTrimConfidence({
    model: analysis?.model,
    resolvedIdentity: analysis?.resolvedIdentity,
    identityHypotheses: analysis?.identityHypotheses,
    rawTrimLabel: analysis?.rawIdentitySuggestions?.trimSuggestion,
  });
  if (resolvedTrimLabel && (resolvedTrimConfidence >= 0.74 || retryMode)) {
    instruction += ` Tesla trim-specific risk: ${resolvedTrimLabel} must stay exact. Use any official trim reference only as a guardrail for visible trim language, never as permission to replace the uploaded car with a cleaner stock version.`;
  }

  if (
    analysis?.customFeatures.some(
      (feature) =>
        feature.confidence >= 0.55 &&
        (feature.tag === "logo" ||
          feature.tag === "emblem" ||
          feature.tag === "badge_change" ||
          /logo|badge|emblem|wordmark|crest/i.test(feature.label))
    )
  ) {
    instruction +=
      " Small brand identifiers are visible in the upload. Protect them aggressively: they must stay readable, in the same place, and on the same surfaces after the edit.";
  }
  if (frontBadgeLooksAbsent(analysis)) {
    instruction +=
      " Badge absence is preservation-sensitive here. Keep the front end clean and unbadged; never add a Tesla logo or any other emblem where none is visible in the source.";
  }
  if (frontBadgeLooksPresent(analysis)) {
    instruction +=
      " Front badge preservation is sensitive here. Do not remove, simplify, relocate, blur, or recolor the visible front brand logo/emblem.";
  }

  if (analysis?.viewAngle !== "unknown" || analysis?.vehiclePose || analysis?.cameraProfile) {
    instruction +=
      " Lock the original pose and camera viewpoint—whether front 3/4, rear 3/4, side, or rear. Do not change the viewpoint class, rotate the car toward another angle, or alter its perspective to make the composition more dramatic.";
  }

  const facingDirectionLock = buildFacingDirectionLock(analysis);
  if (facingDirectionLock) {
    instruction += ` Preserve the exact pose and orientation from the upload. ${facingDirectionLock}`;
  }

  if (requireStrictQa && !retryMode) {
    instruction +=
      " This is a high-sensitivity single-pass edit. Apply the same-car-above-all-else discipline now.";
  }

  return instruction;
}

function buildExpertPartLockInstruction(analysis?: PhotoAnalysis | null) {
  if (!analysis?.observedFacts && !analysis?.resolvedIdentity) return "";

  const locks: string[] = [];
  const resolved = analysis.resolvedIdentity;
  const observedFacts = analysis.observedFacts;

  if (resolved?.generationCode) {
    locks.push(`Preserve the detected vehicle generation exactly: ${resolved.generationCode}.`);
  }
  const lockedTrimId = getPreferredTeslaTrimId({
    model: analysis?.model,
    resolvedIdentity: resolved,
    identityHypotheses: analysis?.identityHypotheses,
    rawTrimLabel: analysis?.rawIdentitySuggestions?.trimSuggestion,
  });
  const resolvedTrimLabel = formatVehicleTrimDisplayLabel(lockedTrimId);
  const resolvedTrimConfidence = getPreferredTeslaTrimConfidence({
    model: analysis?.model,
    resolvedIdentity: resolved,
    identityHypotheses: analysis?.identityHypotheses,
    rawTrimLabel: analysis?.rawIdentitySuggestions?.trimSuggestion,
  });
  if (resolvedTrimLabel && resolvedTrimConfidence >= 0.74) {
    locks.push(`Tesla trim lock: keep the detected ${resolvedTrimLabel} identity exactly as uploaded.`);
    const trimPromptLock = getTeslaTrimPromptLock(lockedTrimId);
    if (trimPromptLock) locks.push(trimPromptLock);
  }

  if (resolved?.resolutionMode === "exact_year" && resolved.exactYear) {
    locks.push(`Exact-year lock: keep the visual cues consistent with model year ${resolved.exactYear}.`);
  } else if (resolved?.yearRange?.length === 2) {
    locks.push(
      `Generation lock: preserve cues consistent with the detected ${resolved.yearRange[0]}-${resolved.yearRange[1]} visual range.`
    );
  }

  if (resolved?.generationCode === "model_3_highland") {
    locks.push("Highland lock: do not invent steering-column stalks. Keep the refreshed Model 3 control layout exactly as uploaded.");
  }

  if (resolved?.generationCode === "model_y_juniper") {
    if (lockedTrimId === "model_y_base") {
      locks.push(
        "Model Y Juniper Base RWD lock: keep the refreshed Model Y Base front-end identity exactly as uploaded. Preserve the slim upper light treatment, the split headlight layout with the main lamps lower in the fascia, and the smoother minimal front bumper language, but do not force a premium-style continuous upper light bar if the upload reads more segmented or less continuously illuminated."
      );
    } else {
      locks.push(
        "Model Y Juniper lock: keep the refreshed Model Y front-end identity exactly as uploaded. Preserve the continuous front light bar impression, the slim upper light signature, the split headlight layout with the main lamps lower in the fascia, and the smoother minimal front bumper language."
      );
    }
    locks.push(
      "Preserve the exact Juniper front fascia geometry from the upload: hood leading-edge shape, hood-to-bumper shutline, center nose volume, bumper crown, outer corner volume, subtle horizontal fascia crease behavior, sensor-circle placement when visible, and lower intake slot width/height. Do not make the nose rounder, puffier, more bulbous, or more generic than the source."
    );
    locks.push(
      "Do not regress this refreshed Model Y into the legacy front end with larger separated headlights, older bumper surfacing, or pre-refresh fascia geometry."
    );
    locks.push(
      "Do not morph this refreshed Model Y into a Model 3 Highland-style sedan nose. Keep Model Y SUV proportions, crossover glasshouse, and refreshed Model Y front-end geometry."
    );
    if (lockedTrimId === "model_y_base") {
      locks.push(
        "Base RWD trim lock: keep the Base front signature and trim language. Do not upgrade the uploaded Base RWD into Premium-style front lighting behavior, Premium wheel language, or a more aggressive Performance-like bumper."
      );
      locks.push(
        "Base RWD badge lock: these Juniper Base fronts should stay clean in the hood/nose area. Do not invent or restore a Tesla front logo, emblem, or hood badge."
      );
      locks.push(
        "Base RWD eye-signature lock: keep the exact outer-eye shape and side detailing from the upload, including the visible double-line lateral signature when present. Do not merge it into one line or smooth it into a generic Premium-like light graphic."
      );
    }
  }

  if (resolved?.generationCode === "model_s_refresh" || resolved?.modelFamily === "model_s") {
    locks.push(
      "Model S lock: keep the long low flagship liftback stance, broader premium body, and Model S glasshouse exactly as uploaded."
    );
    locks.push(
      "Do not shrink this Model S into Model 3 scale, compact sedan massing, or Highland-style front-end language."
    );
    locks.push(
      "Do not invent Plaid aero, aggressive trim add-ons, or extra performance-specific exterior parts unless they are clearly visible in the upload."
    );
  }

  if (resolved?.generationCode === "model_x_refresh" || resolved?.modelFamily === "model_x") {
    locks.push(
      "Model X lock: keep the larger SUV body mass, glass-forward cabin, tall windshield, and Model X greenhouse exactly as uploaded."
    );
    locks.push(
      "Preserve Falcon Wing door architecture cues and seam logic when visible. Do not collapse this Model X into Model Y proportions or a normal SUV side profile."
    );
  }

  if (resolved?.generationCode === "cybertruck_current" || resolved?.modelFamily === "cybertruck") {
    locks.push(
      "Cybertruck lock: keep the wedge silhouette, planar body planes, stainless-style body character, and geometric greenhouse exactly as uploaded."
    );
    locks.push(
      "Do not round, soften, or conventionalize this Cybertruck into a normal painted pickup. Preserve the front light-bar language and sharp faceted body geometry."
    );
  }

  if (
    observedFacts?.interior.rearScreenPresent?.value === true &&
    observedFacts.interior.rearScreenPresent.confidence >= 0.72
  ) {
    locks.push("Rear-cabin lock: the rear screen is visibly present on the back of the front center console between the two front seats and must remain present there as a glossy reflective display with a visible bezel/housing. Keep the lower vent area beneath it in the same layout as uploaded. Do not replace it with vents-only trim, a padded panel, or matte plastic.");
  }

  if (
    observedFacts?.interior.rearVentsOnly?.value === true &&
    observedFacts.interior.rearVentsOnly.confidence >= 0.72
  ) {
    locks.push("Rear-cabin lock: keep the vents-only rear cabin exactly as uploaded. Do not invent a rear screen.");
  }

  const observationText: Record<string, string> = {
    frontHeadlightShape: "front headlight shape",
    frontLightBarPresent: "front light-bar presence",
    lowerMainLampsPresent: "lower main lamps presence",
    legacyUpperLampPodsPresent: "legacy upper lamp pods presence",
    frontLampArchitecture: "front lamp architecture",
    frontTeslaBadgePresent: "front Tesla badge presence",
    frontTeslaBadgeAbsent: "front Tesla badge absence",
    frontFasciaContour: "front fascia contour",
    taillightSignature: "taillight signature",
    badgeAndEmblemLayout: "badge and emblem layout",
    driverFrontDoorOpen: "driver front door open state",
    passengerFrontDoorOpen: "front passenger door open state",
    driverRearDoorOpen: "driver rear door open state",
    passengerRearDoorOpen: "rear passenger door open state",
    wheelDesign: "wheel design",
    wheelCoverType: "wheel-cover style",
    wheelFinish: "wheel finish",
    tireBrandVisible: "tire brand marking",
    tireModelVisible: "tire sidewall model marking",
    tireSizeVisible: "tire size marking",
    mirrorCapColor: "mirror-cap color",
    mirrorCapFinish: "mirror-cap finish",
    windowTrimFinish: "window-trim finish",
    dashboardLayout: "dashboard layout",
    doorPanelGeneration: "door-panel generation",
    rearScreenPresent: "rear-screen presence",
    rearVentsOnly: "rear-vent-only layout",
    seatPattern: "seat pattern",
    consoleGeneration: "center-console generation",
    bodySurfacingProfile: "body surfacing profile",
    glasshouseShape: "glasshouse shape",
  };

  for (const section of [
    observedFacts?.exterior ?? {},
    observedFacts?.wheelAndTire ?? {},
    observedFacts?.interior ?? {},
  ]) {
    for (const [key, observation] of Object.entries(section)) {
      if (observation.confidence < 0.72 || observation.value === null || observation.value === "unknown") {
        continue;
      }
      const label = observationText[key];
      if (!label) continue;
      const value =
        typeof observation.value === "boolean"
          ? observation.value
            ? "present/true"
            : "absent/false"
          : String(observation.value).replaceAll("_", " ");
      locks.push(`Keep the ${label} exactly as uploaded: ${value}.`);
      if (locks.length >= 8) break;
    }
    if (locks.length >= 8) break;
  }

  locks.push("Keep all visible badges, logos, emblems, and steering-wheel marks in the same finish as uploaded, including dark, blacked-out, satin, or metallic appearance.");
  locks.push("Keep wheel-cover geometry crisp and preserve any readable tire sidewall lettering or numbering instead of softening it into generic tire texture.");
  locks.push("If door panels, dashboard trim, console trim, or rear-console trim are visible, keep their exact shape, material breakup, and original colors. Do not redesign or recolor them.");

  return locks.length ? ` Expert part locks: ${locks.join(" ")}` : "";
}

function buildGenerationContractInstruction(analysis?: PhotoAnalysis | null) {
  if (!analysis) return "";
  const contract = analysis.generationContract ?? buildGenerationContract(analysis);
  if (!contract) return "";

  const mustPreserve = contract.mustPreserveFeatures.slice(0, 8);
  const forbiddenDrifts = contract.forbiddenDrifts
    .slice(0, 8)
    .map((item) => item.replaceAll("_", " "));
  const uncertain = contract.uncertainFeatures.slice(0, 4);
  const lockEntries = Object.entries(contract.partLockMap)
    .slice(0, 5)
    .map(([part, values]) => `${part}: ${values.join(", ")}`);
  const wheelFingerprint = contract.wheelAndTireFingerprint.slice(0, 4);
  const interiorFingerprint = contract.interiorGenerationFingerprint.slice(0, 4);

  let instruction = "";
  if (mustPreserve.length) {
    instruction += ` Generation contract must preserve: ${mustPreserve.join(" ")}`;
  }
  if (lockEntries.length) {
    instruction += ` Part lock map: ${lockEntries.join(" | ")}.`;
  }
  if (forbiddenDrifts.length) {
    instruction += ` Forbidden drifts: ${forbiddenDrifts.join("; ")}.`;
  }
  if (wheelFingerprint.length) {
    instruction += ` Wheel and tire fingerprint: ${wheelFingerprint.join(", ")}.`;
  }
  if (interiorFingerprint.length) {
    instruction += ` Interior generation fingerprint: ${interiorFingerprint.join(", ")}.`;
  }
  if (uncertain.length) {
    instruction += ` Uncertain but still protect if visible: ${uncertain.join(", ")}.`;
  }
  if (contract.conflictFlags.length) {
    instruction += ` Identity conflict flags: ${contract.conflictFlags.join(", ")}. Resolve those conservatively by preserving the uploaded car over any stylized cleanup.`;
  }

  return instruction;
}

function buildShotFamilyContractInstruction(analysis?: PhotoAnalysis | null) {
  if (!analysis) return "";
  const shotContractId = deriveShotContractId(analysis);
  const authorityParts = deriveAuthorityParts(analysis);
  const authorityInstruction = authorityParts.length
    ? ` Authority parts for this shot: ${authorityParts.join(", ")}.`
    : "";
  const detailLockInstruction = buildSensitiveDetailLockInstruction(analysis);
  const closeupDetailInstruction = getDetailCloseupType(analysis)
    ? " Detail-shot contract: preserve the same close-up camera distance, crop pressure, subject placement, and visible cutoffs. Do not widen into a larger exterior/interior hero composition."
    : "";

  switch (shotContractId) {
    case "full_exterior":
      return ` Shot contract: full exterior. Keep the entire vehicle readable in frame, preserve the uploaded vehicle-to-background balance, and do not trade visible body area for a prettier scene.${authorityInstruction}`;
    case "tight_exterior":
      return ` Shot contract: tight exterior. Preserve the same crop pressure and camera distance. Do not widen the field of view or reveal extra scenery/bodywork.${closeupDetailInstruction}${detailLockInstruction}${authorityInstruction}`;
    case "interior_cabin":
      return ` Shot contract: interior cabin. Preserve the original cabin camera position, seat-to-dashboard relationship, trim breakup, and visible door/window openings. Background changes must stay secondary.${authorityInstruction}`;
    case "dashboard_detail":
      return ` Shot contract: dashboard detail. Preserve the exact dashboard, center-console, steering, and screen layout. Do not recenter, simplify, or redesign the cockpit.${authorityInstruction}`;
    case "trunk_opening":
      return ` Shot contract: trunk opening. Preserve the cargo opening geometry, hatch/liftgate state, rear-lamp relationship, and rear-aperture framing exactly.${authorityInstruction}`;
    case "fragile_vehicle":
      return ` Shot contract: fragile edit. This photo has low tolerance for reinterpretation. Keep crop, camera position, and authority parts fixed; if the requested scene conflicts with the vehicle, weaken the scene change.${authorityInstruction}`;
    default:
      return authorityInstruction;
  }
}

function buildCompositionPriorityInstruction(analysis?: PhotoAnalysis | null) {
  if (!analysis) {
    return " Vehicle-first composition: the car is the subject. Do not sacrifice visible vehicle area to show more background.";
  }

  const detailType = getDetailCloseupType(analysis);
  if (detailType === "light") {
    return " Vehicle-first composition: this is a light/detail photo. Keep the lamp and its surrounding panel cutoffs as the dominant subject at the same scale and in the same frame position. Do not zoom out or rebalance the image to show more car or more scenery.";
  }
  if (detailType === "badge") {
    return " Vehicle-first composition: this is a badge/logo detail photo. Keep the badge area as the dominant subject at the same scale and in the same frame position. Do not widen or recenter into a broader vehicle shot.";
  }
  if (detailType === "screen") {
    return " Vehicle-first composition: this is a screen/dashboard detail photo. Keep the same screen-led framing, the same obstruction pattern, and the same local dashboard composition. Do not widen into a more generic centered cabin view.";
  }
  if (detailType === "mirror") {
    return " Vehicle-first composition: this is a mirror detail photo. Keep the mirror area as the dominant subject at the same scale and in the same frame position. Do not widen into a broader side-profile or exterior shot.";
  }
  if (detailType === "trim") {
    return " Vehicle-first composition: this is a trim / door-handle detail photo. Keep the local trim area as the dominant subject at the same scale and in the same frame position. Do not widen into a broader vehicle shot.";
  }
  if (detailType === "rear_corner") {
    return " Vehicle-first composition: this is a rear-corner / bumper-corner detail photo. Keep the rear corner as the dominant subject at the same scale and in the same frame position. Do not widen into a broader rear-three-quarter hero shot.";
  }
  if (detailType === "charge_port") {
    return " Vehicle-first composition: this is a charge-port detail photo. Keep the port area as the dominant subject at the same scale and in the same frame position. Do not widen into a broader rear-quarter exterior shot.";
  }
  if (detailType === "fender_marker") {
    return " Vehicle-first composition: this is a front-fender side-marker / camera detail photo. Keep the local marker or camera area as the dominant subject at the same scale and in the same frame position. Do not widen into a broader side or front-quarter shot.";
  }
  if (detailType === "rear_badge_trunk") {
    return " Vehicle-first composition: this is a rear badge / trunk-shutline detail photo. Keep the badge and local trunk area as the dominant subject at the same scale and in the same frame position. Do not widen into a broader rear shot.";
  }
  if (detailType === "generic") {
    return " Vehicle-first composition: this is a close-up/detail-led photo. Keep the same local subject scale and same surrounding cutoffs. Do not zoom out, reveal more of the vehicle, or let the background take over the composition.";
  }
  if (isWheelDetailShot(analysis)) {
    return " Vehicle-first composition: this is a wheel-led detail photo. Keep the wheel and surrounding fender/body cutoffs as the dominant subject at the same scale and in the same frame position. Do not zoom out, reveal more doors/bodywork, or rebalance the frame to show more scenery.";
  }

  if (analysis.photoType === "interior" || analysis.photoType === "dashboard" || analysis.photoType === "seats") {
    return " Vehicle-first composition: this is an interior-focused photo and the cabin must remain the subject. Keep the same interior framing, door opening, dashboard visibility, steering-wheel visibility, seat visibility, and window opening sizes as the upload. Preserve the same balance of cabin mass versus glass/sky in the frame as the upload. The replacement background should only appear through glass or existing openings and must stay secondary. Do not widen the scene, push the cabin aside, shrink the cabin, or reveal extra outside scenery at the expense of the interior.";
  }

  if (analysis.cropState === "full_vehicle") {
    return " Vehicle-first composition: keep the car fully readable in frame. Do not crop the vehicle tighter, push it off frame, or reduce visible body area just to show more background.";
  }

  if (
    analysis.cropState === "tight_crop" ||
    analysis.cropState === "partial_cutoff" ||
    analysis.cropState === "occluded"
  ) {
    return " Vehicle-first composition: keep the same tight or partial framing from the upload. Do not crop the vehicle any tighter, do not reveal more of the car than the original showed, and do not cut off more of the car to reveal extra background.";
  }

  return " Vehicle-first composition: preserve the same framing priority as the upload. Do not cut off more of the car, hide more of the subject, or let the background take over the composition.";
}

function buildCompositionLockInstruction(analysis?: PhotoAnalysis | null) {
  if (!analysis) return "";

  const cameraProfile = analysis.cameraProfile?.toLowerCase() ?? "";
  const vehiclePose = analysis.vehiclePose?.toLowerCase() ?? "";
  const looksLikeDetailShot =
    analysis.cropState === "tight_crop" ||
    analysis.cropState === "partial_cutoff" ||
    analysis.cropState === "occluded" ||
    /close|detail|macro|tight|cropped|partial|cutoff|off-center|off center|oblique|steering|cluster|badge|wheel|headlight|taillight|mirror|door handle|screen|rear quarter|rear corner|bumper|charge port|port door|side marker|repeater|fender camera|rear badge|trunk shutline|liftgate shutline/i.test(
      `${cameraProfile} ${vehiclePose}`
    );

  if (analysis.photoType === "dashboard") {
    return " Composition lock: this is a dashboard/detail shot. Keep the exact crop, steering-wheel obstruction, cluster/screen size, and dashboard placement from the upload. Do not widen this into a generic centered cabin hero shot.";
  }

  if (analysis.photoType === "interior" || analysis.photoType === "seats") {
    const fragileExtra = isInteriorCompositionFragile(analysis)
      ? " Preserve any dutch tilt, wide-angle barrel distortion, open-door asymmetry, and steering-wheel foreground occlusion exactly. Do not level the horizon, straighten perspective, or normalize into a symmetric centered cabin catalog shot."
      : "";
    return ` Composition lock: preserve the exact cabin viewpoint from the upload, including whether it is symmetric, driver-biased, passenger-biased, low, high, close, or oblique. Do not normalize it into a nicer centered interior.${fragileExtra}`;
  }

  if (analysis.photoType === "trunk") {
    return " Composition lock: preserve the exact rear opening framing and camera distance. Do not widen into a full rear beauty shot or change how much cargo opening is visible.";
  }

  const detailType = getDetailCloseupType(analysis);
  if (isWheelDetailShot(analysis)) {
    return " Composition lock: this upload is a wheel close-up / wheel-led crop. Keep the exact wheel size in frame, the same wheel-center placement, the same fender-arch cutoff, the same amount of visible door or bumper, and the same left-right balance of wheel versus background. Do not invent extra car body, do not zoom out, and do not turn this into a broader exterior composition.";
  }
  if (detailType === "light") {
    return " Composition lock: this upload is a headlight/taillight detail shot. Keep the exact lamp size in frame, the same body-panel seams around it, the same visible lamp internals/signature, and the same left-right balance. Do not widen or reinterpret it as a larger exterior shot.";
  }
  if (detailType === "badge") {
    return " Composition lock: this upload is a badge/logo/emblem detail shot. Keep the exact badge size in frame, the same panel crop, and the same off-center or centered placement from the upload. Do not zoom out or reveal more vehicle area.";
  }
  if (detailType === "screen") {
    return " Composition lock: this upload is a screen/dashboard close-up. Keep the exact screen size in frame, the same bezel and trim visibility, the same steering-wheel or dashboard obstruction, and the same close crop. Do not widen into a generic dashboard hero shot.";
  }
  if (detailType === "mirror") {
    return " Composition lock: this upload is a mirror close-up. Keep the exact mirror size in frame, the same mirror-cap placement, the same nearby glass/trim/body relationship, and the same crop tension. Do not zoom out or widen into a larger side shot.";
  }
  if (detailType === "trim") {
    return " Composition lock: this upload is a trim / door-handle detail shot. Keep the exact local trim size in frame, the same handle or trim placement, the same nearby seams, and the same crop tension. Do not widen or reveal more bodywork.";
  }
  if (detailType === "rear_corner") {
    return " Composition lock: this upload is a rear-corner / bumper-corner detail shot. Keep the exact taillight-to-bumper relationship, same rear-quarter panel seams, same lower-bumper visibility, and the same crop tension. Do not zoom out or reveal more of the rear three-quarter view.";
  }
  if (detailType === "charge_port") {
    return " Composition lock: this upload is a charge-port detail shot. Keep the exact port-door size in frame, the same cutlines, the same nearby rear-quarter geometry, and the same crop tension. Do not widen or turn it into a broader rear-corner composition.";
  }
  if (detailType === "fender_marker") {
    return " Composition lock: this upload is a front-fender side-marker / camera detail shot. Keep the exact marker-or-camera size in frame, the same nearby fender seam and wheel-arch relationship, and the same crop tension. Do not widen into a broader side or front-quarter shot.";
  }
  if (detailType === "rear_badge_trunk") {
    return " Composition lock: this upload is a rear badge / trunk-shutline detail shot. Keep the exact badge size in frame, the same trunk or liftgate shutline placement, nearby rear-panel crop, and the same crop tension. Do not widen into a broader rear composition.";
  }
  if (detailType === "generic") {
    return " Composition lock: this upload is an intentional close-up/detail crop. Keep the exact subject scale, same crop tension, same visible cutoffs, and same negative-space balance. Do not zoom out, widen the lens, or normalize it into a stock hero shot.";
  }

  if (looksLikeDetailShot) {
    return " Composition lock: this upload is intentionally tight, partial, close, or composition-specific. Keep the same subject scale, crop tension, and off-center framing. Do not zoom out, widen the lens, recenter it into a stock hero shot, or reveal bodywork that was outside the uploaded frame.";
  }

  return "";
}

function buildStrictFramingLockInstruction(options: {
  analysis?: PhotoAnalysis | null;
  lowInputQuality?: boolean;
}) {
  const analysis = options.analysis;
  const extra = options.lowInputQuality
    ? " Because the source photo is technically weaker, do not try to “fix” composition by reframing—only replace background/environment pixels."
    : "";
  const compositionSensitiveExtra =
    analysis?.cropState === "tight_crop" ||
    analysis?.cropState === "partial_cutoff" ||
    analysis?.cropState === "occluded" ||
    analysis?.photoType === "dashboard" ||
    analysis?.photoType === "trunk"
      ? " This shot is composition-sensitive: preserve the exact crop tension, subject placement, and visible cutoffs. If the upload is off-center or detail-led, keep it off-center or detail-led. Do not widen to show the full vehicle or recover bodywork that was not visible in the upload."
      : "";
  const detailType = getDetailCloseupType(analysis);
  const detailExtra =
    detailType === "wheel"
      ? " This is specifically a wheel-detail composition: preserve the exact wheel dominance, wheel-to-arch spacing, amount of visible rocker/door/bumper, and the same empty background areas around the wheel. Do not recompose it into a cleaner or more centered hero shot."
      : detailType === "light"
      ? " This is specifically a lamp-detail composition: preserve the exact lamp crop, surrounding seams, and local framing. Do not zoom out or turn it into a broader exterior view."
      : detailType === "badge"
      ? " This is specifically a badge/logo detail composition: preserve the exact badge scale, placement, panel crop, and surrounding negative space. Do not widen or recompose it."
      : detailType === "screen"
      ? " This is specifically a screen/dashboard detail composition: preserve the exact screen size, local dashboard trim visibility, and any steering-wheel obstruction. Do not widen or recenter it."
      : detailType === "mirror"
      ? " This is specifically a mirror detail composition: preserve the exact mirror crop, mirror-cap geometry, and local surrounding trim/body relationship. Do not widen or recompose it."
      : detailType === "trim"
      ? " This is specifically a trim / door-handle detail composition: preserve the exact local trim crop, handle-or-trim scale, surrounding seams, and negative space. Do not widen or normalize it."
      : detailType === "rear_corner"
      ? " This is specifically a rear-corner / bumper-corner detail composition: preserve the exact taillight-to-bumper crop, rear-quarter seam placement, lower bumper visibility, and local negative space. Do not widen or beautify it into a broader rear three-quarter shot."
      : detailType === "charge_port"
      ? " This is specifically a charge-port detail composition: preserve the exact port-door crop, local cutlines, nearby taillight or quarter-panel relationship, and surrounding negative space. Do not widen or normalize it."
      : detailType === "fender_marker"
      ? " This is specifically a front-fender side-marker / camera detail composition: preserve the exact local marker-or-camera crop, fender seam relationship, wheel-arch proximity, and surrounding negative space. Do not widen or recompose it."
      : detailType === "rear_badge_trunk"
      ? " This is specifically a rear badge / trunk-shutline detail composition: preserve the exact badge scale, local shutline placement, nearby taillight relationship, and surrounding negative space. Do not widen or normalize it."
      : detailType === "generic"
      ? " This is specifically a close-up/detail composition: preserve the exact local subject scale, surrounding cutoffs, and negative-space balance. Do not widen or normalize it."
      : "";
  const orientationLock =
    analysis?.photoType === "exterior"
      ? " Preserve the vehicle's exact pose and orientation from the upload—whether front 3/4, rear 3/4, side, or rear; do not mirror or flip."
      : "";
  const viewAngleLock = buildViewAngleLockInstruction(analysis);
  return ` Framing and camera lock: preserve the upload's exact field of view, scale, perspective, horizon placement, and aspect ratio. Do not zoom in or out, re-crop, convert a side profile into a three-quarter view, widen the lens, move the camera, or recenter an intentionally offset composition.${orientationLock}${viewAngleLock ? ` ${viewAngleLock}` : ""}${compositionSensitiveExtra}${detailExtra}${extra}`;
}

function buildSceneAnchorInstruction(
  sceneAnchor?: SceneAnchor | null,
  analysis?: PhotoAnalysis | null,
  requestedLighting?: string | null
) {
  if (!sceneAnchor || analysis?.photoType !== "exterior") return "";
  if (getDetailCloseupType(analysis)) return "";

  const anchorShot =
    sceneAnchor.analysis?.shotType && sceneAnchor.analysis.shotType !== "unknown"
      ? sceneAnchor.analysis.shotType.replaceAll("_", " ")
      : "approved exterior";
  const anchorCar = getSafeCarLabel(sceneAnchor.analysis);
  const anchorBackgroundText = resolvePromptLocationLabelText(sceneAnchor.background);
  const anchorLightingText = resolvePromptLightingText(sceneAnchor.lighting);

  const keepSameLighting = normalizeLightingPresetId(requestedLighting) === "keep_same";
  const lightingInstruction = keepSameLighting
    ? " Keep the same location identity as the anchor, but do not inherit the anchor's warmth, white balance, or time-of-day cast. Preserve the uploaded photo's own lighting character, neutral balance, and original warmth-versus-coolness instead."
    : ` Reuse the same requested background preset (${anchorBackgroundText}) and the same lighting preset (${anchorLightingText}) as the anchor ${anchorShot}. Match the anchor's warmth versus coolness, time-of-day color temperature, shadow softness, and highlight behavior. Do not reinterpret this session into a warmer, cooler, or different location variant.`;
  return ` Match the established session scene from the first approved exterior result as closely as possible. Keep the same location identity as that anchor: same skyline side and building massing, same water-versus-pavement relationship, same foliage type and density, same horizon height, same road or curb character, and the same overall scene placement.${anchorCar ? ` The anchor scene was established around the same ${anchorCar}.` : ""}${lightingInstruction} Keep the scene consistent while preserving this upload's own camera angle, crop, and vehicle position.`;
}

function buildSessionReferenceInstruction(
  sessionReferenceContext?: SessionReferenceContext | null,
  analysis?: PhotoAnalysis | null
) {
  if (getDetailCloseupType(analysis)) return "";
  const references = sessionReferenceContext?.selectedReferences ?? [];
  if (!references.length) return "";

  const summary = references
    .map((reference, index) => `Ref ${index + 1}: ${reference.label.toLowerCase()} (${reference.source}).`)
    .join(" ");

  const shotSpecificInstruction =
    analysis?.shotType === "driver_side" || analysis?.shotType === "passenger_side"
      ? " For this side-view shot, use those same-session references to preserve the side-visible front-corner identity: front light signature, any continuous upper light bar or brow, lower main lamp placement, fascia-to-hood intersection, and front fender surfacing. Do not hallucinate legacy upper lamp pods or regress the visible front corner into an older fascia."
      : analysis?.photoType === "dashboard" || analysis?.photoType === "interior" || analysis?.photoType === "seats"
        ? " For this cabin shot, use those same-session references to preserve the exact dashboard layout, front-seat shape, door-panel design, console structure, trim breakup, and cabin camera position. The references are identity anchors only, not a new composition to copy."
        : analysis?.photoType === "trunk"
          ? " For this trunk shot, preserve the exact cargo opening, hatch geometry, rear lamp relationship, and rear opening proportions from the same-session references."
          : " Use those same-session references to preserve the same exact vehicle identity, including body surfacing, fascia geometry, lamp signatures, greenhouse, wheels, trim, and cabin layout when visible.";

  return ` Attached same-session images show the same exact car from other angles in this upload set. Treat them as identity anchors, not composition templates or alternate backgrounds. Preserve the uploaded photo's own crop, pose, and camera angle while borrowing only identity truth from the session references. ${summary}${shotSpecificInstruction}`;
}

function buildForcedModelYBaseRwdInstruction(analysis?: PhotoAnalysis | null) {
  const trimId = getPreferredTeslaTrimId({
    model: analysis?.model,
    resolvedIdentity: analysis?.resolvedIdentity,
    identityHypotheses: analysis?.identityHypotheses,
    rawTrimLabel: analysis?.rawIdentitySuggestions?.trimSuggestion,
  });
  if (trimId !== "model_y_base" || analysis?.photoType !== "exterior") return "";
  const frontCropBias =
    analysis.viewAngle === "front" || analysis.viewAngle === "front_three_quarter"
      ? " Attached front-identity crops are local truth anchors for the hood leading edge, upper light slit, outer-eye signature, center nose volume, lower intake geometry, and badge absence or presence. Attached front-fascia topology crops are even more local truth anchors for hood-to-bumper shutline, subtle fascia crease behavior, sensor-circle placement when visible, and lower-opening shape. Treat those front crops as higher priority than any generic Tesla prior."
      : "";
  return ` Absolute identity lock for this edit: the output must remain the same exact 2026 Tesla Model Y Base RWD / Juniper as the upload and attached references. This is non-negotiable. Keep the Juniper Base front only: slim upper light treatment, lower main lamps in the fascia, clean debadged nose, Base RWD front geometry, Base wheel-cover language, and Model Y crossover proportions. Do not output a 2020-2024 pre-refresh Model Y, a 2023-2025 Long Range-style legacy front, a rounded old nose, legacy upper headlamp pods, a Premium-style continuous upper light bar, a Model 3 Highland-like front, or any AWD/Premium/Performance reinterpretation.${frontCropBias} If the requested background or lighting conflicts with preserving this exact Base RWD Juniper identity, weaken the background or lighting change and keep the car exact.`;
}

function buildUploadAuthorityInstruction(analysis?: PhotoAnalysis | null) {
  const detailType = getDetailCloseupType(analysis);
  if (detailType) {
    return " Upload authority lock: the uploaded photo is the hard template for this edit. Preserve the exact crop, subject scale, camera distance, negative-space balance, and local vehicle cutoffs from the upload. The background is only supporting context. If the requested background tries to widen, recenter, beautify, or reinterpret the shot, weaken the background and keep the uploaded composition unchanged.";
  }
  if (
    analysis?.cropState === "tight_crop" ||
    analysis?.cropState === "partial_cutoff" ||
    analysis?.cropState === "occluded"
  ) {
    return " Upload authority lock: preserve the uploaded framing as the hard template. Keep the same crop pressure, subject placement, and visible cutoffs. The background is secondary and must never drive a reframe or a wider composition.";
  }
  if (
    analysis?.photoType === "interior" ||
    analysis?.photoType === "dashboard" ||
    analysis?.photoType === "seats" ||
    analysis?.photoType === "trunk"
  ) {
    return " Upload authority lock: preserve the uploaded camera position and cabin/opening composition as the hard template. The background is secondary support through the already visible openings only. Never crop tighter on the cabin, never shrink seats, dash, or door panels in the frame, and never push the interior off-center just to show more of the outside world.";
  }
  return " Upload authority lock: the uploaded photo is the primary truth. Preserve the exact car, pose, framing intent, and visible vehicle area from the upload. Treat the background only as supporting context around the car, never as the reason to change the shot. Never crop the vehicle tighter, never reduce how much of the frame the car occupies, and never shrink the car to foreground the new scenery.";
}

function buildBackgroundSupportInstruction(analysis?: PhotoAnalysis | null) {
  const detailType = getDetailCloseupType(analysis);
  if (detailType) {
    return " Background role: supporting only. For this close-up, the environment must stay secondary to the uploaded car crop and may remain soft, simple, blurred, or minimal if that is what it takes to preserve the uploaded composition exactly.";
  }
  if (
    analysis?.photoType === "interior" ||
    analysis?.photoType === "dashboard" ||
    analysis?.photoType === "seats" ||
    analysis?.photoType === "trunk"
  ) {
    return " Background role: supporting only. Keep the vehicle interior/opening as the subject and let the exterior scene remain secondary through existing glass or openings.";
  }
  return " Background role: supporting only. The environment should help the car, not compete with it, dominate it, or change the framing. The vehicle must keep the same share of the frame as the upload—never crop it tighter or shrink it to show more background.";
}

function buildScopedBackgroundSwapInstruction(options: {
  keepSameBackground: boolean;
  analysis?: PhotoAnalysis | null;
  backgroundPrompt: string;
}) {
  if (options.keepSameBackground) return "";
  const strategy = resolveEditStrategyForPrompt(options.analysis);
  const detailType = getDetailCloseupType(options.analysis);
  const compositionSensitive =
    options.analysis?.cropState === "tight_crop" ||
    options.analysis?.cropState === "partial_cutoff" ||
    options.analysis?.cropState === "occluded";

  if (strategy === "INTERIOR_GLASS_ENV_SWAP" || strategy === "INTERIOR_CONSTRAINED_AMBIENT") {
    const detailLabel =
      detailType === "screen"
        ? "screen-detail"
        : detailType === "trim"
          ? "trim-detail"
          : "interior-close-detail";
    if (detailType || compositionSensitive) {
      return ` Constrained interior/cockpit edit: treat the uploaded ${detailLabel} photo as a frozen cabin base. Replace only pixels that already read as the outside world through real side/rear/windshield glass (or faint environmental reflections on glossy interior surfaces). Keep all dashboard leather, plastic, stitching, pillars, headliner, seats, belts, physical screen bezels, stalks, and controls locked to the source crop and geometry. Use a restrained version of: ${options.backgroundPrompt} Do not zoom out, do not delete the cabin to paste a full exterior scene, and do not turn this into a hero exterior shot. If the backdrop cannot fit naturally, blur or simplify it rather than reframing the cabin.`;
    }
    return ` Interior/cockpit framing discipline: the cabin (seats, dash, console, wheel, door cards, pillars, glass shapes) must stay the dominant subject at the same scale and in the same frame position as the upload. Replace only scenery visible through real window/windshield glass with a restrained take on: ${options.backgroundPrompt} Never crop tighter on the interior, never shrink the cabin to a thin band, never push the car interior off-center, and never sacrifice visible seats or dash area to expand the exterior view. If the new location cannot read naturally through the existing glass, keep more of the original outside content and only add subtle color/lighting echoes of the requested place.`;
  }

  if (!(detailType || compositionSensitive)) return "";

  const detailLabel =
    detailType === "wheel"
      ? "wheel-detail"
      : detailType === "light"
      ? "lamp-detail"
      : detailType === "badge"
      ? "badge-detail"
      : detailType === "screen"
      ? "screen-detail"
      : detailType === "mirror"
      ? "mirror-detail"
      : detailType === "trim"
      ? "trim-detail"
      : detailType === "rear_corner"
      ? "rear-corner-detail"
      : detailType === "charge_port"
      ? "charge-port-detail"
      : detailType === "fender_marker"
      ? "fender-marker-detail"
      : detailType === "rear_badge_trunk"
      ? "rear-badge-detail"
      : "close-detail";

  return ` Constrained background replacement: treat the uploaded ${detailLabel} photo as a frozen base image. Replace only pixels that are already visible as background in the upload. Keep all visible vehicle pixels, the exact crop, subject scale, wheel/body placement, local cutoffs, floor contact, and shadow footprint locked to the source image. Use only a restrained, simplified version of the requested backdrop in those existing background zones: ${options.backgroundPrompt} Do not zoom out, do not reveal more of the car, do not reveal more ground, and do not turn this edit into a new full-vehicle composition. If the requested backdrop does not fit naturally inside the same visible background zones, weaken, blur, or simplify the backdrop instead of changing the car or framing.`;
}

function buildAngleDescriptor(analysis?: PhotoAnalysis | null): string {
  if (!analysis) return "eye-level exterior angle";

  const photoType = analysis.photoType;
  if (photoType === "interior" || photoType === "seats") {
    return "interior camera position and framing";
  }
  if (photoType === "dashboard") return "dashboard framing and close-up crop";
  if (photoType === "trunk") return "rear opening framing";

  const viewLabel = (() => {
    switch (analysis.viewAngle) {
      case "front_three_quarter":
        return "front 3/4";
      case "rear_three_quarter":
        return "rear 3/4";
      case "front":
        return "front";
      case "rear":
        return "rear";
      case "side":
        return "side-profile";
      default:
        return null;
    }
  })();

  const cameraProfile = (analysis.cameraProfile ?? "").toLowerCase();
  const vehiclePose = (analysis.vehiclePose ?? "").toLowerCase();
  const combined = `${cameraProfile} ${vehiclePose}`;

  let heightLabel = "eye-level";
  if (/low angle|from below|ground level|worm|close to (the )?ground|below eye|knee[-\s]?level/i.test(combined)) {
    heightLabel = "low";
  } else if (/high angle|from above|bird|top-down|elevated|above eye|drone/i.test(combined)) {
    heightLabel = "high";
  } else if (/eye[-\s]?level|chest[-\s]?level|standing/i.test(combined)) {
    heightLabel = "eye-level";
  }

  if (viewLabel) return `${heightLabel} ${viewLabel} angle`;
  return `${heightLabel} exterior angle`;
}

type LightingPresetDescriptor = {
  mood: string;
  environment: string;
  whiteBalance: string;
};

function getLightingPresetDescriptor(lightingId: string | null | undefined): LightingPresetDescriptor {
  const normalized = normalizeLightingPresetId(lightingId);
  switch (normalized) {
    case "keep_same":
      return {
        mood: "the same general time-of-day and exposure character as the uploaded photo",
        environment:
          "Keep the overall time-of-day, brightness, and mood consistent with the upload: if the upload reads overcast, the scene stays overcast; if it reads sunny, the scene stays sunny. Within the new scene, all lighting must be internally coherent — one sun position shared by the environment and the vehicle, with the vehicle's shadows and highlights derived from the scene, not copied from the upload.",
        whiteBalance:
          "Neutral white balance throughout. No yellow, orange, or warm color cast on the car, pavement, or buildings unless that cast is already present in the uploaded photo.",
      };
    case "daytime":
      return {
        mood: "a neutral, bright midday scene",
        environment:
          "Blue sky with soft clouds, clean daylight on buildings and ground. Natural photographic contrast with one clear sun position: the vehicle, trees, and structures all cast shadows in the same direction with the same softness. Under direct sun the car shows real sun highlights and a defined ground shadow; under a cloudier sky everything, including the car, reads softer together.",
        whiteBalance:
          "Neutral daylight (~5500K). No yellow, orange, amber, or warm color cast anywhere in the image — not on the car, not on the pavement, not on the buildings.",
      };
    case "dawn":
      return {
        mood: "a soft, quiet early-morning scene",
        environment:
          "Pale pink and peach tones in the sky fading to light blue overhead. Calm empty street, buildings softly lit, no direct harsh sun.",
        whiteBalance:
          "Gently warm in the sky only (~4500K). The car's paint, pavement, and shaded areas stay neutral — no global warm filter.",
      };
    case "sunset":
      return {
        mood: "a natural late-afternoon / golden-hour scene with real directional sunlight (not overcast)",
        environment:
          "Low sun from one believable azimuth that lights the entire image — environment AND vehicle — as a single light source: the car's warm highlights, long shadow, and reflections must come from that same low sun, not from the upload's original lighting. Sky: warm gradient low (peach, coral, soft pink) blending to cooler blue higher up. Sunlit palm canopies and tree crowns can read bright gold and amber where the sun strikes them; facades and pavement in direct sun pick up gentle warm highlights; shadowed ground and foliage stay cooler and more neutral so contrast feels photographic, not filtered. The scene must read as clear or partly cloudy golden hour—never as flat grey overcast daylight.",
        whiteBalance:
          "Mixed natural white balance like a real sunset exposure (~3800–5200K depending on subject plane): sunlit surfaces may read warm; shadows and shaded pavement stay neutral to slightly cool. No single muddy yellow or orange wash across the entire image—avoid Instagram-style global grading—but local warm highlights from the low sun are correct and desirable.",
      };
    case "golden_hour":
      return {
        mood: "a natural golden-hour / late-day scene with directional sun (clear or partly cloudy, not flat overcast)",
        environment:
          "Low warm sun from a believable azimuth; sky shows a sunset-style gradient with warm tones low and cooler tones higher. Sunlit surfaces pick up believable gold highlights; shadows and shaded pavement stay cooler and cleaner so the image reads photographic, not filtered.",
        whiteBalance:
          "Mixed natural balance (~3800–5200K): warm where the sun strikes; shaded areas stay neutral to slightly cool. No single orange paste over the entire frame.",
      };
    case "blue_hour":
      return {
        mood: "a cool twilight scene",
        environment:
          "Deep blue and violet sky, faint warm glow near the horizon, ambient cool light on the environment.",
        whiteBalance:
          "Cool (~7000K). No warm color cast on the car or pavement; warmth is only a faint accent near the horizon.",
      };
    case "night":
      return {
        mood: "a realistic night urban scene",
        environment:
          "Dark sky, illuminated buildings, street lamps and signage providing local ambient urban glow. No daylight, no sun.",
        whiteBalance:
          "Neutral to slightly cool overall. Streetlight warmth stays local around each lamp, never a global yellow filter over the image.",
      };
    case "studio":
      return {
        mood: "a clean neutral studio scene",
        environment: "Seamless neutral gradient background, no visible environment or outdoor elements.",
        whiteBalance: "Neutral (~5500K). No color cast anywhere.",
      };
    default:
      return {
        mood: `a ${normalized.replaceAll("_", " ")} scene`,
        environment: "Realistic, natural ambient conditions that suit the scene.",
        whiteBalance:
          "Neutral white balance throughout. No yellow, orange, or warm color cast unless the preset explicitly calls for warm light.",
      };
  }
}

/** Wording for light entering the cabin through glass—must not contradict night / blue hour / studio presets. */
function getInteriorThroughGlassAmbientWording(lightingId: string | null | undefined): string {
  const id = normalizeLightingPresetId(lightingId);
  if (id === "keep_same") return "ambient light and color temperature consistent with the upload";
  if (id === "night")
    return "sparse night-time exterior read and localized lamp or signage glow only where physically plausible";
  if (id === "blue_hour") return "cool twilight ambient entering where physically plausible";
  if (id === "studio") return "soft controlled wrap light entering where physically plausible";
  if (id === "sunset" || id === "golden_hour")
    return "late-day / golden-hour directional sun and sky cues entering where physically plausible";
  if (id === "dawn") return "soft early-morning ambient entering where physically plausible";
  return "neutral clear-sky daytime ambient entering where physically plausible";
}

/** Concrete reflection / through-glass environmental cues aligned with the lighting preset (not generic Miami midday). */
function getInteriorReflectionEnvironmentalCues(lightingId: string | null | undefined): string {
  const id = normalizeLightingPresetId(lightingId);
  if (id === "keep_same")
    return "the sky and ambient color family implied by the upload, adjusted only to match the requested location where visible—do not invent a new time of day";
  if (id === "daytime")
    return "blue or soft-cloud sky, neutral daylight on distant façades and streets, and clean ambient fill";
  if (id === "dawn")
    return "pale morning sky with a soft peach-to-blue gradient and calm early-day ambient on distant buildings";
  if (id === "sunset" || id === "golden_hour")
    return "warm low sun, sunset or golden-hour sky gradient, and believable late-day light on distant skylines and foliage";
  if (id === "blue_hour")
    return "deep blue twilight sky, cool ambient city fill, and a faint warm horizon glow only where natural";
  if (id === "night")
    return "dark sky, point lights, building illumination, and street lighting with localized warm pools—no daylight or sun";
  if (id === "studio")
    return "soft neutral studio gradients and controlled highlights visible through glass when appropriate";
  return "environmental cues that match the selected lighting preset";
}

function resolveEditStrategyForPrompt(analysis?: PhotoAnalysis | null): EditStrategy {
  if (!analysis) return "EXTERIOR_ENV_SWAP";
  // Always recompute so prompts match mislabel correction + scene defaults (never trust a stale editStrategy on the object).
  return deriveEditStrategy(analysis);
}

/** Strong relight mandate when swapping exterior background — original lighting/reflections must not carry over. */
function buildExteriorRelightInstruction(options: {
  background: string;
  lighting?: string | null;
  locationLabelText: string;
  lightingText?: string | null;
}) {
  const keepSameBackground = options.background === KEEP_SAME_BACKGROUND_ID;
  if (keepSameBackground) return "";

  const lightingKey = normalizeLightingPresetId(options.lighting);
  const lighting = getLightingPresetDescriptor(lightingKey);
  const lightingText = options.lightingText ?? resolvePromptLightingText(options.lighting);
  const keepSameLighting = lightingKey === "keep_same";

  const relightHeadline = keepSameLighting
    ? "Exterior relight mandate (critical): replace the uploaded environment's lighting artifacts on the vehicle while keeping a similar time-of-day read to the source."
    : "Exterior relight mandate (critical): the uploaded photo's original lighting direction, shadow placement, specular hotspots, and environmental reflections do NOT carry over. Relight the entire vehicle as if it were photographed in the new scene.";

  const lightingTarget = keepSameLighting
    ? `Keep the upload's general exposure and moment-of-day character, but all reflections and shadows must read as belonging to ${options.locationLabelText}.`
    : `Target lighting: ${lightingText} — ${lighting.mood}; ${lighting.environment}`;

  return [
    relightHeadline,
    "",
    "Scene integration (the car must look photographed IN the scene, not pasted onto it):",
    "1. Read the primary light source from the generated background itself — the sun position implied by building shadows, tree/palm shadows, sky brightness, and cloud cover. Light the vehicle from that same azimuth and elevation. The bright side of the car must face the sun; the shadow side must fall away from it.",
    "2. Ground contact shadow: the car must cast a shadow onto the new ground with the SAME direction, length, hardness, and darkness as the other shadows visible in the scene (trees, poles, curbs, buildings). Under direct sun that means a crisp, dark, directional shadow plus tight ambient-occlusion darkening where tires meet pavement. A soft studio-style oval shadow under a sunny outdoor scene is wrong and reads as a fake composite.",
    "3. Exposure and contrast harmonization: match the vehicle's overall brightness, black point, contrast, and ambient color to the scene. In bright daylight the car picks up strong sun highlights on sun-facing panels, blue sky tint on the roof/hood/glass, and warm ground bounce on the lower body and rocker panels. The car must not look softer, flatter, dimmer, or lower-contrast than its surroundings.",
    "",
    `Replace ALL reflection content on glossy paint, glass, chrome, and mirrors so it shows ${options.locationLabelText} and the new scene — sky, water, skyline, pavement, vegetation, and ambient color from the requested environment. Remove every reflection of the original location: studio softboxes, ceiling strips, showroom walls, parking-lot buildings, suburban houses, trees, or pavement patterns from the source photo must NOT remain on the car body or glass.`,
    "",
    lightingTarget,
    "",
    "Shadows and highlights: recalculate ground contact shadows and panel shading to match the new primary light direction. Highlights on the hood, roofline, doors, and fenders must follow the new scene's sun or ambient rig — not the upload's original studio lights or outdoor sun angle.",
    "",
    "Preserve from the upload: exact vehicle geometry, paint color, trim, wheels, badges, panel gaps, and material finish type (gloss vs matte). Change all lighting-dependent appearance: reflections, specular hotspots, shadow placement, and ambient fill on vehicle surfaces.",
    "",
    "Final self-check: if the finished image would still read as a cutout of the original photo placed over a new backdrop — mismatched shadow direction, missing hard sun shadow, studio-soft reflections, or a car that is flatter/dimmer than the scene — the relight is incomplete. The vehicle, its shadow, and the environment must share one coherent light story.",
  ].join("\n");
}

function buildAdaptiveSceneEditContractInstruction(options: {
  background: string;
  lighting?: string | null;
  locationLabelText: string;
  locationSceneText: string;
}) {
  const keepSameBackground = options.background === KEEP_SAME_BACKGROUND_ID;
  const lightingKey = normalizeLightingPresetId(options.lighting);
  const lighting = getLightingPresetDescriptor(lightingKey);
  const cabinAmbient = getInteriorThroughGlassAmbientWording(lightingKey);
  const interiorAmbientTail =
    lightingKey === "keep_same"
      ? "consistent with the upload"
      : "aligned with the selected lighting preset";
  const lightingLine =
    lightingKey === "keep_same"
      ? keepSameBackground
        ? `Lighting: preserve the upload's apparent moment of day, exposure, shadow logic on the vehicle, and material response. The visible environment should stay faithful to ${lighting.mood}: ${lighting.environment} Do not invent studio lighting, cinematic HDR, artificial rim light, or a second conflicting sun.`
        : `Lighting: keep a similar time-of-day, exposure level, and material response as the upload, but relight the vehicle so it physically belongs to the new environment — derive light direction, panel shading, contact shadows, and reflections from the new scene, never from the upload's original studio rig or old surroundings. Do not invent studio lighting, cinematic HDR, artificial rim light, or a second conflicting sun.`
      : `Lighting: the user's selected lighting preset takes priority over the upload's original time-of-day. Relight the vehicle and ground to match the new scene — do not copy the upload's sun direction, studio rig, or shadow placement. Target: ${lighting.mood}; ${lighting.environment} Preserve vehicle identity, panel geometry, and materials; update all lighting-dependent shading, highlights, and contact shadows for one coherent light story. Do not invent studio lighting, cinematic HDR, or artificial rim light unless the preset is studio.`;
  const locationTask = keepSameBackground
    ? "keep the original location and only make subtle lighting/color cleanup"
    : `apply ${options.locationLabelText} as the requested environment`;

  const exteriorPreservationRule = keepSameBackground
    ? "Preserve every visible vehicle/interior pixel that belongs to the car: body panels, glass, wheels, seats, stitching, leather grain, upholstery, dashboard, steering wheel, console, door panels, trim, screens, badges, logos, text, shadows, geometry, colors, and materials."
    : "Preserve every visible vehicle pixel that defines identity: body panels, glass, wheels, trim, badges, logos, text, geometry, paint color, and material finish type. Do NOT preserve lighting-dependent artifacts from the upload — original environmental reflections, specular hotspots, studio strip lights, ceiling glare, shadow direction, and ground shading must be recalculated for the new scene.";

  const reflectionLine = keepSameBackground
    ? `Reflections: update only real environmental reflection content on glossy paint, glass, chrome, mirrors, piano black trim, and physically reflective screens so it matches ${options.locationLabelText}. Preserve the original gloss level and specular softness. Do not paint scenery onto solid upholstery, leather, fabric, plastic panels, badges, or active screen UI.`
    : `Reflections (mandatory update): strip all reflections from the original environment on glossy paint, glass, chrome, and mirrors. Replace them with reflections of ${options.locationLabelText} and the new sky, ground, and surroundings. Studio softboxes, showroom ceilings, parking-lot buildings, suburban houses, and trees from the source photo must not remain visible on the vehicle. Preserve gloss level and material sharpness — only the reflection content changes.`;

  const parts = [
    `Edit the uploaded automotive photo into one photorealistic listing-ready image. Use the upload as the absolute reference for camera angle, lens perspective, crop, framing, subject scale, subject placement, and composition. First determine whether the uploaded image is an exterior vehicle photo or an interior/detail vehicle photo, then ${locationTask}.`,
    "",
    `Primary preservation rule: the uploaded vehicle or photographed vehicle interior/detail is the highest-priority subject. ${exteriorPreservationRule} Never remove, crop away, cover, redesign, distort, replace, blur, mask, stretch, or invent vehicle/interior parts to make more room for the background. The requested location is always subordinate to the uploaded subject. If the requested location conflicts with preserving the car/interior, weaken, simplify, or omit the location cues and keep the uploaded subject intact.`,
    "",
    "If the upload is an exterior vehicle photo: preserve only the vehicle and its exact position, size, angle, tilt, and crop. Replace the non-vehicle environment only. Do not reframe, zoom, rotate, mirror, move the camera, shrink the car, crop it tighter, or push it to an edge to show more scenery.",
    "",
    `If the upload is an interior or detail vehicle photo: preserve the photographed cabin/detail as the main subject. Do not turn it into an exterior car photo. Do not place the interior outdoors. Do not widen, crop, zoom, pan, shift seats, remove pillars, remove doors, remove console areas, erase upholstery, or reveal extra windows just to show the requested location. Apply the requested location only where it naturally belongs in the existing frame: through already-visible real windows, windshield, sunroof, mirrors, reflective glass, glossy trim, chrome, physically reflective screens, and ${cabinAmbient} entering the cabin. If little or no exterior view is visible, do not force a visible background; keep the interior composition intact and use the requested location only as subtle ambient cues, color temperature, and faint physically plausible reflections ${interiorAmbientTail}.`,
    "",
    lightingLine,
    "",
    reflectionLine,
    "",
    `White balance: ${lighting.whiteBalance}`,
  ];

  if (!keepSameBackground) {
    const relightBlock = buildExteriorRelightInstruction({
      background: options.background,
      lighting: options.lighting,
      locationLabelText: options.locationLabelText,
    });
    if (relightBlock) {
      parts.push("", relightBlock);
    }
    parts.push("", `Background/location context: ${options.locationSceneText}`);
  }

  parts.push(
    "",
    "Output: one photorealistic image, same aspect ratio as the upload. No text, no watermarks, no UI, no added people, no fake logos, no extra main vehicles, no warped interiors, no changed badges, no changed upholstery, no distorted seats."
  );

  return parts.join("\n");
}

function buildInteriorThroughGlassHorizonLockInstruction(analysis?: PhotoAnalysis | null): string {
  const rollCue = describeInteriorCameraRoll(analysis);
  const rollHint = rollCue
    ? ` Vision notes ${rollCue} on this upload — honor that exact roll.`
    : " Even when tilt is subtle, match the upload's roll; do not 'correct' it to level.";
  return ` Horizon / camera-roll lock (critical): Treat the top edge of the dashboard, the A-pillars, and any visible outside horizon in the upload as one shared tilted reference line. When replacing scenery through the windshield or side glass, the new horizon, street lines, curb lines, building bases, waterline, and tree line MUST follow that SAME tilt as the cabin — not a level horizontal line in the image frame.${rollHint} Do NOT keep a tilted dash/steering wheel while generating a flat level horizon through the glass; that mismatch makes the car look pasted in. Copy the upload's camera roll into the through-glass background.`;
}

function buildInteriorGlassSceneEditContractInstruction(options: {
  background: string;
  lighting?: string | null;
  analysis?: PhotoAnalysis | null;
  locationLabelText: string;
  locationSceneText: string;
  lightingText: string;
  hasBackgroundReference?: boolean;
}) {
  const keepSameBackground = options.background === KEEP_SAME_BACKGROUND_ID;
  const hasBackgroundReference = options.hasBackgroundReference === true && !keepSameBackground;
  const angleDesc = buildAngleDescriptor(options.analysis);
  const lighting = getLightingPresetDescriptor(options.lighting);
  const taskLine = keepSameBackground
    ? "keep the original exterior glimpses through the windows and only adjust ambient color response outside the cabin"
    : hasBackgroundReference
      ? `replace ONLY the real-world scenery visible through the vehicle's transparent side, rear, and windshield glass with ${options.locationLabelText} (use image 2 as the location reference when provided)`
      : `replace ONLY the real-world scenery visible through the vehicle's transparent side, rear, and windshield glass with ${options.locationLabelText}`;

  const framingLine = `Using the uploaded interior/detail vehicle photo as the absolute reference for camera angle, lens perspective, crop, framing, subject scale, cabin layout, and composition, ${taskLine}. Match the original ${angleDesc} pixel-for-pixel — preserve the same interior framing, the same seat-to-dashboard relationship, the same pillar and headliner visibility, and the same glass shapes and positions. The photographed cabin/detail must remain the main subject in the same position and scale; any street, lot, skyline, palms, or sky visible through glass stays secondary. Do not reframe, do not zoom, do not rotate or mirror the cabin, and do not turn the image into an exterior car photo.`;

  const horizonLock = keepSameBackground
    ? ""
    : buildInteriorThroughGlassHorizonLockInstruction(options.analysis);

  const cabinAmbient = getInteriorThroughGlassAmbientWording(options.lighting);
  const reflectionCues = getInteriorReflectionEnvironmentalCues(options.lighting);
  const subjectLock =
    keepSameBackground
      ? ""
      : `Subject lock: preserve the photographed vehicle interior/detail as the main subject. Keep all visible seats, stitching, leather texture, upholstery, dashboard, steering wheel, console, door panels, trim, screens, badges, logos, text, shadows, geometry, colors, and materials unchanged. Do not redesign, remove, distort, replace, blur, mask, stretch, or invent interior parts. The requested location is lower priority than the cabin and may appear only where it naturally would in the existing frame: through windows, windshield, sunroof, mirrors, reflective glass, glossy trim, chrome, screens only when they are physically reflective, and ${cabinAmbient} entering the cabin. Do NOT treat infotainment map or 360-camera imagery as "windows to replace"; keep on-screen UI readable and consistent with the upload unless the user explicitly asked otherwise. Do not float isolated controls in empty space — the cabin must remain fully intact. Do not shrink how much cabin versus glass appears in the frame compared to the upload, do not crop away seats or console areas, and do not reveal new exterior openings just to show more background. If the current crop has limited outside visibility, simplify the location to light/reflection cues instead of changing the interior composition.`;

  const lightingBlock = `Lighting: keep cabin materials, leather grain, stitching detail, shadows, exposure, and highlights anchored to the upload. Adjust only secondary ambient fill and the light admitted through glass so it feels coherent with ${lighting.mood}: ${lighting.environment} Do not invent studio lighting, cinematic grading, artificial rim light, or a new sun direction inside the cabin that contradicts the original shadows on seats and dashboard.

Reflections: update only real environmental reflections on glass, mirrors, glossy trim, chrome, piano black surfaces, and physically reflective screens so they suggest ${options.locationLabelText} together with ${reflectionCues}. Remove reflections from the original location where they conflict, but preserve the original gloss level and specular softness.

White balance: ${lighting.whiteBalance}`;

  const parts = [framingLine, horizonLock, subjectLock, "", lightingBlock].filter((p) => p !== "");
  if (!keepSameBackground) {
    parts.push(
      "",
      `Background (through-glass only): ${options.locationSceneText} Keep this scenery's horizon and vanishing lines rolled to match the cabin tilt from the upload — never flatten to a level horizon while the dash stays tilted.`
    );
  }
  parts.push("", "Output: one photorealistic image, same aspect ratio as the upload. No text, no watermarks, no UI.");
  return parts.join("\n");
}

function buildInteriorMacroSceneEditContractInstruction(options: {
  background: string;
  lighting?: string | null;
  analysis?: PhotoAnalysis | null;
  locationLabelText: string;
  locationSceneText: string;
  lightingText: string;
  hasBackgroundReference?: boolean;
}) {
  const keepSameBackground = options.background === KEEP_SAME_BACKGROUND_ID;
  const lighting = getLightingPresetDescriptor(options.lighting);
  const glass = options.analysis?.sceneAndEditability?.glassExposure ?? "unknown";
  const cabinAmbient = getInteriorThroughGlassAmbientWording(options.lighting);
  const reflectionCues = getInteriorReflectionEnvironmentalCues(options.lighting);
  const taskLine = keepSameBackground
    ? "keep the same tight interior composition and only make subtle ambient color cleanup"
    : `apply a restrained sense of ${options.locationLabelText} only where it can naturally exist in this tight interior/detail frame: small real-glass patches, windshield/window bokeh already visible, mirrors, reflective glass, glossy trim, chrome, physically reflective screens, and ${cabinAmbient} entering the cabin. The requested location is optional and subordinate to the photographed interior. If little or no outside view is visible, do not force a background, do not invent a window, and do not change the crop to expose scenery; keep the original interior composition and add only subtle location-inspired ambient cues and reflections. Do NOT place the interior outdoors, paste scenery onto seats or plastics, or replace the image with a wide exterior establishing shot.`;

  const framingLine = `This is an interior/detail vehicle photo (detected glass exposure: ${glass}). ${taskLine} Use the uploaded image as the absolute reference for camera angle, lens perspective, crop, framing, subject scale, and composition. Lock the original crop, camera distance, seat/stitching placement, stalk and button placement, dashboard geometry, badge placement, trim shape, material breakup, colors, shadows, and upholstery texture pixel-for-pixel. Physical controls, leather, fabric, stitching, badges, and trim stay primary; any scenery through glass or reflected on glossy surfaces stays secondary. Do not widen the field of view, do not reveal more cabin than the upload, do not crop tighter to show more sky or pavement, do not remove or reshape seats/console/door pillars to make room for location cues, do not redesign the interior, and do not generate a full-vehicle exterior listing shot.${
    options.analysis && isInteriorCompositionFragile(options.analysis)
      ? " Keep the exact dash-to-steering geometry and any wide-angle or oblique cabin perspective—do not straighten or recenter the cockpit."
      : ""
  }`;

  const lightingBlock = `Lighting: preserve the upload's cabin lighting character, material response, leather grain, stitching detail, and natural shadows. You may only gently bias ambient mood toward ${lighting.mood}: ${lighting.environment} Do not add studio rim lighting, cinematic HDR, artificial glare, or a second conflicting sun.

Reflections: when reflective cabin surfaces are visible, update only their environmental reflection content to match ${options.locationLabelText} in a subtle, believable way together with ${reflectionCues}. Preserve the original gloss level and specular softness. Do not paint scenery into active screen UI or solid upholstery.

White balance: ${lighting.whiteBalance}`;

  const parts = [framingLine, "", lightingBlock];
  if (!keepSameBackground) parts.push("", `Location flavor (subtle, non-dominant): ${options.locationSceneText}`);
  parts.push("", "Output: one photorealistic image, same aspect ratio as the upload. No text, no watermarks, no UI.");
  return parts.join("\n");
}

function buildTrunkSceneEditContractInstruction(options: {
  background: string;
  lighting?: string | null;
  analysis?: PhotoAnalysis | null;
  locationLabelText: string;
  locationSceneText: string;
  lightingText: string;
  hasBackgroundReference?: boolean;
}) {
  const keepSameBackground = options.background === KEEP_SAME_BACKGROUND_ID;
  const hasBackgroundReference = options.hasBackgroundReference === true && !keepSameBackground;
  const lighting = getLightingPresetDescriptor(options.lighting);
  const taskLine = keepSameBackground
    ? "keep the original scene beyond the trunk opening and only adjust ambient color response"
    : hasBackgroundReference
      ? `replace the environment visible beyond the trunk or liftgate opening with ${options.locationLabelText} (use image 2 as the location reference when provided)`
      : `replace the environment visible beyond the trunk or liftgate opening with ${options.locationLabelText}`;

  const framingLine = `Using the uploaded trunk photo as the absolute reference for camera angle and composition, ${taskLine}. Preserve the trunk opening geometry, cargo floor, inner trim, and liftgate exactly as uploaded. Do not reframe into an exterior hero shot of the whole car.`;

  const subjectLine = keepSameBackground
    ? ""
    : "Subject lock: preserve all trunk/cargo-area surfaces, hinges, trim, and inner lighting from the upload. Replace only the world visible outside the opening.";

  const lightingBlock = `Lighting: keep highlights on inner trim and cargo surfaces consistent with the upload. The exterior scene beyond the opening should read as ${lighting.mood}: ${lighting.environment} White balance: ${lighting.whiteBalance}`;

  const parts: string[] = [framingLine];
  if (subjectLine) parts.push("", subjectLine);
  parts.push("", lightingBlock);
  if (!keepSameBackground) parts.push("", `Background: ${options.locationSceneText}`);
  parts.push("", "Output: one photorealistic image, same aspect ratio as the upload. No text, no watermarks, no UI.");
  return parts.join("\n");
}

/** LCD/cluster pixels must not receive catalog scenery as fake reflections or replacements. */
function buildEmittingDisplayLockInstruction(analysis?: PhotoAnalysis | null): string {
  if (!analysis) return "";
  const detail = getDetailCloseupType(analysis);
  if (detail !== "screen" && analysis.photoType !== "dashboard") return "";
  return " Emitting-display lock: digital instrument cluster and center-screen pixels are emissive LCD/OLED UI, not transparent side glass. Never paint catalog skies, streets, palm trees, or location scenery into those displays as fake reflections or full-screen replacements. Preserve the upload's on-screen UI (maps, camera feeds, PRNDL, widgets); only subtle sharpening, glare control, or white balance on the bezel or glass surface are acceptable—not new scenic imagery inside the active screen area.";
}

function buildSceneEditContractInstruction(options: {
  background: string;
  lighting?: string | null;
  analysis?: PhotoAnalysis | null;
  locationLabelText: string;
  locationSceneText: string;
  lightingText: string;
  hasBackgroundReference?: boolean;
}) {
  if (!options.analysis) {
    return buildAdaptiveSceneEditContractInstruction(options);
  }

  const strategy = resolveEditStrategyForPrompt(options.analysis);
  switch (strategy) {
    case "INTERIOR_GLASS_ENV_SWAP":
      return buildInteriorGlassSceneEditContractInstruction(options);
    case "INTERIOR_CONSTRAINED_AMBIENT":
      return buildInteriorMacroSceneEditContractInstruction(options);
    case "TRUNK_OPENING":
      return buildTrunkSceneEditContractInstruction(options);
    case "EXTERIOR_ENV_SWAP":
    default:
      return buildAdaptiveSceneEditContractInstruction(options);
  }
}

function getCabinLightingPresetNarrative(lightingId: string | null | undefined): string {
  const key = normalizeLightingPresetId(lightingId);
  switch (key) {
    case "keep_same":
      return LIGHTING.keep_same;
    case "daytime":
      return "Bright, even cabin illumination with neutral daylight white balance. Lift shadows gently on upholstery and plastics; keep highlights controlled. No yellow or amber wash.";
    case "dawn":
      return `${LIGHTING.dawn} Keep seat surfaces, dash, and grey/black trim neutral—warmth only where light naturally strikes glossy areas.`;
    case "sunset":
      return "Natural late-day light: allow believable warm highlights on glossy cabin surfaces and edges; keep shadowed plastics and fabric neutral. Avoid a flat orange filter—warmth should read as directional admitted light, not a global color grade.";
    case "golden_hour":
      return "Golden-hour admitted light: warm directional highlights on glossy cabin surfaces; cooler, cleaner shadows. Avoid a single global orange grade—warmth should read as believable low sun through glass, not a filter over the whole cabin.";
    case "studio":
      return "Soft, even wrap light with neutral white balance; smooth speculars on leather, vinyl, and glass; avoid harsh hotspots.";
    case "blue_hour":
      return `${LIGHTING.blue_hour} Apply as cool ambient fill in the cabin; any warmth stays local to small practical lights already visible.`;
    case "night":
      return `${LIGHTING.night} Keep cabin read realistic under low light; control noise; avoid a yellow haze over the entire frame.`;
    default:
      return `Apply ${key.replaceAll("_", " ")} lighting to cabin materials with photographic white balance and believable highlights.`;
  }
}

function buildCabinEmittingDisplayLockInstruction(analysis: PhotoAnalysis): string {
  const detail = getDetailCloseupType(analysis);
  if (detail !== "screen" && analysis.photoType !== "dashboard") return "";
  return "Emitting-display lock: cluster and infotainment pixels stay true to the upload's UI—only subtle exposure, glare, or bezel cleanup; never replace active pixels with unrelated imagery.";
}

function buildInteriorLightingCleanupSessionReferenceInstruction(
  sessionReferenceContext?: SessionReferenceContext | null,
  analysis?: PhotoAnalysis | null
): string {
  if (getDetailCloseupType(analysis)) return "";
  const references = sessionReferenceContext?.selectedReferences ?? [];
  if (!references.length) return "";
  const summary = references
    .map((reference, index) => `Ref ${index + 1}: ${reference.label.toLowerCase()} (${reference.source}).`)
    .join(" ");
  const shotSpecificInstruction =
    analysis?.photoType === "dashboard" || analysis?.photoType === "interior" || analysis?.photoType === "seats"
      ? " For this cabin shot, use those references to preserve dashboard layout, seat shape, door panels, console structure, and trim breaks. Identity only—do not change this upload's framing."
      : analysis?.photoType === "trunk"
        ? " Preserve cargo-area trim and opening geometry consistent with references; identity only."
        : " Preserve visible identity cues from references without changing this upload's framing.";
  return `Attached same-session images show the same vehicle from other angles. ${summary}${shotSpecificInstruction}`;
}

export type InteriorLightingCleanupPromptOptions = {
  analysis: PhotoAnalysis;
  lighting?: string | null;
  lightingText?: string | null;
  retryMode?: boolean;
  retryInstructions?: string[];
  lowInputQuality?: boolean;
  sessionReferenceContext?: SessionReferenceContext | null;
};

/**
 * Standalone prompt for `interior_lighting_cleanup` only: lighting + image cleanup, no catalog or environmental swap language.
 */
export function buildInteriorLightingCleanupOnlyPrompt(options: InteriorLightingCleanupPromptOptions): string {
  const { analysis } = options;
  const lightingText = options.lightingText ?? resolvePromptLightingText(options.lighting);
  const lightingKey = normalizeLightingPresetId(options.lighting);
  const keepSameLighting =
    lightingKey === "keep_same"
      ? "Lighting lock: preserve the upload's white balance, warmth versus coolness, shadow direction on cabin surfaces, and highlight character. Do not grade warmer, cooler, more golden, or more sunset-like than the source unless correcting a clear exposure fault."
      : "";
  const lightingPreset = getCabinLightingPresetNarrative(options.lighting);
  const cleanup =
    "Image cleanup: improve clarity, micro-contrast, and perceived sharpness; reduce mild noise; remove small dust, lint, or sensor spots if present without inventing new texture or panel gaps.";
  const framing =
    "Preserve the exact crop, perspective, scale, and aspect ratio from the upload. The result must stay the same interior/cabin framing—do not widen into a distant listing-style shot dominated by the full vehicle body." +
    (isInteriorCompositionFragile(analysis)
      ? " Keep dutch tilt, wide-angle distortion, open-door asymmetry, and steering-wheel/dash angles exactly as uploaded—do not level or recenter the cabin."
      : "");
  const car = getSafeCarLabel(analysis);
  const vehicleLine = car
    ? `Vehicle lock: keep the same ${car} and all visible interior trim, materials, and controls—no substitute vehicle or simplified stock interior.`
    : "Vehicle lock: keep the same vehicle identity and interior trim as the upload—no substitute vehicle or simplified stock interior.";
  const interiorColor = analysis.interiorColor
    ? `Keep the interior palette exactly as uploaded: ${analysis.interiorColor}.`
    : "";
  const preserveSummary = buildPreserveSummary(analysis);
  const customizations = preserveSummary.length
    ? `Preserve these visible details exactly: ${preserveSummary.join(", ")}.`
    : "";
  const sessionInstruction = buildInteriorLightingCleanupSessionReferenceInstruction(
    options.sessionReferenceContext ?? null,
    analysis
  );
  const displayLock = buildCabinEmittingDisplayLockInstruction(analysis);
  const weakSource = options.lowInputQuality
    ? "Source quality note: prefer conservative exposure and noise handling—do not reframe or invent new cabin geometry to compensate."
    : "";
  const correctionPriorities =
    options.retryInstructions?.length
      ? `Correction priorities: ${options.retryInstructions.map((item) => `${item}`).join(" ")}`
      : "";
  const parts = [
    "Task: professional interior cabin retouch—lighting refinement and image cleanup only.",
    `Lighting preset (${lightingText}): ${lightingPreset}`,
    keepSameLighting,
    cleanup,
    framing,
    vehicleLine,
    interiorColor,
    customizations,
    weakSource,
    sessionInstruction,
    displayLock,
    correctionPriorities,
    "Output: one photorealistic image at the same aspect ratio. No added text or watermarks.",
  ].filter(Boolean);
  return parts.join(" ");
}

function shouldUseInteriorCleanupOnlyPrompt(options: {
  analysis?: PhotoAnalysis | null;
  background?: string | null;
}) {
  if (!options.analysis || deriveEnhanceFrameKind(options.analysis) !== "interior_lighting_cleanup") {
    return false;
  }
  // Fragile fisheye/macro/tight cabin shots must never get location paste through glass.
  if (isInteriorCompositionFragile(options.analysis)) return true;
  const requestedLocation = Boolean(options.background && options.background !== KEEP_SAME_BACKGROUND_ID);
  if (!requestedLocation) return true;
  return getDetailCloseupType(options.analysis) === "screen";
}

export function buildSimpleEnhancePrompt(options: SimpleEnhancePromptOptions) {
  if (options.analysis && shouldUseInteriorCleanupOnlyPrompt(options)) {
    return buildInteriorLightingCleanupOnlyPrompt({
      analysis: options.analysis,
      lighting: options.lighting,
      lightingText: options.lightingText ?? resolvePromptLightingText(options.lighting),
      sessionReferenceContext: options.sessionReferenceContext ?? null,
      retryMode: options.retryMode,
      retryInstructions: options.retryInstructions,
      lowInputQuality: options.lowInputQuality,
    });
  }
  const locationLabelText =
    options.locationLabelText ??
    resolvePromptLocationLabelText(options.background, { backgroundLabel: options.backgroundLabel });
  const locationSceneText =
    options.locationSceneText ??
    resolvePromptLocationSceneText(options.background, {
      backgroundPrompt: options.backgroundPrompt,
      backgroundLabel: options.backgroundLabel,
    });
  const lightingText = options.lightingText ?? resolvePromptLightingText(options.lighting);

  const contract = buildSceneEditContractInstruction({
    background: options.background,
    lighting: options.lighting,
    analysis: options.analysis,
    locationLabelText,
    locationSceneText,
    lightingText,
    hasBackgroundReference: options.hasBackgroundReference,
  });
  const displayLock = buildEmittingDisplayLockInstruction(options.analysis);
  const body = displayLock ? `${contract}${displayLock}` : contract;
  return body;
}

export function buildEnhancePrompt(options: {
  background: string;
  lighting?: string;
  style?: string;
  analysis?: PhotoAnalysis | null;
  sceneAnchor?: SceneAnchor | null;
  sessionReferenceContext?: SessionReferenceContext | null;
  paintReferenceHex?: string | null;
  retryMode?: boolean;
  retryInstructions?: string[];
  locationLabelText?: string | null;
  locationSceneText?: string | null;
  lightingText?: string | null;
  /** When true, strengthen trim refs and framing locks (weak upload lighting / resolution). */
  lowInputQuality?: boolean;
}): string {
  if (options.analysis && shouldUseInteriorCleanupOnlyPrompt(options)) {
    return buildInteriorLightingCleanupOnlyPrompt({
      analysis: options.analysis,
      lighting: options.lighting,
      lightingText: options.lightingText ?? resolvePromptLightingText(options.lighting),
      retryMode: options.retryMode,
      retryInstructions: options.retryInstructions,
      lowInputQuality: options.lowInputQuality,
      sessionReferenceContext: options.sessionReferenceContext ?? null,
    });
  }
  const policy = getTeslaEditPolicy(options.analysis);
  const keepSameBackground = options.background === KEEP_SAME_BACKGROUND_ID;
  const enhanceFrameKind = options.analysis ? deriveEnhanceFrameKind(options.analysis) : null;
  const car = getSafeCarLabel(options.analysis);
  const preserveSummary = buildPreserveSummary(options.analysis);
  const vehicleFingerprintInstruction = buildVehicleFingerprintInstruction(options.analysis);
  const uploadAuthorityInstruction = buildUploadAuthorityInstruction(options.analysis);
  const preserve = car
    ? `TASK: ${keepSameBackground || !policy.allowBackgroundSwap ? "LIGHT CLEANUP" : "BACKGROUND REPLACEMENT + FULL RELIGHT"} ONLY. The car in this photo is a ${car}. Keep this EXACT vehicle—do NOT replace it with a Lucid, Mercedes, BMW, or any other car.${keepSameBackground || !policy.allowBackgroundSwap ? "" : " The vehicle must be relit to match the new environment — same sun direction, matching ground shadow, and reflections of the new scene — so it looks genuinely photographed there, never composited."}`
    : keepSameBackground
      ? "TASK: LIGHT CLEANUP ONLY. Keep the uploaded vehicle, the same location identity, and the same base lighting. Improve the photo quality and remove distractions without reinterpreting the scene."
      : TURO_PRESERVE;
  const locationLabelText =
    options.locationLabelText ?? resolvePromptLocationLabelText(options.background);
  const locationSceneText =
    options.locationSceneText ?? resolvePromptLocationSceneText(options.background);
  const requestedLighting = normalizeLightingPresetId(options.lighting);
  const lightingKey = requestedLighting ?? "keep_same";
  const lighting =
    lightingKey === "keep_same" && !keepSameBackground
      ? LIGHTING_KEEP_SAME_ON_BACKGROUND_SWAP
      : LIGHTING[lightingKey] ?? LIGHTING.keep_same;
  const styleBase = STYLES[options.style ?? "turo"] ?? STYLES.turo;
  const style =
    lightingKey === "sunset"
      ? "Clean, realistic automotive photo. For sunset / late-day light, natural warm sun, sky gradient, and sunlit foliage are correct—keep them directional and photographic. Avoid only heavy global orange or yellow paste that kills neutral detail in shadows and paint."
      : styleBase;
  const lightingText = options.lightingText ?? resolvePromptLightingText(options.lighting);
  const detailType = getDetailCloseupType(options.analysis);
  const editStrategyForPrompt = resolveEditStrategyForPrompt(options.analysis);
  const interiorAmbientLocationCue =
    enhanceFrameKind === "interior_lighting_cleanup" &&
    !keepSameBackground &&
    detailType !== "screen";
  const fullVehicleBackgroundSwap =
    !keepSameBackground &&
    !detailType &&
    editStrategyForPrompt === "EXTERIOR_ENV_SWAP" &&
    options.analysis?.photoType === "exterior" &&
    options.analysis?.cropState === "full_vehicle";
  const backgroundSupportInstruction = buildBackgroundSupportInstruction(options.analysis);
  const sceneEditContractInstruction =
    keepSameBackground || policy.allowBackgroundSwap || interiorAmbientLocationCue
      ? buildSceneEditContractInstruction({
          background: options.background,
          lighting: options.lighting,
          analysis: options.analysis,
          locationLabelText,
          locationSceneText,
          lightingText,
        })
      : "";
  const scopedBackgroundSwapInstruction = buildScopedBackgroundSwapInstruction({
    keepSameBackground,
    analysis: options.analysis,
    backgroundPrompt: locationSceneText,
  });
  const keepSameLightingInstruction =
    lightingKey === "keep_same"
      ? keepSameBackground
        ? " Lighting lock: preserve the uploaded photo's original white balance, warmth-versus-coolness, shadow direction, and highlight character. Do not grade the image warmer, more golden, more sunset-like, or more yellow than the upload, even if other session shots were warmer."
        : " Lighting continuity: keep a similar white balance and warmth-versus-coolness character as the upload, but shadow direction, highlights, and reflections on the vehicle must be rebuilt to match the new scene's light. Do not grade the image warmer, more golden, or more yellow than the requested environment justifies."
      : "";
  const interiorCleanupPolicy = !policy.allowBackgroundSwap
    ? "Keep everything visible inside the vehicle. Only improve lighting, white balance, contrast, sharpness, and subtle cleanup. Ignore every catalog or preset location the user may have chosen—none of them apply when there is no outdoor scene to swap. Do not invent skylines, roads, water, or full exterior car views; do not paste any location scenery onto interior plastics, fabric, armrests, storage bins, or seats."
    : "";
  const policyInstruction = keepSameBackground
    ? [sceneEditContractInstruction, interiorCleanupPolicy].filter(Boolean).join("\n\n")
    : interiorAmbientLocationCue
    ? sceneEditContractInstruction
    : !policy.allowBackgroundSwap
    ? interiorCleanupPolicy
    : scopedBackgroundSwapInstruction
    ? `${sceneEditContractInstruction} ${scopedBackgroundSwapInstruction}`
    : policy.allowBackgroundSwap && policy.fragileVehicleMode
    ? `${sceneEditContractInstruction} Generate a conservative version of this requested location around the uploaded vehicle. Keep the environment believable and location-similar, but weaken the scene edit rather than changing the car.`
    : sceneEditContractInstruction ||
      "Keep the existing background. Only improve lighting, color, sharpness, and cleanup. Do not replace the environment.";
  const customizations = preserveSummary.length
    ? ` Preserve these visible details exactly: ${preserveSummary.join(", ")}.`
    : "";
  const interiorColorInstruction = options.analysis?.interiorColor
    ? ` Keep the interior color exactly as uploaded: ${options.analysis.interiorColor}.`
    : "";
  const basePrompt = detailType
    ? "Professional automotive retouching for an existing close-up. Preserve the exact original crop, camera distance, field of view, subject placement, and negative-space balance. Do not center the vehicle, do not widen the scene, do not turn the detail into a full-car hero shot, and do not reveal bodywork or scenery that was outside the uploaded frame. Keep realistic white balance, sharp focus, and natural camera response."
    : TURO_BASE_PROMPT;
  const finishInstruction = buildVisualPreservationInstruction(options.analysis, options.paintReferenceHex);
  const riskInstruction = buildRiskInstruction(options.analysis, policy.requireStrictQa, options.retryMode);
  const expertPartLockInstruction = buildExpertPartLockInstruction(options.analysis);
  const generationContractInstruction = buildGenerationContractInstruction(options.analysis);
  const shotFamilyContractInstruction = buildShotFamilyContractInstruction(options.analysis);
  const compositionPriorityInstruction = buildCompositionPriorityInstruction(options.analysis);
  const compositionLockInstruction = buildCompositionLockInstruction(options.analysis);
  const strictFramingLockInstruction = buildStrictFramingLockInstruction({
    analysis: options.analysis,
    lowInputQuality: options.lowInputQuality,
  });
  const sceneAnchorInstruction = buildSceneAnchorInstruction(
    options.sceneAnchor,
    options.analysis,
    options.lighting
  );
  const sessionReferenceInstruction = buildSessionReferenceInstruction(
    options.sessionReferenceContext,
    options.analysis
  );
  const photoTypeInstruction =
    detailType
      ? " The uploaded image is a detail-led close-up. Preserve the exact local subject scale, local seams, visible cutoffs, and close camera distance from the upload."
      : options.analysis?.photoType && options.analysis.photoType !== "unknown"
      ? ` The uploaded image is a ${options.analysis.photoType} photo from a ${options.analysis.viewAngle.replaceAll("_", " ")} view.`
      : "";
  const shotTypeInstruction =
    detailType || fullVehicleBackgroundSwap
      ? ""
      : options.analysis?.shotType && options.analysis.shotType !== "unknown"
      ? ` Keep the same framing intent as this shot type: ${options.analysis.shotType.replaceAll("_", " ")}.`
      : "";
  const localCropLockInstruction = detailType
    ? " Preserve the exact local crop from the upload. Never reveal more of the vehicle, wheel arch, doors, bumpers, glass, or background than the source image already showed."
    : "";
  const viewAngleInstruction = buildViewAngleLockInstruction(options.analysis);
  const facingInstruction = buildFacingDirectionLock(options.analysis);
  const shouldUseStrictPrompt = policy.requireStrictQa || policy.preservationRisk !== "low";
  const strictIdentityInstruction = shouldUseStrictPrompt
    ? " Additional identity guardrail: preserve the exact body shape, stance, lights, wheels, trim, glass, badges, logos, emblems, accessories, paint or wrap finish, sheen, texture, and all visible customizations. Preserve the vehicle's exact pose and orientation as uploaded—whether front 3/4, rear 3/4, side, or rear; do not mirror or flip. Keep small brand marks readable and in the same location. If uncertain, make fewer changes. If preserving the requested scene would drift the vehicle, keep the vehicle and weaken the scene edit."
    : "";
  const correctionPriorities =
    options.retryInstructions?.length
      ? ` Correction priorities: ${options.retryInstructions.map((item) => `${item}`).join(" ")}`
      : "";
  const forcedModelYBaseRwdInstruction = buildForcedModelYBaseRwdInstruction(options.analysis);
  const fullVehicleSwapOverride = fullVehicleBackgroundSwap
    ? " Preserve the car's general pose, size, and view angle, but do not treat the uploaded floor, pavement pattern, curb geometry, horizon line, or exact background composition as locked. Rebuild the ground and surroundings naturally for the requested background and lighting."
    : "";
  const interiorShotTypeLock =
    editStrategyForPrompt === "INTERIOR_GLASS_ENV_SWAP" || editStrategyForPrompt === "INTERIOR_CONSTRAINED_AMBIENT"
      ? " Shot-type lock: this job is an interior/cabin edit—the output must remain an interior/cabin view of the same vehicle. Never produce a full-vehicle exterior hero, three-quarter exterior listing shot, or any composition that replaces the cabin with an outdoor car portrait."
      : "";
  const endReminder = car ? ` Reminder: the vehicle is a ${car}. Keep it unchanged.` : "";
  const emittingDisplayLockInstruction = buildEmittingDisplayLockInstruction(options.analysis);
  return `${vehicleFingerprintInstruction} ${preserve} ${uploadAuthorityInstruction} ${backgroundSupportInstruction} ${SAME_CAR_PRIORITY} ${basePrompt} ${lighting} ${keepSameLightingInstruction} ${policyInstruction}${sceneAnchorInstruction}${sessionReferenceInstruction}${forcedModelYBaseRwdInstruction} ${style}${photoTypeInstruction}${shotTypeInstruction}${localCropLockInstruction}${viewAngleInstruction}${facingInstruction}${customizations}${interiorColorInstruction}${finishInstruction}${expertPartLockInstruction}${generationContractInstruction}${shotFamilyContractInstruction}${compositionPriorityInstruction}${compositionLockInstruction}${strictFramingLockInstruction}${emittingDisplayLockInstruction}${interiorShotTypeLock}${fullVehicleSwapOverride}${riskInstruction}${strictIdentityInstruction}${correctionPriorities}${endReminder}`;
}
