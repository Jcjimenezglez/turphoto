import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

function toNumber(value, fallback = 0) {
  return typeof value === "number" && Number.isFinite(value) ? value : fallback;
}

function pct(value) {
  return `${(value * 100).toFixed(1)}%`;
}

function groupBy(items, keyFn) {
  return items.reduce((acc, item) => {
    const key = keyFn(item);
    acc.set(key, [...(acc.get(key) ?? []), item]);
    return acc;
  }, new Map());
}

async function loadManifest(manifestArg) {
  const primaryPath = path.resolve(process.cwd(), manifestArg ?? "evals/golden-set-v1.json");
  try {
    const raw = await readFile(primaryPath, "utf8");
    return { manifest: JSON.parse(raw), manifestPath: primaryPath };
  } catch {
    const fallbackPath = path.resolve(process.cwd(), "evals/benchmark-manifest.example.json");
    const raw = await readFile(fallbackPath, "utf8");
    return { manifest: JSON.parse(raw), manifestPath: fallbackPath };
  }
}

function normalizeString(value, fallback = "unknown") {
  return typeof value === "string" && value.trim() ? value.trim() : fallback;
}

function includesTag(value, patterns) {
  if (!value) return false;
  return patterns.some((pattern) => String(value).includes(pattern));
}

function deriveLegacyCase(rawCase) {
  const metrics = rawCase.metrics ?? {};
  return {
    id: String(rawCase.id ?? ""),
    shotType: String(rawCase.shotType ?? "unknown"),
    difficulty: String(rawCase.difficulty ?? "unknown"),
    make: String(rawCase.make ?? "unknown"),
    pass: rawCase.pass === true,
    retry: rawCase.retry === true,
    drift: rawCase.drift === true,
    preferredCandidate: rawCase.preferredCandidate === true,
    latencyMs: toNumber(metrics.latencyMs),
    qaRankScore: toNumber(metrics.qaRankScore),
    sameVehicleScore: toNumber(metrics.sameVehicleScore),
    sameModelScore: toNumber(metrics.sameModelScore),
    sceneConsistencyScore: toNumber(metrics.sceneConsistencyScore),
    lightingMatchScore: toNumber(metrics.lightingMatchScore),
    analysisAccuracyScore: 0,
    orientationPreserved: rawCase.drift !== true,
    shotFamilyPreserved: rawCase.drift !== true,
    cropPreserved: rawCase.drift !== true,
    badgePreserved: true,
    interiorLayoutPreserved: true,
    qaFalsePositive: false,
    qaFalseNegative: false,
    label: rawCase.pass === true ? "pass" : rawCase.retry === true ? "fail" : "warning",
  };
}

function deriveAnalysisAccuracyScore(expectedAnalysis, observedAnalysis) {
  const fields = [
    "photoType",
    "viewAngle",
    "shotType",
    "facingDirection",
    "vehiclePose",
    "cameraProfile",
    "cropState",
  ];
  const comparable = fields.filter((field) => expectedAnalysis?.[field]);
  if (!comparable.length) return 0;
  const matches = comparable.filter((field) => expectedAnalysis[field] === observedAnalysis?.[field]).length;
  return matches / comparable.length;
}

function deriveGoldenCase(rawCase) {
  const review = rawCase.review ?? {};
  const observedRun = rawCase.observedRun ?? {};
  const qa = observedRun.qa ?? {};
  const outputQuality = observedRun.outputQuality ?? {};
  const expectedAnalysis = rawCase.expectedAnalysis ?? {};
  const observedAnalysis = observedRun.analysis ?? {};
  const primaryFailureTag = review.primaryFailureTag ?? "";
  const secondaryFailureTag = review.secondaryFailureTag ?? "";
  const qaDecision = normalizeString(qa.decision, "none");

  return {
    id: String(rawCase.id ?? ""),
    shotType: normalizeString(rawCase.shotType ?? observedAnalysis.shotType, "unknown"),
    difficulty: normalizeString(rawCase.difficulty, "unknown"),
    make: normalizeString(rawCase.make, "unknown"),
    pass: review.label === "pass",
    retry: qaDecision === "retry",
    drift:
      includesTag(primaryFailureTag, ["drift", "flip"]) ||
      includesTag(secondaryFailureTag, ["drift", "flip"]) ||
      normalizeString(review.label, "warning") === "fail",
    preferredCandidate: qaDecision === "pass" || qaDecision === "pass_with_warning",
    latencyMs: toNumber(observedRun.latencyMs),
    qaRankScore: toNumber(outputQuality?.ranking?.total ?? outputQuality?.score),
    sameVehicleScore: toNumber(qa.sameVehicleScore),
    sameModelScore: toNumber(qa.sameModelScore),
    sceneConsistencyScore: toNumber(qa.sceneConsistencyScore),
    lightingMatchScore: toNumber(qa.lightingMatchScore),
    analysisAccuracyScore: deriveAnalysisAccuracyScore(expectedAnalysis, observedAnalysis),
    orientationPreserved: primaryFailureTag !== "orientation_flip" && secondaryFailureTag !== "orientation_flip",
    shotFamilyPreserved:
      primaryFailureTag !== "view_angle_changed" &&
      primaryFailureTag !== "pose_drift" &&
      secondaryFailureTag !== "view_angle_changed" &&
      secondaryFailureTag !== "pose_drift",
    cropPreserved: primaryFailureTag !== "crop_drift" && secondaryFailureTag !== "crop_drift",
    badgePreserved: primaryFailureTag !== "badge_logo_drift" && secondaryFailureTag !== "badge_logo_drift",
    interiorLayoutPreserved:
      primaryFailureTag !== "interior_layout_drift" && secondaryFailureTag !== "interior_layout_drift",
    qaFalsePositive: primaryFailureTag === "qa_false_positive" || secondaryFailureTag === "qa_false_positive",
    qaFalseNegative: primaryFailureTag === "qa_false_negative" || secondaryFailureTag === "qa_false_negative",
    label: normalizeString(review.label, "warning"),
  };
}

function normalizeCase(rawCase) {
  if (rawCase?.observedRun || rawCase?.expectedAnalysis || rawCase?.review) {
    return deriveGoldenCase(rawCase);
  }
  return deriveLegacyCase(rawCase);
}

function summarizeCases(cases) {
  const total = cases.length || 1;
  const count = (predicate) => cases.filter(predicate).length;
  const avg = (selector) =>
    cases.length ? cases.reduce((sum, item) => sum + selector(item), 0) / cases.length : 0;

  return {
    total: cases.length,
    passRate: count((item) => item.pass) / total,
    warningRate: count((item) => item.label === "warning") / total,
    failRate: count((item) => item.label === "fail") / total,
    retryRate: count((item) => item.retry) / total,
    driftRate: count((item) => item.drift) / total,
    candidatePreferenceRate: count((item) => item.preferredCandidate) / total,
    analysisAccuracyRate: avg((item) => item.analysisAccuracyScore),
    orientationPreservationRate: count((item) => item.orientationPreserved) / total,
    shotFamilyPreservationRate: count((item) => item.shotFamilyPreserved) / total,
    cropPreservationRate: count((item) => item.cropPreserved) / total,
    badgePreservationRate: count((item) => item.badgePreserved) / total,
    interiorLayoutPreservationRate: count((item) => item.interiorLayoutPreserved) / total,
    qaFalsePositiveRate: count((item) => item.qaFalsePositive) / total,
    qaFalseNegativeRate: count((item) => item.qaFalseNegative) / total,
    avgLatencyMs: avg((item) => item.latencyMs),
    avgQaRankScore: avg((item) => item.qaRankScore),
    avgSameVehicleScore: avg((item) => item.sameVehicleScore),
    avgSameModelScore: avg((item) => item.sameModelScore),
    avgSceneConsistencyScore: avg((item) => item.sceneConsistencyScore),
    avgLightingMatchScore: avg((item) => item.lightingMatchScore),
  };
}

function printSummary(label, summary) {
  console.log(`\n## ${label}`);
  console.log(`cases: ${summary.total}`);
  console.log(`pass_rate: ${pct(summary.passRate)}`);
  console.log(`warning_rate: ${pct(summary.warningRate)}`);
  console.log(`fail_rate: ${pct(summary.failRate)}`);
  console.log(`retry_rate: ${pct(summary.retryRate)}`);
  console.log(`drift_rate: ${pct(summary.driftRate)}`);
  console.log(`candidate_preference_rate: ${pct(summary.candidatePreferenceRate)}`);
  console.log(`analysis_accuracy_rate: ${pct(summary.analysisAccuracyRate)}`);
  console.log(`orientation_preservation_rate: ${pct(summary.orientationPreservationRate)}`);
  console.log(`shot_family_preservation_rate: ${pct(summary.shotFamilyPreservationRate)}`);
  console.log(`crop_preservation_rate: ${pct(summary.cropPreservationRate)}`);
  console.log(`badge_preservation_rate: ${pct(summary.badgePreservationRate)}`);
  console.log(`interior_layout_preservation_rate: ${pct(summary.interiorLayoutPreservationRate)}`);
  console.log(`qa_false_positive_rate: ${pct(summary.qaFalsePositiveRate)}`);
  console.log(`qa_false_negative_rate: ${pct(summary.qaFalseNegativeRate)}`);
  console.log(`avg_latency_ms: ${summary.avgLatencyMs.toFixed(0)}`);
  console.log(`avg_qa_rank_score: ${summary.avgQaRankScore.toFixed(3)}`);
  console.log(`avg_same_vehicle_score: ${summary.avgSameVehicleScore.toFixed(3)}`);
  console.log(`avg_same_model_score: ${summary.avgSameModelScore.toFixed(3)}`);
  console.log(`avg_scene_consistency_score: ${summary.avgSceneConsistencyScore.toFixed(3)}`);
  console.log(`avg_lighting_match_score: ${summary.avgLightingMatchScore.toFixed(3)}`);
}

async function main() {
  const args = process.argv.slice(2);
  const manifestArg = args.find((arg) => !arg.startsWith("--")) ?? null;
  const jsonIndex = args.indexOf("--json");
  const jsonOutputPath = jsonIndex === -1 ? null : args[jsonIndex + 1] ?? null;
  const { manifest, manifestPath } = await loadManifest(manifestArg);
  const cases = Array.isArray(manifest.cases) ? manifest.cases.map(normalizeCase) : [];

  console.log(`# Offline Eval Report`);
  console.log(`manifest: ${manifestPath}`);
  console.log(`dataset: ${manifest.datasetName ?? "unnamed"}`);
  console.log(`version: ${manifest.version ?? "unknown"}`);

  if (!cases.length) {
    console.log("\nNo cases found in manifest.");
    process.exit(0);
  }

  const report = {
    manifest: manifestPath,
    dataset: manifest.datasetName ?? "unnamed",
    version: manifest.version ?? "unknown",
    overall: summarizeCases(cases),
    byShotType: {},
    byDifficulty: {},
    byMake: {},
    byLabel: {},
  };

  printSummary("Overall", report.overall);

  for (const [shotType, shotCases] of groupBy(cases, (item) => item.shotType)) {
    const summary = summarizeCases(shotCases);
    report.byShotType[shotType] = summary;
    printSummary(`Shot ${shotType}`, summary);
  }

  for (const [difficulty, difficultyCases] of groupBy(cases, (item) => item.difficulty)) {
    const summary = summarizeCases(difficultyCases);
    report.byDifficulty[difficulty] = summary;
    printSummary(`Difficulty ${difficulty}`, summary);
  }

  for (const [make, makeCases] of groupBy(cases, (item) => item.make)) {
    const summary = summarizeCases(makeCases);
    report.byMake[make] = summary;
    printSummary(`Make ${make}`, summary);
  }

  for (const [label, labelCases] of groupBy(cases, (item) => item.label)) {
    const summary = summarizeCases(labelCases);
    report.byLabel[label] = summary;
    printSummary(`Label ${label}`, summary);
  }

  if (jsonOutputPath) {
    const resolved = path.resolve(process.cwd(), jsonOutputPath);
    await mkdir(path.dirname(resolved), { recursive: true });
    await writeFile(resolved, `${JSON.stringify(report, null, 2)}\n`, "utf8");
    console.log(`\njson_report: ${resolved}`);
  }
}

main().catch((error) => {
  console.error("Offline eval failed.");
  console.error(error instanceof Error ? error.message : String(error));
  process.exit(1);
});
