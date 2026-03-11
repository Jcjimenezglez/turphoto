import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { runPhotoQa } from "@/lib/output-qa";
import { normalizePhotoAnalysis } from "@/lib/photo-analysis";

export async function POST(req: Request) {
  try {
    const { userId } = await auth();
    if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { originalUrl, enhancedUrl, analysis, background, lighting } = (await req.json()) as {
      originalUrl?: string;
      enhancedUrl?: string;
      analysis?: unknown;
      background?: string;
      lighting?: string;
    };

    if (!originalUrl || !enhancedUrl) {
      return NextResponse.json({ error: "originalUrl and enhancedUrl required" }, { status: 400 });
    }

    const qa = await runPhotoQa({
      originalUrl,
      enhancedUrl,
      analysis: analysis ? normalizePhotoAnalysis(analysis) : null,
      background: background ?? "miami_beach",
      lighting: lighting ?? "sunset",
    });

    return NextResponse.json({ qa });
  } catch (err) {
    console.error("QA photo error:", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "QA failed" },
      { status: 500 }
    );
  }
}
