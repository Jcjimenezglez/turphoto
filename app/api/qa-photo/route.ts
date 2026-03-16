import { NextResponse } from "next/server";
import { validateEnhancedPhoto } from "@/lib/enhance-pipeline";
import { type InputPhotoMeta } from "@/lib/photo-analysis";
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
    if (!result.accepted) {
      return NextResponse.json(
        {
          error: result.error,
          qa: result.qa,
          outputQuality: result.outputQuality,
          betterThanInput: result.betterThanInput,
        },
        { status: 422 }
      );
    }
    return NextResponse.json({
      qa: result.qa,
      outputQuality: result.outputQuality,
      betterThanInput: result.betterThanInput,
    });
  } catch (err) {
    console.error("QA photo error:", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "QA failed" },
      { status: 500 }
    );
  }
}
