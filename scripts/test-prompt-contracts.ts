import assert from "node:assert/strict";
import { buildSimpleEnhancePrompt } from "../lib/turo-enhance";
import { normalizePhotoAnalysis } from "../lib/photo-analysis";

function expect(prompt: string, label: string, contains: string[], notContains: string[]) {
  for (const token of contains) {
    assert.ok(
      prompt.includes(token),
      `[${label}] expected prompt to contain "${token}"\nPROMPT:\n${prompt}`
    );
  }
  for (const token of notContains) {
    assert.ok(
      !prompt.includes(token),
      `[${label}] expected prompt NOT to contain "${token}"\nPROMPT:\n${prompt}`
    );
  }
}

const exteriorAnalysis = normalizePhotoAnalysis({
  make: "Tesla",
  model: "model_y",
  photoType: "exterior",
  shotType: "front_3_4",
  viewAngle: "front_three_quarter",
  cropState: "full_vehicle",
  observedFacts: {
    vehicleAreaVisibility: {
      front: 0.7,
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

const exteriorPrompt = buildSimpleEnhancePrompt({
  background: "miami_beach",
  lighting: "sunset",
  analysis: exteriorAnalysis,
  backgroundLabel: "Miami Beach",
  backgroundPrompt: null,
  hasBackgroundReference: false,
  retryMode: false,
});

expect(
  exteriorPrompt,
  "exterior listing",
  [
    "ENHANCE_KIND: exterior_listing",
    "Miami Beach",
  ],
  [
    "ENHANCE_KIND: interior_lighting_cleanup",
    "ENHANCE_KIND: interior_through_glass",
    "Do not replace the location",
    "interior cabin retouch",
  ]
);

const interiorThroughGlass = normalizePhotoAnalysis({
  make: "Tesla",
  model: "model_y",
  photoType: "interior",
  shotType: "dashboard_mid_backseat",
  viewAngle: "interior",
  cropState: "full_vehicle",
  observedFacts: {
    vehicleAreaVisibility: {
      front: 0.08,
      rear: 0.03,
      driverSide: 0.24,
      passengerSide: 0.26,
      dashboard: 0.22,
      rearCabin: 0.24,
      wheelFront: 0.02,
      wheelRear: 0,
    },
    exterior: {},
    wheelAndTire: {},
    interior: {},
  },
  sceneAndEditability: {
    photoType: "interior",
    viewAngle: "interior",
    shotType: "dashboard_mid_backseat",
    facingDirection: "unknown",
    motionState: "unknown",
    cropState: "full_vehicle",
    surfaceState: "unknown",
    reflectionProfile: null,
    issues: [],
    riskFlags: [],
    editabilityScore: 0.82,
    sceneDomain: "interior_cabin",
    glassExposure: "large",
    embeddedSyntheticExteriorInDisplay: false,
    embeddedSyntheticExteriorConfidence: 0,
    framingClass: "cabin_wide",
  },
});

const interiorOpeningPrompt = buildSimpleEnhancePrompt({
  background: "miami_beach",
  lighting: "sunset",
  analysis: interiorThroughGlass,
  backgroundLabel: "Miami Beach",
  backgroundPrompt: null,
  hasBackgroundReference: false,
  retryMode: false,
});

expect(
  interiorOpeningPrompt,
  "interior through glass",
  [
    "ENHANCE_KIND: interior_through_glass",
    "replace ONLY the real-world scenery",
  ],
  [
    "ENHANCE_KIND: exterior_listing",
    "replace the entire environment around the car",
    "Subject lock: the car is the ONLY element preserved",
  ]
);

const interiorLightingOnly = normalizePhotoAnalysis({
  make: "Tesla",
  model: "model_y",
  photoType: "interior",
  shotType: "front_seats",
  viewAngle: "interior",
  cropState: "full_vehicle",
  observedFacts: {
    vehicleAreaVisibility: {
      front: 0.02,
      rear: 0.01,
      driverSide: 0.5,
      passengerSide: 0.52,
      dashboard: 0.18,
      rearCabin: 0.06,
      wheelFront: 0,
      wheelRear: 0,
    },
    exterior: {},
    wheelAndTire: {},
    interior: {},
  },
  sceneAndEditability: {
    photoType: "interior",
    viewAngle: "interior",
    shotType: "front_seats",
    facingDirection: "unknown",
    motionState: "unknown",
    cropState: "full_vehicle",
    surfaceState: "unknown",
    reflectionProfile: null,
    issues: [],
    riskFlags: [],
    editabilityScore: 0.7,
    sceneDomain: "interior_cabin",
    glassExposure: "none",
    embeddedSyntheticExteriorInDisplay: false,
    embeddedSyntheticExteriorConfidence: 0,
    framingClass: "cabin_wide",
  },
});

const interiorLightingPrompt = buildSimpleEnhancePrompt({
  background: "miami_beach",
  lighting: "sunset",
  analysis: interiorLightingOnly,
  backgroundLabel: "Miami Beach",
  backgroundPrompt: null,
  hasBackgroundReference: false,
  retryMode: false,
});

expect(
  interiorLightingPrompt,
  "interior lighting cleanup",
  [
    "ENHANCE_KIND: interior_lighting_cleanup",
    "Do not replace the location",
    "interior cabin retouch",
    "Natural late-day light",
    "Scene generation lock",
  ],
  [
    "ENHANCE_KIND: exterior_listing",
    "ENHANCE_KIND: interior_through_glass",
    "replace the entire environment around the car",
    "replace ONLY the real-world scenery",
    "Lighting lock: preserve the upload's white balance",
  ]
);

console.log("prompt contract tests passed");
