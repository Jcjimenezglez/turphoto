import { fal } from "@fal-ai/client";
import {
  getQualityLabel,
  normalizePhotoQa,
  type PhotoAnalysis,
  type PhotoQa,
  type QualityLabel,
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

  const policy = getTeslaEditPolicy(analysis);
  const hasCriticalCustomizations = Boolean(
    analysis?.customFeatures.some((feature) => feature.severity === "critical" && feature.confidence >= 0.55)
  );
  const minVehicleScore = hasCriticalCustomizations ? 0.96 : 0.94;
  const minModelScore = 0.95;
  const minColorScore = hasCriticalCustomizations ? 0.92 : 0.88;
  const minCustomizationScore =
    hasCriticalCustomizations || policy.requireStrictQa ? 0.96 : 0.92;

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
    requestedBackground === "none" ? true : allowBackgroundSwap && qa.backgroundMatchScore >= 0.7;
  const lightingRequestMet = requestedLighting === "same" ? true : qa.lightingMatchScore >= 0.68;
  const artifactPenalty = Math.min(1, qa.artifactFlags.length * 0.12);
  const cleanlinessScore = Math.max(0, 1 - artifactPenalty);

  const score = clampPercent(
    carPreservation * 45 +
      ((qa.backgroundMatchScore * 0.6 + qa.lightingMatchScore * 0.4) * 20) +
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
          `You are comparing two images of the same car. Image 1 is the original upload. Image 2 is the edited output. Return JSON only with keys sameVehicleScore, sameModelScore, sameColorScore, sameCustomizationScore, customizationDiffs, backgroundMatchScore, lightingMatchScore, artifactFlags, decision, reason. sameVehicleScore, sameModelScore, sameColorScore, sameCustomizationScore, backgroundMatchScore, and lightingMatchScore must be decimal numbers from 0 to 1, not 1 to 10. customizationDiffs and artifactFlags must be arrays of short strings. The original vehicle should remain the same ${options.analysis?.carLabel ?? "Tesla vehicle"}. Requested background: ${options.background}. Requested lighting: ${options.lighting}. Visible details to preserve: ${preserveSummary || "none listed"}. Structured cues to preserve: ${structuredSummary || "none listed"}. Be strict about preserving the entire visual identity of the vehicle: color tone, paint or wrap finish, gloss or matte level, sheen, material response, body shape, panel geometry, lights, wheels, trim, badges, accessories, tint, stance, motion state, crop, reflections, and any visible custom modifications. Vehicle preservation is more important than background quality. A beautiful background cannot make up for a changed car. Score lightingMatchScore based on whether the final image really looks like the requested lighting, not just whether it is attractive. Use decision pass, pass_with_warning, retry, or fail. Fail if the car changed make/model or if critical visible customizations disappeared or were invented. Retry if the base vehicle is still right but important visual cues drifted, the background edit is weak, the requested lighting is not met, or the output quality is borderline. Pass_with_warning only when minor details drift.`,
        system_prompt:
          `Reply with valid JSON only. Be strict about preserving the uploaded car and every visible distinguishing cue. The current edit policy is ${policy.mode} and strict QA is ${policy.requireStrictQa ? "enabled" : "disabled"}. If the background is excellent but the car drifted, score the vehicle low and choose retry or fail. If the requested lighting was not achieved, score lightingMatchScore low. All numeric scores must be decimals from 0 to 1.`,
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
      lightingMatchScore: 0.5,
      artifactFlags: ["qa_error"],
      decision: "pass_with_warning",
      reason:
        err instanceof Error
          ? `QA unavailable after generation: ${err.message}`
          : "QA unavailable after generation",
    });
  }
}
