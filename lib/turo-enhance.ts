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

  instruction +=
    " Preserve the original paint or wrap material response exactly, including gloss level, matte level, satin sheen, metallic or pearlescent character, texture, contrast, and how reflections roll across the panels. Do not reinterpret the finish into a different material or a cleaner stock factory look.";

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
  const photoTypeInstruction =
    options.analysis?.photoType && options.analysis.photoType !== "unknown"
      ? ` The uploaded image is a ${options.analysis.photoType} photo from a ${options.analysis.viewAngle.replaceAll("_", " ")} view.`
      : "";
  const retryInstruction = options.retryMode
    ? " Stricter retry: same car above all else. Preserve the exact body shape, stance, lights, wheels, trim, glass, badges, accessories, paint or wrap finish, sheen, texture, and all visible customizations. If uncertain, make fewer changes. If preserving the requested scene would drift the vehicle, keep the vehicle and weaken the scene edit."
    : "";
  const endReminder = car ? ` Reminder: the vehicle is a ${car}. Keep it unchanged.` : "";
  return `${preserve} ${SAME_CAR_PRIORITY} ${TURO_BASE_PROMPT} ${lighting} ${policyInstruction} ${style}${photoTypeInstruction}${customizations}${finishInstruction}${retryInstruction}${endReminder}`;
}
