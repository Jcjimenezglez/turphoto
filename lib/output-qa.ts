import { fal } from "@fal-ai/client";
import { normalizePhotoQa, type PhotoAnalysis } from "@/lib/photo-analysis";
import { getTeslaEditPolicy } from "@/lib/brand-policies";
import { imageUrlToJpegDataUrl } from "@/lib/vision-utils";

const VISION_MODEL = "google/gemini-2.5-flash";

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
  background: string;
  lighting: string;
}) {
  try {
    const policy = getTeslaEditPolicy(options.analysis);
    const originalDataUrl = await imageUrlToJpegDataUrl(options.originalUrl);
    const enhancedDataUrl = await imageUrlToJpegDataUrl(options.enhancedUrl);
    const preserveSummary = options.analysis?.customFeatures
      .filter((feature) => feature.severity !== "minor")
      .map((feature) => feature.label)
      .join(", ");

    const result = await fal.subscribe("openrouter/router/vision", {
      input: {
        image_urls: [originalDataUrl, enhancedDataUrl],
        prompt:
          `You are comparing two images of the same car. Image 1 is the original upload. Image 2 is the edited output. Return JSON only with keys sameVehicleScore, sameModelScore, sameColorScore, sameCustomizationScore, customizationDiffs, backgroundMatchScore, artifactFlags, decision, reason. The original vehicle should remain the same ${options.analysis?.carLabel ?? "Tesla vehicle"}. Requested background: ${options.background}. Requested lighting: ${options.lighting}. Visible details to preserve: ${preserveSummary || "none listed"}. Use decision pass, pass_with_warning, retry, or fail. Fail if the car changed make/model or if critical visible customizations disappeared or were invented. Retry if the base vehicle is still right but important customizations drifted, the background edit is weak, or output quality is borderline. Pass_with_warning only when minor details drift.`,
        system_prompt:
          `Reply with valid JSON only. Be strict about preserving the uploaded car. The current edit policy is ${policy.mode} and strict QA is ${policy.requireStrictQa ? "enabled" : "disabled"}.`,
        model: VISION_MODEL,
        temperature: 0,
        max_tokens: 320,
      },
    });

    const output = (result.data as { output?: string })?.output ?? "{}";
    return normalizePhotoQa(extractJson(output));
  } catch (err) {
    return normalizePhotoQa({
      sameVehicleScore: 0,
      sameModelScore: 0,
      sameColorScore: 0,
      sameCustomizationScore: 0,
      customizationDiffs: ["QA unavailable"],
      backgroundMatchScore: 0,
      artifactFlags: ["qa_error"],
      decision: "retry",
      reason: err instanceof Error ? err.message : "QA unavailable",
    });
  }
}
