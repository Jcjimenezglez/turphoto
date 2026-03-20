#!/usr/bin/env node

import dotenv from "dotenv";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createClient } from "@supabase/supabase-js";

dotenv.config({ path: ".env.local" });

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DEFAULT_OUTPUT = path.resolve(__dirname, "../evals/golden-set-candidates.generated.json");
const DEFAULT_LIMIT = 150;

function getArgValue(flag) {
  const index = process.argv.indexOf(flag);
  if (index === -1) return null;
  return process.argv[index + 1] ?? null;
}

function normalizeString(value, fallback = null) {
  return typeof value === "string" && value.trim() ? value.trim() : fallback;
}

function normalizeArray(value) {
  return Array.isArray(value) ? value : [];
}

function normalizeMake(make) {
  const value = normalizeString(make, "unknown") ?? "unknown";
  if (value === "unknown") return value;
  return value
    .toLowerCase()
    .split(/[\s-]+/g)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

function compactFailureCorpus(entry) {
  if (!entry || typeof entry !== "object") return null;
  return {
    outcome: entry.outcome ?? null,
    shotId: entry.shotId ?? null,
    background: entry.background ?? null,
    lighting: entry.lighting ?? null,
    analysisSignals: normalizeArray(entry.analysisSignals),
    qaSignals: normalizeArray(entry.qaSignals),
    artifactFlags: normalizeArray(entry.artifactFlags),
    partFailures: normalizeArray(entry.partFailures),
    hardBlockReasons: normalizeArray(entry.hardBlockReasons),
    retryInstructions: normalizeArray(entry.retryInstructions),
    finalQaBlockReason: entry.finalQaBlockReason ?? null,
  };
}

function compactOutputQuality(value) {
  if (!value || typeof value !== "object") return null;
  return {
    score: typeof value.score === "number" ? value.score : null,
    label: value.label ?? null,
    reasons: normalizeArray(value.reasons),
    backgroundRequestMet: value.backgroundRequestMet ?? null,
    lightingRequestMet: value.lightingRequestMet ?? null,
    ranking: value.ranking ?? null,
    candidateDiagnostics: normalizeArray(value.candidateDiagnostics),
  };
}

function compactQa(value) {
  if (!value || typeof value !== "object") return null;
  return {
    decision: value.decision ?? null,
    reason: value.reason ?? null,
    sameVehicleScore: value.sameVehicleScore ?? null,
    sameModelScore: value.sameModelScore ?? null,
    sameColorScore: value.sameColorScore ?? null,
    sameCustomizationScore: value.sameCustomizationScore ?? null,
    backgroundMatchScore: value.backgroundMatchScore ?? null,
    lightingMatchScore: value.lightingMatchScore ?? null,
    sceneConsistencyScore: value.sceneConsistencyScore ?? null,
    artifactFlags: normalizeArray(value.artifactFlags),
    partFailures: normalizeArray(value.partFailures),
    hardBlockReasons: normalizeArray(value.hardBlockReasons),
    customizationDiffs: normalizeArray(value.customizationDiffs),
    partScores: value.partScores ?? {},
  };
}

function compactAnalysis(value) {
  if (!value || typeof value !== "object") return {};
  const scene = value.sceneAndEditability ?? {};
  return {
    make: value.make ?? null,
    model: value.model ?? null,
    yearGuess: value.yearGuess ?? null,
    photoType: value.photoType ?? scene.photoType ?? null,
    viewAngle: value.viewAngle ?? scene.viewAngle ?? null,
    shotType: value.shotType ?? scene.shotType ?? null,
    facingDirection: value.facingDirection ?? scene.facingDirection ?? null,
    vehiclePose: value.vehiclePose ?? null,
    cameraProfile: value.cameraProfile ?? null,
    cropState: value.cropState ?? scene.cropState ?? null,
    materialProfile: value.materialProfile ?? null,
    wheelSpec: value.wheelSpec ?? null,
    accessorySummary: value.accessorySummary ?? null,
    carLabel: value.carLabel ?? null,
    identityConfidence: value.identityConfidence ?? null,
    issues: normalizeArray(value.issues),
    riskFlags: normalizeArray(value.riskFlags),
    customFeatures: normalizeArray(value.customFeatures),
    resolvedIdentity: value.resolvedIdentity ?? null,
  };
}

function deriveSilverLabel(qaDecision, qa, outputQuality) {
  if (qaDecision === "pass") return "pass";
  if (qaDecision === "pass_with_warning") {
    const hardBlocks = normalizeArray(qa?.hardBlockReasons);
    const artifactFlags = normalizeArray(qa?.artifactFlags).map((item) => String(item).toLowerCase());
    if (!hardBlocks.length && artifactFlags.length > 0 && artifactFlags.every((flag) => flag === "qa_error")) {
      return "pass";
    }
    return "warning";
  }
  if (qaDecision === "retry" || qaDecision === "fail") return "fail";
  const outputScore = typeof outputQuality?.score === "number" ? outputQuality.score : 0;
  if (outputScore >= 90) return "warning";
  return "warning";
}

function inferDifficulty({ qa, feedbackSummary, shotType, outputQuality }) {
  const hardSignals = new Set([
    "dashboard_closeup",
    "dashboard_mid_backseat",
    "back_seats_from_front_side",
    "view_from_front_door",
    "trunk",
  ]);
  if (
    qa?.decision === "fail" ||
    feedbackSummary?.priority === "critical" ||
    normalizeArray(qa?.hardBlockReasons).length > 0 ||
    hardSignals.has(shotType)
  ) {
    return "hard";
  }
  if (
    qa?.decision === "retry" ||
    feedbackSummary?.priority === "warning" ||
    (typeof outputQuality?.score === "number" && outputQuality.score < 88)
  ) {
    return "medium";
  }
  return "easy";
}

function collectFailureTags({ qa, retryClass, feedbackSummary, analysis, shotType }) {
  const artifactFlags = normalizeArray(qa?.artifactFlags).map((item) => String(item).toLowerCase());
  const partFailures = normalizeArray(qa?.partFailures).map((item) => String(item).toLowerCase());
  const hardBlocks = normalizeArray(qa?.hardBlockReasons).map((item) => String(item).toLowerCase());
  const topCodes = normalizeArray(feedbackSummary?.topCodes).map((item) => String(item).toLowerCase());
  const tags = [];

  const pushTag = (tag) => {
    if (tag && !tags.includes(tag)) tags.push(tag);
  };

  if (artifactFlags.some((flag) => /orientation_flip|left_right_flip|mirrored_vehicle|facing_direction_changed/.test(flag))) {
    pushTag("orientation_flip");
  }
  if (artifactFlags.some((flag) => /pose_drift|angle_drift|wrong_angle/.test(flag))) {
    pushTag("pose_drift");
  }
  if (artifactFlags.some((flag) => /view_angle_changed/.test(flag))) {
    pushTag("view_angle_changed");
  }
  if (
    artifactFlags.some((flag) =>
      /crop_tightened|vehicle_cut_off_more|field_of_view_widened|off_center_became_centered|closeup_became_wide|hero_shot_regression|framing_mismatch|zoom_drift/.test(
        flag
      )
    ) ||
    retryClass === "crop_drift"
  ) {
    pushTag("crop_drift");
  }
  if (hardBlocks.includes("generation_mismatch")) pushTag("generation_drift");
  if (retryClass === "trim_mismatch") pushTag("trim_drift");
  if (
    hardBlocks.some((item) => /frontfascia|bodysurfacing|glasshouse|frontheadlights/.test(item)) ||
    partFailures.some((item) => /frontfascia|bodysurfacing|glasshouse|frontheadlights/.test(item)) ||
    retryClass === "identity_drift"
  ) {
    pushTag("vehicle_identity_drift");
  }
  if (
    artifactFlags.some((flag) => /missing_logo|wrong_logo|invented_logo|emblem_added|badge_added/.test(flag)) ||
    partFailures.some((item) => /badge|logo|emblem/.test(item))
  ) {
    pushTag("badge_logo_drift");
  }
  if (partFailures.some((item) => /wheel|tire/.test(item)) || retryClass === "wheel_drift") {
    pushTag("wheel_drift");
  }
  if (
    artifactFlags.some((flag) => /shade_shift|white_paint_warmed|yellow_cast_too_strong|neutral_surface_warmed/.test(flag))
  ) {
    pushTag("color_family_drift");
    pushTag("lighting_request_missed");
  }
  if (
    hardBlocks.some((item) => /rearcabin|doorpanels|centerconsole|dashboard|seats/.test(item)) ||
    partFailures.some((item) => /rearcabin|doorpanels|centerconsole|dashboard|seats/.test(item)) ||
    retryClass === "interior_layout_drift"
  ) {
    pushTag("interior_layout_drift");
  }
  if ((shotType ?? "").includes("trunk")) {
    if (
      hardBlocks.some((item) => /trunk|liftgate|rearopening/.test(item)) ||
      artifactFlags.some((item) => /trunk/.test(item))
    ) {
      pushTag("trunk_geometry_drift");
    }
  }
  if (
    artifactFlags.some((flag) => /scene_anchor_drift|location_identity_drift|warmer_than_anchor|cooler_than_anchor/.test(flag))
  ) {
    pushTag("scene_anchor_drift");
  }
  if (topCodes.includes("qa_false_negative")) pushTag("qa_false_negative");
  if (topCodes.includes("qa_false_positive")) pushTag("qa_false_positive");

  if (!tags.length && (qa?.decision === "retry" || qa?.decision === "fail")) {
    pushTag("vehicle_identity_drift");
  }

  return {
    primaryFailureTag: tags[0] ?? null,
    secondaryFailureTag: tags[1] ?? null,
    tags,
  };
}

function computeSelectionPriority({ silverLabel, difficulty, shotType, primaryFailureTag }) {
  let score = silverLabel === "fail" ? 100 : silverLabel === "warning" ? 70 : 50;
  if (difficulty === "hard") score += 20;
  if (difficulty === "medium") score += 10;
  if (["dashboard_closeup", "dashboard_mid_backseat", "back_seats_from_front_side", "trunk"].includes(shotType)) {
    score += 12;
  }
  if (["orientation_flip", "pose_drift", "view_angle_changed", "crop_drift", "interior_layout_drift"].includes(primaryFailureTag)) {
    score += 15;
  }
  return score;
}

async function loadRecentPhotoJobs(supabase, select, scanLimit) {
  const pageSize = 250;
  let from = 0;
  const rows = [];

  while (rows.length < scanLimit) {
    const { data, error } = await supabase
      .from("photo_jobs")
      .select(select)
      .order("created_at", { ascending: false })
      .range(from, from + pageSize - 1);
    if (error) throw new Error(error.message || "Failed to load photo_jobs");
    if (!data?.length) break;
    rows.push(...data);
    if (data.length < pageSize) break;
    from += pageSize;
  }

  return rows.slice(0, scanLimit);
}

async function loadPhotoSetsByIds(supabase, ids) {
  const uniqueIds = [...new Set(ids.filter(Boolean))];
  const chunkSize = 100;
  const rows = [];

  for (let index = 0; index < uniqueIds.length; index += chunkSize) {
    const chunk = uniqueIds.slice(index, index + chunkSize);
    const { data, error } = await supabase.from("photo_sets").select("id, photos_json").in("id", chunk);
    if (error) throw new Error(error.message || "Failed to load photo_sets");
    if (data?.length) rows.push(...data);
  }

  return rows;
}

function isStatementTimeoutError(error) {
  return /statement timeout/i.test(error instanceof Error ? error.message : String(error));
}

async function mineCandidatesWithRetry({ supabase, limit }) {
  const requestedScanMultiplierValue = Number(getArgValue("--scan-multiplier") ?? 12);
  const requestedScanMultiplier =
    Number.isFinite(requestedScanMultiplierValue) && requestedScanMultiplierValue > 0 ? requestedScanMultiplierValue : 12;
  const attempts = [...new Set([requestedScanMultiplier, 8, 6, 4, 3, 2])];
  let lastError = null;

  for (const scanMultiplier of attempts) {
    const scanLimit = Math.max(limit * scanMultiplier, 250);
    try {
      const photoJobs = await loadRecentPhotoJobs(
        supabase,
        "id, photo_set_id, photo_index, shot_id, original_url, enhanced_url, background, lighting, created_at, analysis, qa, output_quality, policy",
        scanLimit
      );
      const photoSets = await loadPhotoSetsByIds(
        supabase,
        photoJobs.map((job) => job.photo_set_id)
      );

      const photoSetMap = new Map(photoSets.map((set) => [set.id, Array.isArray(set.photos_json) ? set.photos_json : []]));
      const eligibleJobs = photoJobs.filter((job) => job.original_url && (job.qa || job.enhanced_url));
      const candidates = eligibleJobs
        .map((job) => {
          const entries = photoSetMap.get(job.photo_set_id) ?? [];
          const photoEntry = entries[job.photo_index] ?? null;
          return buildCandidate(job, photoEntry);
        })
        .sort((a, b) => b.selectionPriority - a.selectionPriority)
        .slice(0, limit);

      return { candidates, scanMultiplierUsed: scanMultiplier };
    } catch (error) {
      lastError = error;
      if (!isStatementTimeoutError(error) || scanMultiplier === attempts[attempts.length - 1]) {
        throw error;
      }
      console.warn(`Scan multiplier ${scanMultiplier} timed out, retrying with a smaller window...`);
    }
  }

  throw lastError ?? new Error("Failed to mine candidates.");
}

function buildCandidate(job, photoEntry) {
  const analysis = compactAnalysis(job.analysis);
  const qa = compactQa(job.qa);
  const outputQuality = compactOutputQuality(job.output_quality);
  const feedbackSummary =
    photoEntry && typeof photoEntry === "object" ? photoEntry.feedback_summary ?? null : null;
  const retryInstructions =
    photoEntry && typeof photoEntry === "object"
      ? normalizeArray(photoEntry.retry_instructions)
      : normalizeArray(job.policy?.retryInstructions);
  const failureCorpusEntry =
    photoEntry && typeof photoEntry === "object" ? compactFailureCorpus(photoEntry.failure_corpus_entry) : null;
  const shotType = normalizeString(analysis.shotType, normalizeString(job.shot_id, "unknown")) ?? "unknown";
  const silverLabel = deriveSilverLabel(qa?.decision ?? null, qa, outputQuality);
  const difficulty = inferDifficulty({ qa, feedbackSummary, shotType, outputQuality });
  const { primaryFailureTag, secondaryFailureTag } = collectFailureTags({
    qa,
    retryClass: normalizeString(job.policy?.retryClass, null),
    feedbackSummary,
    analysis,
    shotType,
  });
  const selectionPriority = computeSelectionPriority({
    silverLabel,
    difficulty,
    shotType,
    primaryFailureTag,
  });

  return {
    id: `candidate-${job.id}`,
    source: {
      photoJobId: job.id,
      photoSetId: job.photo_set_id,
      photoIndex: job.photo_index,
      originalUrl: job.original_url,
      enhancedUrl: job.enhanced_url ?? null,
      createdAt: job.created_at ?? null,
    },
    requestedBackground: normalizeString(job.background, null),
    requestedLighting: normalizeString(job.lighting, null),
    make: normalizeMake(analysis.make),
    shotType,
    difficulty,
    silverLabel,
    primaryFailureTag,
    secondaryFailureTag,
    selectionPriority,
    analysis,
    qa,
    outputQuality,
    feedbackSummary,
    retryClass: normalizeString(job.policy?.retryClass, null),
    retryInstructions,
    failureCorpusEntry,
    notes: [
      qa?.decision ? `qa:${qa.decision}` : "qa:none",
      outputQuality?.label ? `output:${outputQuality.label}` : null,
    ].filter(Boolean),
  };
}

async function main() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!supabaseUrl || !supabaseKey) {
    throw new Error("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env.local");
  }

  const outputPath = path.resolve(process.cwd(), getArgValue("--output") ?? DEFAULT_OUTPUT);
  const limitValue = Number(getArgValue("--limit") ?? DEFAULT_LIMIT);
  const limit = Number.isFinite(limitValue) && limitValue > 0 ? limitValue : DEFAULT_LIMIT;
  const supabase = createClient(supabaseUrl, supabaseKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  const { candidates, scanMultiplierUsed } = await mineCandidatesWithRetry({ supabase, limit });

  const payload = {
    datasetName: "turphoto-golden-set-candidates",
    version: "2026-03-20",
    generatedAt: new Date().toISOString(),
    candidateCount: candidates.length,
    notes: [
      "Candidates are automatically mined from production QA and job metadata.",
      "These labels are generated from runtime signals and are designed for fully automated benchmark construction.",
      `Mining scan multiplier used: ${scanMultiplierUsed}.`,
    ],
    candidates,
  };

  await mkdir(path.dirname(outputPath), { recursive: true });
  await writeFile(outputPath, `${JSON.stringify(payload, null, 2)}\n`, "utf8");

  console.log(`Wrote ${candidates.length} candidates to ${outputPath}`);
}

main().catch((error) => {
  console.error("Failed to mine golden-set candidates.");
  console.error(error instanceof Error ? error.message : String(error));
  process.exit(1);
});
