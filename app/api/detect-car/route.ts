import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { fal } from "@fal-ai/client";
import {
  normalizePhotoAnalysis,
  type PhotoAnalysis,
} from "@/lib/photo-analysis";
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
        'Analyze this uploaded vehicle photo and return JSON only with these keys: make, model, yearGuess, color, photoType, viewAngle, shotType, editabilityScore, identityConfidence, motionState, materialProfile, wheelSpec, accessorySummary, vehiclePose, cameraProfile, cropState, surfaceState, reflectionProfile, issues, riskFlags, customFeatures. The MVP target is Tesla family only, so be precise between Model 3, Model Y, Model S, Model X, Cybertruck, and Roadster. motionState must be parked, moving, rolling_shot, or unknown. cropState must be full_vehicle, tight_crop, partial_cutoff, occluded, or unknown. surfaceState must be dry, wet, rain_spots, dusty, road_spray, or unknown. photoType must be one of exterior, interior, dashboard, trunk, seats, unknown. viewAngle must be one of front, front_three_quarter, side, rear, rear_three_quarter, interior, unknown. shotType must be one of front_3_4, rear_3_4, front, rear, passenger_side, driver_side, view_from_front_door, front_seats, back_seats_from_front_side, dashboard_mid_backseat, dashboard_closeup, trunk, unknown. Use shotType to classify exact Turo-style framing whenever possible: distinguish driver side vs passenger side, dashboard close-up vs dashboard from mid-backseat, front seats vs back seats, and view from front door. If the image is ambiguous, use unknown instead of guessing. customFeatures must be an array of objects with tag, label, severity, confidence. Preferred tags include body_finish, wheels, aftermarket_wheels, glass, trim, accessories, matte_wrap, gloss_wrap, roof_rack, roof_box, tinted_windows, chrome_delete, spoiler, body_kit, badge_change, logo, emblem, caliper_color, ride_height_change, mud_flaps, mirror_caps, wheel_covers, decal, accessory, unknown. Labels should describe the exact visible appearance, not generic categories. Include any distinctive visual cue that should survive editing: wrap or paint treatment, gloss level, matte or satin quality, metallic or pearlescent character, chrome or brushed surfaces, wheel style, tint, badges, emblems, logos, accessories, trim pieces, stance, or other custom body details. If visible, capture manufacturer emblems, wordmarks, wheel-center logos, steering-wheel logos, trunk badges, grille badges, and seat embroidery with their placement and appearance, such as "front fascia Tesla wordmark badge", "steering-wheel Tesla emblem", or "Porsche crest on headrest". Do not invent logos that are not clearly visible. In reflectionProfile, describe the actual reflection behavior and reflection sources on paint and glass, such as overhead strip lights, skylights, trees, skyline, or garage lighting. Do not mistake reflected light patterns for decals, logos, vinyl graphics, printed art, or body graphics unless they are physically attached to the vehicle. issues and riskFlags must list anything likely to cause a bad first edit, such as strong reflections, wet pavement, wheel cut-off, motion blur, foreground obstruction, low light, hard masking edges, pose drift risk, perspective distortion, or reflected light that could be misread as vehicle graphics. editabilityScore and identityConfidence must be decimals from 0 to 1.',
      system_prompt:
        "You are an automotive image analyst. Reply with valid JSON only. Focus on preserving the uploaded vehicle exactly as shown, including motion vs parked state, body finish, color tone, wheels, trim, accessories, stance, crop, reflections, material response, exact camera/view angle, and small brand identity details like badges, logos, emblems, and seat embroidery when visible. Also classify the most specific Turo shot type you can from the image. Treat bright or geometric light patterns on dark glossy paint as environmental reflections unless there is clear evidence they are permanent graphics on the vehicle. If unsure, use unknown instead of guessing.",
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
            motionState: "unknown",
            cropState: "unknown",
            surfaceState: "unknown",
            issues: ["Analysis failed"],
            riskFlags: ["analysis_failed"],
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
