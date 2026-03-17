import { NextResponse } from "next/server";
import { fal } from "@fal-ai/client";
import {
  normalizePhotoAnalysis,
  type PhotoAnalysis,
} from "@/lib/photo-analysis";
import { scoreTeslaIdentityFromObservedFacts } from "@/lib/tesla-cue-library";
import { imageUrlToJpegDataUrl } from "@/lib/vision-utils";
import { configureFalServer } from "@/lib/fal-server";
import { requireToolApiAccess } from "@/lib/tool-access";

const VISION_MODEL = "google/gemini-2.5-flash";

function shouldForceTeslaConfirmation(
  analysis: PhotoAnalysis,
  scored: ReturnType<typeof scoreTeslaIdentityFromObservedFacts>
) {
  if (analysis.brandFamily === "tesla") return false;
  const top = scored.candidates[0] ?? null;
  const second = scored.candidates[1] ?? null;
  if (!top) return false;

  const scoreDelta = top.score - (second?.score ?? 0);
  const hasStrongCueEvidence = top.positiveEvidence.some((evidence) =>
    /refresh_|pre_refresh_|highland_|rear_screen|door_panels|headlights|fascia|dashboard|console/i.test(
      evidence
    )
  );

  return top.score >= 0.68 && (scoreDelta >= 0.06 || hasStrongCueEvidence);
}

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
        'Analyze this uploaded vehicle photo and return JSON only. Use this top-level shape: {"make":string|null,"model":string|null,"yearGuess":number|null,"color":string|null,"materialProfile":string|null,"wheelSpec":string|null,"accessorySummary":string|null,"vehiclePose":string|null,"cameraProfile":string|null,"customFeatures":[...],"observedFacts":{"vehicleAreaVisibility":{"front":0-1,"rear":0-1,"driverSide":0-1,"passengerSide":0-1,"dashboard":0-1,"rearCabin":0-1,"wheelFront":0-1,"wheelRear":0-1},"exterior":{"frontHeadlightShape":{"value":string|boolean|null,"confidence":0-1},"taillightSignature":{"value":string|boolean|null,"confidence":0-1},"frontFasciaContour":{"value":string|boolean|null,"confidence":0-1},"bodySurfacingProfile":{"value":string|boolean|null,"confidence":0-1},"glasshouseShape":{"value":string|boolean|null,"confidence":0-1},"mirrorCapColor":{"value":string|boolean|null,"confidence":0-1},"mirrorCapFinish":{"value":string|boolean|null,"confidence":0-1},"windowTrimFinish":{"value":string|boolean|null,"confidence":0-1},"badgeAndEmblemLayout":{"value":string|boolean|null,"confidence":0-1}},"wheelAndTire":{"wheelDesign":{"value":string|boolean|null,"confidence":0-1},"wheelCoverType":{"value":string|boolean|null,"confidence":0-1},"wheelFinish":{"value":string|boolean|null,"confidence":0-1},"tireBrandVisible":{"value":string|boolean|null,"confidence":0-1},"tireModelVisible":{"value":string|boolean|null,"confidence":0-1},"tireSizeVisible":{"value":string|boolean|null,"confidence":0-1}},"interior":{"dashboardLayout":{"value":string|boolean|null,"confidence":0-1},"doorPanelGeneration":{"value":string|boolean|null,"confidence":0-1},"rearScreenPresent":{"value":string|boolean|null,"confidence":0-1},"rearVentsOnly":{"value":string|boolean|null,"confidence":0-1},"seatPattern":{"value":string|boolean|null,"confidence":0-1},"consoleGeneration":{"value":string|boolean|null,"confidence":0-1}}},"identityHypotheses":[{"brand":string|null,"modelFamily":string|null,"generationCode":string|null,"exactYear":number|null,"yearRange":[startYear,endYear]|null,"trim":string|null,"score":0-1,"positiveEvidence":[string],"negativeEvidence":[string]}],"sceneAndEditability":{"photoType":"exterior|interior|dashboard|trunk|seats|unknown","viewAngle":"front|front_three_quarter|side|rear|rear_three_quarter|interior|unknown","shotType":"front_3_4|rear_3_4|front|rear|passenger_side|driver_side|view_from_front_door|front_seats|back_seats_from_front_side|dashboard_mid_backseat|dashboard_closeup|trunk|unknown","facingDirection":"left|right|straight|unknown","editabilityScore":0-1,"motionState":"parked|moving|rolling_shot|unknown","cropState":"full_vehicle|tight_crop|partial_cutoff|occluded|unknown","surfaceState":"dry|wet|rain_spots|dusty|road_spray|unknown","reflectionProfile":string|null,"issues":[string],"riskFlags":[string]}}. Prioritize observed facts over guessed year. If the exact year is not visually provable, leave exactYear null and use yearRange or generationCode instead of guessing. Never infer a cue from a part that is not actually visible. If the photo is exterior-only, keep interior cues unknown or null with low confidence. If the photo is interior-only or dashboard-only, keep exterior front-end cues unknown or null with low confidence. If visibility for a region is below 0.45, prefer unknown rather than a forced guess. For Tesla, use a strict cue taxonomy. Prefer frontHeadlightShape values like slim_sharp, wide_soft, narrow_tapered, broad_rounded. Prefer frontFasciaContour values like refresh_smooth_minimal, pre_refresh_sculpted, highland_clean, pre_highland. doorPanelGeneration should prefer refresh, pre_refresh, highland, pre_highland, or unknown. rearScreenPresent and rearVentsOnly should be explicit booleans only when the rear cabin is clearly visible. Only set rearScreenPresent=true when you can genuinely see a dedicated rear passenger display mounted on the back of the front center console between the two front seats, typically above the lower vents. Only set rearVentsOnly=true when that same rear-console area is clearly visible as vents-only with no screen. For Model Y specifically: 2025+ refresh usually has slimmer sharper headlights, refresh fascia language, rear screen, and refresh door-panel cues. 2023-2024 pre-refresh usually has wider softer headlights, older fascia language, no rear screen, and vents-only rear-cabin cues. Treat rearScreenPresent=true as a decisive refresh-family cue when genuinely visible. Treat rearVentsOnly=true with no rear screen as a decisive pre-refresh cue when genuinely visible. If you see rearScreenPresent=true or clear refresh headlight/fascia cues, do not collapse the result to 2023/2024. For Model 3 specifically: Highland should prefer slimmer headlights plus Highland dashboard/console cues; pre-Highland should prefer wider headlights plus pre-Highland dashboard/console cues. Treat Highland dashboard/console cues as decisive when clearly visible. Use unknown instead of inventing. Color must be the base visible body color or wrap color only, ignoring reflections and warm sunset cast. customFeatures must stay concise and preserve badges, emblems, trim, accessories, rear-screen housing cues, and body-finish cues.',
      system_prompt:
        "You are an automotive image analyst. Reply with valid JSON only. Treat this as forensic visual analysis. First record visible facts by part, then infer identity. Never collapse a Tesla refresh car into an older common year just because it is more common. If a part is not visible, set its value to unknown or null with low confidence. Do not transfer confidence from one visible area to a hidden area. For Tesla, distinguish pre-refresh vs refresh generations using visible cues only. Model Y refresh detection must heavily respect slim headlights, refresh fascia language, rear screen presence, and refresh door-panel cues. Model Y pre-refresh detection must heavily respect wider headlights, older fascia language, vents-only rear cabin, and pre-refresh door panels. Rear-screen presence means a real rear passenger display on the back of the front center console between the front seats, not the front touchscreen seen from behind. Model 3 Highland detection must heavily respect slim headlights plus Highland dashboard or console cues. Single decisive cues are better than broad year guesses. If both exterior and interior refresh cues agree, strongly favor the refresh family over older common years. Keep text concise so JSON is not truncated.",
      model: VISION_MODEL,
      temperature: 0,
      max_tokens: 1400,
    },
  });

  const output = (result.data as { output?: string })?.output ?? "{}";
  const parsed = extractJson(output);
  const parsedRecord =
    parsed && typeof parsed === "object" ? (parsed as Record<string, unknown>) : {};
  const normalized = normalizePhotoAnalysis(parsed);

  const scored = scoreTeslaIdentityFromObservedFacts({
    observedFacts: normalized.observedFacts,
    modelHint: normalized.model,
    yearHint: normalized.yearGuess,
  });

  if (normalized.brandFamily !== "tesla") {
    if (!shouldForceTeslaConfirmation(normalized, scored)) {
      return normalized;
    }

    const forcedTesla = scored.candidates[0] ?? null;
    if (!forcedTesla) {
      return normalized;
    }

    return normalizePhotoAnalysis({
      ...parsedRecord,
      ...normalized,
      make: "Tesla",
      model: forcedTesla.modelFamily ?? normalized.model,
      identityHypotheses: [...scored.candidates, ...normalized.identityHypotheses],
      resolvedIdentity: {
        brand: "tesla",
        modelFamily: forcedTesla.modelFamily,
        generationCode: forcedTesla.generationCode,
        exactYear: null,
        yearRange: forcedTesla.yearRange,
        trimCandidates: forcedTesla.trim ? [forcedTesla.trim] : [],
        identityConfidence: Math.min(0.76, forcedTesla.score),
        exactYearConfidence: 0,
        needsUserConfirmation: true,
        resolutionMode: forcedTesla.yearRange ? "year_range" : "generation_only",
        why: [...forcedTesla.positiveEvidence.slice(0, 5), "cross_brand_tesla_cue_conflict"],
      },
      riskFlags: Array.from(new Set([...(normalized.riskFlags ?? []), "possible_tesla_cross_brand_conflict"])),
    });
  }

  return normalizePhotoAnalysis({
    ...parsedRecord,
    ...normalized,
    make: scored.resolvedIdentity?.brand ?? normalized.make,
    model: scored.resolvedIdentity?.modelFamily ?? normalized.model,
    yearGuess: scored.resolvedIdentity?.exactYear ?? normalized.yearGuess,
    identityHypotheses: [
      ...scored.candidates,
      ...normalized.identityHypotheses,
    ],
    resolvedIdentity: scored.resolvedIdentity ?? normalized.resolvedIdentity,
  });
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
