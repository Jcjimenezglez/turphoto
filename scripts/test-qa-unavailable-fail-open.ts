/**
 * Regression: truncated QA JSON must fail open, not wipe completed fal outputs.
 * Mirrors getFinalQaBlockReason / shouldHideRejectedOutput qa_error gates.
 */
import assert from "node:assert/strict";
import { normalizePhotoQa } from "../lib/photo-analysis";

function shouldHardBlockQa(qa: ReturnType<typeof normalizePhotoQa>) {
  if (qa.artifactFlags.includes("qa_skipped_timeout_guard")) return false;
  if (qa.artifactFlags.includes("qa_error") || /QA unavailable/i.test(qa.reason ?? "")) {
    return false;
  }
  return qa.hardBlockReasons.includes("generation_mismatch");
}

function shouldHideRejectedOutput(options: {
  qa?: ReturnType<typeof normalizePhotoQa> | null;
  error?: string | null;
  compositionLocked: boolean;
}) {
  if (
    options.qa?.artifactFlags?.includes("qa_error") ||
    /QA unavailable/i.test(options.error ?? "") ||
    /QA unavailable/i.test(options.qa?.reason ?? "")
  ) {
    return false;
  }
  return options.compositionLocked;
}

const qaUnavailable = normalizePhotoQa({
  sameVehicleScore: 0.45,
  sameModelScore: 0.45,
  sameColorScore: 0.5,
  sameCustomizationScore: 0.5,
  customizationDiffs: ["QA unavailable"],
  backgroundMatchScore: 0.5,
  lightingMatchScore: 0.5,
  sceneConsistencyScore: 1,
  artifactFlags: ["qa_error"],
  partScores: {},
  partFailures: [],
  hardBlockReasons: ["generation_mismatch"],
  decision: "retry",
  reason: "QA unavailable after generation: Unterminated string in JSON at position 811",
});

assert.equal(shouldHardBlockQa(qaUnavailable), false);
assert.equal(
  shouldHideRejectedOutput({
    qa: qaUnavailable,
    error: qaUnavailable.reason,
    compositionLocked: true,
  }),
  false,
  "qa_error must not hide completed fal output even on partial_cutoff trunks"
);

const realMismatch = normalizePhotoQa({
  sameVehicleScore: 0.99,
  sameModelScore: 0.99,
  sameColorScore: 0.99,
  sameCustomizationScore: 0.99,
  customizationDiffs: [],
  backgroundMatchScore: 0.95,
  lightingMatchScore: 0.95,
  sceneConsistencyScore: 0.95,
  artifactFlags: [],
  partScores: {},
  partFailures: [],
  hardBlockReasons: ["generation_mismatch"],
  decision: "fail",
  reason: "generation drifted",
});

assert.equal(shouldHardBlockQa(realMismatch), true);

console.log("test-qa-unavailable-fail-open: ok");
