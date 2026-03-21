import { NextResponse } from "next/server";
import { validateEnhancedPhoto } from "@/lib/enhance-pipeline";
import { type InputPhotoMeta } from "@/lib/photo-analysis";
import { requireToolApiAccess } from "@/lib/tool-access";
import { createToolRequestId, logToolEvent, toolErrorResponse } from "@/lib/tool-observability";

export async function POST(req: Request) {
  const requestId = createToolRequestId("api_qa_photo");
  try {
    const access = await requireToolApiAccess();
    if (access instanceof NextResponse) return access;
    logToolEvent("api/qa-photo", "request_started", { requestId, userId: access.userId });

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
      return NextResponse.json(
        { error: "originalUrl and enhancedUrl required", code: "input_missing_urls", source: "upload", requestId },
        { status: 400 }
      );
    }

    const result = await validateEnhancedPhoto({
      originalUrl,
      enhancedUrl,
      analysis,
      canonicalAnalysis,
      sceneAnchor,
      background,
      lighting,
      inputMeta,
    });
    return NextResponse.json({
      accepted: result.accepted,
      warning: result.accepted ? null : result.error,
      qa: result.qa,
      outputQuality: result.outputQuality,
      betterThanInput: result.betterThanInput,
      retryInstructions: result.retryInstructions,
      feedbackSummary: result.feedbackSummary,
      cueTuningHints: result.cueTuningHints,
      requestId,
    });
  } catch (err) {
    return toolErrorResponse({
      scope: "api/qa-photo",
      requestId,
      error: err,
      fallbackMessage: "QA failed",
    });
  }
}
