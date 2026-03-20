#!/usr/bin/env node

import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { spawn } from "node:child_process";

const DEFAULTS = {
  candidates: "evals/golden-set-candidates.review.json",
  pilotManifest: "evals/golden-set-pilot.review.json",
  v1Manifest: "evals/golden-set-v1.review.json",
  selectionReport: "evals/reports/golden-set-selection-review.json",
  pilotRunReport: "evals/reports/golden-set-pilot-run.json",
  v1RunReport: "evals/reports/golden-set-v1-run.json",
  suiteReport: "evals/reports/golden-set-review-suite.json",
  pilotBaseline: "evals/reports/golden-set-pilot-baseline.json",
  v1Baseline: "evals/reports/golden-set-v1-baseline.json",
  policy: "evals/regression-policy.v1.json",
  pilotCompareJson: "evals/reports/golden-set-pilot-compare.json",
  pilotCompareMd: "evals/reports/golden-set-pilot-compare.md",
  v1CompareJson: "evals/reports/golden-set-compare.json",
  v1CompareMd: "evals/reports/golden-set-compare.md",
  proposalsJson: "evals/reports/golden-set-proposals.json",
  proposalsMd: "evals/reports/golden-set-proposals.md",
  reviewJson: "evals/reports/golden-set-review.json",
  reviewMd: "evals/reports/golden-set-review.md",
};

function getArgValue(flag) {
  const index = process.argv.indexOf(flag);
  if (index === -1) return null;
  return process.argv[index + 1] ?? null;
}

function resolveArg(flag, fallback) {
  return path.resolve(process.cwd(), getArgValue(flag) ?? fallback);
}

function runNodeScript(args) {
  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, args, {
      cwd: process.cwd(),
      stdio: "inherit",
      env: process.env,
    });

    child.on("error", reject);
    child.on("exit", (code) => {
      if (code === 0) {
        resolve();
        return;
      }
      reject(new Error(`Command failed: node ${args.join(" ")}`));
    });
  });
}

async function readJson(filePath) {
  return JSON.parse(await readFile(filePath, "utf8"));
}

function rankStatus(status) {
  return {
    safe_to_review: 0,
    regression_detected: 1,
    deploy_not_recommended: 2,
  }[status] ?? 99;
}

function buildMarkdown(report) {
  const lines = [];

  lines.push("# Eval Review");
  lines.push("");
  lines.push(`- overall_status: \`${report.status}\``);
  lines.push(`- pilot_status: \`${report.pilot.status}\``);
  lines.push(`- v1_status: \`${report.v1.status}\``);
  lines.push(`- proposal_count: ${report.proposals.proposals.length}`);
  lines.push("");
  lines.push("## Review Decision");
  lines.push("");
  lines.push(report.statusText);
  lines.push("");
  lines.push("## Files");
  lines.push("");
  for (const [key, value] of Object.entries(report.files)) {
    lines.push(`- \`${key}\`: \`${value}\``);
  }
  lines.push("");

  if (report.v1.blockingRegressions.length || report.v1.regressions.length) {
    lines.push("## V1 Regressions");
    lines.push("");
    for (const item of [...report.v1.blockingRegressions, ...report.v1.regressions]) {
      lines.push(`- \`${item.context}\` / \`${item.metric}\``);
    }
    lines.push("");
  }

  if (report.proposals.proposals.length) {
    lines.push("## Proposed Focus Areas");
    lines.push("");
    for (const proposal of report.proposals.proposals) {
      lines.push(`- \`${proposal.priority}\` ${proposal.title}`);
    }
    lines.push("");
  }

  return `${lines.join("\n").trim()}\n`;
}

async function main() {
  const limit = getArgValue("--limit");
  const candidatesPath = resolveArg("--candidates", DEFAULTS.candidates);
  const pilotManifestPath = resolveArg("--pilot-manifest", DEFAULTS.pilotManifest);
  const v1ManifestPath = resolveArg("--v1-manifest", DEFAULTS.v1Manifest);
  const selectionReportPath = resolveArg("--selection-report", DEFAULTS.selectionReport);
  const pilotRunReportPath = resolveArg("--pilot-run-report", DEFAULTS.pilotRunReport);
  const v1RunReportPath = resolveArg("--v1-run-report", DEFAULTS.v1RunReport);
  const suiteReportPath = resolveArg("--suite-report", DEFAULTS.suiteReport);
  const pilotBaselinePath = resolveArg("--pilot-baseline", DEFAULTS.pilotBaseline);
  const v1BaselinePath = resolveArg("--v1-baseline", DEFAULTS.v1Baseline);
  const policyPath = resolveArg("--policy", DEFAULTS.policy);
  const pilotCompareJsonPath = resolveArg("--pilot-compare-json", DEFAULTS.pilotCompareJson);
  const pilotCompareMdPath = resolveArg("--pilot-compare-md", DEFAULTS.pilotCompareMd);
  const v1CompareJsonPath = resolveArg("--v1-compare-json", DEFAULTS.v1CompareJson);
  const v1CompareMdPath = resolveArg("--v1-compare-md", DEFAULTS.v1CompareMd);
  const proposalsJsonPath = resolveArg("--proposals-json", DEFAULTS.proposalsJson);
  const proposalsMdPath = resolveArg("--proposals-md", DEFAULTS.proposalsMd);
  const reviewJsonPath = resolveArg("--review-json", DEFAULTS.reviewJson);
  const reviewMdPath = resolveArg("--review-md", DEFAULTS.reviewMd);

  const refreshArgs = [
    "scripts/refresh-golden-set.mjs",
    "--candidates",
    candidatesPath,
    "--pilot",
    pilotManifestPath,
    "--v1",
    v1ManifestPath,
    "--selection-report",
    selectionReportPath,
    "--pilot-report",
    pilotRunReportPath,
    "--v1-report",
    v1RunReportPath,
    "--suite-report",
    suiteReportPath,
  ];
  if (limit) {
    refreshArgs.push("--limit", limit);
  }

  await runNodeScript(refreshArgs);
  await runNodeScript([
    "scripts/compare-eval-reports.mjs",
    "--baseline",
    pilotBaselinePath,
    "--current",
    pilotRunReportPath,
    "--policy",
    policyPath,
    "--json",
    pilotCompareJsonPath,
    "--markdown",
    pilotCompareMdPath,
  ]);
  await runNodeScript([
    "scripts/compare-eval-reports.mjs",
    "--baseline",
    v1BaselinePath,
    "--current",
    v1RunReportPath,
    "--policy",
    policyPath,
    "--json",
    v1CompareJsonPath,
    "--markdown",
    v1CompareMdPath,
  ]);
  await runNodeScript([
    "scripts/propose-eval-adjustments.mjs",
    "--compare",
    v1CompareJsonPath,
    "--suite",
    suiteReportPath,
    "--json",
    proposalsJsonPath,
    "--markdown",
    proposalsMdPath,
  ]);

  const [pilotCompare, v1Compare, proposals] = await Promise.all([
    readJson(pilotCompareJsonPath),
    readJson(v1CompareJsonPath),
    readJson(proposalsJsonPath),
  ]);

  const statuses = [pilotCompare.status, v1Compare.status].sort((a, b) => rankStatus(b) - rankStatus(a));
  const status = statuses[0] ?? "safe_to_review";
  const review = {
    generatedAt: new Date().toISOString(),
    status,
    statusText:
      status === "deploy_not_recommended"
        ? "Blocking regressions were found. Human review should reject deploy until they are addressed."
        : status === "regression_detected"
          ? "Regressions were detected. Review the compare report and proposals before deciding to deploy."
          : "No critical regressions were detected. Human review can decide whether to keep or ship the change.",
    files: {
      candidates: candidatesPath,
      pilotManifest: pilotManifestPath,
      v1Manifest: v1ManifestPath,
      selectionReport: selectionReportPath,
      pilotRunReport: pilotRunReportPath,
      v1RunReport: v1RunReportPath,
      suiteReport: suiteReportPath,
      pilotCompareJson: pilotCompareJsonPath,
      pilotCompareMd: pilotCompareMdPath,
      v1CompareJson: v1CompareJsonPath,
      v1CompareMd: v1CompareMdPath,
      proposalsJson: proposalsJsonPath,
      proposalsMd: proposalsMdPath,
    },
    pilot: pilotCompare,
    v1: v1Compare,
    proposals,
  };

  await mkdir(path.dirname(reviewJsonPath), { recursive: true });
  await mkdir(path.dirname(reviewMdPath), { recursive: true });
  await writeFile(reviewJsonPath, `${JSON.stringify(review, null, 2)}\n`, "utf8");
  await writeFile(reviewMdPath, buildMarkdown(review), "utf8");

  console.log(`review_status: ${status}`);
  console.log(`review_json: ${reviewJsonPath}`);
  console.log(`review_md: ${reviewMdPath}`);
}

main().catch((error) => {
  console.error("Golden-set review failed.");
  console.error(error instanceof Error ? error.message : String(error));
  process.exit(1);
});
