import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { fal } from "@fal-ai/client";
import { normalizePhotoAnalysis, type PhotoAnalysis } from "@/lib/photo-analysis";
import { imageUrlToJpegDataUrl } from "@/lib/vision-utils";

const VISION_MODEL = "google/gemini-2.5-flash";

function extractJson(output: string) {
  const trimmed = output.trim();
  const fenced = trimmed.match(/```json\s*([\s\S]*?)```/i) ?? trimmed.match(/```\s*([\s\S]*?)```/);
  const candidate = fenced?.[1] ?? trimmed;
  return JSON.parse(candidate) as unknown;
}

async function analyzeImage(imageUrl: string): Promise<PhotoAnalysis> {
  const imageDataUrl = await imageUrlToJpegDataUrl(imageUrl);
  const result = await fal.subscribe("openrouter/router/vision", {
    input: {
      image_urls: [imageDataUrl],
      prompt:
        'Analyze this uploaded vehicle photo and return JSON only with these keys: make, model, yearGuess, color, photoType, viewAngle, editabilityScore, identityConfidence, issues, customFeatures. The MVP target is Tesla family only, so be precise between Model 3, Model Y, Model S, Model X, Cybertruck, and Roadster. customFeatures must be an array of objects with tag, label, severity, confidence. Labels should describe the exact visible appearance, not generic categories. Include any distinctive visual cue that should survive editing: wrap or paint treatment, gloss level, matte or satin quality, metallic or pearlescent character, chrome or brushed surfaces, wheel style, tint, badges, accessories, trim pieces, stance, or other custom body details. For example use labels like "satin bronze wrap with soft sheen", "black aftermarket wheels", or "dark front window tint". Use severity critical for visible wrap/body treatment, aftermarket wheels, spoilers, roof rack/box, body kit, badge changes, Cybertruck accessories, or obvious ride-height changes. Use important for tint, chrome delete, caliper color, mirror caps, wheel covers, mud flaps. Use minor for tiny decals or subtle small details. photoType must be one of exterior, interior, dashboard, trunk, seats, unknown. viewAngle must be one of front, front_three_quarter, side, rear, rear_three_quarter, interior, unknown. editabilityScore and identityConfidence must be numbers 0 to 1.',
      system_prompt:
        "You are an automotive image analyst. Reply with valid JSON only. Focus on preserving the uploaded vehicle exactly as shown, including visible host customizations, body finish, color tone, wheels, trim, accessories, stance, and material response. If unsure, use unknown instead of guessing.",
      model: VISION_MODEL,
      temperature: 0,
      max_tokens: 400,
    },
  });

  const output = (result.data as { output?: string })?.output ?? "{}";
  return normalizePhotoAnalysis(extractJson(output));
}

export async function POST(req: Request) {
  try {
    const { userId } = await auth();
    if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    if (!process.env.FAL_KEY) {
      return NextResponse.json(
        { error: "FAL_KEY not set" },
        { status: 500 }
      );
    }

    const { imageUrl, imageUrls } = (await req.json()) as {
      imageUrl?: string;
      imageUrls?: string[];
    };
    const urls = Array.isArray(imageUrls)
      ? imageUrls.filter(Boolean)
      : imageUrl
        ? [imageUrl]
        : [];
    if (!urls.length) {
      return NextResponse.json({ error: "imageUrl or imageUrls required" }, { status: 400 });
    }

    const analyses = await Promise.all(
      urls.map(async (url) => {
        try {
          return await analyzeImage(url);
        } catch {
          return normalizePhotoAnalysis({
            make: null,
            model: "unknown",
            photoType: "unknown",
            viewAngle: "unknown",
            editabilityScore: 0.2,
            identityConfidence: 0.1,
            issues: ["Analysis failed"],
            customFeatures: [],
          });
        }
      })
    );

    return NextResponse.json({ analyses });
  } catch (err) {
    console.error("Detect car error:", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Detection failed" },
      { status: 500 }
    );
  }
}
