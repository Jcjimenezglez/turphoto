/**
 * Turo photography rules - from official Turo photographer guidelines.
 * Miami-only backgrounds. Car details: minimal reflections, steering straight.
 */

import { getTeslaEditPolicy } from "@/lib/brand-policies";
import { buildPreserveSummary, type PhotoAnalysis } from "@/lib/photo-analysis";

// Task: BACKGROUND REPLACEMENT ONLY. The car stays exactly as in the photo.
export const TURO_PRESERVE =
  "TASK: Replace ONLY the background. The car in the photo must stay IDENTICAL. Do NOT replace, change, or swap the vehicle. Keep the exact same car—same make, model, body, color. Do not generate a Lucid, Mercedes, or any other brand. Only change the background and environment behind the car.";

export const SAME_CAR_PRIORITY =
  "PRIMARY RULE: SAME CAR ABOVE ALL ELSE. The uploaded vehicle is the anchor of the image and is non-negotiable. Do not redesign, restyle, idealize, clean up into a stock version, or reinterpret any part of the vehicle. If any requested background, lighting, or style change would alter the vehicle even slightly, reduce the edit strength and preserve the car instead. It is better to keep more of the original photo than to change the car. Never trade vehicle accuracy for a prettier scene.";

// Pro: soft lighting, flat horizon, sharp, no grain
export const TURO_BASE_PROMPT =
  "Professional automotive photography. Vehicle centered, flat horizon, no wide-angle distortion, sharp focus, no grain, consistent color. Controlled reflections that match the original vehicle finish. Background free of distractions.";

// Miami FL - real locations
export const BACKGROUNDS: Record<string, string> = {
  none: "Keep the existing background. Only improve: remove noise, sharpen, warm color grading. Do not change the location.",
  south_beach: "South Beach Miami Art Deco, Ocean Drive, pastel historic buildings, palm trees. Iconic Miami.",
  rickenbacker: "Rickenbacker Causeway Miami, panoramic skyline over water, elevated bridge, Biscayne Bay.",
  brickell: "Brickell Miami, modern high-rises, urban skyline, blue hour. Downtown Miami.",
  venetian: "Venetian Causeway Miami, waterfront estates, calm water views.",
  old_cutler: "Old Cutler Road Miami, tunnel of ancient banyan trees, Coral Gables. Scenic nature.",
  miami_beach: "Miami Beach, palm trees, ocean, golden hour sunset. Classic tropical Florida.",
  studio: "Professional studio white background, clean automotive product shot.",
};

// Lighting presets - what a pro would choose
export const LIGHTING: Record<string, string> = {
  sunset: "Golden hour sunset lighting, warm orange and amber tones, soft long shadows, dramatic sky.",
  daytime: "Bright soft daylight, mild overcast feel, even exposure, no harsh shadows.",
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
    " Preserve the vehicle's exact visual identity from the upload: body shape, stance, panel proportions, lights, wheels, trim, glass, badges, accessories, and all visible customizations.";

  if (analysis.color) {
    instruction += ` Keep the exact visible color and tone: ${analysis.color}.`;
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

  if (analysis.vehiclePose) {
    instruction += ` Preserve the vehicle pose: ${analysis.vehiclePose}.`;
  }

  if (analysis.cameraProfile) {
    instruction += ` Preserve the original camera geometry and lens feel: ${analysis.cameraProfile}.`;
  }

  if (analysis.viewAngle !== "unknown") {
    instruction += ` Keep the exact viewing angle classification: ${analysis.viewAngle.replaceAll("_", " ")}.`;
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
    " Keep the car's true body proportions, wheel size, width, height, stance, and perspective exactly as uploaded. Do not rotate the vehicle, widen it, narrow it, stretch panels, change the front-to-rear proportion, or convert a front view into a three-quarter or other camera angle.";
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
      " The upload contains strong reflected light patterns on the vehicle. Read them as lighting/reflection cues only. Never turn them into paint, decals, trunk graphics, text, or permanent markings on the body.";
  }

  if (analysis?.viewAngle !== "unknown" || analysis?.vehiclePose || analysis?.cameraProfile) {
    instruction +=
      " Lock the original pose and camera viewpoint. Do not change the viewpoint class, rotate the car toward another angle, or alter its perspective to make the composition more dramatic.";
  }

  if (requireStrictQa && !retryMode) {
    instruction +=
      " This is a high-sensitivity first pass. Apply the same-car-above-all-else discipline now instead of waiting for a retry.";
  }

  return instruction;
}

export function buildEnhancePrompt(options: {
  background: string;
  style: string;
  lighting?: string;
  analysis?: PhotoAnalysis | null;
  retryMode?: boolean;
}): string {
  const policy = getTeslaEditPolicy(options.analysis);
  const car = options.analysis?.carLabel?.trim();
  const preserveSummary = buildPreserveSummary(options.analysis);
  const preserve = car
    ? `TASK: ${policy.allowBackgroundSwap ? "BACKGROUND REPLACEMENT" : "LIGHT CLEANUP"} ONLY. The car in this photo is a ${car}. Keep this EXACT vehicle—do NOT replace it with a Lucid, Mercedes, BMW, or any other car.`
    : TURO_PRESERVE;
  const bg = BACKGROUNDS[options.background] ?? BACKGROUNDS.miami_beach;
  const style = STYLES[options.style] ?? STYLES.turo;
  const lighting = options.lighting ? LIGHTING[options.lighting] ?? LIGHTING.sunset : LIGHTING.sunset;
  const policyInstruction = policy.allowBackgroundSwap
    ? bg
    : "Keep the existing background. Only improve lighting, color, sharpness, and cleanup. Do not replace the environment.";
  const customizations = preserveSummary.length
    ? ` Preserve these visible details exactly: ${preserveSummary.join(", ")}.`
    : "";
  const finishInstruction = buildVisualPreservationInstruction(options.analysis);
  const riskInstruction = buildRiskInstruction(options.analysis, policy.requireStrictQa, options.retryMode);
  const photoTypeInstruction =
    options.analysis?.photoType && options.analysis.photoType !== "unknown"
      ? ` The uploaded image is a ${options.analysis.photoType} photo from a ${options.analysis.viewAngle.replaceAll("_", " ")} view.`
      : "";
  const shouldUseStrictPrompt = options.retryMode || policy.requireStrictQa || policy.preservationRisk !== "low";
  const retryInstruction = shouldUseStrictPrompt
    ? " Stricter retry: same car above all else. Preserve the exact body shape, stance, lights, wheels, trim, glass, badges, accessories, paint or wrap finish, sheen, texture, and all visible customizations. If uncertain, make fewer changes. If preserving the requested scene would drift the vehicle, keep the vehicle and weaken the scene edit."
    : "";
  const endReminder = car ? ` Reminder: the vehicle is a ${car}. Keep it unchanged.` : "";
  return `${preserve} ${SAME_CAR_PRIORITY} ${TURO_BASE_PROMPT} ${lighting} ${policyInstruction} ${style}${photoTypeInstruction}${customizations}${finishInstruction}${riskInstruction}${retryInstruction}${endReminder}`;
}
