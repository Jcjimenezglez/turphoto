import { NextResponse } from "next/server";
import { fal } from "@fal-ai/client";
import {
  isSidewaysContentOrientation,
  normalizePhotoAnalysis,
  normalizeTeslaModel,
  withPaintReferenceHex,
  type PhotoAnalysis,
  type IdentityCandidate,
  type ResolvedIdentity,
} from "@/lib/photo-analysis";
import { scoreTeslaIdentityFromObservedFacts } from "@/lib/tesla-cue-library";
import { getTeslaTrimEntriesForGeneration } from "@/lib/tesla-model-reference-library";
import {
  bufferToJpegDataUrl,
  fetchImageBuffer,
  getTeslaTrimReferenceDataUrls,
  sampleVehicleBodyColorHex,
  sampleVehicleBodyColorHexFromBuffer,
} from "@/lib/vision-utils";
import {
  correctSidewaysImageBuffer,
} from "@/lib/image-orientation";
import {
  deriveAuthorityParts,
  deriveEditFragilityScore,
  deriveShotContractId,
  getAnalysisRoutingDecision,
} from "@/lib/generation-routing";
import { getFalMediaLifecycle, getFalRequestHeaders } from "@/lib/fal-lifecycle";
import { configureFalServer } from "@/lib/fal-server";
import {
  COMPOSITION_REPAIR_PROMPT,
  COMPOSITION_REPAIR_SYSTEM_PROMPT,
  SCENE_EDITABILITY_VISION_RULES,
  applyCompositionConsistencyOverrides,
  getCompositionInconsistencyReasons,
  isCompositionInconsistent,
  mergeCompositionRepair,
  shouldAlwaysRunCompositionPass,
} from "@/lib/vision-scene-editability";
import { createToolRequestId, logToolEvent, toolErrorResponse } from "@/lib/tool-observability";
import { loadToolApiWithJson } from "@/lib/tool-overlapped-read";

// Default: Gemini 3.1 Flash Lite (preview) — better vision ID than 2.5 Flash Lite; cheaper than 3.1 Pro.
// Override with ANALYSIS_VISION_MODEL (e.g. google/gemini-2.5-flash for max quality/cost balance).
const VISION_MODEL =
  process.env.ANALYSIS_VISION_MODEL?.trim() || "google/gemini-3.1-flash-lite-preview";
const HARD_VISION_MODEL =
  process.env.ANALYSIS_VISION_MODEL_HARD?.trim() || "google/gemini-3-flash-preview";
const ENABLE_ANALYSIS_ESCALATED_PASS = process.env.ENABLE_ANALYSIS_ESCALATED_PASS === "true";
const ENABLE_TESLA_TRIM_REFINEMENT = process.env.ENABLE_TESLA_TRIM_REFINEMENT === "true";
/** Composition repair loops retired — vision is UI-only (title/identity), not enhance routing. */
const ENABLE_COMPOSITION_REPAIR = process.env.ENABLE_COMPOSITION_REPAIR === "true";
const ANALYSIS_VISION_MAX_TOKENS = Number(process.env.ANALYSIS_VISION_MAX_TOKENS ?? 650);
const ANALYSIS_VISION_QUICK_MAX_TOKENS = Number(process.env.ANALYSIS_VISION_QUICK_MAX_TOKENS ?? 140);
const ANALYSIS_TRIM_REFINEMENT_MAX_TOKENS = Number(process.env.ANALYSIS_TRIM_REFINEMENT_MAX_TOKENS ?? 120);
const ANALYSIS_COMPOSITION_REPAIR_MAX_TOKENS = Number(process.env.ANALYSIS_COMPOSITION_REPAIR_MAX_TOKENS ?? 280);
const TESLA_TRIM_LOCK_CONFIDENCE = 0.74;
const TESLA_TRIM_SUGGESTION_CONFIDENCE = 0.55;

type AnalyzeImageMetrics = {
  routeProfile: "fast" | "hard";
  likelyTesla: boolean;
  usedEscalatedVisionPass: boolean;
  usedCompositionRepairPass: boolean;
  compositionRepairPasses: number;
  compositionInconsistent: boolean;
  usedTeslaTrimRefinement: boolean;
  referenceImagesLoaded: number;
  timingsMs: {
    imageFetch: number;
    imageEncode: number;
    baseVision: number;
    hardVision: number;
    compositionRepair: number;
    paintSampling: number;
    trimRefinement: number;
    total: number;
  };
  composition?: {
    rawGlass: string | null;
    rawFraming: string | null;
    repairedGlass: string | null;
    repairedFraming: string | null;
    finalGlass: string | null;
    finalFraming: string | null;
    inconsistencyReasons: string[];
  };
};

type AnalyzeImageResult = {
  analysis: PhotoAnalysis;
  metrics: AnalyzeImageMetrics;
  /** When content was sideways, the upright re-upload URL to use instead of the original. */
  correctedImageUrl?: string | null;
};

type AnalyzeImageMode = "quick" | "full";

const QUICK_ANALYSIS_PROMPT =
  'Analyze this vehicle photo and return JSON only with this shape: {"make":string|null,"model":string|null,"color":string|null,"interiorColor":string|null,"identitySuggestions":{"makeSuggestion":string|null,"makeConfidence":0-1,"modelSuggestion":string|null,"modelConfidence":0-1,"trimSuggestion":string|null,"trimSuggestionConfidence":0-1,"yearSuggestion":number|null,"yearRangeSuggestion":[number,number]|null,"brandEvidence":[string],"trimEvidence":[string],"topAlternatives":[string]}}. Focus only on the fastest visible identity read for UI. Read the brand from a visible badge, emblem, grille mark, wheel-cap logo, or steering-wheel logo first (VW, Honda, Toyota, BMW, Mercedes, Ford, Hyundai, Kia, Tesla, etc.). Never default to Tesla when another logo is visible. Detect the dominant EXTERIOR painted body color from body panels only—not seats, headliner, sky, or road. Distinguish pearl white / white from silver / gray; do not call a white or pearl car silver because of reflections. If seats, dashboard, door panels, or rear cabin are visible, detect interiorColor separately; otherwise return null. If it is clearly a Tesla, then identify Model 3 vs Model Y vs Model S vs Model X vs Cybertruck. Return concise values and nothing else.';

const QUICK_ANALYSIS_SYSTEM_PROMPT =
  "You are a fast vehicle identifier for UI hints. Reply with valid JSON only. Prioritize visible branding for make. Do not assume Tesla. Exterior color is paint on the body, not cabin materials. Keep uncertain fields null rather than inventing details.";

function normalizeString(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

function hasStrongVisibleBrandSignal(analysis: PhotoAnalysis) {
  const suggestedMake = normalizeString(
    analysis.rawIdentitySuggestions?.makeSuggestion ?? analysis.make ?? analysis.resolvedIdentity?.brand
  );
  if (!suggestedMake || suggestedMake.toLowerCase() === "tesla") return false;
  const brandEvidence = analysis.rawIdentitySuggestions?.brandEvidence ?? [];
  const makeConfidence = analysis.rawIdentitySuggestions?.makeConfidence ?? 0;
  return makeConfidence >= 0.62 || brandEvidence.some((item) => /badge|logo|emblem|wordmark|grille/i.test(item));
}

function shouldForceTeslaConfirmation(
  analysis: PhotoAnalysis,
  scored: ReturnType<typeof scoreTeslaIdentityFromObservedFacts>
) {
  if (analysis.brandFamily === "tesla") return false;
  if (hasStrongVisibleBrandSignal(analysis)) return false;

  // Trunk / cargo shots rarely show a Tesla front signature — never override a
  // non-Tesla read (e.g. Chevy Tahoe trunk) just because cue scoring is noisy.
  const photoType = analysis.photoType;
  const sceneDomain = analysis.sceneAndEditability?.sceneDomain;
  if (photoType === "trunk" || sceneDomain === "trunk") return false;
  if (
    photoType === "interior" ||
    photoType === "dashboard" ||
    photoType === "seats" ||
    sceneDomain === "interior_cabin" ||
    sceneDomain === "interior_macro"
  ) {
    return false;
  }

  const frontVisibility = analysis.observedFacts?.vehicleAreaVisibility?.front ?? 0;
  if (frontVisibility < 0.35) return false;

  const suggestedMake = analysis.rawIdentitySuggestions?.makeSuggestion?.trim().toLowerCase() ?? "";
  const makeConfidence = analysis.rawIdentitySuggestions?.makeConfidence ?? 0;
  if (suggestedMake && suggestedMake !== "tesla" && makeConfidence >= 0.5) return false;

  const top = scored.candidates[0] ?? null;
  const second = scored.candidates[1] ?? null;
  if (!top) return false;

  const scoreDelta = top.score - (second?.score ?? 0);
  const hasStrongCueEvidence = top.positiveEvidence.some((evidence) =>
    /refresh_|pre_refresh_|highland_|rear_screen|door_panels|headlights|fascia|dashboard|console|model_s_|model_x_|cybertruck_/i.test(
      evidence
    )
  );

  return top.score >= 0.68 && (scoreDelta >= 0.06 || hasStrongCueEvidence);
}

function elapsedSince(startedAt: number) {
  return Date.now() - startedAt;
}

function getMaxVisibility(values: Array<number | null | undefined>) {
  return Math.max(0, ...values.map((value) => value ?? 0));
}

function shouldSuppressLegacyModelYLongRangeSuggestion(analysis: PhotoAnalysis) {
  const trimSuggestion = analysis.rawIdentitySuggestions?.trimSuggestion?.trim().toLowerCase() ?? "";
  if (!/\blong range\b/.test(trimSuggestion)) return false;
  const modelFamily =
    analysis.model !== "unknown"
      ? analysis.model
      : analysis.rawIdentitySuggestions?.modelSuggestion
        ? normalizeTeslaModel(analysis.rawIdentitySuggestions.modelSuggestion)
        : "unknown";
  if (modelFamily !== "model_y") return false;
  const yearHint = analysis.yearGuess ?? analysis.rawIdentitySuggestions?.yearSuggestion ?? null;
  const yearRange = analysis.rawIdentitySuggestions?.yearRangeSuggestion ?? null;
  return Boolean((yearHint && yearHint >= 2025) || (yearRange && yearRange[1] >= 2025));
}

function sanitizeLegacyTeslaSuggestions(analysis: PhotoAnalysis) {
  if (!shouldSuppressLegacyModelYLongRangeSuggestion(analysis)) return analysis;
  return normalizePhotoAnalysis({
    ...analysis,
    rawIdentitySuggestions: analysis.rawIdentitySuggestions
      ? {
          ...analysis.rawIdentitySuggestions,
          trimSuggestion: null,
          trimSuggestionConfidence: 0,
          trimEvidence: Array.from(
            new Set([...(analysis.rawIdentitySuggestions.trimEvidence ?? []), "legacy_model_y_long_range_suppressed"])
          ).slice(0, 8),
        }
      : analysis.rawIdentitySuggestions,
  });
}

function shouldRunEscalatedVisionPass(
  analysis: PhotoAnalysis,
  routingDecision: ReturnType<typeof getAnalysisRoutingDecision>
) {
  if (!ENABLE_ANALYSIS_ESCALATED_PASS) return false;
  if (routingDecision.profile !== "hard") return false;
  const scene = analysis.sceneAndEditability;
  const compositionAmbiguous =
    analysis.photoType === "unknown" ||
    scene?.sceneDomain === "ambiguous" ||
    scene?.glassExposure === "unknown" ||
    scene?.framingClass === "unknown";
  if (analysis.brandFamily === "tesla") {
    const hasGenerationConflicts = (analysis.generationContract?.conflictFlags.length ?? 0) > 0;
    return (
      analysis.identityConfidence < 0.62 ||
      analysis.model === "unknown" ||
      analysis.viewAngle === "unknown" ||
      analysis.shotType === "unknown" ||
      analysis.cropState === "partial_cutoff" ||
      analysis.cropState === "occluded" ||
      hasGenerationConflicts ||
      compositionAmbiguous
    );
  }
  return (
    analysis.identityConfidence < 0.58 ||
    analysis.model === "unknown" ||
    analysis.viewAngle === "unknown" ||
    analysis.shotType === "unknown" ||
    analysis.cropState === "partial_cutoff" ||
    analysis.cropState === "occluded" ||
    compositionAmbiguous
  );
}

function shouldUseExpandedTeslaTrimReferences(analysis: PhotoAnalysis) {
  const frontVisibility = analysis.observedFacts?.vehicleAreaVisibility?.front ?? 0;
  const modelYBaseFrontProbe =
    analysis.resolvedIdentity?.generationCode === "model_y_juniper" &&
    analysis.photoType === "exterior" &&
    frontVisibility >= 0.48 &&
    (analysis.viewAngle === "front" || analysis.viewAngle === "front_three_quarter") &&
    analysis.cropState !== "occluded";
  const juniperFrontCrop =
    analysis.resolvedIdentity?.generationCode === "model_y_juniper" &&
    frontVisibility >= 0.6 &&
    (analysis.viewAngle === "front" || analysis.viewAngle === "front_three_quarter") &&
    analysis.cropState !== "occluded";
  return (
    modelYBaseFrontProbe ||
    juniperFrontCrop ||
    analysis.identityConfidence < 0.58 ||
    analysis.cropState === "partial_cutoff" ||
    analysis.cropState === "occluded"
  );
}

function shouldRefineTeslaTrimWithOfficialReferences(analysis: PhotoAnalysis) {
  if (analysis.brandFamily !== "tesla" || analysis.photoType !== "exterior") return false;
  if (!analysis.resolvedIdentity?.modelFamily || !analysis.resolvedIdentity?.generationCode) return false;
  if (analysis.resolvedIdentity.resolutionMode === "user_confirmed") return false;

  const visibility = analysis.observedFacts?.vehicleAreaVisibility;
  const frontVisibility = visibility?.front ?? 0;
  const sideVisibility = getMaxVisibility([visibility?.driverSide, visibility?.passengerSide]);
  const wheelVisibility = getMaxVisibility([visibility?.wheelFront, visibility?.wheelRear]);
  const hasUsefulTrimEvidence = frontVisibility >= 0.56 || wheelVisibility >= 0.56 || sideVisibility >= 0.72;
  if (!hasUsefulTrimEvidence) return false;

  const trimConfidence = Math.max(
    analysis.resolvedIdentity.lockedTrimConfidence ?? 0,
    analysis.resolvedIdentity.suggestedTrimConfidence ?? 0,
    analysis.resolvedIdentity.trimConfidence ?? 0
  );

  const targetedJuniperFrontRefinement =
    analysis.resolvedIdentity.generationCode === "model_y_juniper" &&
    frontVisibility >= 0.48 &&
    (analysis.viewAngle === "front" || analysis.viewAngle === "front_three_quarter") &&
    analysis.cropState !== "occluded" &&
    trimConfidence < 0.86;

  if (!ENABLE_TESLA_TRIM_REFINEMENT && !targetedJuniperFrontRefinement) return false;

  if (analysis.resolvedIdentity.generationCode === "model_y_juniper") {
    return (
      ((analysis.cropState === "full_vehicle" || analysis.cropState === "tight_crop") && frontVisibility >= 0.48) &&
      trimConfidence < 0.86
    );
  }

  return analysis.cropState === "full_vehicle" && (frontVisibility >= 0.56 || wheelVisibility >= 0.62) && trimConfidence < 0.72;
}

async function runRawAnalysisVision(options: {
  imageDataUrl: string;
  prompt: string;
  systemPrompt: string;
  model?: string;
  maxTokens?: number;
}) {
  return fal.subscribe("openrouter/router/vision", {
    input: {
      image_urls: [options.imageDataUrl],
      prompt: options.prompt,
      system_prompt: options.systemPrompt,
      model: options.model ?? VISION_MODEL,
      temperature: 0,
      max_tokens: options.maxTokens ?? ANALYSIS_VISION_MAX_TOKENS,
    },
    headers: getFalRequestHeaders(),
  });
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
    const extractYearRange = (key: string) => {
      const match = candidate.match(new RegExp(`"${key}"\\s*:\\s*\\[(\\d{4})\\s*,\\s*(\\d{4})\\]`, "i"));
      return match ? [Number(match[1]), Number(match[2])] : null;
    };
    const extractArray = (key: string) => {
      const match = candidate.match(new RegExp(`"${key}"\\s*:\\s*\\[([^\\]]*)\\]`, "i"));
      if (!match?.[1]) return [];
      return Array.from(match[1].matchAll(/"([^"]+)"/g)).map((item) => item[1]);
    };

    return {
      make: extractString("make"),
      model: extractString("model"),
      yearGuess: extractNumber("yearGuess"),
      color: extractString("color"),
      identitySuggestions: {
        makeSuggestion: extractString("makeSuggestion"),
        makeConfidence: extractNumber("makeConfidence"),
        modelSuggestion: extractString("modelSuggestion"),
        modelConfidence: extractNumber("modelConfidence"),
        trimSuggestion: extractString("trimSuggestion"),
        trimSuggestionConfidence: extractNumber("trimSuggestionConfidence"),
        yearSuggestion: extractNumber("yearSuggestion"),
        yearRangeSuggestion: extractYearRange("yearRangeSuggestion"),
        bodyStyleSuggestion: extractString("bodyStyleSuggestion"),
        brandEvidence: extractArray("brandEvidence"),
        trimEvidence: extractArray("trimEvidence"),
        topAlternatives: extractArray("topAlternatives"),
      },
      photoType: extractString("photoType"),
      interiorColor: extractString("interiorColor"),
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

function applyTrimRefinement(options: {
  resolvedIdentity: ResolvedIdentity | null | undefined;
  identityHypotheses: IdentityCandidate[];
  trimId: string;
  trimConfidence: number;
  why?: string[];
  trimSource?: string;
  updateResolvedIdentity?: boolean;
}) {
  const trimEvidence = Array.from(
    new Set([...(options.resolvedIdentity?.trimEvidence ?? []), ...(options.why ?? [])])
  ).slice(0, 8);
  const suggestedResolvedIdentity = options.resolvedIdentity
    ? {
        ...options.resolvedIdentity,
        suggestedTrim: options.trimId,
        suggestedTrimConfidence: Math.max(
          options.resolvedIdentity.suggestedTrimConfidence ?? 0,
          options.trimConfidence
        ),
        trimSource: options.trimSource ?? options.resolvedIdentity.trimSource ?? null,
        trimEvidence,
        why: Array.from(new Set([...(options.resolvedIdentity.why ?? []), ...(options.why ?? [])])).slice(0, 8),
      }
    : null;
  const resolvedIdentity =
    options.updateResolvedIdentity === false
      ? suggestedResolvedIdentity
      : suggestedResolvedIdentity
        ? {
            ...suggestedResolvedIdentity,
            lockedTrim: options.trimId,
            lockedTrimConfidence: Math.max(
              suggestedResolvedIdentity.lockedTrimConfidence ?? 0,
              options.trimConfidence
            ),
            trimCandidates: [options.trimId],
            trimConfidence: Math.max(suggestedResolvedIdentity.trimConfidence ?? 0, options.trimConfidence),
          }
        : null;

  let updatedCandidate = false;
  const identityHypotheses = options.identityHypotheses.map((candidate) => {
    if (
      !updatedCandidate &&
      candidate.modelFamily === resolvedIdentity?.modelFamily &&
      candidate.generationCode === resolvedIdentity?.generationCode
    ) {
      updatedCandidate = true;
      return {
        ...candidate,
        trim: options.trimId,
        trimMatchScore: Math.max(candidate.trimMatchScore ?? 0, options.trimConfidence),
        score: Math.min(0.995, Math.max(candidate.score, options.trimConfidence)),
        positiveEvidence: Array.from(new Set([...(candidate.positiveEvidence ?? []), ...(options.why ?? [])])).slice(
          0,
          10
        ),
      };
    }
    return candidate;
  });

  return { resolvedIdentity, identityHypotheses };
}

async function refineTeslaTrimWithOfficialReferences(options: {
  imageDataUrl: string;
  analysis: PhotoAnalysis;
  resolvedIdentity: ResolvedIdentity | null | undefined;
  identityHypotheses: IdentityCandidate[];
}) {
  const resolvedIdentity = options.resolvedIdentity;
  if (!resolvedIdentity?.modelFamily || !resolvedIdentity.generationCode) {
    return {
      resolvedIdentity: options.resolvedIdentity ?? null,
      identityHypotheses: options.identityHypotheses,
      referenceImageCount: 0,
    };
  }

  const trimEntries = getTeslaTrimEntriesForGeneration({
    modelFamily: resolvedIdentity.modelFamily,
    generationCode: resolvedIdentity.generationCode,
  });
  if (trimEntries.length <= 1) {
    return {
      resolvedIdentity: options.resolvedIdentity ?? null,
      identityHypotheses: options.identityHypotheses,
      referenceImageCount: 0,
    };
  }

  const trimReferenceSets = await Promise.all(
    trimEntries.map(async (entry) => ({
      trimId: entry.trimId,
      displayLabel: entry.displayLabel,
      refs: await getTeslaTrimReferenceDataUrls(entry.trimId, {
        limit: shouldUseExpandedTeslaTrimReferences(options.analysis) ? 3 : 1,
        viewAngle: options.analysis.viewAngle,
        preferFrontGeometryAnchors:
          options.analysis.resolvedIdentity?.generationCode === "model_y_juniper" &&
          (options.analysis.viewAngle === "front" || options.analysis.viewAngle === "front_three_quarter"),
      }),
    }))
  );
  const usable = trimReferenceSets.filter((entry) => entry.refs.length > 0);
  if (usable.length <= 1) {
    return {
      resolvedIdentity: options.resolvedIdentity ?? null,
      identityHypotheses: options.identityHypotheses,
      referenceImageCount: 0,
    };
  }

  const referenceImageCount = usable.reduce((count, entry) => count + entry.refs.length, 0);

  const referenceList = usable.flatMap((entry, trimIndex) =>
    entry.refs.map((_, refIndex) => {
      const imageNumber = 2 + usable.slice(0, trimIndex).reduce((count, item) => count + item.refs.length, 0) + refIndex;
      return `Image ${imageNumber}: official Tesla ${entry.displayLabel} reference.`;
    })
  );
  const result = await fal.subscribe("openrouter/router/vision", {
    input: {
      image_urls: [options.imageDataUrl, ...usable.flatMap((entry) => entry.refs)],
      prompt: `Compare these images and return JSON only with keys bestTrim, confidence, why. Image 1 is the user upload. ${referenceList.join(" ")} The reference set is already pre-filtered to similar official views when available, so prioritize matching visible wheel language, bumper/fascia details, stance cues, trim-specific hardware, and model-specific exterior packages. For front-facing or front-corner Tesla shots, pay special attention to the upper lamp signature, lower lamp placement, nose/hood badge presence or absence, and the exact front fascia geometry rather than only wheels. Ignore paint color, background, lighting, and minor reflection differences. Allowed bestTrim values: ${usable.map((entry) => `"${entry.trimId}"`).join(", ")}, or null if the trim is not visually provable. Confidence must be 0-1. why must be a short string array.`,
      system_prompt:
        "You are a strict automotive trim-comparison assistant. Do not guess a trim from brand familiarity. Only choose a trim when the upload visually matches the official reference better than the alternatives. If the upload is ambiguous, return bestTrim null with low confidence.",
      model: VISION_MODEL,
      temperature: 0,
      max_tokens: ANALYSIS_TRIM_REFINEMENT_MAX_TOKENS,
    },
  });

  const output = (result.data as { output?: string })?.output ?? "{}";
  const parsed = extractJson(output) as { bestTrim?: string | null; confidence?: number | null; why?: string[] };
  const bestTrim = typeof parsed.bestTrim === "string" ? parsed.bestTrim : null;
  const confidence = typeof parsed.confidence === "number" ? parsed.confidence : 0;
  if (!bestTrim || !usable.some((entry) => entry.trimId === bestTrim)) {
    return {
      resolvedIdentity: options.resolvedIdentity ?? null,
      identityHypotheses: options.identityHypotheses,
      referenceImageCount,
    };
  }

  if (confidence < TESLA_TRIM_SUGGESTION_CONFIDENCE) {
    return {
      resolvedIdentity: options.resolvedIdentity ?? null,
      identityHypotheses: options.identityHypotheses,
      referenceImageCount,
    };
  }

  if (confidence < TESLA_TRIM_LOCK_CONFIDENCE) {
    return {
      ...applyTrimRefinement({
        resolvedIdentity: options.resolvedIdentity,
        identityHypotheses: options.identityHypotheses,
        trimId: bestTrim,
        trimConfidence: confidence,
        why: Array.isArray(parsed.why) ? parsed.why.slice(0, 4) : ["official_trim_reference_match_soft"],
        trimSource: "tesla_official_reference_soft",
        updateResolvedIdentity: false,
      }),
      referenceImageCount,
    };
  }

  return {
    ...applyTrimRefinement({
      resolvedIdentity: options.resolvedIdentity,
      identityHypotheses: options.identityHypotheses,
      trimId: bestTrim,
      trimConfidence: confidence,
      why: Array.isArray(parsed.why) ? parsed.why.slice(0, 4) : ["official_trim_reference_match"],
      trimSource: "tesla_official_reference_lock",
    }),
    referenceImageCount,
  };
}

function withAdaptiveAnalysisMetadata(
  analysis: PhotoAnalysis,
  routing?: { profile: "fast" | "hard"; escalationReasons: string[] }
) {
  return normalizePhotoAnalysis({
    ...analysis,
    riskFlags: Array.from(
      new Set([
        ...(analysis.riskFlags ?? []),
        ...(routing ? [`analysis_route_${routing.profile}`] : []),
        ...((routing?.escalationReasons ?? []).map((reason) => `analysis_${reason}`)),
      ])
    ),
    editFragilityScore: deriveEditFragilityScore(analysis),
    authorityParts: deriveAuthorityParts(analysis),
  });
}

function chooseHigherConfidenceAnalysis(primary: PhotoAnalysis, escalated: PhotoAnalysis) {
  const primaryScore =
    primary.identityConfidence * 0.5 +
    primary.editabilityScore * 0.15 +
    (primary.resolvedIdentity?.identityConfidence ?? 0) * 0.2 +
    (1 - deriveEditFragilityScore(primary)) * 0.15;
  const escalatedScore =
    escalated.identityConfidence * 0.5 +
    escalated.editabilityScore * 0.15 +
    (escalated.resolvedIdentity?.identityConfidence ?? 0) * 0.2 +
    (1 - deriveEditFragilityScore(escalated)) * 0.15;
  return escalatedScore >= primaryScore ? escalated : primary;
}

function buildIdentityHypothesisFromResolvedIdentity(resolvedIdentity: ResolvedIdentity | null): IdentityCandidate[] {
  if (!resolvedIdentity?.brand || !resolvedIdentity.modelFamily) return [];
  return [
    {
      brand: resolvedIdentity.brand,
      modelFamily: resolvedIdentity.modelFamily,
      generationCode: resolvedIdentity.generationCode,
      exactYear: resolvedIdentity.exactYear,
      yearRange: resolvedIdentity.yearRange,
      trim:
        resolvedIdentity.suggestedTrim ??
        resolvedIdentity.lockedTrim ??
        resolvedIdentity.trimCandidates[0] ??
        null,
      trimMatchScore:
        resolvedIdentity.suggestedTrimConfidence ??
        resolvedIdentity.lockedTrimConfidence ??
        0,
      score: resolvedIdentity.identityConfidence,
      positiveEvidence: resolvedIdentity.why,
      negativeEvidence: [],
    },
  ];
}

async function analyzeImageOnce(
  imageUrl: string,
  options: { mode?: AnalyzeImageMode } = {}
): Promise<AnalyzeImageResult> {
  const mode = options.mode ?? "full";
  const quickMode = mode === "quick";
  const startedAt = Date.now();
  configureFalServer();
  const imageFetchStartedAt = Date.now();
  const imageBuffer = await fetchImageBuffer(imageUrl);
  const imageFetchMs = elapsedSince(imageFetchStartedAt);
  const imageEncodeStartedAt = Date.now();
  const imageDataUrl = await bufferToJpegDataUrl(imageBuffer);
  const imageEncodeMs = elapsedSince(imageEncodeStartedAt);
  const prompt = quickMode
    ? QUICK_ANALYSIS_PROMPT
    :
    'Analyze this uploaded vehicle photo and return JSON only. Separate visible facts from scene/editability, and include a lightweight suggestion block for confirmation UX. Do not return identityHypotheses or resolvedIdentity. Use this top-level shape: {"make":string|null,"model":string|null,"yearGuess":number|null,"color":string|null,"interiorColor":string|null,"materialProfile":string|null,"wheelSpec":string|null,"accessorySummary":string|null,"vehiclePose":string|null,"cameraProfile":string|null,"customFeatures":[...],"identitySuggestions":{"makeSuggestion":string|null,"makeConfidence":0-1,"modelSuggestion":string|null,"modelConfidence":0-1,"trimSuggestion":string|null,"trimSuggestionConfidence":0-1,"yearSuggestion":number|null,"yearRangeSuggestion":[number,number]|null,"bodyStyleSuggestion":string|null,"brandEvidence":[string],"trimEvidence":[string],"topAlternatives":[string]},"observedFacts":{"vehicleAreaVisibility":{"front":0-1,"rear":0-1,"driverSide":0-1,"passengerSide":0-1,"dashboard":0-1,"rearCabin":0-1,"wheelFront":0-1,"wheelRear":0-1},"exterior":{"frontHeadlightShape":{"value":string|boolean|null,"confidence":0-1},"frontLightBarPresent":{"value":string|boolean|null,"confidence":0-1},"lowerMainLampsPresent":{"value":string|boolean|null,"confidence":0-1},"legacyUpperLampPodsPresent":{"value":string|boolean|null,"confidence":0-1},"frontLampArchitecture":{"value":string|boolean|null,"confidence":0-1},"frontTeslaBadgePresent":{"value":string|boolean|null,"confidence":0-1},"frontTeslaBadgeAbsent":{"value":string|boolean|null,"confidence":0-1},"driverFrontDoorOpen":{"value":string|boolean|null,"confidence":0-1},"passengerFrontDoorOpen":{"value":string|boolean|null,"confidence":0-1},"driverRearDoorOpen":{"value":string|boolean|null,"confidence":0-1},"passengerRearDoorOpen":{"value":string|boolean|null,"confidence":0-1},"hoodOpen":{"value":string|boolean|null,"confidence":0-1},"frunkOpen":{"value":string|boolean|null,"confidence":0-1},"trunkOpen":{"value":string|boolean|null,"confidence":0-1},"liftgateOpen":{"value":string|boolean|null,"confidence":0-1},"taillightSignature":{"value":string|boolean|null,"confidence":0-1},"frontFasciaContour":{"value":string|boolean|null,"confidence":0-1},"bodySurfacingProfile":{"value":string|boolean|null,"confidence":0-1},"glasshouseShape":{"value":string|boolean|null,"confidence":0-1},"mirrorCapColor":{"value":string|boolean|null,"confidence":0-1},"mirrorCapFinish":{"value":string|boolean|null,"confidence":0-1},"windowTrimFinish":{"value":string|boolean|null,"confidence":0-1},"badgeAndEmblemLayout":{"value":string|boolean|null,"confidence":0-1},"frontBrandLogoPresent":{"value":boolean|null,"confidence":0-1},"frontBrandLogoAbsent":{"value":boolean|null,"confidence":0-1},"frontBrandLogoColor":{"value":string|null,"confidence":0-1}},"wheelAndTire":{"wheelDesign":{"value":string|boolean|null,"confidence":0-1},"wheelCoverType":{"value":string|boolean|null,"confidence":0-1},"wheelFinish":{"value":string|boolean|null,"confidence":0-1},"tireBrandVisible":{"value":string|boolean|null,"confidence":0-1},"tireModelVisible":{"value":string|boolean|null,"confidence":0-1},"tireSizeVisible":{"value":string|boolean|null,"confidence":0-1}},"interior":{"dashboardLayout":{"value":string|boolean|null,"confidence":0-1},"doorPanelGeneration":{"value":string|boolean|null,"confidence":0-1},"rearScreenPresent":{"value":string|boolean|null,"confidence":0-1},"rearVentsOnly":{"value":string|boolean|null,"confidence":0-1},"seatPattern":{"value":string|boolean|null,"confidence":0-1},"consoleGeneration":{"value":string|boolean|null,"confidence":0-1}}},"sceneAndEditability":{"photoType":"exterior|interior|dashboard|trunk|seats|unknown","viewAngle":"front|front_three_quarter|side|rear|rear_three_quarter|interior|unknown","shotType":"front_3_4|rear_3_4|front|rear|passenger_side|driver_side|wheel_closeup|exterior_detail|view_from_front_door|front_seats|back_seats_from_front_side|dashboard_mid_backseat|dashboard_closeup|trunk|unknown","facingDirection":"left|right|straight|unknown","editabilityScore":0-1,"motionState":"parked|moving|rolling_shot|unknown","cropState":"full_vehicle|tight_crop|partial_cutoff|occluded|unknown","surfaceState":"dry|wet|rain_spots|dusty|road_spray|unknown","reflectionProfile":string|null,"issues":[string],"riskFlags":[string],"sceneDomain":"exterior|interior_cabin|interior_macro|trunk|ambiguous","glassExposure":"none|sliver|moderate|large|unknown","embeddedSyntheticExteriorInDisplay":boolean,"embeddedSyntheticExteriorConfidence":0-1,"framingClass":"cabin_wide|dashboard_detail|control_macro|exterior_hero|trunk_opening|unknown","contentOrientation":"upright|rotated_90_cw|rotated_90_ccw|rotated_180|unknown"}}. For vehiclePose and cameraProfile, describe the composition very concretely so downstream generation can preserve it. cameraProfile MUST begin with the camera height classification chosen EXACTLY from this vocabulary: "low angle" / "eye-level" / "high angle" (or "high angle from above" / "drone" for overhead). To decide, check these concrete visual cues in THIS order and pick the first that matches: (A) LOW ANGLE — the horizon line sits AT or BELOW the vehicle beltline (the line through the door handles), you can clearly see the bottom edge of the bumper and the underbody shadow, a lot of sky is visible above the roof, the headlights appear above the vertical midline of the image, tires look proportionally large at the bottom of the frame, and you are looking slightly UP at the car. Any single one of these cues is usually enough — if any of them is clearly present, classify as "low angle" even if the tilt feels mild. Do NOT downgrade "low angle" to "eye-level" just because the shot looks composed or listing-style. (B) HIGH ANGLE — horizon is at or above the roof line, you see more of the roof/hood top surfaces than the side, you are looking DOWN at the car. (C) EYE-LEVEL — only if neither A nor B applies: horizon cuts through the side glass / beltline area, the camera is at roughly the roof-to-beltline height, you are looking straight across the car. When in doubt between low and eye-level on an exterior shot with sky visible above the roof and the headlights sitting high in the frame, prefer "low angle". After the height keyword, add distance (close-up / medium / wide), horizon tilt (level horizon / slight tilt / dutch tilt), and lens feel (wide / normal / tele) when obvious. For interior cabin shots looking through glass, horizon tilt MUST describe whether the dashboard top edge and the outside horizon share the same camera roll relative to the image frame (level vs tilted) — this is required so background generation can match that roll. Good examples: "low angle, medium distance, level horizon, slight wide lens"; "eye-level, wide framing, level horizon, normal lens"; "eye-level, medium distance, slight tilt, normal lens"; "high angle from above, medium distance". vehiclePose MUST explicitly state the body rotation AND the nose direction in the frame using the exact keywords "nose toward the left edge", "nose toward the right edge", or "nose head-on / straight-on". Examples: "front three-quarter rotation, nose toward the right edge"; "rear three-quarter rotation, tail toward the left edge (nose toward the right edge)"; "driver side profile, nose toward the right edge"; "rear straight-on". For interiors and detail shots, still describe centered vs off-center, dashboard-cluster crop, steering-wheel obstruction, wheel detail, headlight detail, badge close-up, trunk opening straight-on, low-angle wheel shot, partial front-corner crop, symmetric interior, driver-biased interior, passenger-biased interior, etc. If the upload is intentionally strange, tight, detail-led, or composition-specific, say that explicitly instead of normalizing it into a generic hero shot. For exterior detail-led close-ups, use shotType wheel_closeup when the wheel/tire is clearly the local subject, and use shotType exterior_detail for other exterior close-ups instead of collapsing them into front_3_4 or rear_3_4. For identitySuggestions, be helpful: provide the best editable suggestions even when confidence is only medium. If a visible badge, emblem, logo, grille mark, trunk wordmark, or steering-wheel logo clearly indicates a brand, makeSuggestion should reflect it and brandEvidence should mention that visible branding. Keep observedFacts strict and factual, but allow identitySuggestions to be softer. If the exact year is not visually provable, leave yearGuess null, but still provide yearSuggestion or yearRangeSuggestion when a reasonable best guess exists. Keep modelSuggestion to the base model/family only, and trimSuggestion separate. Never infer a cue from a part that is not actually visible. facingDirection means the direction the front nose points within the image frame: left means the nose points toward the left edge of the image, right means it points toward the right edge of the image, and straight means a centered head-on or rear-on alignment. Do not use facingDirection to describe which side of the car is more visible; it is only about the nose direction within the frame. If the photo is exterior-only, keep interior cues unknown or null with low confidence. If the photo is interior-only or dashboard-only, keep exterior front-end cues unknown or null with low confidence. Set interiorColor only when the cabin color is genuinely visible from seats, door panels, dashboard trim, or the rear cabin. If the interior is not clearly visible, return interiorColor as null. If visibility for a region is below 0.45, prefer unknown rather than a forced guess. For Tesla, use a strict cue taxonomy. Prefer frontHeadlightShape values like slim_sharp, wide_soft, narrow_tapered, broad_rounded, cybertruck_light_bar. frontLightBarPresent, lowerMainLampsPresent, and legacyUpperLampPodsPresent must be explicit booleans only when the front is clearly visible. frontLampArchitecture should prefer split_lower_main_lamps, legacy_upper_headlamp_pods, cybertruck_full_width_bar, or unknown. frontTeslaBadgePresent and frontTeslaBadgeAbsent must be explicit booleans only when the front center nose/fascia area is clearly visible enough to judge whether a Tesla badge/emblem is physically present. If the front badge area is hidden by glare, crop, blur, or reflections, return null or unknown with low confidence instead of guessing. For ALL vehicles when the front is visible: frontBrandLogoPresent must be true when any brand logo, emblem, or badge (Hyundai H, Ford oval, BMW roundel, etc.) is visibly present on the hood or front fascia; frontBrandLogoAbsent must be true when the front is intentionally debadged with no visible logo/emblem; frontBrandLogoColor must describe the visible logo finish when present (e.g. silver, chrome, black, body_color, matte_black). driverFrontDoorOpen, passengerFrontDoorOpen, driverRearDoorOpen, and passengerRearDoorOpen must be explicit booleans only when that specific door seam and opening state are clearly visible; otherwise return null or unknown with low confidence. hoodOpen, frunkOpen, trunkOpen, and liftgateOpen must be explicit booleans only when that specific panel seam and opening state are clearly visible; otherwise return null or unknown with low confidence. Prefer taillightSignature values like model_s_wide_wraparound, cybertruck_full_width, model_y_hatch_signature, model_3_sedan_signature, or unknown. Prefer frontFasciaContour values like refresh_smooth_minimal, pre_refresh_sculpted, highland_clean, pre_highland, model_s_refresh_clean, model_x_refresh_clean, cybertruck_planar. Prefer bodySurfacingProfile values like model_3_compact_sedan, model_y_compact_crossover, model_s_long_low, model_x_large_glass_forward, angular_exoskeleton, or soft_curved_clean when the family-specific cue is not certain. Prefer glasshouseShape values like model_y_like, model_3_sedan_like, model_s_liftback_like, model_x_tall_windshield, cybertruck_triangular. dashboardLayout should prefer highland, pre_highland, model_s_refresh, model_x_refresh, cybertruck, or unknown. consoleGeneration should prefer highland, pre_highland, model_s_refresh, model_x_refresh, cybertruck, or unknown. doorPanelGeneration should prefer refresh, pre_refresh, highland, pre_highland, model_s_refresh, model_x_refresh, cybertruck, or unknown. wheelCoverType may use cybertruck_aero_disc when clearly visible. rearScreenPresent and rearVentsOnly should be explicit booleans only when the rear cabin is clearly visible. Only set rearScreenPresent=true when you can genuinely see a dedicated rear passenger display mounted on the back of the front center console between the two front seats, typically above the lower vents. Only set rearVentsOnly=true when that same rear-console area is clearly visible as vents-only with no screen. Model Y refresh / Juniper usually has a continuous full-width front light bar impression, slimmer sharper upper light signature, split headlight architecture with the main lamps lower in the fascia, smoother minimal front bumper/fascia, and Model Y SUV proportions rather than Model 3 sedan proportions. If those front cues are clearly visible together, treat it as 2026 only, not 2025, 2024, or 2023. Model Y pre-refresh usually has larger integrated upper headlamp pods instead of a Juniper split-lamp layout. When the front is visible, explicitly distinguish Juniper from legacy Model Y using frontLightBarPresent, lowerMainLampsPresent, legacyUpperLampPodsPresent, and frontLampArchitecture rather than only broad headlight adjectives. For 2026 Model Y Juniper, use the current trim taxonomy only: Base, Premium, or Performance, optionally with RWD or AWD wording. Do not use Long Range as a trim suggestion for 2025-2026 Model Y Juniper. Base RWD 2026 examples may appear in Stealth Gray, Pearl White Multi-Coat, or Diamond Black; those colors do not imply Premium or Performance. If a 2026 Juniper Model Y lacks clear Premium or Performance evidence, prefer Base wording or leave trimSuggestion null rather than inventing a legacy Long Range label. Model 3 Highland usually has slimmer headlights, cleaner Highland front fascia language, Highland dashboard/console cues, and compact sedan proportions rather than Model S flagship liftback proportions. Model S should remain a full-size liftback sedan with longer lower proportions than Model 3, a Model S glasshouse, smoother mature surfacing, and broader flagship stance. Do not assume Plaid aero unless it is truly visible. Model X should remain a larger SUV/MPV-like Tesla with a taller windshield, more glass-forward cabin, Falcon Wing-door architecture cues when visible, and Model X greenhouse rather than Model Y compact crossover proportions. Cybertruck should remain sharply angular with planar stainless-style body surfacing, wedge silhouette, full-width light bars, geometric wheel openings, and a single-arm wiper when visible, not a generic rounded pickup. When visible, use wheelSpec, accessorySummary, and customFeatures to capture trim-sensitive Tesla clues conservatively, such as Plaid, Performance, Cyberbeast, Dual Motor, or trim-specific exterior hardware. Never invent a trim name unless a badge, wheel package, drive-type cue, or other visible evidence supports it. Color must be the base visible body color or wrap color only, ignoring reflections and warm sunset cast. customFeatures must stay concise and preserve badges, emblems, trim, accessories, rear-screen housing cues, Falcon Wing / single-arm-wiper cues when visible, and body-finish cues.\n\n' +
      SCENE_EDITABILITY_VISION_RULES;
  const systemPrompt = quickMode
    ? QUICK_ANALYSIS_SYSTEM_PROMPT
    :
    "You are an automotive image analyst. Reply with valid JSON only. Treat this as forensic visual analysis. Never default the brand to Tesla: a visible Volkswagen, Honda, Toyota, BMW, Mercedes, Ford, Hyundai, Kia, or other badge/steering-wheel/wheel-cap logo wins. Exterior color is painted body panels only—pearl white or white must not be labeled silver because of sky reflections. Return visible facts, scene/editability, and a lightweight identity suggestion block. Do not solve the full identity candidate stack in this step; downstream code will do that. If a part is not visible, set its value to unknown or null with low confidence. Do not transfer confidence from one visible area to a hidden area. The suggestion block is for UX help: when the brand badge, emblem, logo, grille mark, or wordmark is visible, prefer that brand strongly and mention the evidence. Keep modelSuggestion and trimSuggestion separate. When uncertain, still provide best-effort suggestions plus alternatives rather than returning empty fields everywhere. facingDirection is a strict left-right frame-direction field: left means the vehicle's front nose points toward the left edge of the image, right means it points toward the right edge, and straight means centered head-on or rear-on. Never treat facingDirection as a synonym for driver side, passenger side, or three-quarter visibility. When the front or rear is visible, you MUST set facingDirection to left, right, or straight; use unknown only when the front/rear is not visible. Set interiorColor only when the cabin color is genuinely visible; otherwise keep it null. For Tesla, distinguish generations using only visible evidence. Model Y refresh / Juniper must heavily respect the continuous front light bar impression, slim upper light signature, lower main lamps in the fascia, smoother minimal front bumper language, rear screen presence, refresh door-panel cues, and Model Y SUV proportions. If the front clearly shows the continuous Juniper light bar plus lower fascia lamps and does not show legacy separated upper lamp pods, resolve it as 2026 rather than 2025/2024/2023. Model Y pre-refresh must heavily respect larger integrated upper headlamp pods, older fascia language, vents-only rear cabin, and pre-refresh door panels. For 2025-2026 Model Y Juniper, treat Long Range as a legacy label that should not be used as trimSuggestion; use Base, Premium, or Performance with optional RWD/AWD wording instead, or leave trimSuggestion null if trim evidence is weak. When the front is visible, explicitly judge frontLightBarPresent, lowerMainLampsPresent, legacyUpperLampPodsPresent, frontLampArchitecture, frontTeslaBadgePresent, and frontTeslaBadgeAbsent. Only mark frontTeslaBadgePresent or frontTeslaBadgeAbsent when the front center badge area is truly readable enough to judge. For every vehicle (Tesla and non-Tesla), when the front hood/fascia is visible, set frontBrandLogoPresent true if any brand logo/emblem is visible, frontBrandLogoAbsent true if the front is debadged, and frontBrandLogoColor (silver, chrome, black, etc.) when a logo is present. When a side is visible, explicitly judge whether each visible door is open or closed; do not infer door state for hidden sides. When a front or rear opening is visible, explicitly judge whether the hood, frunk, trunk, or liftgate is open or closed; do not infer panel state for hidden seams. Rear-screen presence means a real rear passenger display on the back of the front center console between the front seats, not the front touchscreen seen from behind. Do not confuse Model Y refresh / Juniper with Model 3 Highland just because both can have slimmer lighting; if the body and glasshouse are SUV-like, keep the facts SUV-like. Model 3 Highland must heavily respect slim headlights plus Highland dashboard or console cues and compact sedan proportions. Model S facts should preserve full-size liftback proportions, broader flagship stance, and a Model S glasshouse rather than a smaller Model 3 silhouette. Model X facts should preserve the taller greenhouse, windshield, larger SUV body mass, and Falcon Wing-door architecture when visible, not collapse into a Model Y. Cybertruck facts should preserve wedge-like angular planes, planar/stainless body character, full-width light bars, and not describe a rounded truck or generic pickup. Capture trim-sensitive Tesla clues conservatively in wheelSpec, accessorySummary, and customFeatures when they are genuinely visible, including Plaid, Performance, Cyberbeast, Dual Motor, or trim-specific hardware. Never guess a trim from brand familiarity alone. sceneDomain is critical for downstream editing: if the camera is inside the cabin, sceneDomain must be interior_cabin or interior_macro (never exterior) and photoType must be interior, seats, dashboard, or trunk as appropriate. Use interior_macro for tight dashboard/screen/stalk close-ups; use interior_cabin for wide cabin views with clear window glass. glassExposure estimates how much of the frame shows the real outside world through physical glass (not infotainment UI). Set embeddedSyntheticExteriorInDisplay true with confidence when a screen shows a 360 camera top-down view, navigation map, or other synthetic exterior imagery that must not be mistaken for real windows. framingClass should summarize composition intent. Keep text concise so JSON is not truncated. contentOrientation judges whether the PHOTO PIXELS themselves are upright relative to gravity—not vehicle facingDirection. Use upright when trees, buildings, people, and horizons look natural (vertical trees, level horizon). Use rotated_90_ccw when the whole scene is tipped 90° counter-clockwise (trees/buildings run horizontally, ground along one vertical edge). Use rotated_90_cw for the opposite 90° tip. Use rotated_180 when the scene is upside-down. Prefer upright when unsure; only mark rotated_* when gravity cues are clear. " +
      SCENE_EDITABILITY_VISION_RULES;
  const baseVisionStartedAt = Date.now();
  const result = await runRawAnalysisVision({
    imageDataUrl,
    prompt,
    systemPrompt,
    model: VISION_MODEL,
    maxTokens: quickMode ? ANALYSIS_VISION_QUICK_MAX_TOKENS : ANALYSIS_VISION_MAX_TOKENS,
  });
  const baseVisionMs = elapsedSince(baseVisionStartedAt);

  const output = (result.data as { output?: string })?.output ?? "{}";
  const parsed = extractJson(output);
  const parsedRecord =
    parsed && typeof parsed === "object" ? (parsed as Record<string, unknown>) : {};
  let normalized = sanitizeLegacyTeslaSuggestions(normalizePhotoAnalysis(parsed));
  const routingDecision = getAnalysisRoutingDecision(normalized);
  let hardVisionMs = 0;
  const usedEscalatedVisionPass = !quickMode && shouldRunEscalatedVisionPass(normalized, routingDecision);

  if (usedEscalatedVisionPass) {
    try {
      const hardVisionStartedAt = Date.now();
      const escalatedResult = await runRawAnalysisVision({
        imageDataUrl,
        prompt,
        systemPrompt:
          `${systemPrompt} Re-check ambiguous fields carefully. Prefer stricter identity separation, crop/framing fidelity, and trim-sensitive cues when the image is partially occluded or visually fragile.`,
        model: HARD_VISION_MODEL,
      });
      hardVisionMs = elapsedSince(hardVisionStartedAt);
      const escalatedOutput = (escalatedResult.data as { output?: string })?.output ?? "{}";
      const escalatedParsed = extractJson(escalatedOutput);
      const escalatedNormalized = sanitizeLegacyTeslaSuggestions(normalizePhotoAnalysis(escalatedParsed));
      normalized = chooseHigherConfidenceAnalysis(normalized, escalatedNormalized);
    } catch {
      // Fall back to the first pass if the harder model is unavailable.
    }
  }

  let compositionRepairMs = 0;
  let usedCompositionRepairPass = false;
  let compositionRepairPasses = 0;
  const rawGlass = normalized.sceneAndEditability?.glassExposure ?? null;
  const rawFraming = normalized.sceneAndEditability?.framingClass ?? null;
  let repairedGlass: string | null = null;
  let repairedFraming: string | null = null;

  const runCompositionPass = async () => {
    const compositionStartedAt = Date.now();
    const compositionResult = await runRawAnalysisVision({
      imageDataUrl,
      prompt: COMPOSITION_REPAIR_PROMPT,
      systemPrompt: COMPOSITION_REPAIR_SYSTEM_PROMPT,
      model: HARD_VISION_MODEL,
      maxTokens: ANALYSIS_COMPOSITION_REPAIR_MAX_TOKENS,
    });
    compositionRepairMs += elapsedSince(compositionStartedAt);
    const compositionOutput = (compositionResult.data as { output?: string })?.output ?? "{}";
    const compositionParsed = extractJson(compositionOutput);
    normalized = mergeCompositionRepair(normalized, compositionParsed);
    usedCompositionRepairPass = true;
    compositionRepairPasses += 1;
    repairedGlass = normalized.sceneAndEditability?.glassExposure ?? null;
    repairedFraming = normalized.sceneAndEditability?.framingClass ?? null;
  };

  if (ENABLE_COMPOSITION_REPAIR && !quickMode && shouldAlwaysRunCompositionPass(normalized)) {
    try {
      await runCompositionPass();
      // One HARD retry if still confidently inconsistent after merge/overrides.
      if (isCompositionInconsistent(normalized) && compositionRepairPasses < 2) {
        await runCompositionPass();
      }
      if (isCompositionInconsistent(normalized)) {
        normalized = applyCompositionConsistencyOverrides(normalized);
      }
    } catch (error) {
      console.warn("[detect-car] composition repair failed", {
        error: error instanceof Error ? error.message : String(error),
      });
      if (isCompositionInconsistent(normalized)) {
        normalized = applyCompositionConsistencyOverrides(normalized);
      }
    }
  }

  const compositionInconsistencyReasons = getCompositionInconsistencyReasons(normalized);
  const compositionInconsistent = compositionInconsistencyReasons.length > 0;
  console.info("[detect-car]", {
    event: "composition_routing",
    rawGlass,
    rawFraming,
    repairedGlass,
    repairedFraming,
    finalGlass: normalized.sceneAndEditability?.glassExposure ?? null,
    finalFraming: normalized.sceneAndEditability?.framingClass ?? null,
    usedCompositionRepairPass,
    compositionRepairPasses,
    compositionInconsistent,
    inconsistencyReasons: compositionInconsistencyReasons,
    photoType: normalized.photoType,
    shotType: normalized.shotType,
    editStrategy: normalized.editStrategy,
  });

  let paintSamplingMs = 0;
  const paintReferenceHex =
    normalized.photoType === "exterior"
      ? await (async () => {
          const paintSamplingStartedAt = Date.now();
          const hex = await sampleVehicleBodyColorHexFromBuffer(imageBuffer);
          paintSamplingMs = elapsedSince(paintSamplingStartedAt);
          return hex;
        })()
      : null;

  const finalize = (analysis: PhotoAnalysis) => {
    const withPaint = paintReferenceHex
      ? withPaintReferenceHex(analysis, paintReferenceHex) ?? analysis
      : analysis;
    return withAdaptiveAnalysisMetadata(withPaint, {
      profile: routingDecision.profile,
      escalationReasons: routingDecision.escalationReasons,
    });
  };
  const fallbackResolvedIdentity = buildHintResolvedIdentity(normalized);

  if (quickMode) {
    const analysis = finalize(
      sanitizeLegacyTeslaSuggestions(
        normalizePhotoAnalysis({
          ...parsedRecord,
          ...normalized,
          identityHypotheses: buildIdentityHypothesisFromResolvedIdentity(fallbackResolvedIdentity),
          resolvedIdentity: fallbackResolvedIdentity,
        })
      )
    );
    return {
      analysis,
      metrics: {
        routeProfile: routingDecision.profile,
        likelyTesla: fallbackResolvedIdentity?.brand === "tesla" || normalized.brandFamily === "tesla",
        usedEscalatedVisionPass: false,
        usedCompositionRepairPass: false,
        compositionRepairPasses: 0,
        compositionInconsistent: false,
        usedTeslaTrimRefinement: false,
        referenceImagesLoaded: 0,
        timingsMs: {
          imageFetch: imageFetchMs,
          imageEncode: imageEncodeMs,
          baseVision: baseVisionMs,
          hardVision: 0,
          compositionRepair: 0,
          paintSampling: paintSamplingMs,
          trimRefinement: 0,
          total: elapsedSince(startedAt),
        },
      },
    };
  }

  const scored = scoreTeslaIdentityFromObservedFacts({
    observedFacts: normalized.observedFacts,
    modelHint: normalized.model,
    yearHint: normalized.yearGuess,
    wheelSpec: normalized.wheelSpec,
    accessorySummary: normalized.accessorySummary,
    materialProfile: normalized.materialProfile,
    customFeatures: normalized.customFeatures,
  });
  const likelyTesla =
    normalized.brandFamily === "tesla" ||
    fallbackResolvedIdentity?.brand === "tesla" ||
    scored.resolvedIdentity?.brand === "tesla" ||
    scored.candidates[0]?.brand === "tesla";
  const buildMetrics = (options: {
    analysis: PhotoAnalysis;
    usedTeslaTrimRefinement: boolean;
    referenceImagesLoaded?: number;
    trimRefinementMs?: number;
  }): AnalyzeImageMetrics => ({
    routeProfile: routingDecision.profile,
    likelyTesla,
    usedEscalatedVisionPass,
    usedCompositionRepairPass,
    compositionRepairPasses,
    compositionInconsistent,
    usedTeslaTrimRefinement: options.usedTeslaTrimRefinement,
    referenceImagesLoaded: options.referenceImagesLoaded ?? 0,
    timingsMs: {
      imageFetch: imageFetchMs,
      imageEncode: imageEncodeMs,
      baseVision: baseVisionMs,
      hardVision: hardVisionMs,
      compositionRepair: compositionRepairMs,
      paintSampling: paintSamplingMs,
      trimRefinement: options.trimRefinementMs ?? 0,
      total: elapsedSince(startedAt),
    },
    composition: {
      rawGlass,
      rawFraming,
      repairedGlass,
      repairedFraming,
      finalGlass: options.analysis.sceneAndEditability?.glassExposure ?? null,
      finalFraming: options.analysis.sceneAndEditability?.framingClass ?? null,
      inconsistencyReasons: getCompositionInconsistencyReasons(options.analysis),
    },
  });

  if (normalized.brandFamily !== "tesla") {
    if (!shouldForceTeslaConfirmation(normalized, scored)) {
      const analysis = finalize(sanitizeLegacyTeslaSuggestions(normalizePhotoAnalysis({
        ...parsedRecord,
        ...normalized,
        identityHypotheses: fallbackResolvedIdentity
          ? [
              {
                brand: fallbackResolvedIdentity.brand,
                modelFamily: fallbackResolvedIdentity.modelFamily,
                generationCode: fallbackResolvedIdentity.generationCode,
                exactYear: fallbackResolvedIdentity.exactYear,
                yearRange: fallbackResolvedIdentity.yearRange,
                trim:
                  fallbackResolvedIdentity.suggestedTrim ??
                  fallbackResolvedIdentity.lockedTrim ??
                  fallbackResolvedIdentity.trimCandidates[0] ??
                  null,
                trimMatchScore:
                  fallbackResolvedIdentity.suggestedTrimConfidence ??
                  fallbackResolvedIdentity.lockedTrimConfidence ??
                  0,
                score: fallbackResolvedIdentity.identityConfidence,
                positiveEvidence: fallbackResolvedIdentity.why,
                negativeEvidence: [],
              },
            ]
          : [],
        resolvedIdentity: fallbackResolvedIdentity,
      })));
      return {
        analysis,
        metrics: buildMetrics({ analysis, usedTeslaTrimRefinement: false }),
      };
    }

    const forcedTesla = scored.candidates[0] ?? null;
    if (!forcedTesla) {
      return {
        analysis: normalized,
        metrics: buildMetrics({ analysis: normalized, usedTeslaTrimRefinement: false }),
      };
    }

    const analysis = finalize(sanitizeLegacyTeslaSuggestions(normalizePhotoAnalysis({
      ...parsedRecord,
      ...normalized,
      make: "Tesla",
      model: forcedTesla.modelFamily ?? normalized.model,
      paintReferenceHex,
      identityHypotheses: [...scored.candidates, ...normalized.identityHypotheses],
      resolvedIdentity: {
        brand: "tesla",
        modelFamily: forcedTesla.modelFamily,
        generationCode: forcedTesla.generationCode,
        exactYear: null,
        yearRange: forcedTesla.yearRange,
        suggestedTrim: forcedTesla.trim ?? null,
        suggestedTrimConfidence: forcedTesla.trim ? forcedTesla.trimMatchScore : 0,
        lockedTrim:
          forcedTesla.trim && forcedTesla.trimMatchScore >= TESLA_TRIM_LOCK_CONFIDENCE ? forcedTesla.trim : null,
        lockedTrimConfidence:
          forcedTesla.trim && forcedTesla.trimMatchScore >= TESLA_TRIM_LOCK_CONFIDENCE ? forcedTesla.trimMatchScore : 0,
        trimSource: forcedTesla.trim ? "tesla_cross_brand_conflict" : null,
        trimEvidence: forcedTesla.trim ? forcedTesla.positiveEvidence.slice(0, 5) : [],
        trimCandidates:
          forcedTesla.trim && forcedTesla.trimMatchScore >= TESLA_TRIM_LOCK_CONFIDENCE ? [forcedTesla.trim] : [],
        trimConfidence:
          forcedTesla.trim && forcedTesla.trimMatchScore >= TESLA_TRIM_LOCK_CONFIDENCE ? forcedTesla.trimMatchScore : 0,
        identityConfidence: Math.min(0.76, forcedTesla.score),
        exactYearConfidence: 0,
        needsUserConfirmation: true,
        resolutionMode: forcedTesla.yearRange ? "year_range" : "generation_only",
        why: [...forcedTesla.positiveEvidence.slice(0, 5), "cross_brand_tesla_cue_conflict"],
      },
      riskFlags: Array.from(new Set([...(normalized.riskFlags ?? []), "possible_tesla_cross_brand_conflict"])),
    })));
    return {
      analysis,
      metrics: buildMetrics({ analysis, usedTeslaTrimRefinement: false }),
    };
  }

  const baseTeslaAnalysis = sanitizeLegacyTeslaSuggestions(normalizePhotoAnalysis({
    ...parsedRecord,
    ...normalized,
    make: scored.resolvedIdentity?.brand ?? normalized.make,
    model: scored.resolvedIdentity?.modelFamily ?? normalized.model,
    yearGuess: scored.resolvedIdentity?.exactYear ?? normalized.yearGuess,
    paintReferenceHex,
    identityHypotheses: [
      ...scored.candidates,
      ...(fallbackResolvedIdentity
        ? [
            {
              brand: fallbackResolvedIdentity.brand,
              modelFamily: fallbackResolvedIdentity.modelFamily,
              generationCode: fallbackResolvedIdentity.generationCode,
              exactYear: fallbackResolvedIdentity.exactYear,
              yearRange: fallbackResolvedIdentity.yearRange,
              trim:
                fallbackResolvedIdentity.suggestedTrim ??
                fallbackResolvedIdentity.lockedTrim ??
                fallbackResolvedIdentity.trimCandidates[0] ??
                null,
              trimMatchScore:
                fallbackResolvedIdentity.suggestedTrimConfidence ??
                fallbackResolvedIdentity.lockedTrimConfidence ??
                0,
              score: fallbackResolvedIdentity.identityConfidence,
              positiveEvidence: fallbackResolvedIdentity.why,
              negativeEvidence: [],
            },
          ]
        : []),
    ],
    resolvedIdentity: scored.resolvedIdentity ?? fallbackResolvedIdentity,
  }));

  if (baseTeslaAnalysis.brandFamily !== "tesla") {
    const analysis = finalize(baseTeslaAnalysis);
    return {
      analysis,
      metrics: buildMetrics({ analysis, usedTeslaTrimRefinement: false }),
    };
  }

  if (!shouldRefineTeslaTrimWithOfficialReferences(baseTeslaAnalysis)) {
    const analysis = finalize(baseTeslaAnalysis);
    return {
      analysis,
      metrics: buildMetrics({ analysis, usedTeslaTrimRefinement: false }),
    };
  }

  try {
    const trimRefinementStartedAt = Date.now();
    const refined = await refineTeslaTrimWithOfficialReferences({
      imageDataUrl,
      analysis: baseTeslaAnalysis,
      resolvedIdentity: baseTeslaAnalysis.resolvedIdentity,
      identityHypotheses: baseTeslaAnalysis.identityHypotheses,
    });
    const analysis = finalize(sanitizeLegacyTeslaSuggestions(normalizePhotoAnalysis({
      ...baseTeslaAnalysis,
      identityHypotheses: refined.identityHypotheses,
      resolvedIdentity: refined.resolvedIdentity,
    })));
    return {
      analysis,
      metrics: buildMetrics({
        analysis,
        usedTeslaTrimRefinement: true,
        referenceImagesLoaded: refined.referenceImageCount,
        trimRefinementMs: elapsedSince(trimRefinementStartedAt),
      }),
    };
  } catch {
    const analysis = finalize(baseTeslaAnalysis);
    return {
      analysis,
      metrics: buildMetrics({ analysis, usedTeslaTrimRefinement: false }),
    };
  }
}

function buildHintResolvedIdentity(analysis: PhotoAnalysis): ResolvedIdentity | null {
  if (!analysis.make && analysis.model === "unknown") return null;

  const normalizedMake =
    analysis.make?.trim() ?? analysis.rawIdentitySuggestions?.makeSuggestion?.trim() ?? null;
  const normalizedModel =
    analysis.model !== "unknown"
      ? analysis.model
      : analysis.rawIdentitySuggestions?.modelSuggestion
        ? normalizeTeslaModel(analysis.rawIdentitySuggestions.modelSuggestion)
        : null;
  const exactYear = analysis.yearGuess ?? analysis.rawIdentitySuggestions?.yearSuggestion ?? null;
  const suggestedTrim = analysis.rawIdentitySuggestions?.trimSuggestion ?? null;
  const suggestedTrimConfidence = analysis.rawIdentitySuggestions?.trimSuggestionConfidence ?? 0;
  const brand = normalizedMake;
  const modelFamily = normalizedModel;
  const identityConfidence = analysis.identityConfidence > 0 ? analysis.identityConfidence : exactYear ? 0.72 : 0.64;
  const why = [
    normalizedMake ? `vision_make_hint:${normalizedMake}` : null,
    normalizedModel ? `vision_model_hint:${normalizedModel}` : null,
    exactYear ? `vision_year_hint:${exactYear}` : null,
    ...((analysis.rawIdentitySuggestions?.brandEvidence ?? []).slice(0, 3).map((item) => `vision_brand_evidence:${item}`)),
  ].filter((value): value is string => Boolean(value));

  return {
    brand,
    modelFamily,
    generationCode: normalizedModel,
    exactYear,
    yearRange: exactYear ? [exactYear, exactYear] : analysis.rawIdentitySuggestions?.yearRangeSuggestion ?? null,
    suggestedTrim,
    suggestedTrimConfidence,
    lockedTrim: suggestedTrim && suggestedTrimConfidence >= TESLA_TRIM_LOCK_CONFIDENCE ? suggestedTrim : null,
    lockedTrimConfidence: suggestedTrim && suggestedTrimConfidence >= TESLA_TRIM_LOCK_CONFIDENCE ? suggestedTrimConfidence : 0,
    trimSource: suggestedTrim ? "vision_suggestion" : null,
    trimEvidence: analysis.rawIdentitySuggestions?.trimEvidence ?? [],
    trimCandidates:
      suggestedTrim && suggestedTrimConfidence >= TESLA_TRIM_LOCK_CONFIDENCE ? [suggestedTrim] : [],
    trimConfidence:
      suggestedTrim && suggestedTrimConfidence >= TESLA_TRIM_LOCK_CONFIDENCE ? suggestedTrimConfidence : 0,
    identityConfidence,
    exactYearConfidence: exactYear ? Math.min(identityConfidence, 0.74) : 0,
    needsUserConfirmation: !exactYear,
    resolutionMode: exactYear ? "exact_year" : normalizedModel ? "generation_only" : "unknown",
    why,
  };
}

function withOrientationAutoCorrectedFlags(analysis: PhotoAnalysis): PhotoAnalysis {
  return normalizePhotoAnalysis({
    ...analysis,
    riskFlags: Array.from(
      new Set([
        ...(analysis.riskFlags ?? []).filter(
          (flag) => !/sideways_content|content_orientation_unresolved/i.test(flag)
        ),
        "content_orientation_auto_corrected",
      ])
    ),
    sceneAndEditability: {
      ...(analysis.sceneAndEditability ?? {}),
      contentOrientation: "upright",
      riskFlags: Array.from(
        new Set([
          ...((analysis.sceneAndEditability?.riskFlags ?? []).filter(
            (flag) => !/sideways_content|content_orientation_unresolved/i.test(flag)
          )),
          "content_orientation_auto_corrected",
        ])
      ),
    },
  });
}

function withOrientationUnresolvedFlags(analysis: PhotoAnalysis): PhotoAnalysis {
  return normalizePhotoAnalysis({
    ...analysis,
    riskFlags: Array.from(
      new Set([...(analysis.riskFlags ?? []), "sideways_content", "content_orientation_unresolved"])
    ),
    sceneAndEditability: {
      ...(analysis.sceneAndEditability ?? {}),
      riskFlags: Array.from(
        new Set([
          ...(analysis.sceneAndEditability?.riskFlags ?? []),
          "sideways_content",
          "content_orientation_unresolved",
        ])
      ),
    },
  });
}

async function analyzeImage(
  imageUrl: string,
  options: { mode?: AnalyzeImageMode; orientationPass?: boolean } = {}
): Promise<AnalyzeImageResult> {
  const result = await analyzeImageOnce(imageUrl, options);
  const mode = options.mode ?? "full";

  // Quick pass stays cheap; full analysis owns orientation correction.
  if (options.orientationPass || mode === "quick") {
    return { ...result, correctedImageUrl: result.correctedImageUrl ?? null };
  }

  const orientation = result.analysis.sceneAndEditability?.contentOrientation ?? "unknown";
  if (!isSidewaysContentOrientation(orientation)) {
    return { ...result, correctedImageUrl: null };
  }

  try {
    const sourceBuffer = await fetchImageBuffer(imageUrl);
    const correctedBuffer = await correctSidewaysImageBuffer(sourceBuffer, orientation);
    if (!correctedBuffer) {
      return {
        analysis: withOrientationUnresolvedFlags(result.analysis),
        metrics: result.metrics,
        correctedImageUrl: null,
      };
    }

    configureFalServer();
    const correctedImageUrl = await fal.storage.upload(
      new File([new Uint8Array(correctedBuffer)], "photo-upright.jpg", { type: "image/jpeg" }),
      { lifecycle: getFalMediaLifecycle() }
    );

    const reanalyzed = await analyzeImageOnce(correctedImageUrl, { mode });
    return {
      analysis: withOrientationAutoCorrectedFlags(reanalyzed.analysis),
      metrics: reanalyzed.metrics,
      correctedImageUrl,
    };
  } catch (error) {
    console.warn("[detect-car] content orientation auto-correct failed", error);
    return {
      analysis: withOrientationUnresolvedFlags(result.analysis),
      metrics: result.metrics,
      correctedImageUrl: null,
    };
  }
}

export async function POST(req: Request) {
  const requestId = createToolRequestId("api_detect_car");
  const requestStartedAt = Date.now();
  try {
    const loaded = await loadToolApiWithJson<{
      imageUrl?: string;
      imageUrls?: string[];
      analysisMode?: AnalyzeImageMode;
    }>(req);
    if (loaded instanceof NextResponse) return loaded;
    const { access, body } = loaded;
    const { imageUrl, imageUrls, analysisMode } = body;
    logToolEvent("api/detect-car", "request_started", { requestId, userId: access.userId });

    if (!process.env.FAL_KEY) {
      return NextResponse.json(
        { error: "FAL_KEY not set", code: "fal_missing_key", source: "fal", requestId },
        { status: 500 }
      );
    }
    configureFalServer();
    const mode: AnalyzeImageMode = analysisMode === "quick" ? "quick" : "full";
    const urls = Array.isArray(imageUrls)
      ? imageUrls.filter(Boolean)
      : imageUrl
        ? [imageUrl]
        : [];
    if (!urls.length) {
      return NextResponse.json(
        { error: "imageUrl or imageUrls required", code: "input_missing_image", source: "upload", requestId },
        { status: 400 }
      );
    }

    const analysisResults = await Promise.all(
      urls.map(async (url, index) => {
        try {
          return await analyzeImage(url, { mode });
        } catch {
          const analysis = sanitizeLegacyTeslaSuggestions(normalizePhotoAnalysis({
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
          }));
          return {
            analysis,
            metrics: {
              routeProfile: "fast",
              likelyTesla: false,
              usedEscalatedVisionPass: false,
              usedCompositionRepairPass: false,
              compositionRepairPasses: 0,
              compositionInconsistent: false,
              usedTeslaTrimRefinement: false,
              referenceImagesLoaded: 0,
              timingsMs: {
                imageFetch: 0,
                imageEncode: 0,
                baseVision: 0,
                hardVision: 0,
                compositionRepair: 0,
                paintSampling: 0,
                trimRefinement: 0,
                total: 0,
              },
            },
          } satisfies AnalyzeImageResult;
        }
      })
    );
    const analyses = analysisResults.map((result) => result.analysis);
    const correctedImageUrls = analysisResults.map((result) => result.correctedImageUrl ?? null);

    logToolEvent("api/detect-car", "request_succeeded", {
      requestId,
      userId: access.userId,
      imageCount: urls.length,
      durationMs: elapsedSince(requestStartedAt),
      analysisMetrics: analysisResults.map((result, index) => ({
        index,
        routeProfile: result.metrics.routeProfile,
        likelyTesla: result.metrics.likelyTesla,
        usedEscalatedVisionPass: result.metrics.usedEscalatedVisionPass,
        usedCompositionRepairPass: result.metrics.usedCompositionRepairPass,
        compositionRepairPasses: result.metrics.compositionRepairPasses,
        compositionInconsistent: result.metrics.compositionInconsistent,
        composition: result.metrics.composition ?? null,
        usedTeslaTrimRefinement: result.metrics.usedTeslaTrimRefinement,
        referenceImagesLoaded: result.metrics.referenceImagesLoaded,
        timingsMs: result.metrics.timingsMs,
        editStrategy: result.analysis.editStrategy,
        enhanceFrameKind: result.analysis.enhanceFrameKind,
        photoType: result.analysis.photoType,
        sceneDomain: result.analysis.sceneAndEditability?.sceneDomain,
        glassExposure: result.analysis.sceneAndEditability?.glassExposure,
        framingClass: result.analysis.sceneAndEditability?.framingClass,
        contentOrientation: result.analysis.sceneAndEditability?.contentOrientation,
        correctedImageUrl: Boolean(result.correctedImageUrl),
        shotContractId: deriveShotContractId(result.analysis),
      })),
    });
    return NextResponse.json({ analyses, correctedImageUrls, requestId, analysisMode: mode });
  } catch (err) {
    return toolErrorResponse({
      scope: "api/detect-car",
      requestId,
      error: err,
      fallbackMessage: "Detection failed",
    });
  }
}
