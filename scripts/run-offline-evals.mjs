import { readFile } from "node:fs/promises";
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
  const primaryPath = path.resolve(process.cwd(), manifestArg ?? "evals/benchmark-manifest.json");
  try {
    const raw = await readFile(primaryPath, "utf8");
    return { manifest: JSON.parse(raw), manifestPath: primaryPath };
  } catch {
    const fallbackPath = path.resolve(process.cwd(), "evals/benchmark-manifest.example.json");
    const raw = await readFile(fallbackPath, "utf8");
    return { manifest: JSON.parse(raw), manifestPath: fallbackPath };
  }
}

function normalizeCase(rawCase) {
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
    lightingMatchScore: toNumber(metrics.lightingMatchScore),
  };
}

function summarizeCases(cases) {
  const total = cases.length || 1;
  const count = (predicate) => cases.filter(predicate).length;
  const avg = (selector) =>
    cases.length ? cases.reduce((sum, item) => sum + selector(item), 0) / cases.length : 0;

  return {
    total: cases.length,
    passRate: count((item) => item.pass) / total,
    retryRate: count((item) => item.retry) / total,
    driftRate: count((item) => item.drift) / total,
    candidatePreferenceRate: count((item) => item.preferredCandidate) / total,
    avgLatencyMs: avg((item) => item.latencyMs),
    avgQaRankScore: avg((item) => item.qaRankScore),
    avgSameVehicleScore: avg((item) => item.sameVehicleScore),
    avgSameModelScore: avg((item) => item.sameModelScore),
    avgLightingMatchScore: avg((item) => item.lightingMatchScore),
  };
}

function printSummary(label, summary) {
  console.log(`\n## ${label}`);
  console.log(`cases: ${summary.total}`);
  console.log(`pass_rate: ${pct(summary.passRate)}`);
  console.log(`retry_rate: ${pct(summary.retryRate)}`);
  console.log(`drift_rate: ${pct(summary.driftRate)}`);
  console.log(`candidate_preference_rate: ${pct(summary.candidatePreferenceRate)}`);
  console.log(`avg_latency_ms: ${summary.avgLatencyMs.toFixed(0)}`);
  console.log(`avg_qa_rank_score: ${summary.avgQaRankScore.toFixed(3)}`);
  console.log(`avg_same_vehicle_score: ${summary.avgSameVehicleScore.toFixed(3)}`);
  console.log(`avg_same_model_score: ${summary.avgSameModelScore.toFixed(3)}`);
  console.log(`avg_lighting_match_score: ${summary.avgLightingMatchScore.toFixed(3)}`);
}

async function main() {
  const manifestArg = process.argv[2];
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

  printSummary("Overall", summarizeCases(cases));

  for (const [shotType, shotCases] of groupBy(cases, (item) => item.shotType)) {
    printSummary(`Shot ${shotType}`, summarizeCases(shotCases));
  }

  for (const [difficulty, difficultyCases] of groupBy(cases, (item) => item.difficulty)) {
    printSummary(`Difficulty ${difficulty}`, summarizeCases(difficultyCases));
  }

  for (const [make, makeCases] of groupBy(cases, (item) => item.make)) {
    printSummary(`Make ${make}`, summarizeCases(makeCases));
  }
}

main().catch((error) => {
  console.error("Offline eval failed.");
  console.error(error instanceof Error ? error.message : String(error));
  process.exit(1);
});
