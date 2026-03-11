/**
 * Turo photography rules - from official Turo photographer guidelines.
 * Miami-only backgrounds. Car details: minimal reflections, steering straight.
 */

import { getTeslaEditPolicy } from "@/lib/brand-policies";
import { buildPreserveSummary, type PhotoAnalysis } from "@/lib/photo-analysis";

// Task: BACKGROUND REPLACEMENT ONLY. The car stays exactly as in the photo.
export const TURO_PRESERVE =
  "TASK: Replace ONLY the background. The car in the photo must stay IDENTICAL. Do NOT replace, change, or swap the vehicle. Keep the exact same car—same make, model, body, color. Do not generate a Lucid, Mercedes, or any other brand. Only change the background and environment behind the car.";

// Pro: soft lighting, flat horizon, sharp, no grain
export const TURO_BASE_PROMPT =
  "Professional automotive photography. Vehicle centered, flat horizon, no wide-angle distortion, sharp focus, no grain, consistent color. Minimal reflections. Background free of distractions.";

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
  const photoTypeInstruction =
    options.analysis?.photoType && options.analysis.photoType !== "unknown"
      ? ` The uploaded image is a ${options.analysis.photoType} photo from a ${options.analysis.viewAngle.replaceAll("_", " ")} view.`
      : "";
  const retryInstruction = options.retryMode
    ? " Stricter retry: preserve the exact body shape, lights, wheels, trim, glass, and all visible customizations. If uncertain, make fewer changes."
    : "";
  const endReminder = car ? ` Reminder: the vehicle is a ${car}. Keep it unchanged.` : "";
  return `${preserve} ${TURO_BASE_PROMPT} ${lighting} ${policyInstruction} ${style}${photoTypeInstruction}${customizations}${retryInstruction}${endReminder}`;
}
