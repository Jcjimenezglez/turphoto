import { fal } from "@fal-ai/client";
import { normalizePhotoQa, type PhotoAnalysis, type PhotoQa } from "@/lib/photo-analysis";
import { getTeslaEditPolicy } from "@/lib/brand-policies";
import { imageUrlToJpegDataUrl } from "@/lib/vision-utils";

const VISION_MODEL = "google/gemini-2.5-flash";

function mergeReasons(...parts: Array<string | null | undefined>) {
  return parts.map((part) => part?.trim()).filter(Boolean).join(" ");
}

function enforceVehicleFirstQa(qa: PhotoQa, analysis?: PhotoAnalysis | null) {
  const policy = getTeslaEditPolicy(analysis);
  const hasCriticalCustomizations = Boolean(
    analysis?.customFeatures.some((feature) => feature.severity === "critical" && feature.confidence >= 0.55)
  );
  const strictCustomizationThreshold = hasCriticalCustomizations || policy.requireStrictQa ? 0.9 : 0.82;
  const customizationRetryThreshold = hasCriticalCustomizations || policy.requireStrictQa ? 0.96 : 0.9;
  const backgroundIsExcellent = qa.backgroundMatchScore >= 0.85;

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
    const structuredSummary = [
      options.analysis?.materialProfile,
      options.analysis?.wheelSpec,
      options.analysis?.accessorySummary,
      options.analysis?.vehiclePose,
      options.analysis?.cameraProfile,
      options.analysis?.reflectionProfile,
    ]
      .filter(Boolean)
      .join(", ");

    const result = await fal.subscribe("openrouter/router/vision", {
      input: {
        image_urls: [originalDataUrl, enhancedDataUrl],
        prompt:
          `You are comparing two images of the same car. Image 1 is the original upload. Image 2 is the edited output. Return JSON only with keys sameVehicleScore, sameModelScore, sameColorScore, sameCustomizationScore, customizationDiffs, backgroundMatchScore, artifactFlags, decision, reason. sameVehicleScore, sameModelScore, sameColorScore, sameCustomizationScore, and backgroundMatchScore must be decimal numbers from 0 to 1, not 1 to 10. customizationDiffs and artifactFlags must be arrays of short strings. The original vehicle should remain the same ${options.analysis?.carLabel ?? "Tesla vehicle"}. Requested background: ${options.background}. Requested lighting: ${options.lighting}. Visible details to preserve: ${preserveSummary || "none listed"}. Structured cues to preserve: ${structuredSummary || "none listed"}. Be strict about preserving the entire visual identity of the vehicle: color tone, paint or wrap finish, gloss or matte level, sheen, material response, body shape, panel geometry, lights, wheels, trim, badges, accessories, tint, stance, motion state, crop, reflections, and any visible custom modifications. Vehicle preservation is more important than background quality. A beautiful background cannot make up for a changed car. Use decision pass, pass_with_warning, retry, or fail. Fail if the car changed make/model or if critical visible customizations disappeared or were invented. Retry if the base vehicle is still right but important visual cues drifted, the background edit is weak, or the output quality is borderline. Pass_with_warning only when minor details drift.`,
        system_prompt:
          `Reply with valid JSON only. Be strict about preserving the uploaded car and every visible distinguishing cue. The current edit policy is ${policy.mode} and strict QA is ${policy.requireStrictQa ? "enabled" : "disabled"}. If the background is excellent but the car drifted, score the vehicle low and choose retry or fail. All numeric scores must be decimals from 0 to 1.`,
        model: VISION_MODEL,
        temperature: 0,
        max_tokens: 320,
      },
    });

    const output = (result.data as { output?: string })?.output ?? "{}";
    return enforceVehicleFirstQa(normalizePhotoQa(extractJson(output)), options.analysis);
  } catch (err) {
    return normalizePhotoQa({
      sameVehicleScore: 1,
      sameModelScore: 1,
      sameColorScore: 1,
      sameCustomizationScore: 1,
      customizationDiffs: ["QA unavailable"],
      backgroundMatchScore: 0.5,
      artifactFlags: ["qa_error"],
      decision: "pass_with_warning",
      reason:
        err instanceof Error
          ? `QA unavailable after generation: ${err.message}`
          : "QA unavailable after generation",
    });
  }
}
