import assert from "node:assert/strict";
import {
  isCompositionClassificationWeak,
  mergeCompositionRepair,
} from "../lib/vision-scene-editability";
import { normalizePhotoAnalysis } from "../lib/photo-analysis";
import { buildSimpleEnhancePrompt } from "../lib/turo-enhance";

const weakUnknown = normalizePhotoAnalysis({
  make: "Porsche",
  model: "panamera",
  photoType: "unknown",
  shotType: "unknown",
  cropState: "unknown",
  viewAngle: "unknown",
  observedFacts: null,
  sceneAndEditability: {
    sceneDomain: "ambiguous",
    glassExposure: "sliver",
    framingClass: "unknown",
    photoType: "unknown",
  },
  rawIdentitySuggestions: {
    brandEvidence: ["Porsche crest on steering wheel center"],
    makeSuggestion: "Porsche",
    modelSuggestion: "Panamera",
    makeConfidence: 1,
    modelConfidence: 0.9,
  },
});
assert.equal(isCompositionClassificationWeak(weakUnknown), true);

const repaired = mergeCompositionRepair(weakUnknown, {
  photoType: "dashboard",
  shotType: "dashboard_closeup",
  cropState: "tight_crop",
  viewAngle: "interior",
  cameraProfile: "eye-level, close-up, shallow depth",
  observedFacts: {
    vehicleAreaVisibility: {
      front: 0.02,
      rear: 0.01,
      driverSide: 0.1,
      passengerSide: 0.08,
      dashboard: 0.78,
      rearCabin: 0.06,
      wheelFront: 0,
      wheelRear: 0,
    },
    exterior: {},
    wheelAndTire: {},
    interior: {},
  },
  sceneAndEditability: {
    photoType: "dashboard",
    shotType: "dashboard_closeup",
    cropState: "tight_crop",
    viewAngle: "interior",
    sceneDomain: "interior_macro",
    glassExposure: "none",
    framingClass: "dashboard_detail",
  },
});

assert.equal(repaired.photoType, "dashboard");
assert.equal(repaired.editStrategy, "INTERIOR_CONSTRAINED_AMBIENT");
assert.equal(repaired.enhanceFrameKind, "interior_lighting_cleanup");
assert.equal(repaired.sceneAndEditability?.sceneDomain, "interior_macro");
assert.equal(repaired.sceneAndEditability?.glassExposure, "none");
assert.ok(repaired.issues.includes("composition_repair_pass"));
assert.equal(repaired.make, "Porsche");

const prompt = buildSimpleEnhancePrompt({
  background: "brickell",
  lighting: "sunset",
  analysis: repaired,
  locationLabelText: "Brickell",
  locationSceneText: "Brickell skyline",
});
assert.match(prompt, /INTERIOR LIGHTING \+ CLEANUP ONLY/i);
assert.doesNotMatch(prompt, /BACKGROUND REPLACEMENT|THROUGH-GLASS|Brickell/i);

const strongExterior = normalizePhotoAnalysis({
  photoType: "exterior",
  shotType: "front_3_4",
  cropState: "full_vehicle",
  viewAngle: "front_three_quarter",
  sceneAndEditability: {
    sceneDomain: "exterior",
    glassExposure: "large",
    framingClass: "exterior_hero",
    photoType: "exterior",
  },
  observedFacts: {
    vehicleAreaVisibility: {
      front: 0.8,
      rear: 0.2,
      driverSide: 0.6,
      passengerSide: 0.4,
      dashboard: 0,
      rearCabin: 0,
      wheelFront: 0.7,
      wheelRear: 0.5,
    },
    exterior: {},
    wheelAndTire: {},
    interior: {},
  },
});
assert.equal(isCompositionClassificationWeak(strongExterior), false);

console.log("vision-scene-editability tests passed");
