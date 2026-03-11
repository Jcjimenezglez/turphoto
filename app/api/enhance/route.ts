import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { fal } from "@fal-ai/client";
import { buildEnhancePrompt } from "@/lib/turo-enhance";
import { getTeslaEditPolicy } from "@/lib/brand-policies";
import {
  deriveInputQualityAssessment,
  normalizePhotoAnalysis,
  type InputPhotoMeta,
  type PhotoAnalysis,
  type PhotoQa,
} from "@/lib/photo-analysis";
import { deriveOutputQualityAssessment, runPhotoQa } from "@/lib/output-qa";

const MODEL = "fal-ai/nano-banana-2/edit";

const ROUTE_BUDGET_MS = 280_000;
const QA_MIN_REMAINING_MS = 25_000;

// fal.ai edits can take well over a minute on 4K generations.
export const maxDuration = 300;

function hasCriticalCustomizations(analysis?: PhotoAnalysis | null) {
  return Boolean(
    analysis?.customFeatures.some((feature) => feature.severity === "critical" && feature.confidence >= 0.55)
  );
}

function getFinalQaBlockReason(qa: PhotoQa, analysis?: PhotoAnalysis | null) {
  if (qa.artifactFlags.includes("qa_skipped_timeout_guard")) return null;

  const criticalCustomizations = hasCriticalCustomizations(analysis);
  const minVehicleScore = criticalCustomizations ? 0.96 : 0.94;
  const minModelScore = 0.95;
  const minColorScore = criticalCustomizations ? 0.92 : 0.88;
  const minCustomizationScore = criticalCustomizations ? 0.96 : 0.92;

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

function getImprovementBlock(options: {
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

/** Upload image to fal storage so fal.ai can reliably access it (avoids external URL fetch issues) */
async function uploadToFalStorage(imageUrl: string): Promise<string> {
  const res = await fetch(imageUrl, {
    headers: { "User-Agent": "TurPhoto/1.0" },
    signal: AbortSignal.timeout(15000),
  });
  if (!res.ok) throw new Error(`Could not fetch image: ${res.status}`);
  const blob = await res.blob();
  const file = new File([blob], "car.jpg", { type: blob.type || "image/jpeg" });
  return await fal.storage.upload(file);
}

export async function POST(req: Request) {
  const requestStartedAt = Date.now();
  try {
    const { userId } = await auth();
    if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    if (!process.env.FAL_KEY) {
      return NextResponse.json(
        { error: "FAL_KEY not set. Add it in your environment." },
        { status: 500 }
      );
    }

    const { imageUrl, background, style, lighting, analysis, inputMeta } = (await req.json()) as {
      imageUrl: string;
      background?: string;
      style?: string;
      lighting?: string;
      analysis?: unknown;
      inputMeta?: InputPhotoMeta;
    };
    if (!imageUrl) {
      return NextResponse.json({ error: "imageUrl required" }, { status: 400 });
    }

    const parsedAnalysis = analysis ? normalizePhotoAnalysis(analysis) : null;
    const editBackground = background ?? "miami_beach";
    const editStyle = style ?? "turo";
    const editLighting = lighting ?? "sunset";
    const policy = getTeslaEditPolicy(parsedAnalysis);
    const inputQuality = deriveInputQualityAssessment(parsedAnalysis, inputMeta);

    // Upload to fal storage first so fal.ai can reliably access the image (Supabase URLs may be blocked)
    const falImageUrl = await uploadToFalStorage(imageUrl);

    const runEdit = async (retryMode = false) => {
      const prompt = buildEnhancePrompt({
        background: editBackground,
        style: editStyle,
        lighting: editLighting,
        analysis: parsedAnalysis,
        retryMode,
      });

      const result = await fal.subscribe(MODEL, {
        input: {
          image_urls: [falImageUrl],
          prompt,
          resolution: "4K",
          aspect_ratio: "3:2",
        },
      });

      const images = (result.data as { images?: { url: string }[] })?.images;
      const url = images?.[0]?.url;
      if (!url) throw new Error("No image generated");

      const elapsedMs = Date.now() - requestStartedAt;
      const remainingBudgetMs = ROUTE_BUDGET_MS - elapsedMs;
      if (remainingBudgetMs < QA_MIN_REMAINING_MS) {
        return {
          url,
          qa: {
            sameVehicleScore: 1,
            sameModelScore: 1,
            sameColorScore: 1,
            sameCustomizationScore: 1,
            customizationDiffs: ["QA skipped to avoid request timeout"],
            backgroundMatchScore: 0.5,
            lightingMatchScore: 0.5,
            artifactFlags: ["qa_skipped_timeout_guard"],
            decision: "pass_with_warning" as const,
            reason: "Image generated successfully. QA skipped because processing took too long.",
          },
        };
      }

      const qa = await runPhotoQa({
        originalUrl: imageUrl,
        enhancedUrl: url,
        analysis: parsedAnalysis,
        background: policy.allowBackgroundSwap ? editBackground : "none",
        lighting: editLighting,
      });

      return { url, qa };
    };

    const output = await runEdit(false);
    const outputQuality = deriveOutputQualityAssessment({
      qa: output.qa,
      requestedBackground: editBackground,
      requestedLighting: editLighting,
      allowBackgroundSwap: policy.allowBackgroundSwap,
    });

    if (output.qa.decision === "fail") {
      return NextResponse.json(
        {
          error: output.qa.reason,
          qa: output.qa,
          url: output.url,
          policy,
          inputQuality,
          outputQuality,
          betterThanInput: outputQuality.score > inputQuality.score,
        },
        { status: 422 }
      );
    }

    const finalQaBlockReason = getFinalQaBlockReason(output.qa, parsedAnalysis);
    if (finalQaBlockReason && output.qa.decision !== "retry") {
      return NextResponse.json(
        {
          error: `${output.qa.reason} ${finalQaBlockReason}`.trim(),
          qa: output.qa,
          url: output.url,
          policy,
          inputQuality,
          outputQuality,
          betterThanInput: outputQuality.score > inputQuality.score,
        },
        { status: 422 }
      );
    }

    const improvementBlock = getImprovementBlock({
      inputScore: inputQuality.score,
      outputScore: outputQuality.score,
      inputIsStrong: inputQuality.isStrong,
      skipComparison:
        output.qa.artifactFlags.includes("qa_skipped_timeout_guard") ||
        output.qa.artifactFlags.includes("qa_error"),
    });
    if (improvementBlock) {
      return NextResponse.json(
        {
          error: improvementBlock,
          qa: output.qa,
          url: output.url,
          policy,
          inputQuality,
          outputQuality,
          betterThanInput: false,
        },
        { status: 422 }
      );
    }

    return NextResponse.json({
      url: output.url,
      qa: output.qa,
      policy,
      inputQuality,
      outputQuality,
      betterThanInput: true,
    });
  } catch (err) {
    console.error("Enhance error:", err);

    let message = "Failed to enhance image";
    if (err instanceof Error) {
      message = err.message;
      // User-friendly messages for common fal errors
      if (message.includes("401") || message.includes("Unauthorized"))
        message = "FAL_KEY invalid or missing. Check your fal.ai API key.";
      if (message.includes("402") || message.includes("payment"))
        message = "fal.ai quota or payment issue. Check your fal.ai account.";
      if (message.includes("fetch") || message.includes("ENOTFOUND") || message.includes("ECONNREFUSED"))
        message = "Could not reach fal.ai. Check your connection.";
      if (message.includes("image") && message.toLowerCase().includes("url"))
        message = "fal.ai could not fetch the image. Try a different photo.";
      if (message.toLowerCase().includes("downstream service error"))
        message = "fal.ai provider error while generating the image. Wait a moment and retry this photo.";
      if (message.toLowerCase().includes("internal server error"))
        message = "The generation provider returned an internal error. Retry this photo.";
    }

    return NextResponse.json({ error: message }, { status: 500 });
  }
}
