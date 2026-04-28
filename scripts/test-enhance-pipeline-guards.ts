import assert from "node:assert/strict";
import { deriveEnhanceSubmitGuards } from "../lib/enhance-pipeline";
import { normalizePhotoAnalysis } from "../lib/photo-analysis";

const interiorCloseup = normalizePhotoAnalysis({
  make: "Toyota",
  model: "corolla",
  photoType: "dashboard",
  shotType: "dashboard_closeup",
  viewAngle: "interior",
  cropState: "tight_crop",
  observedFacts: {
    vehicleAreaVisibility: {
      front: 0.01,
      rear: 0.01,
      driverSide: 0.08,
      passengerSide: 0.08,
      dashboard: 0.72,
      rearCabin: 0.05,
      wheelFront: 0,
      wheelRear: 0,
    },
    exterior: {},
    wheelAndTire: {},
    interior: {
      infotainmentScreen: { value: true, confidence: 0.9 },
      mapUiVisible: { value: true, confidence: 0.88 },
    },
  },
  sceneAndEditability: {
    photoType: "dashboard",
    viewAngle: "interior",
    shotType: "dashboard_closeup",
    facingDirection: "unknown",
    motionState: "unknown",
    cropState: "tight_crop",
    surfaceState: "unknown",
    reflectionProfile: null,
    issues: [],
    riskFlags: [],
    editabilityScore: 0.78,
    sceneDomain: "interior_macro",
    glassExposure: "none",
    embeddedSyntheticExteriorInDisplay: true,
    embeddedSyntheticExteriorConfidence: 0.9,
    framingClass: "dashboard_detail",
  },
});

const interiorGuards = deriveEnhanceSubmitGuards({
  analysis: interiorCloseup,
  requestedBackground: "miami_beach",
  requestedLighting: "sunset",
  backgroundImageUrl: "https://example.com/custom-bg.jpg",
});

assert.equal(interiorGuards.isEnhanceOnlyFrame, true);
assert.equal(interiorGuards.enhanceMode, "local_interior_cleanup");
assert.equal(interiorGuards.providerSubmit, false);
assert.equal(interiorGuards.effectiveBackground, "none");
assert.equal(interiorGuards.effectiveLighting, "keep_same");
assert.equal(interiorGuards.referenceImageUrls.length, 0);
assert.equal(interiorGuards.customBackgroundReferenceCount, 0);

const exteriorListing = normalizePhotoAnalysis({
  make: "Toyota",
  model: "corolla",
  photoType: "exterior",
  shotType: "front_3_4",
  viewAngle: "front_three_quarter",
  cropState: "full_vehicle",
  observedFacts: {
    vehicleAreaVisibility: {
      front: 0.68,
      rear: 0.18,
      driverSide: 0.3,
      passengerSide: 0.24,
      dashboard: 0.04,
      rearCabin: 0.03,
      wheelFront: 0.4,
      wheelRear: 0.2,
    },
    exterior: {},
    wheelAndTire: {},
    interior: {},
  },
});

const exteriorGuards = deriveEnhanceSubmitGuards({
  analysis: exteriorListing,
  requestedBackground: "miami_beach",
  requestedLighting: "sunset",
  backgroundImageUrl: "https://example.com/custom-bg.jpg",
});

assert.equal(exteriorGuards.isEnhanceOnlyFrame, false);
assert.equal(exteriorGuards.enhanceMode, "generative_scene");
assert.equal(exteriorGuards.providerSubmit, true);
assert.equal(exteriorGuards.effectiveBackground, "miami_beach");
assert.equal(exteriorGuards.effectiveLighting, "sunset");
assert.ok(exteriorGuards.referenceImageUrls.length >= 1);
assert.equal(exteriorGuards.customBackgroundReferenceCount, 1);

const unclassifiedInteriorRisk = normalizePhotoAnalysis({
  make: "Tesla",
  model: "model_y",
  photoType: "unknown",
  shotType: "unknown",
  viewAngle: "unknown",
  cropState: "unknown",
  sceneAndEditability: {
    photoType: "unknown",
    viewAngle: "unknown",
    shotType: "unknown",
    facingDirection: "unknown",
    motionState: "unknown",
    cropState: "unknown",
    surfaceState: "unknown",
    reflectionProfile: null,
    issues: [],
    riskFlags: [],
    editabilityScore: 0.5,
    sceneDomain: "ambiguous",
    glassExposure: "sliver",
    embeddedSyntheticExteriorInDisplay: false,
    embeddedSyntheticExteriorConfidence: 0,
    framingClass: "unknown",
  },
});

const unclassifiedGuards = deriveEnhanceSubmitGuards({
  analysis: unclassifiedInteriorRisk,
  requestedBackground: "key_biscayne",
  requestedLighting: "dawn",
});

assert.equal(unclassifiedGuards.isEnhanceOnlyFrame, true);
assert.equal(unclassifiedGuards.enhanceMode, "local_interior_cleanup");
assert.equal(unclassifiedGuards.providerSubmit, false);
assert.equal(unclassifiedGuards.effectiveBackground, "none");
assert.equal(unclassifiedGuards.effectiveLighting, "keep_same");
assert.equal(unclassifiedGuards.referenceImageUrls.length, 0);

console.log("enhance pipeline guard tests passed");
