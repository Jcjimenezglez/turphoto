#!/usr/bin/env node

import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

function getArgValue(flag) {
  const index = process.argv.indexOf(flag);
  if (index === -1) return null;
  return process.argv[index + 1] ?? null;
}

function hasFlag(flag) {
  return process.argv.includes(flag);
}

function toNumber(value) {
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

function formatPct(value) {
  if (typeof value !== "number" || !Number.isFinite(value)) return "n/a";
  return `${(value * 100).toFixed(1)}%`;
}

function formatDelta(value) {
  if (typeof value !== "number" || !Number.isFinite(value)) return "n/a";
  const sign = value > 0 ? "+" : "";
  return `${sign}${(value * 100).toFixed(1)}pp`;
}

async function readJson(filePath) {
  return JSON.parse(await readFile(filePath, "utf8"));
}

function compareMetric(metric, baselineValue, currentValue, rule, context) {
  const baseline = toNumber(baselineValue);
  const current = toNumber(currentValue);

  if (baseline == null || current == null) {
    return {
      context,
      metric,
      severity: rule.severity,
      blockDeploy: rule.blockDeploy === true,
      status: "skipped",
      reason: "Metric missing in baseline or current report.",
      baseline,
      current,
      delta: null,
    };
  }

  const delta = current - baseline;
  let status = "hold";
  let threshold = null;

  if (rule.direction === "higher_is_better") {
    threshold = -(rule.maxDrop ?? 0);
    if (delta < threshold) status = "regression";
    else if (delta > 0) status = "improvement";
  } else {
    threshold = rule.maxIncrease ?? 0;
    if (delta > threshold) status = "regression";
    else if (delta < 0) status = "improvement";
  }

  return {
    context,
    metric,
    severity: rule.severity,
    blockDeploy: rule.blockDeploy === true,
    status,
    direction: rule.direction,
    baseline,
    current,
    delta,
    allowedDelta:
      rule.direction === "higher_is_better"
        ? -(rule.maxDrop ?? 0)
        : rule.maxIncrease ?? 0,
  };
}

function buildMarkdown(report) {
  const lines = [];

  lines.push("# Eval Comparison");
  lines.push("");
  lines.push(`- status: \`${report.status}\``);
  lines.push(`- dataset: \`${report.dataset}\``);
  lines.push(`- baseline: \`${report.sources.baseline}\``);
  lines.push(`- current: \`${report.sources.current}\``);
  lines.push(`- policy: \`${report.sources.policy}\``);
  lines.push("");
  lines.push(report.statusText);
  lines.push("");

  if (report.blockingRegressions.length) {
    lines.push("## Blocking Regressions");
    lines.push("");
    for (const item of report.blockingRegressions) {
      lines.push(
        `- \`${item.context}\` / \`${item.metric}\`: ${formatPct(item.baseline)} -> ${formatPct(item.current)} (${formatDelta(
          item.delta
        )})`
      );
    }
    lines.push("");
  }

  if (report.regressions.length) {
    lines.push("## Regressions");
    lines.push("");
    for (const item of report.regressions) {
      lines.push(
        `- \`${item.context}\` / \`${item.metric}\`: ${formatPct(item.baseline)} -> ${formatPct(item.current)} (${formatDelta(
          item.delta
        )})`
      );
    }
    lines.push("");
  }

  if (report.improvements.length) {
    lines.push("## Improvements");
    lines.push("");
    for (const item of report.improvements) {
      lines.push(
        `- \`${item.context}\` / \`${item.metric}\`: ${formatPct(item.baseline)} -> ${formatPct(item.current)} (${formatDelta(
          item.delta
        )})`
      );
    }
    lines.push("");
  }

  lines.push("## Tracked Overall Metrics");
  lines.push("");
  for (const item of report.comparisons.overall) {
    if (item.status === "skipped") continue;
    lines.push(
      `- \`${item.metric}\`: ${formatPct(item.baseline)} -> ${formatPct(item.current)} (${formatDelta(item.delta)})`
    );
  }
  lines.push("");

  lines.push("## Tracked Critical Slices");
  lines.push("");
  for (const [slice, entries] of Object.entries(report.comparisons.slices)) {
    lines.push(`### \`${slice}\``);
    lines.push("");
    for (const item of entries) {
      if (item.status === "skipped") continue;
      lines.push(
        `- \`${item.metric}\`: ${formatPct(item.baseline)} -> ${formatPct(item.current)} (${formatDelta(item.delta)})`
      );
    }
    lines.push("");
  }

  return `${lines.join("\n").trim()}\n`;
}

async function main() {
  const baselinePath = path.resolve(
    process.cwd(),
    getArgValue("--baseline") ?? "evals/reports/golden-set-v1-baseline.json"
  );
  const currentPath = path.resolve(
    process.cwd(),
    getArgValue("--current") ?? "evals/reports/golden-set-v1-run.json"
  );
  const policyPath = path.resolve(
    process.cwd(),
    getArgValue("--policy") ?? "evals/regression-policy.v1.json"
  );
  const jsonOutputPath = path.resolve(
    process.cwd(),
    getArgValue("--json") ?? "evals/reports/golden-set-compare.json"
  );
  const markdownOutputPath = path.resolve(
    process.cwd(),
    getArgValue("--markdown") ?? "evals/reports/golden-set-compare.md"
  );
  const baselineReport = await readJson(baselinePath);
  const currentReport = await readJson(currentPath);
  const policy = await readJson(policyPath);

  const comparisons = {
    overall: [],
    slices: {},
  };

  for (const [metric, rule] of Object.entries(policy.overallMetrics ?? {})) {
    comparisons.overall.push(
      compareMetric(metric, baselineReport.overall?.[metric], currentReport.overall?.[metric], rule, "overall")
    );
  }

  for (const [sliceName, slicePolicy] of Object.entries(policy.criticalSlices ?? {})) {
    const scope = slicePolicy.scope ?? "byShotType";
    const baselineSlice = baselineReport[scope]?.[sliceName] ?? null;
    const currentSlice = currentReport[scope]?.[sliceName] ?? null;
    comparisons.slices[sliceName] = [];

    for (const [metric, rule] of Object.entries(slicePolicy.metrics ?? {})) {
      comparisons.slices[sliceName].push(
        compareMetric(metric, baselineSlice?.[metric], currentSlice?.[metric], rule, `${scope}:${sliceName}`)
      );
    }
  }

  const allComparisons = [
    ...comparisons.overall,
    ...Object.values(comparisons.slices).flat(),
  ].filter((item) => item.status !== "skipped");

  const blockingRegressions = allComparisons.filter((item) => item.status === "regression" && item.blockDeploy);
  const regressions = allComparisons.filter((item) => item.status === "regression" && !item.blockDeploy);
  const improvements = allComparisons.filter((item) => item.status === "improvement");

  const status =
    blockingRegressions.length > 0
      ? "deploy_not_recommended"
      : regressions.length > 0
        ? "regression_detected"
        : "safe_to_review";

  const report = {
    generatedAt: new Date().toISOString(),
    dataset: currentReport.dataset ?? baselineReport.dataset ?? "unknown",
    status,
    statusText: policy.statuses?.[status] ?? status,
    sources: {
      baseline: baselinePath,
      current: currentPath,
      policy: policyPath,
    },
    comparisons,
    blockingRegressions,
    regressions,
    improvements,
  };

  await mkdir(path.dirname(jsonOutputPath), { recursive: true });
  await mkdir(path.dirname(markdownOutputPath), { recursive: true });
  await writeFile(jsonOutputPath, `${JSON.stringify(report, null, 2)}\n`, "utf8");
  await writeFile(markdownOutputPath, buildMarkdown(report), "utf8");

  console.log(`status: ${status}`);
  console.log(`json_report: ${jsonOutputPath}`);
  console.log(`markdown_report: ${markdownOutputPath}`);

  if (hasFlag("--fail-on-regression") && status !== "safe_to_review") {
    process.exit(2);
  }
}

main().catch((error) => {
  console.error("Eval comparison failed.");
  console.error(error instanceof Error ? error.message : String(error));
  process.exit(1);
});
