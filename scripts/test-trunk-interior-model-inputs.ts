/**
 * Trunk / dashboard: same short preset path; no force keep_same; no scenic essays.
 */
import assert from "node:assert/strict";
import {
  normalizePhotoAnalysis,
  shouldForceKeepSameEnhanceBackground,
} from "../lib/photo-analysis";
import { shouldAttachLocationSoftReference } from "../lib/location-soft-reference";
import { buildPresetEnhancePrompt } from "../lib/turo-enhance";

const fragileTrunk = normalizePhotoAnalysis({
  photoType: "trunk",
  shotType: "trunk",
  cropState: "partial_cutoff",
  viewAngle: "interior",
  make: "Jeep",
  model: "cherokee",
  color: "white",
});

const dashboard = normalizePhotoAnalysis({
  photoType: "dashboard",
  shotType: "dashboard_closeup",
  cropState: "partial_cutoff",
  viewAngle: "interior",
  make: "Jeep",
  model: "cherokee",
  color: "white",
});

assert.equal(shouldForceKeepSameEnhanceBackground(fragileTrunk, { lowInputQuality: true }), false);
assert.equal(shouldForceKeepSameEnhanceBackground(dashboard, { lowInputQuality: true }), false);
assert.equal(
  shouldAttachLocationSoftReference({
    softReferenceImage: "/locations/ottawa-preview.png",
    analysis: fragileTrunk,
  }),
  true
);

const ottawaEssay =
  "Ottawa Parliament Buildings waterfront with Peace Tower, Ottawa River, gothic revival skyline at soft dawn light";

const trunkPrompt = buildPresetEnhancePrompt({
  background: "ottawa_parliament_waterfront",
  lighting: "daytime",
  locationLabel: "Ottawa Parliament waterfront",
  backgroundLabel: "Ottawa Parliament waterfront",
});
assert.match(trunkPrompt, /Ottawa Parliament waterfront/);
assert.doesNotMatch(trunkPrompt, /Peace Tower|gothic revival|Ottawa River|Structural lock/i);
assert.ok(!trunkPrompt.includes(ottawaEssay));

const dashboardPrompt = buildPresetEnhancePrompt({
  background: "ottawa_parliament_waterfront",
  lighting: "dawn",
  locationLabel: "Ottawa Parliament waterfront",
});
assert.match(dashboardPrompt, /Change the location\/background/);
assert.match(dashboardPrompt, /Adjust lighting to Dawn/i);
assert.doesNotMatch(dashboardPrompt, /INTERIOR LIGHTING \+ CLEANUP ONLY|Peace Tower/i);

console.log("ok: trunk/interior preset regressions passed");
