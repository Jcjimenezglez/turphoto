/**
 * Regression: trunks keep user's location; never dump catalog scenic essays.
 * Dashboard/interior cleanup still force keep-same.
 */
import assert from "node:assert/strict";
import {
  normalizePhotoAnalysis,
  shouldForceKeepSameEnhanceBackground,
} from "../lib/photo-analysis";
import { shouldAttachLocationSoftReference } from "../lib/location-soft-reference";
import { buildSimpleEnhancePrompt } from "../lib/turo-enhance";

const fragileTrunk = normalizePhotoAnalysis({
  photoType: "trunk",
  shotType: "trunk",
  cropState: "partial_cutoff",
  viewAngle: "interior",
  make: "Jeep",
  model: "cherokee",
  color: "white",
  issues: [],
  riskFlags: [],
  customFeatures: [],
  identityConfidence: 0.5,
  editabilityScore: 0.7,
  sceneAndEditability: {
    photoType: "trunk",
    shotType: "trunk",
    cropState: "partial_cutoff",
    sceneDomain: "trunk",
    glassExposure: "large",
    framingClass: "unknown",
    issues: [],
    riskFlags: [],
    editabilityScore: 0.7,
  },
});

const dashboard = normalizePhotoAnalysis({
  photoType: "dashboard",
  shotType: "dashboard_closeup",
  cropState: "partial_cutoff",
  viewAngle: "interior",
  make: "Jeep",
  model: "cherokee",
  color: "white",
  issues: ["reclassified_interior_from_exterior_vision"],
  riskFlags: ["interior_composition_fragile"],
  customFeatures: [],
  identityConfidence: 0.5,
  editabilityScore: 0.7,
  sceneAndEditability: {
    photoType: "dashboard",
    shotType: "dashboard_closeup",
    cropState: "partial_cutoff",
    sceneDomain: "interior_macro",
    glassExposure: "large",
    framingClass: "dashboard_detail",
    issues: ["reclassified_interior_from_exterior_vision"],
    riskFlags: ["interior_composition_fragile"],
    editabilityScore: 0.7,
  },
});

assert.equal(
  shouldForceKeepSameEnhanceBackground(fragileTrunk, { lowInputQuality: true }),
  false,
  "trunk must still receive the user's picked location"
);
assert.equal(
  shouldForceKeepSameEnhanceBackground(dashboard, { lowInputQuality: true }),
  true,
  "dashboard must keep same background"
);
assert.equal(
  shouldAttachLocationSoftReference({
    softReferenceImage: "/locations/ottawa-preview.png",
    analysis: fragileTrunk,
  }),
  true,
  "trunk may use location soft reference for place identity through the opening"
);

const ottawaEssay =
  "Ottawa Parliament Buildings waterfront with Peace Tower, Ottawa River, gothic revival skyline at soft dawn light";

const trunkPrompt = buildSimpleEnhancePrompt({
  background: "ottawa_parliament_waterfront",
  lighting: "daytime",
  analysis: fragileTrunk,
  backgroundLabel: "Ottawa Parliament waterfront",
  backgroundPrompt: ottawaEssay,
  locationLabelText: "Ottawa Parliament waterfront",
  locationSceneText: ottawaEssay,
  lightingText: "daytime",
  hasBackgroundReference: true,
});

assert.match(trunkPrompt, /APPLY LOCATION THROUGH EXISTING OPENING|Structural lock/i);
assert.match(trunkPrompt, /Ottawa Parliament waterfront/);
assert.doesNotMatch(
  trunkPrompt,
  /Peace Tower|gothic revival|Ottawa River|Background:\s*Ottawa/i,
  "trunk location prompt must not include catalog scenic essay"
);

const dashboardPrompt = buildSimpleEnhancePrompt({
  background: "ottawa_parliament_waterfront",
  lighting: "dawn",
  analysis: dashboard,
  backgroundLabel: "Ottawa Parliament waterfront",
  backgroundPrompt: ottawaEssay,
  locationLabelText: "Ottawa Parliament waterfront",
  locationSceneText: ottawaEssay,
  lightingText: "dawn",
});

assert.match(dashboardPrompt, /INTERIOR LIGHTING \+ CLEANUP ONLY/i);
assert.doesNotMatch(
  dashboardPrompt,
  /Peace Tower|gothic revival|replace the environment|Background:\s*Ottawa/i,
  "dashboard cleanup prompt must not include catalog scenic essay"
);

console.log("test-trunk-interior-model-inputs: ok");
