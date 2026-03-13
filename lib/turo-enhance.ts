/**
 * Turo photography rules - from official Turo photographer guidelines.
 * Miami-only backgrounds. Car details: minimal reflections, steering straight.
 */

import { getTeslaEditPolicy } from "@/lib/brand-policies";
import {
  buildPreserveSummary,
  getSafeCarLabel,
  type PhotoAnalysis,
  type SceneAnchor,
} from "@/lib/photo-analysis";

const LOCATION_GROUPS = {
  ocean: ["south_beach", "key_biscayne", "virginia_key", "collins_ave", "miami_beach_boardwalk"],
  urban: ["brickell", "design_district", "wynwood", "downtown_miami", "museum_park"],
  nature: ["old_cutler", "virginia_key", "key_biscayne", "old_cutler_tunnel"],
  bridge: ["rickenbacker", "macarthur", "venetian", "rickenbacker_skyline"],
  marina: ["coconut_grove", "bayside", "venetian_waterfront", "coconut_grove_marina"],
} as const;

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
  if (!lightingId) return "sunset";
  if (lightingId === "golden_hour" || lightingId === "blue_hour" || lightingId === "night") {
    return "sunset";
  }
  return lightingId;
}

/** Pick best location per Turo: interiors → studio, exteriors → varied Miami scenes. */
export function pickBestLocation(analysis?: Partial<PhotoAnalysis> | null): string {
  if (!analysis) return "south_beach";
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
    return pickStableOption(LOCATION_GROUPS.bridge, seed, "rickenbacker");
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
    return pickStableOption(LOCATION_GROUPS.nature, seed, "old_cutler");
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
      "south_beach"
    );
  }

  return pickStableOption(
    [...LOCATION_GROUPS.ocean, ...LOCATION_GROUPS.urban, ...LOCATION_GROUPS.nature],
    seed,
    "south_beach"
  );
}

/** Pick best lighting per Turo: varied by scene/material/risk, not always sunset. */
export function pickBestLighting(
  analysis?: Partial<PhotoAnalysis> | null
): string {
  if (!analysis) return "sunset";

  const photoType = (analysis.photoType ?? "").toLowerCase();
  const isInterior = ["interior", "dashboard", "trunk", "seats"].includes(photoType);

  if (isInterior) return "studio";

  if (
    analysis.surfaceState === "wet" ||
    analysis.surfaceState === "rain_spots" ||
    analysis.surfaceState === "road_spray"
  ) {
    return "daytime";
  }

  const seed = buildLocationSeed(analysis);
  const cues = [
    analysis.viewAngle,
    analysis.shotType,
    analysis.color,
    analysis.materialProfile,
    ...(analysis.riskFlags ?? []),
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();

  if (analysis.motionState === "moving" || /city|skyline|urban|downtown/i.test(cues)) {
    return pickStableOption(["daytime", "sunset"], seed, "daytime");
  }

  if (/black|dark|grey|gray|silver|stainless/i.test(cues)) {
    return pickStableOption(["daytime", "sunset"], seed, "daytime");
  }

  return pickStableOption(["sunset", "daytime", "dawn"], seed, "sunset");
}

// Task: BACKGROUND REPLACEMENT ONLY. The car stays exactly as in the photo.
export const TURO_PRESERVE =
  "TASK: Replace ONLY the background. The car in the photo must stay IDENTICAL. Do NOT replace, change, or swap the vehicle. Keep the exact same car—same make, model, body, color. Do not generate a Lucid, Mercedes, or any other brand. Only change the background and environment behind the car.";

export const SAME_CAR_PRIORITY =
  "PRIMARY RULE: SAME CAR ABOVE ALL ELSE. The uploaded vehicle is the anchor of the image and is non-negotiable. Do not redesign, restyle, idealize, clean up into a stock version, or reinterpret any part of the vehicle. Do not polish the paint, flatten gloss, reduce environmental reflections, remove glare patterns that belong to the real finish, or make the vehicle look cleaner or newer than the upload. If any requested background, lighting, or style change would alter the vehicle even slightly, reduce the edit strength and preserve the car instead. It is better to keep more of the original photo than to change the car. Never trade vehicle accuracy for a prettier scene.";

// Pro: soft lighting, flat horizon, sharp, no grain
export const TURO_BASE_PROMPT =
  "Professional automotive photography. Vehicle centered, flat horizon, no wide-angle distortion, sharp focus, no grain, consistent color. Preserve the vehicle's original finish, gloss or matte level, metallic or stainless response, and environmental reflections exactly; only update those reflections as needed to stay physically plausible for the new location and lighting. Background free of distractions.";

// Miami FL - real locations (base + sub-views)
export const BACKGROUNDS: Record<string, string> = {
  none: "Keep the existing background. Only improve: remove noise, sharpen, warm color grading. Do not change the location.",
  south_beach: "South Beach Miami Art Deco, Ocean Drive, pastel historic buildings, palm trees. Iconic Miami.",
  south_beach_ocean_drive: "South Beach Miami, Ocean Drive, Art Deco facades, pastel buildings, palm-lined street.",
  south_beach_beachfront: "South Beach Miami, beachfront, ocean and sand, palm trees, coastal vibe.",
  rickenbacker: "Rickenbacker Causeway Miami, panoramic skyline over water, elevated bridge, Biscayne Bay.",
  rickenbacker_skyline: "Rickenbacker Causeway, Miami skyline from bridge, water below, dramatic urban view.",
  rickenbacker_water: "Rickenbacker area, calm water view, Biscayne Bay, Miami skyline in distance.",
  brickell: "Brickell Miami, modern high-rises, urban skyline. Downtown Miami.",
  brickell_skyline: "Brickell Miami, downtown towers, urban high-rises.",
  brickell_street: "Brickell Miami, street level, modern buildings, urban downtown feel.",
  venetian: "Venetian Causeway Miami, waterfront estates, calm water views.",
  venetian_waterfront: "Venetian Causeway, waterfront estate, calm water, luxury Miami feel.",
  old_cutler: "Old Cutler Road Miami, tunnel of ancient banyan trees, Coral Gables. Scenic nature.",
  old_cutler_tunnel: "Old Cutler Road, tunnel of banyan trees, lush green canopy, Coral Gables.",
  miami_beach: "Miami Beach, palm trees, ocean. Classic tropical Florida.",
  miami_beach_palms: "Miami Beach, palm trees, tropical ocean view.",
  miami_beach_boardwalk: "Miami Beach, boardwalk, palms, ocean, classic Florida coastal.",
  wynwood: "Wynwood Miami, colorful street art mural wall, urban graffiti backdrop. Iconic arts district.",
  wynwood_mural: "Wynwood Miami, bold mural artwork, vibrant painted wall, street art background.",
  key_biscayne: "Key Biscayne Miami, coastal road, palms, ocean view, Crandon Park vibe. Tropical island.",
  key_biscayne_lighthouse: "Key Biscayne, Bill Baggs lighthouse area, ocean, historic tower, coastal road.",
  coconut_grove: "Coconut Grove Miami, marina, sailboats, waterfront, tropical greenery. Laid-back luxury.",
  coconut_grove_marina: "Coconut Grove, marina dock, boats, calm water, yacht club feel.",
  macarthur: "MacArthur Causeway Miami, bridge over water, Miami skyline, Biscayne Bay. Urban causeway.",
  macarthur_skyline: "MacArthur Causeway, panoramic skyline from bridge, water, downtown view.",
  design_district: "Miami Design District, modern architecture, luxury boutiques, clean lines. Contemporary urban.",
  little_havana: "Little Havana Miami, Calle Ocho, colorful Latin culture, palm trees, domino park vibe.",
  bayside: "Bayside Miami, marina, downtown skyline across water, boats. Waterfront marketplace.",
  museum_park: "Museum Park Miami, Pérez Art Museum area, modern waterfront, bay views. Cultural district.",
  brickell_key: "Brickell Key Miami, island, water views, skyline from island, luxury condo backdrop.",
  virginia_key: "Virginia Key Miami, beach road, dunes, ocean, natural coast. Quiet tropical.",
  collins_ave: "Collins Avenue Miami Beach, palm-lined oceanfront boulevard, Art Deco hotels, classic Florida.",
  downtown_miami: "Downtown Miami, government center, city hall area, urban towers. Different from Brickell.",
  studio: "Professional studio white background, clean automotive product shot.",
  studio_white: "Professional studio, white seamless background, clean automotive product shot.",
  studio_grey: "Professional studio, grey seamless background, neutral automotive product shot.",
};

// Lighting presets - pro automotive choices
export const LIGHTING: Record<string, string> = {
  sunset: "Golden hour sunset lighting, warm orange and amber tones, soft long shadows, dramatic sky.",
  daytime: "Bright midday sun, high in the sky, clear daylight, natural shadows underneath the car.",
  golden_hour: "Golden hour warmth, post-sunrise or pre-sunset, soft directional light, flattering on cars.",
  blue_hour: "Blue hour, cool urban twilight, before sunrise or after sunset, serene moody tones.",
  overcast: "Overcast daylight, soft even shadows, minimal harsh contrast, diffused natural light.",
  night: "Night city lighting, urban lights, illuminated buildings, dramatic night automotive shot.",
  dawn: "Dawn lighting, soft morning light, subtle mist or haze, gentle sunrise tones.",
  studio: "Soft even studio lighting, no shadows, professional product shot look.",
};

export const STYLES: Record<string, string> = {
  turo: "Warm vibrant Turo-standard color tone, inviting and professional.",
  natural: "Natural tones, subtle enhancement, realistic look.",
  cinematic: "Cinematic contrast, dramatic lighting, magazine quality.",
  premium: "Luxury premium look, clean polished, high-end automotive.",
};

function buildVisualPreservationInstruction(analysis?: PhotoAnalysis | null) {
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
    instruction += ` Keep the exact visible color and tone: ${analysis.color}.`;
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

  if (analysis.vehiclePose) {
    instruction += ` Preserve the vehicle pose: ${analysis.vehiclePose}.`;
  }

  if (analysis.cameraProfile) {
    instruction += ` Preserve the original camera geometry and lens feel: ${analysis.cameraProfile}.`;
  }

  if (analysis.viewAngle !== "unknown") {
    instruction += ` Keep the exact viewing angle classification: ${analysis.viewAngle.replaceAll("_", " ")}.`;
  }

  if (analysis.facingDirection !== "unknown") {
    instruction += ` Keep the vehicle facing ${analysis.facingDirection} in the frame. Do not mirror, flip, or reverse the car's left-right direction.`;
  }

  if (analysis.cropState !== "unknown") {
    instruction += ` Respect the original crop state: ${analysis.cropState.replaceAll("_", " ")}.`;
  }

  if (analysis.surfaceState !== "unknown") {
    instruction += ` Keep the original surface/weather state: ${analysis.surfaceState.replaceAll("_", " ")}.`;
  }

  if (analysis.reflectionProfile) {
    instruction += ` Preserve the reflection behavior: ${analysis.reflectionProfile}.`;
  }

  instruction +=
    " Preserve the original paint or wrap material response exactly, including gloss level, matte level, satin sheen, metallic or pearlescent character, texture, contrast, and how reflections roll across the panels. Do not reinterpret the finish into a different material or a cleaner stock factory look.";
  instruction +=
    " Do not let warm sunset or skyline reflections turn the body tone into bronze, copper, gold, amber, or champagne if the upload did not already look that way. Do not flatten a matte or satin reflective finish into raw stainless steel or a brighter metallic finish.";
  instruction +=
    " Keep the car's true body proportions, wheel size, width, height, stance, and perspective exactly as uploaded. Do not rotate the vehicle, widen it, narrow it, stretch panels, change the front-to-rear proportion, or convert a front view into a three-quarter or other camera angle.";
  instruction +=
    " Preserve all visible badges, logos, emblems, wheel-center marks, steering-wheel marks, seat embroidery, and trunk or grille wordmarks exactly as photographed. Do not blur them away, simplify them, replace them, move them, or invent cleaner stock versions.";
  instruction +=
    " Treat bright lines, ceiling strips, skylight shapes, trees, and other high-contrast patterns on glossy paint or glass as environmental reflections, not decals, vinyl graphics, text, logos, artwork, or body graphics. If the scene changes, update those reflections so they remain physically plausible reflections of the new environment instead of copying them as painted shapes on the vehicle.";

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

  let instruction =
    " Make the edit conservative and localized around the background only. Preserve the original car pixels, edges, reflections, stance, and visible details whenever possible.";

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
      " The upload contains strong reflected light patterns on the vehicle. Read them as lighting/reflection cues only. Never turn them into paint, decals, trunk graphics, text, or permanent markings on the body, and do not clean them away, de-glare them globally, or flatten the original finish.";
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

  if (analysis?.viewAngle !== "unknown" || analysis?.vehiclePose || analysis?.cameraProfile) {
    instruction +=
      " Lock the original pose and camera viewpoint. Do not change the viewpoint class, rotate the car toward another angle, or alter its perspective to make the composition more dramatic.";
  }

  if (analysis?.facingDirection !== "unknown") {
    instruction += ` Preserve left-right orientation exactly: the vehicle must keep facing ${analysis?.facingDirection}. Never mirror or reverse the car.`;
  }

  if (requireStrictQa && !retryMode) {
    instruction +=
      " This is a high-sensitivity first pass. Apply the same-car-above-all-else discipline now instead of waiting for a retry.";
  }

  return instruction;
}

function buildSceneAnchorInstruction(sceneAnchor?: SceneAnchor | null, analysis?: PhotoAnalysis | null) {
  if (!sceneAnchor || analysis?.photoType !== "exterior") return "";

  const anchorShot =
    sceneAnchor.analysis?.shotType && sceneAnchor.analysis.shotType !== "unknown"
      ? sceneAnchor.analysis.shotType.replaceAll("_", " ")
      : "approved exterior";
  const anchorCar = getSafeCarLabel(sceneAnchor.analysis);

  return ` Match the established session scene from the first approved exterior result as closely as possible. Keep the same location identity as that anchor: same skyline side and building massing, same water-versus-pavement relationship, same foliage type and density, same horizon height, same road or curb character, and the same overall scene placement. Reuse the same requested background preset (${sceneAnchor.background}) and the same lighting preset (${sceneAnchor.lighting}) as the anchor ${anchorShot}.${anchorCar ? ` The anchor scene was established around the same ${anchorCar}.` : ""} Match the anchor's warmth versus coolness, time-of-day color temperature, shadow softness, and highlight behavior. Do not reinterpret this session into a warmer, cooler, or different location variant. Keep the scene consistent while preserving this upload's own camera angle, crop, and vehicle position.`;
}

export function buildEnhancePrompt(options: {
  background: string;
  lighting?: string;
  style?: string;
  analysis?: PhotoAnalysis | null;
  sceneAnchor?: SceneAnchor | null;
  retryMode?: boolean;
}): string {
  const policy = getTeslaEditPolicy(options.analysis);
  const car = getSafeCarLabel(options.analysis);
  const preserveSummary = buildPreserveSummary(options.analysis);
  const preserve = car
    ? `TASK: ${policy.allowBackgroundSwap ? "BACKGROUND REPLACEMENT" : "LIGHT CLEANUP"} ONLY. The car in this photo is a ${car}. Keep this EXACT vehicle—do NOT replace it with a Lucid, Mercedes, BMW, or any other car.`
    : TURO_PRESERVE;
  const bg = BACKGROUNDS[options.background] ?? BACKGROUNDS.miami_beach;
  const style = STYLES[options.style ?? "turo"] ?? STYLES.turo;
  const requestedLighting = normalizeLightingPresetId(options.lighting);
  const lightingKey =
    requestedLighting === "auto" ? pickBestLighting(options.analysis) : requestedLighting ?? "sunset";
  const lighting = LIGHTING[lightingKey] ?? LIGHTING.sunset;
  const policyInstruction = policy.allowBackgroundSwap
    ? bg
    : "Keep the existing background. Only improve lighting, color, sharpness, and cleanup. Do not replace the environment.";
  const customizations = preserveSummary.length
    ? ` Preserve these visible details exactly: ${preserveSummary.join(", ")}.`
    : "";
  const finishInstruction = buildVisualPreservationInstruction(options.analysis);
  const riskInstruction = buildRiskInstruction(options.analysis, policy.requireStrictQa, options.retryMode);
  const sceneAnchorInstruction = buildSceneAnchorInstruction(options.sceneAnchor, options.analysis);
  const photoTypeInstruction =
    options.analysis?.photoType && options.analysis.photoType !== "unknown"
      ? ` The uploaded image is a ${options.analysis.photoType} photo from a ${options.analysis.viewAngle.replaceAll("_", " ")} view.`
      : "";
  const facingInstruction =
    options.analysis?.facingDirection && options.analysis.facingDirection !== "unknown"
      ? ` The front of the vehicle points ${options.analysis.facingDirection} in the frame and must stay that way.`
      : "";
  const shouldUseStrictPrompt = options.retryMode || policy.requireStrictQa || policy.preservationRisk !== "low";
  const retryInstruction = shouldUseStrictPrompt
    ? " Stricter retry: same car above all else. Preserve the exact body shape, stance, lights, wheels, trim, glass, badges, logos, emblems, accessories, paint or wrap finish, sheen, texture, and all visible customizations. Keep small brand marks readable and in the same location. If uncertain, make fewer changes. If preserving the requested scene would drift the vehicle, keep the vehicle and weaken the scene edit."
    : "";
  const endReminder = car ? ` Reminder: the vehicle is a ${car}. Keep it unchanged.` : "";
  return `${preserve} ${SAME_CAR_PRIORITY} ${TURO_BASE_PROMPT} ${lighting} ${policyInstruction}${sceneAnchorInstruction} ${style}${photoTypeInstruction}${facingInstruction}${customizations}${finishInstruction}${riskInstruction}${retryInstruction}${endReminder}`;
}
