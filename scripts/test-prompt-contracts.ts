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
    "ENHANCE_KIND: official_listing_turo",
    "If the photo shows the vehicle exterior",
    "Requested location/background preset: Miami Beach",
    "applying this selected location is mandatory",
    "replace the surrounding environment with Miami Beach",
    "not a relight-only edit",
  ],
  ["ENHANCE_KIND: unified_listing_scene", "TYPE A", "Requested location: keep the upload's existing environment"]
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
    "ENHANCE_KIND: official_listing_turo",
    "through a trunk/liftgate opening",
    "replace only the outside-world pixels",
    "Miami Beach",
  ],
  ["ENHANCE_KIND: unified_listing_scene", "TYPE B"]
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
    "ENHANCE_KIND: official_listing_turo",
    "mostly an interior detail",
    "do not insert Miami Beach scenery",
    "natural late-afternoon / golden-hour",
  ],
  ["ENHANCE_KIND: unified_listing_scene", "TYPE C"]
);

// Regression: stale enhanceFrameKind must not force "keep same location" on a real exterior.
const exteriorWithStaleKind = normalizePhotoAnalysis({
  make: "Jeep",
  model: "gladiator",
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
(exteriorWithStaleKind as { enhanceFrameKind?: string }).enhanceFrameKind = "interior_lighting_cleanup";

const staleKindPrompt = buildSimpleEnhancePrompt({
  background: "miami_beach",
  lighting: "sunset",
  analysis: exteriorWithStaleKind,
  backgroundLabel: "Miami Beach",
  backgroundPrompt: null,
  hasBackgroundReference: false,
  retryMode: false,
});

assert.ok(
  staleKindPrompt.includes("replace the surrounding environment with Miami Beach"),
  "stale enhanceFrameKind on exterior must not suppress TYPE A location swap"
);

console.log("prompt contract tests passed");
