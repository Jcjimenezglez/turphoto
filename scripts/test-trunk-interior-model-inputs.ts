/**
 * Trunk keeps location; dashboard/cockpit forced Keep same on backend for batch safety.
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
assert.equal(
  shouldForceKeepSameEnhanceBackground(dashboard, { lowInputQuality: true }),
  true,
  "dashboard_closeup macros must force Keep same even if batch Background is Brickell"
);

const dashThroughGlass = normalizePhotoAnalysis({
  photoType: "dashboard",
  shotType: "dashboard_mid_backseat",
  cropState: "unknown",
  make: "Jeep",
  model: "wrangler",
  sceneAndEditability: {
    photoType: "dashboard",
    shotType: "dashboard_mid_backseat",
    sceneDomain: "interior_cabin",
    glassExposure: "moderate",
    framingClass: "cabin_wide",
  },
});
assert.equal(
  shouldForceKeepSameEnhanceBackground(dashThroughGlass),
  false,
  "dashboard_mid_backseat with windshield glass must keep batch location"
);
assert.equal(
  shouldAttachLocationSoftReference({
    softReferenceImage: "/locations/ottawa-preview.png",
    analysis: fragileTrunk,
  }),
  true
);

const trunkPrompt = buildPresetEnhancePrompt({
  background: "ottawa_parliament_waterfront",
  lighting: "daytime",
  locationLabel: "Ottawa Parliament waterfront",
  backgroundLabel: "Ottawa Parliament waterfront",
});
assert.match(trunkPrompt, /Ottawa Parliament waterfront/);
assert.match(trunkPrompt, /Do not keep the original illumination/i);
assert.doesNotMatch(trunkPrompt, /Peace Tower|gothic revival|Ottawa River|Structural lock/i);

const dashboardPrompt = buildPresetEnhancePrompt({
  background: "none",
  lighting: "keep_same",
});
assert.match(dashboardPrompt, /Improve photo quality only/);
assert.doesNotMatch(dashboardPrompt, /Change the location|Peace Tower/i);

console.log("ok: trunk/interior preset regressions passed");
