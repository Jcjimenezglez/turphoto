import { NextResponse } from "next/server";
import {
  deriveOutputQualityAssessment,
  getFinalQaBlockReason,
  getImprovementBlock,
  runPhotoQa,
} from "@/lib/output-qa";
import { normalizeLightingPresetId } from "@/lib/turo-enhance";
import {
  deriveInputQualityAssessment,
  mergePhotoWithCanonicalAnalysis,
  normalizePhotoAnalysis,
  normalizeSceneAnchor,
  type InputPhotoMeta,
} from "@/lib/photo-analysis";
import { getTeslaEditPolicy } from "@/lib/brand-policies";
import { requireToolApiAccess } from "@/lib/tool-access";

export async function POST(req: Request) {
  try {
    const access = await requireToolApiAccess();
    if (access instanceof NextResponse) return access;
    void access;

    const { originalUrl, enhancedUrl, analysis, canonicalAnalysis, sceneAnchor, background, lighting, inputMeta } = (await req.json()) as {
      originalUrl?: string;
      enhancedUrl?: string;
      analysis?: unknown;
      canonicalAnalysis?: unknown;
      sceneAnchor?: unknown;
      background?: string;
      lighting?: string;
      inputMeta?: InputPhotoMeta;
    };

    if (!originalUrl || !enhancedUrl) {
      return NextResponse.json({ error: "originalUrl and enhancedUrl required" }, { status: 400 });
    }

    const parsedAnalysis = analysis ? normalizePhotoAnalysis(analysis) : null;
    const parsedCanonicalAnalysis = canonicalAnalysis ? normalizePhotoAnalysis(canonicalAnalysis) : null;
    const mergedAnalysis = mergePhotoWithCanonicalAnalysis(parsedAnalysis, parsedCanonicalAnalysis);
    const parsedSceneAnchor = normalizeSceneAnchor(sceneAnchor);
    const policy = getTeslaEditPolicy(mergedAnalysis);
    const inputQuality = deriveInputQualityAssessment(mergedAnalysis, inputMeta);
    const normalizedLighting = normalizeLightingPresetId(lighting ?? "sunset");
    const qa = await runPhotoQa({
      originalUrl,
      enhancedUrl,
      analysis: parsedAnalysis,
      canonicalAnalysis: parsedCanonicalAnalysis,
      background: policy.allowBackgroundSwap ? (background ?? "miami_beach") : "none",
      lighting: normalizedLighting,
      sceneAnchor: parsedSceneAnchor,
    });
    const outputQuality = deriveOutputQualityAssessment({
      qa,
      requestedBackground: background ?? "miami_beach",
      requestedLighting: normalizedLighting,
      allowBackgroundSwap: policy.allowBackgroundSwap,
    });
    const betterThanInput = outputQuality.score > inputQuality.score;
    const finalQaBlockReason = getFinalQaBlockReason({ qa, analysis: mergedAnalysis });

    if (qa.decision === "fail" || qa.decision === "retry" || Boolean(finalQaBlockReason)) {
      return NextResponse.json(
        {
          error: `${qa.reason}${finalQaBlockReason ? ` ${finalQaBlockReason}` : ""}`.trim(),
          qa,
          outputQuality,
          betterThanInput,
        },
        { status: 422 }
      );
    }

    const improvementBlock = getImprovementBlock({
      inputScore: inputQuality.score,
      outputScore: outputQuality.score,
      inputIsStrong: inputQuality.isStrong,
      skipComparison: qa.artifactFlags.includes("qa_error"),
    });
    if (improvementBlock) {
      return NextResponse.json(
        {
          error: improvementBlock,
          qa,
          outputQuality,
          betterThanInput: false,
        },
        { status: 422 }
      );
    }

    return NextResponse.json({ qa, outputQuality, betterThanInput });
  } catch (err) {
    console.error("QA photo error:", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "QA failed" },
      { status: 500 }
    );
  }
}
