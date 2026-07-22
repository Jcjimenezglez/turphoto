import assert from "node:assert/strict";
import {
  applyCompositionConsistencyOverrides,
  getCompositionInconsistencyReasons,
  isCabinOverviewShotType,
  isCompositionClassificationWeak,
  isCompositionInconsistent,
  mergeCompositionRepair,
  shouldAlwaysRunCompositionPass,
  type CompositionInconsistencyReason,
} from "../lib/vision-scene-editability";
import { normalizePhotoAnalysis, type PhotoAnalysis } from "../lib/photo-analysis";
import { buildSimpleEnhancePrompt } from "../lib/turo-enhance";

assert.equal(isCabinOverviewShotType("back_seats_from_front_side"), true);
assert.equal(isCabinOverviewShotType("dashboard_closeup"), false);

// Pre-normalize shape: confident-wrong labels as vision returned them.
const rawWrongCabin = {
  make: "Tesla",
  model: "model_y",
  photoType: "interior",
  shotType: "back_seats_from_front_side",
  cropState: "partial_cutoff",
  viewAngle: "interior",
  brandFamily: "tesla",
  issues: [],
  riskFlags: [],
  customFeatures: [],
  identityHypotheses: [],
  authorityParts: [],
  sceneAndEditability: {
    photoType: "interior",
    shotType: "back_seats_from_front_side",
    viewAngle: "interior",
    facingDirection: "unknown",
    motionState: "unknown",
    cropState: "partial_cutoff",
    surfaceState: "unknown",
    reflectionProfile: null,
    issues: [],
    riskFlags: [],
    editabilityScore: 0.5,
    sceneDomain: "interior_cabin",
    glassExposure: "none",
    embeddedSyntheticExteriorInDisplay: false,
    embeddedSyntheticExteriorConfidence: 0,
    framingClass: "control_macro",
    contentOrientation: "upright",
  },
  observedFacts: null,
} as unknown as PhotoAnalysis;

const reasons = getCompositionInconsistencyReasons(rawWrongCabin);
assert.ok(reasons.includes("cabin_overview_glass_too_low"));
assert.ok(reasons.includes("cabin_overview_framing_macro"));
assert.equal(isCompositionInconsistent(rawWrongCabin), true);
assert.equal(isCompositionClassificationWeak(rawWrongCabin), true);
assert.equal(shouldAlwaysRunCompositionPass(rawWrongCabin), true);

// After normalize: heuristics already lift glass/framing; still weak if visibility missing.
const normalizedCabin = normalizePhotoAnalysis(rawWrongCabin);
assert.equal(normalizedCabin.editStrategy, "INTERIOR_GLASS_ENV_SWAP");
assert.ok(["moderate", "large"].includes(normalizedCabin.sceneAndEditability?.glassExposure ?? ""));
assert.equal(normalizedCabin.sceneAndEditability?.framingClass, "cabin_wide");
assert.equal(shouldAlwaysRunCompositionPass(normalizedCabin), true);

// Repair that is ALSO wrong must be rejected by merge.
const backSeatsMerged = mergeCompositionRepair(normalizedCabin, {
  photoType: "interior",
  shotType: "back_seats_from_front_side",
  cropState: "partial_cutoff",
  viewAngle: "interior",
  sceneAndEditability: {
    photoType: "interior",
    shotType: "back_seats_from_front_side",
    sceneDomain: "interior_macro",
    glassExposure: "none",
    framingClass: "control_macro",
  },
  observedFacts: {
    vehicleAreaVisibility: {
      front: 0.05,
      rear: 0.1,
      driverSide: 0.2,
      passengerSide: 0.55,
      dashboard: 0.15,
      rearCabin: 0.7,
      wheelFront: 0,
      wheelRear: 0,
    },
    exterior: {},
    wheelAndTire: {},
    interior: {},
  },
});
assert.equal(backSeatsMerged.editStrategy, "INTERIOR_GLASS_ENV_SWAP");
assert.equal(backSeatsMerged.enhanceFrameKind, "interior_through_glass");
assert.ok(["moderate", "large"].includes(backSeatsMerged.sceneAndEditability?.glassExposure ?? ""));
assert.equal(backSeatsMerged.sceneAndEditability?.framingClass, "cabin_wide");
assert.equal(backSeatsMerged.sceneAndEditability?.sceneDomain, "interior_cabin");

const backSeatsPrompt = buildSimpleEnhancePrompt({
  background: "brickell",
  lighting: "dawn",
  analysis: backSeatsMerged,
  locationLabelText: "Brickell, Miami, Florida",
  locationSceneText: "Brickell skyline.",
});
assert.match(backSeatsPrompt, /THROUGH-GLASS BACKGROUND \+ CABIN CLEANUP ONLY/i);
assert.match(backSeatsPrompt, /Brickell/i);
assert.doesNotMatch(backSeatsPrompt, /INTERIOR LIGHTING \+ CLEANUP ONLY/i);

const overridden = applyCompositionConsistencyOverrides(rawWrongCabin);
assert.equal(overridden.editStrategy, "INTERIOR_GLASS_ENV_SWAP");
assert.ok(overridden.issues.includes("composition_inconsistency_unresolved"));
assert.ok(
  (overridden.issues as string[]).some((issue) =>
    (["cabin_overview_glass_too_low", "cabin_overview_framing_macro"] as CompositionInconsistencyReason[]).some(
      (reason) => issue.includes(reason)
    )
  )
);

// Wheel macro must stay cleanup-only
const wheelMacro = normalizePhotoAnalysis({
  make: "Porsche",
  model: "cayenne",
  photoType: "dashboard",
  shotType: "dashboard_closeup",
  cropState: "tight_crop",
  viewAngle: "interior",
  sceneAndEditability: {
    sceneDomain: "interior_macro",
    glassExposure: "none",
    framingClass: "dashboard_detail",
    photoType: "dashboard",
  },
  rawIdentitySuggestions: {
    brandEvidence: ["Porsche crest on steering wheel center"],
    makeSuggestion: "Porsche",
    modelSuggestion: "Cayenne",
    makeConfidence: 1,
    modelConfidence: 0.9,
  },
  observedFacts: {
    vehicleAreaVisibility: {
      front: 0.02,
      rear: 0,
      driverSide: 0.1,
      passengerSide: 0.08,
      dashboard: 0.8,
      rearCabin: 0.05,
      wheelFront: 0,
      wheelRear: 0,
    },
    exterior: {},
    wheelAndTire: {},
    interior: {},
  },
});
assert.equal(wheelMacro.editStrategy, "INTERIOR_CONSTRAINED_AMBIENT");
assert.equal(isCompositionInconsistent(wheelMacro), false);
const wheelPrompt = buildSimpleEnhancePrompt({
  background: "brickell",
  lighting: "sunset",
  analysis: wheelMacro,
});
assert.match(wheelPrompt, /INTERIOR LIGHTING \+ CLEANUP ONLY/i);
assert.doesNotMatch(wheelPrompt, /THROUGH-GLASS|Brickell/i);

const exterior = normalizePhotoAnalysis({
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
      driverSide: 0.5,
      passengerSide: 0.4,
      dashboard: 0,
      rearCabin: 0,
      wheelFront: 0.7,
      wheelRear: 0.4,
    },
    exterior: {},
    wheelAndTire: {},
    interior: {},
  },
});
assert.equal(shouldAlwaysRunCompositionPass(exterior), false);
assert.equal(isCompositionClassificationWeak(exterior), false);

console.log("vision-scene-editability tests passed");
