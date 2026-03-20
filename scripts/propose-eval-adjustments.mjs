#!/usr/bin/env node

import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

function getArgValue(flag) {
  const index = process.argv.indexOf(flag);
  if (index === -1) return null;
  return process.argv[index + 1] ?? null;
}

async function readJson(filePath) {
  return JSON.parse(await readFile(filePath, "utf8"));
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

function priorityRank(priority) {
  return { critical: 0, high: 1, medium: 2, low: 3 }[priority] ?? 99;
}

function buildMonitorProposal(topFailureTags) {
  return {
    id: "monitor-dominant-failure-tags",
    priority: "low",
    title: "Monitor dominant failure tags before changing prompts",
    rationale:
      "No blocking regression was detected in the latest report. Keep human review focused on the tags that still dominate the benchmark.",
    targetFiles: [
      "app/api/detect-car/route.ts",
      "lib/turo-enhance.ts",
      "lib/output-qa.ts",
    ],
    relatedMetrics: [],
    relatedSlices: [],
    relatedTags: topFailureTags.slice(0, 3).map((item) => item.code),
    suggestedActions: [
      "Inspect the top failure tags in the compare and suite reports before deciding to touch prompts.",
      "Only make a prompt or QA change if it targets a repeated failure pattern rather than a one-off case.",
    ],
    evidence: topFailureTags.slice(0, 3).map((item) => ({
      kind: "failure_tag",
      label: item.code,
      count: item.count,
    })),
  };
}

function inferProposalTemplates(issue) {
  const templates = [];
  const slice = String(issue.context ?? "");
  const metric = String(issue.metric ?? "");

  if (metric === "orientationPreservationRate") {
    templates.push({
      id: "orientation-locks",
      priority: issue.blockDeploy ? "critical" : "high",
      title: "Tighten orientation locks from analysis through generation",
      rationale:
        "Orientation preservation regressed. The system should preserve left-right facing and explicit pose wording from analysis into the generation prompt.",
      targetFiles: [
        "app/api/detect-car/route.ts",
        "lib/turo-enhance.ts",
        "lib/output-qa.ts",
      ],
      relatedTags: ["orientation_flip", "pose_drift"],
      suggestedActions: [
        "Strengthen analysis wording so facing direction is explicit whenever front or rear cues are visible.",
        "Reinforce generation locks that preserve the original left-right orientation across all exterior angles.",
        "Keep QA strict on mirrored or flipped outputs so regressions are surfaced early.",
      ],
    });
  }

  if (metric === "shotFamilyPreservationRate" || slice.includes("front_3_4") || slice.includes("rear")) {
    templates.push({
      id: "shot-family-locks",
      priority: issue.blockDeploy ? "critical" : "high",
      title: "Strengthen shot-family and pose preservation",
      rationale:
        "Shot-family preservation regressed. The benchmark indicates drift between the original shot type and the generated result.",
      targetFiles: [
        "app/api/detect-car/route.ts",
        "lib/turo-enhance.ts",
      ],
      relatedTags: ["pose_drift", "view_angle_changed"],
      suggestedActions: [
        "Make shot type, view angle, and vehicle pose more explicit in analysis output.",
        "Add stronger generation instructions that preserve front/rear/3-4/side families instead of only generic composition.",
        "Review any prompt text that could allow the model to reinterpret the camera angle.",
      ],
    });
  }

  if (metric === "cropPreservationRate") {
    templates.push({
      id: "crop-and-framing-locks",
      priority: issue.blockDeploy ? "high" : "medium",
      title: "Reinforce crop and framing preservation",
      rationale:
        "Crop preservation regressed. The generated result is changing field of view, framing tension, or subject placement more than allowed.",
      targetFiles: [
        "lib/turo-enhance.ts",
        "lib/output-qa.ts",
      ],
      relatedTags: ["crop_drift"],
      suggestedActions: [
        "Tighten framing lock language in generation prompts so crop tension and subject placement stay stable.",
        "Ensure QA continues flagging widened, tightened, or recentered outputs as crop drift.",
      ],
    });
  }

  if (
    metric === "interiorLayoutPreservationRate" ||
    slice.includes("dashboard_closeup") ||
    slice.includes("dashboard_mid_backseat") ||
    slice.includes("back_seats_from_front_side")
  ) {
    templates.push({
      id: "interior-layout-guardrails",
      priority: issue.blockDeploy ? "critical" : "high",
      title: "Harden interior layout preservation",
      rationale:
        "Interior layout preservation regressed on a protected slice. Dashboard, seat, rear-screen, or console structure needs stronger guardrails.",
      targetFiles: [
        "app/api/detect-car/route.ts",
        "lib/output-qa.ts",
        "lib/turo-enhance.ts",
      ],
      relatedTags: ["interior_layout_drift"],
      suggestedActions: [
        "Make interior shot family and layout cues more explicit during analysis.",
        "Review QA hard blocks for seat, dashboard, center-console, and rear-cabin drift.",
        "Use more literal generation instructions for cabin layout and panel geometry on interior shots.",
      ],
    });
  }

  if (slice.includes("trunk")) {
    templates.push({
      id: "trunk-geometry-guardrails",
      priority: issue.blockDeploy ? "critical" : "high",
      title: "Protect trunk opening state and cargo framing",
      rationale:
        "A protected trunk slice regressed. Trunk opening geometry or cargo framing is not being preserved consistently.",
      targetFiles: [
        "app/api/detect-car/route.ts",
        "lib/turo-enhance.ts",
        "lib/output-qa.ts",
      ],
      relatedTags: ["trunk_geometry_drift", "pose_drift"],
      suggestedActions: [
        "Ensure analysis records trunk-open state and cargo framing explicitly.",
        "Add generation language that preserves trunk opening shape and camera angle into the cargo area.",
        "Keep QA strict on liftgate/opening geometry drift.",
      ],
    });
  }

  if (metric === "passRate") {
    templates.push({
      id: "global-pass-rate-review",
      priority: issue.blockDeploy ? "high" : "medium",
      title: "Review global quality drop without broad prompt churn",
      rationale:
        "Global pass rate regressed. Investigate the most repeated failure patterns before making broad prompt changes.",
      targetFiles: [
        "lib/turo-enhance.ts",
        "lib/output-qa.ts",
      ],
      relatedTags: [],
      suggestedActions: [
        "Start from the slices that regressed instead of changing the whole prompt stack at once.",
        "Check whether the pass-rate drop comes from pose drift, identity drift, or crop drift before editing prompts.",
      ],
    });
  }

  return templates;
}

function buildMarkdown(report) {
  const lines = [];

  lines.push("# Eval Proposals");
  lines.push("");
  lines.push(`- status: \`${report.status}\``);
  lines.push(`- compare_report: \`${report.sources.compare}\``);
  lines.push(`- suite_report: \`${report.sources.suite}\``);
  lines.push(`- taxonomy: \`${report.sources.taxonomy}\``);
  lines.push("");

  if (report.topFailureTags.length) {
    lines.push("## Top Failure Tags");
    lines.push("");
    for (const item of report.topFailureTags.slice(0, 5)) {
      lines.push(`- \`${item.code}\`: ${item.count}`);
    }
    lines.push("");
  }

  if (!report.proposals.length) {
    lines.push("No prompt or QA adjustments are suggested from this run.");
    return `${lines.join("\n").trim()}\n`;
  }

  lines.push("## Proposals");
  lines.push("");

  for (const proposal of report.proposals) {
    lines.push(`### ${proposal.title}`);
    lines.push("");
    lines.push(`- priority: \`${proposal.priority}\``);
    if (proposal.relatedMetrics.length) lines.push(`- metrics: ${proposal.relatedMetrics.map((item) => `\`${item}\``).join(", ")}`);
    if (proposal.relatedSlices.length) lines.push(`- slices: ${proposal.relatedSlices.map((item) => `\`${item}\``).join(", ")}`);
    if (proposal.relatedTags.length) lines.push(`- tags: ${proposal.relatedTags.map((item) => `\`${item}\``).join(", ")}`);
    lines.push(`- rationale: ${proposal.rationale}`);
    lines.push(`- target files: ${proposal.targetFiles.map((item) => `\`${item}\``).join(", ")}`);
    lines.push("- suggested actions:");
    for (const action of proposal.suggestedActions) {
      lines.push(`  - ${action}`);
    }
    if (proposal.evidence.length) {
      lines.push("- evidence:");
      for (const item of proposal.evidence) {
        if (item.kind === "metric_regression") {
          lines.push(
            `  - \`${item.context}\` / \`${item.metric}\`: ${formatPct(item.baseline)} -> ${formatPct(item.current)} (${formatDelta(
              item.delta
            )})`
          );
        } else {
          lines.push(`  - \`${item.label}\`: ${item.count}`);
        }
      }
    }
    lines.push("");
  }

  return `${lines.join("\n").trim()}\n`;
}

async function main() {
  const comparePath = path.resolve(
    process.cwd(),
    getArgValue("--compare") ?? "evals/reports/golden-set-compare.json"
  );
  const suitePath = path.resolve(
    process.cwd(),
    getArgValue("--suite") ?? "evals/reports/golden-set-review-suite.json"
  );
  const taxonomyPath = path.resolve(
    process.cwd(),
    getArgValue("--taxonomy") ?? "evals/golden-set-taxonomy.v1.json"
  );
  const jsonOutputPath = path.resolve(
    process.cwd(),
    getArgValue("--json") ?? "evals/reports/golden-set-proposals.json"
  );
  const markdownOutputPath = path.resolve(
    process.cwd(),
    getArgValue("--markdown") ?? "evals/reports/golden-set-proposals.md"
  );

  const compareReport = await readJson(comparePath);
  const suiteReport = await readJson(suitePath);
  const taxonomy = await readJson(taxonomyPath);
  const taxonomyMap = new Map((taxonomy.tags ?? []).map((item) => [item.code, item]));
  const topFailureTags = Object.entries(suiteReport.selection?.v1?.byPrimaryFailureTag ?? {})
    .map(([code, count]) => ({
      code,
      count,
      description: taxonomyMap.get(code)?.description ?? null,
      severity: taxonomyMap.get(code)?.severity ?? null,
    }))
    .sort((a, b) => b.count - a.count);

  const proposalMap = new Map();
  const issues = [...(compareReport.blockingRegressions ?? []), ...(compareReport.regressions ?? [])];

  const addProposal = (template, issue) => {
    const current = proposalMap.get(template.id) ?? {
      ...template,
      relatedMetrics: [],
      relatedSlices: [],
      relatedTags: [...template.relatedTags],
      evidence: [],
    };

    if (issue) {
      if (!current.relatedMetrics.includes(issue.metric)) current.relatedMetrics.push(issue.metric);
      const sliceName = issue.context?.includes(":") ? issue.context.split(":")[1] : null;
      if (sliceName && !current.relatedSlices.includes(sliceName)) current.relatedSlices.push(sliceName);
      current.evidence.push({
        kind: "metric_regression",
        context: issue.context,
        metric: issue.metric,
        baseline: issue.baseline,
        current: issue.current,
        delta: issue.delta,
      });
    }

    proposalMap.set(template.id, current);
  };

  for (const issue of issues) {
    for (const template of inferProposalTemplates(issue)) {
      addProposal(template, issue);
    }
  }

  if (!proposalMap.size) {
    addProposal(buildMonitorProposal(topFailureTags), null);
  }

  const proposals = [...proposalMap.values()]
    .map((proposal) => ({
      ...proposal,
      relatedTags: [...new Set(proposal.relatedTags)].filter(Boolean),
      evidence: proposal.evidence.slice(0, 8),
    }))
    .sort((a, b) => priorityRank(a.priority) - priorityRank(b.priority) || a.title.localeCompare(b.title));

  const report = {
    generatedAt: new Date().toISOString(),
    status: compareReport.status,
    statusText: compareReport.statusText,
    sources: {
      compare: comparePath,
      suite: suitePath,
      taxonomy: taxonomyPath,
    },
    topFailureTags,
    proposals,
  };

  await mkdir(path.dirname(jsonOutputPath), { recursive: true });
  await mkdir(path.dirname(markdownOutputPath), { recursive: true });
  await writeFile(jsonOutputPath, `${JSON.stringify(report, null, 2)}\n`, "utf8");
  await writeFile(markdownOutputPath, buildMarkdown(report), "utf8");

  console.log(`proposal_count: ${proposals.length}`);
  console.log(`json_report: ${jsonOutputPath}`);
  console.log(`markdown_report: ${markdownOutputPath}`);
}

main().catch((error) => {
  console.error("Eval proposal generation failed.");
  console.error(error instanceof Error ? error.message : String(error));
  process.exit(1);
});
