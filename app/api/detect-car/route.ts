import { NextResponse } from "next/server";
import { fal } from "@fal-ai/client";
import {
  normalizePhotoAnalysis,
  type PhotoAnalysis,
} from "@/lib/photo-analysis";
import { imageUrlToJpegDataUrl } from "@/lib/vision-utils";
import { configureFalServer } from "@/lib/fal-server";
import { requireToolApiAccess } from "@/lib/tool-access";

const VISION_MODEL = "google/gemini-2.5-flash";

function extractJson(output: string) {
  const trimmed = output.trim();
  const fenced = trimmed.match(/```json\s*([\s\S]*?)```/i) ?? trimmed.match(/```\s*([\s\S]*?)```/);
  const candidate = fenced?.[1] ?? trimmed;
  try {
    return JSON.parse(candidate) as unknown;
  } catch {
    const extractString = (key: string) => {
      const match = candidate.match(new RegExp(`"${key}"\\s*:\\s*"([^"]*)"`, "i"));
      return match?.[1] ?? null;
    };
    const extractNumber = (key: string) => {
      const match = candidate.match(new RegExp(`"${key}"\\s*:\\s*(-?\\d+(?:\\.\\d+)?)`, "i"));
      return match ? Number(match[1]) : null;
    };

    return {
      make: extractString("make"),
      model: extractString("model"),
      yearGuess: extractNumber("yearGuess"),
      color: extractString("color"),
      photoType: extractString("photoType"),
      viewAngle: extractString("viewAngle"),
      shotType: extractString("shotType"),
        facingDirection: extractString("facingDirection"),
      editabilityScore: extractNumber("editabilityScore"),
      identityConfidence: extractNumber("identityConfidence"),
      motionState: extractString("motionState"),
      cropState: extractString("cropState"),
      surfaceState: extractString("surfaceState"),
      issues: [],
      riskFlags: [],
      customFeatures: [],
    } as const;
  }
}

async function analyzeImage(imageUrl: string): Promise<PhotoAnalysis> {
  configureFalServer();
  const imageDataUrl = await imageUrlToJpegDataUrl(imageUrl);
  const result = await fal.subscribe("openrouter/router/vision", {
    input: {
      image_urls: [imageDataUrl],
      prompt:
        'Analyze this uploaded vehicle photo and return JSON only with these keys: make, model, yearGuess, color, photoType, viewAngle, shotType, facingDirection, editabilityScore, identityConfidence, motionState, materialProfile, wheelSpec, accessorySummary, vehiclePose, cameraProfile, cropState, surfaceState, reflectionProfile, issues, riskFlags, customFeatures. Identify the actual vehicle make and model as precisely as possible for any brand, not only Tesla. motionState must be parked, moving, rolling_shot, or unknown. cropState must be full_vehicle, tight_crop, partial_cutoff, occluded, or unknown. surfaceState must be dry, wet, rain_spots, dusty, road_spray, or unknown. photoType must be one of exterior, interior, dashboard, trunk, seats, unknown. viewAngle must be one of front, front_three_quarter, side, rear, rear_three_quarter, interior, unknown. shotType must be one of front_3_4, rear_3_4, front, rear, passenger_side, driver_side, view_from_front_door, front_seats, back_seats_from_front_side, dashboard_mid_backseat, dashboard_closeup, trunk, unknown. facingDirection must be left, right, straight, or unknown, where left/right means the front of the vehicle points toward the left or right side of the image. Use shotType to classify exact Turo-style framing whenever possible. If the image is ambiguous, use unknown instead of guessing. Color must be the base visible body color or wrap color only, ignoring sunset cast, skyline reflections, warm highlights, and reflected environment. Never use reflected light tint as the body color; if uncertain, return unknown. Use specific, accurate shade names for all colors (e.g. greens: lime green vs pear green; reds: racing red vs burgundy; blues: navy vs powder blue). For two-tone vehicles, include both colors in color (e.g. "lime green and white two-tone"). Use the specific shade name for the colored part (lime green not green, pear green not green). Preserve model-specific cues like grille shape, headlights, hood lines, fender vents, mirrors, wheels, badges, and body creases in your analysis. When a vehicle has strong front contrast sections, add critical customFeatures with tag "trim" describing them precisely, such as white upper front fascia, white V-shaped front panel, white lower bumper, white honeycomb grille, black beltline, or black A-pillar surround. Mark these as severity critical when they define the look of the car. Use riskFlags for preservation-sensitive cases such as color_sensitive, two_tone_front_split, protect_white_front_panel, preserve_honeycomb_grille, or preserve_exact_shade when applicable. For Cybertruck specifically, do not default to "stainless steel", "unpainted", or bare-metal wording unless that finish is unmistakably visible. If the truck appears matte or satin but still reflects the environment softly, describe that as a matte/satin reflective finish rather than stainless steel. Never call a Cybertruck bronze, copper, gold, amber, or champagne unless the body color itself is unmistakably that tone independent of lighting; warm skyline or sunset reflections do not count. If the truck appears wrapped, matte, satin, glossy, smoked, coated, or otherwise customized, describe the observed finish in materialProfile and keep color to a simple visible body-color name, not a finish diagnosis or reflected warmth. materialProfile, wheelSpec, accessorySummary, vehiclePose, cameraProfile, and reflectionProfile must each be a short single string, never an object or array. issues and riskFlags must be short arrays with at most 4 items each. customFeatures must be an array of objects with only tag, label, severity, confidence. Keep all text concise so the full JSON stays small and never gets truncated. editabilityScore and identityConfidence must be decimals from 0 to 1.',
      system_prompt:
        "You are an automotive image analyst. Reply with valid JSON only. Focus on preserving the uploaded vehicle exactly as shown, including motion vs parked state, body finish, color tone, wheels, trim, accessories, stance, crop, reflections, material response, exact camera/view angle, and small brand identity details like badges, logos, emblems, vents, trim pieces, and seat embroidery when visible. Also classify the most specific Turo shot type you can from the image. Determine facingDirection carefully: left means the front of the vehicle points to the left side of the frame, right means it points to the right side, straight means head-on or nearly head-on. Treat bright or geometric light patterns on dark glossy paint as environmental reflections unless there is clear evidence they are permanent graphics on the vehicle. Never mistake sunset warmth, skyline glow, tree reflections, or warm water/sky reflections for the actual body color. For green paints: distinguish lime green (bright, electric, vivid, ~#81D930) from pear green (muted, dull, yellowish-grey, ~#A2B73C). If the green is bright and vibrant, always report lime green, never pear green. Pay special attention to vehicles with a white upper front panel and a colored lower front section: preserve that front split exactly, and add critical customFeatures plus riskFlags so downstream editing knows those contrasting sections are non-negotiable. If the front has white fascia, white V-panel, white bumper, or white honeycomb mesh, call that out explicitly. For Cybertruck, prefer the observed visible finish over assumptions about factory stainless steel; if a matte, satin, gloss, wrap, coating, or tinted finish is visible, report that instead of calling it unpainted stainless. If the finish looks matte or satin with soft environmental reflections, say that explicitly. If unsure, use unknown instead of guessing.",
      model: VISION_MODEL,
      temperature: 0,
      max_tokens: 900,
    },
  });

  const output = (result.data as { output?: string })?.output ?? "{}";
  return normalizePhotoAnalysis(extractJson(output));
}

export async function POST(req: Request) {
  try {
    const access = await requireToolApiAccess();
    if (access instanceof NextResponse) return access;
    void access;

    if (!process.env.FAL_KEY) {
      return NextResponse.json(
        { error: "FAL_KEY not set" },
        { status: 500 }
      );
    }
    configureFalServer();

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
            facingDirection: "unknown",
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
