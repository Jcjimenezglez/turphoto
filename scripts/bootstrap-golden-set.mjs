#!/usr/bin/env node

import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DEFAULT_INPUT = path.resolve(__dirname, "../evals/golden-set-candidates.generated.json");
const DEFAULT_PILOT_OUTPUT = path.resolve(__dirname, "../evals/golden-set-pilot.v1.json");
const DEFAULT_V1_OUTPUT = path.resolve(__dirname, "../evals/golden-set-v1.json");
const DEFAULT_REPORT_OUTPUT = path.resolve(__dirname, "../evals/reports/golden-set-selection-report.json");

const PILOT_SHOT_QUOTAS = {
  front_3_4: 4,
  front: 2,
  driver_side: 2,
  passenger_side: 2,
  rear_3_4: 2,
  rear: 1,
  dashboard_closeup: 2,
  dashboard_mid_backseat: 2,
  front_seats: 1,
  back_seats_from_front_side: 1,
  trunk: 1,
};

const V1_SHOT_QUOTAS = {
  front_3_4: 16,
  front: 8,
  driver_side: 8,
  passenger_side: 6,
  rear_3_4: 8,
  rear: 4,
  dashboard_closeup: 4,
  dashboard_mid_backseat: 6,
  front_seats: 4,
  back_seats_from_front_side: 4,
  view_from_front_door: 2,
  trunk: 2,
};

function sortByPriority(candidates) {
  return [...candidates].sort((a, b) => {
    const priorityDelta = (b.selectionPriority ?? 0) - (a.selectionPriority ?? 0);
    if (priorityDelta !== 0) return priorityDelta;
    return String(a.id).localeCompare(String(b.id));
  });
}

function isInteriorLike(shotType) {
  return [
    "dashboard_closeup",
    "dashboard_mid_backseat",
    "front_seats",
    "back_seats_from_front_side",
    "view_from_front_door",
  ].includes(shotType);
}

function buildExpectedPreservation(caseCandidate) {
  const shotType = caseCandidate.shotType;
  const interiorLike = isInteriorLike(shotType);
  const trunkLike = shotType === "trunk";

  return {
    mustKeepShotFamily: true,
    mustKeepOrientation: !interiorLike && !trunkLike,
    mustKeepCrop: true,
    mustKeepBadges: !interiorLike,
    mustKeepWheels: !interiorLike && !trunkLike,
    mustKeepColorFamily: !interiorLike,
    mustKeepInteriorLayout: interiorLike,
    mustKeepPanelStates: true,
  };
}

function buildExpectedAnalysis(caseCandidate) {
  const analysis = caseCandidate.analysis ?? {};
  return {
    photoType: analysis.photoType ?? null,
    viewAngle: analysis.viewAngle ?? null,
    shotType: analysis.shotType ?? caseCandidate.shotType ?? null,
    facingDirection: analysis.facingDirection ?? null,
    vehiclePose: analysis.vehiclePose ?? null,
    cameraProfile: analysis.cameraProfile ?? null,
    cropState: analysis.cropState ?? null,
  };
}

function buildReview(caseCandidate) {
  const feedbackSummary = caseCandidate.feedbackSummary ?? {};
  const rationale = [];
  if (caseCandidate.qa?.decision) rationale.push(`qa decision: ${caseCandidate.qa.decision}`);
  if (caseCandidate.primaryFailureTag) rationale.push(`primary tag: ${caseCandidate.primaryFailureTag}`);
  if (caseCandidate.secondaryFailureTag) rationale.push(`secondary tag: ${caseCandidate.secondaryFailureTag}`);
  if (caseCandidate.retryClass) rationale.push(`retry class: ${caseCandidate.retryClass}`);
  if (Array.isArray(feedbackSummary.topCodes) && feedbackSummary.topCodes.length) {
    rationale.push(`feedback codes: ${feedbackSummary.topCodes.slice(0, 4).join(", ")}`);
  }

  return {
    status: "automated",
    label: caseCandidate.silverLabel,
    confidence: "silver",
    primaryFailureTag: caseCandidate.primaryFailureTag ?? null,
    secondaryFailureTag: caseCandidate.secondaryFailureTag ?? null,
    rationale,
  };
}

function buildGoldenCase(caseCandidate, prefix, index) {
  return {
    id: `${prefix}-${String(index + 1).padStart(3, "0")}-${caseCandidate.shotType}-${caseCandidate.make.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`,
    make: caseCandidate.make,
    difficulty: caseCandidate.difficulty,
    shotType: caseCandidate.shotType,
    requestedBackground: caseCandidate.requestedBackground ?? null,
    requestedLighting: caseCandidate.requestedLighting ?? null,
    expectedAnalysis: buildExpectedAnalysis(caseCandidate),
    expectedPreservation: buildExpectedPreservation(caseCandidate),
    review: buildReview(caseCandidate),
    observedRun: {
      source: caseCandidate.source,
      analysis: caseCandidate.analysis,
      qa: caseCandidate.qa,
      outputQuality: caseCandidate.outputQuality,
      feedbackSummary: caseCandidate.feedbackSummary ?? null,
      retryClass: caseCandidate.retryClass ?? null,
      retryInstructions: Array.isArray(caseCandidate.retryInstructions) ? caseCandidate.retryInstructions : [],
      failureCorpusEntry: caseCandidate.failureCorpusEntry ?? null,
    },
    notes: [
      `silver seeded from production candidate ${caseCandidate.id}`,
      `selection priority ${caseCandidate.selectionPriority ?? 0}`,
      caseCandidate.primaryFailureTag ? `focus ${caseCandidate.primaryFailureTag}` : null,
    ].filter(Boolean),
  };
}

function pickForShot(sortedCandidates, usedIds, shotType, count, preferFailures) {
  const remaining = sortedCandidates.filter((candidate) => !usedIds.has(candidate.id) && candidate.shotType === shotType);
  const failing = remaining.filter((candidate) => candidate.silverLabel === "fail");
  const warnings = remaining.filter((candidate) => candidate.silverLabel === "warning");
  const passing = remaining.filter((candidate) => candidate.silverLabel === "pass");
  const picked = [];

  const negativeTarget = preferFailures ? Math.ceil(count / 2) : Math.floor(count / 3);
  const warningTarget = Math.min(warnings.length, Math.max(1, Math.floor(count / 4)));
  for (const candidate of failing.slice(0, negativeTarget)) {
    picked.push(candidate);
    usedIds.add(candidate.id);
  }
  for (const candidate of warnings.slice(0, warningTarget)) {
    if (picked.length >= count) break;
    picked.push(candidate);
    usedIds.add(candidate.id);
  }
  for (const candidate of passing) {
    if (picked.length >= count) break;
    picked.push(candidate);
    usedIds.add(candidate.id);
  }
  for (const candidate of warnings.slice(warningTarget)) {
    if (picked.length >= count) break;
    picked.push(candidate);
    usedIds.add(candidate.id);
  }
  for (const candidate of failing.slice(negativeTarget)) {
    if (picked.length >= count) break;
    picked.push(candidate);
    usedIds.add(candidate.id);
  }

  return picked;
}

function buildDataset(candidates, { datasetName, version, quotas, totalTarget, prefix }) {
  const sortedCandidates = sortByPriority(candidates);
  const usedIds = new Set();
  const selected = [];

  for (const [shotType, count] of Object.entries(quotas)) {
    const perShot = pickForShot(sortedCandidates, usedIds, shotType, count, true);
    selected.push(...perShot);
  }

  for (const candidate of sortedCandidates) {
    if (selected.length >= totalTarget) break;
    if (usedIds.has(candidate.id)) continue;
    if (candidate.shotType === "unknown") continue;
    selected.push(candidate);
    usedIds.add(candidate.id);
  }

  const finalSelection = selected.slice(0, totalTarget);
  const cases = finalSelection.map((candidate, index) => buildGoldenCase(candidate, prefix, index));

  return {
    datasetName,
    version,
    taxonomyVersion: "2026-03-20",
    labelSource: "automated_from_prod",
    createdAt: new Date().toISOString(),
    notes: [
      "Automatically bootstrapped from production candidate mining.",
      "This dataset is intended to run without manual review; labels are generated from runtime QA, output quality, and feedback signals.",
    ],
    coverageTargets: quotas,
    cases,
  };
}

function summarizeCases(cases) {
  const summary = {
    total: cases.length,
    byShotType: {},
    byDifficulty: {},
    byMake: {},
    byLabel: {},
    byPrimaryFailureTag: {},
  };

  for (const item of cases) {
    summary.byShotType[item.shotType] = (summary.byShotType[item.shotType] ?? 0) + 1;
    summary.byDifficulty[item.difficulty] = (summary.byDifficulty[item.difficulty] ?? 0) + 1;
    summary.byMake[item.make] = (summary.byMake[item.make] ?? 0) + 1;
    summary.byLabel[item.review.label] = (summary.byLabel[item.review.label] ?? 0) + 1;
    if (item.review.primaryFailureTag) {
      summary.byPrimaryFailureTag[item.review.primaryFailureTag] =
        (summary.byPrimaryFailureTag[item.review.primaryFailureTag] ?? 0) + 1;
    }
  }

  return summary;
}

async function main() {
  const inputPath = path.resolve(process.cwd(), process.argv[2] ?? DEFAULT_INPUT);
  const pilotOutputPath = path.resolve(process.cwd(), getArgValue("--pilot-output") ?? DEFAULT_PILOT_OUTPUT);
  const v1OutputPath = path.resolve(process.cwd(), getArgValue("--v1-output") ?? DEFAULT_V1_OUTPUT);
  const reportOutputPath = path.resolve(process.cwd(), getArgValue("--report-output") ?? DEFAULT_REPORT_OUTPUT);

  const raw = await readFile(inputPath, "utf8");
  const parsed = JSON.parse(raw);
  const candidates = Array.isArray(parsed.candidates) ? parsed.candidates : [];
  if (!candidates.length) {
    throw new Error(`No candidates found in ${inputPath}`);
  }

  const pilotDataset = buildDataset(candidates, {
    datasetName: "turphoto-golden-set-pilot",
    version: "2026-03-20",
    quotas: PILOT_SHOT_QUOTAS,
    totalTarget: 20,
    prefix: "pilot",
  });
  const v1Dataset = buildDataset(candidates, {
    datasetName: "turphoto-golden-set-v1",
    version: "2026-03-20",
    quotas: V1_SHOT_QUOTAS,
    totalTarget: 72,
    prefix: "v1",
  });

  const report = {
    generatedAt: new Date().toISOString(),
    sourceCandidateFile: inputPath,
    pilot: summarizeCases(pilotDataset.cases),
    v1: summarizeCases(v1Dataset.cases),
    notes: [
      "Coverage is automatically bootstrapped from production signals with no manual curation step.",
      "Use pilot as a fast automated smoke slice and v1 as the main automated baseline.",
    ],
  };

  await mkdir(path.dirname(pilotOutputPath), { recursive: true });
  await mkdir(path.dirname(v1OutputPath), { recursive: true });
  await mkdir(path.dirname(reportOutputPath), { recursive: true });

  await writeFile(pilotOutputPath, `${JSON.stringify(pilotDataset, null, 2)}\n`, "utf8");
  await writeFile(v1OutputPath, `${JSON.stringify(v1Dataset, null, 2)}\n`, "utf8");
  await writeFile(reportOutputPath, `${JSON.stringify(report, null, 2)}\n`, "utf8");

  console.log(`Wrote pilot dataset to ${pilotOutputPath}`);
  console.log(`Wrote v1 dataset to ${v1OutputPath}`);
  console.log(`Wrote selection report to ${reportOutputPath}`);
}

function getArgValue(flag) {
  const index = process.argv.indexOf(flag);
  if (index === -1) return null;
  return process.argv[index + 1] ?? null;
}

main().catch((error) => {
  console.error("Failed to bootstrap golden set.");
  console.error(error instanceof Error ? error.message : String(error));
  process.exit(1);
});
