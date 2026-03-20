#!/usr/bin/env node

import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { spawn } from "node:child_process";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const DEFAULTS = {
  candidates: path.resolve(__dirname, "../evals/golden-set-candidates.generated.json"),
  pilot: path.resolve(__dirname, "../evals/golden-set-pilot.v1.json"),
  v1: path.resolve(__dirname, "../evals/golden-set-v1.json"),
  selectionReport: path.resolve(__dirname, "../evals/reports/golden-set-selection-report.json"),
  pilotReport: path.resolve(__dirname, "../evals/reports/golden-set-pilot-baseline.json"),
  v1Report: path.resolve(__dirname, "../evals/reports/golden-set-v1-baseline.json"),
  suiteReport: path.resolve(__dirname, "../evals/reports/golden-set-suite.json"),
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
  const { readFile } = await import("node:fs/promises");
  return JSON.parse(await readFile(filePath, "utf8"));
}

async function main() {
  const candidatesPath = resolveArg("--candidates", DEFAULTS.candidates);
  const pilotPath = resolveArg("--pilot", DEFAULTS.pilot);
  const v1Path = resolveArg("--v1", DEFAULTS.v1);
  const selectionReportPath = resolveArg("--selection-report", DEFAULTS.selectionReport);
  const pilotReportPath = resolveArg("--pilot-report", DEFAULTS.pilotReport);
  const v1ReportPath = resolveArg("--v1-report", DEFAULTS.v1Report);
  const suiteReportPath = resolveArg("--suite-report", DEFAULTS.suiteReport);
  const limit = getArgValue("--limit");

  const mineArgs = ["scripts/mine-golden-set-candidates.mjs", "--output", candidatesPath];
  if (limit) {
    mineArgs.push("--limit", limit);
  }

  await runNodeScript(mineArgs);
  await runNodeScript([
    "scripts/bootstrap-golden-set.mjs",
    candidatesPath,
    "--pilot-output",
    pilotPath,
    "--v1-output",
    v1Path,
    "--report-output",
    selectionReportPath,
  ]);
  await runNodeScript([
    "scripts/run-offline-evals.mjs",
    pilotPath,
    "--json",
    pilotReportPath,
  ]);
  await runNodeScript([
    "scripts/run-offline-evals.mjs",
    v1Path,
    "--json",
    v1ReportPath,
  ]);

  const [selectionReport, pilotReport, v1Report] = await Promise.all([
    readJson(selectionReportPath),
    readJson(pilotReportPath),
    readJson(v1ReportPath),
  ]);

  const suiteReport = {
    generatedAt: new Date().toISOString(),
    files: {
      candidates: candidatesPath,
      pilot: pilotPath,
      v1: v1Path,
      selectionReport: selectionReportPath,
      pilotReport: pilotReportPath,
      v1Report: v1ReportPath,
    },
    selection: selectionReport,
    pilot: pilotReport,
    v1: v1Report,
  };

  await mkdir(path.dirname(suiteReportPath), { recursive: true });
  await writeFile(suiteReportPath, `${JSON.stringify(suiteReport, null, 2)}\n`, "utf8");
  console.log(`Wrote suite report to ${suiteReportPath}`);
}

main().catch((error) => {
  console.error("Failed to refresh golden-set suite.");
  console.error(error instanceof Error ? error.message : String(error));
  process.exit(1);
});
