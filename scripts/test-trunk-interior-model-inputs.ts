/**
 * Regression: fragile trunk/interior must not receive catalog location essays.
 * Jalabi trunk (#019fe8e7) erased hatch struts after Ottawa scene text hit the model.
 */
import assert from "node:assert/strict";
import {
  normalizePhotoAnalysis,
  shouldForceKeepSameEnhanceBackground,
} from "../lib/photo-analysis";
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
  true,
  "fragile trunk must keep same background"
);
assert.equal(
  shouldForceKeepSameEnhanceBackground(dashboard, { lowInputQuality: true }),
  true,
  "dashboard must keep same background"
);

const ottawaEssay =
  "Ottawa Parliament Buildings waterfront with Peace Tower, Ottawa River, gothic revival skyline at soft dawn light";

const trunkPrompt = buildSimpleEnhancePrompt({
  background: "none",
  lighting: "keep_same",
  analysis: fragileTrunk,
  backgroundLabel: "Ottawa Parliament waterfront",
  backgroundPrompt: ottawaEssay,
  locationLabelText: "Ottawa Parliament waterfront",
  locationSceneText: ottawaEssay,
  lightingText: "keep same lighting",
});

assert.match(trunkPrompt, /TRUNK OPENING CLEANUP ONLY|Structural lock/i);
assert.doesNotMatch(
  trunkPrompt,
  /Peace Tower|gothic revival|Ottawa River|Background:\s*Ottawa/i,
  "fragile trunk keep-same prompt must not include catalog scenic essay"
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

// Stable trunk may mention a short place label, but never the full scenic essay.
const stableTrunk = normalizePhotoAnalysis({
  photoType: "trunk",
  shotType: "trunk",
  cropState: "full_vehicle",
  viewAngle: "interior",
  make: "Jeep",
  model: "cherokee",
  color: "white",
  issues: [],
  riskFlags: [],
  customFeatures: [],
  identityConfidence: 0.9,
  editabilityScore: 0.9,
  sceneAndEditability: {
    photoType: "trunk",
    shotType: "trunk",
    cropState: "full_vehicle",
    sceneDomain: "trunk",
    glassExposure: "large",
    framingClass: "unknown",
    issues: [],
    riskFlags: [],
    editabilityScore: 0.9,
  },
});

assert.equal(
  shouldForceKeepSameEnhanceBackground(stableTrunk, { lowInputQuality: false }),
  false,
  "stable high-quality trunk may allow location through opening"
);

const stableTrunkPrompt = buildSimpleEnhancePrompt({
  background: "ottawa_parliament_waterfront",
  lighting: "dawn",
  analysis: stableTrunk,
  backgroundLabel: "Ottawa Parliament waterfront",
  backgroundPrompt: ottawaEssay,
  locationLabelText: "Ottawa Parliament waterfront",
  locationSceneText: ottawaEssay,
  lightingText: "dawn",
});

assert.match(stableTrunkPrompt, /Opening silhouette lock|Structural lock/i);
assert.doesNotMatch(
  stableTrunkPrompt,
  /Peace Tower|gothic revival|Ottawa River/i,
  "even allowed trunk swaps must not dump the full scenic essay"
);
assert.match(stableTrunkPrompt, /Ottawa Parliament waterfront/);

console.log("test-trunk-interior-model-inputs: ok");
