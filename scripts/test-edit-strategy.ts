import assert from "node:assert/strict";
import { normalizePhotoAnalysis, type PhotoAnalysis } from "../lib/photo-analysis";
import { buildSimpleEnhancePrompt } from "../lib/turo-enhance";

function minimalAnalysis(partial: Partial<PhotoAnalysis> & Pick<PhotoAnalysis, "photoType">): PhotoAnalysis {
  return normalizePhotoAnalysis({
    make: "Tesla",
    model: "model_y",
    photoType: partial.photoType,
    shotType: partial.shotType ?? "unknown",
    viewAngle: partial.viewAngle ?? "unknown",
    cropState: partial.cropState ?? "unknown",
    cameraProfile: partial.cameraProfile ?? null,
    vehiclePose: partial.vehiclePose ?? null,
    observedFacts: partial.observedFacts ?? {
      vehicleAreaVisibility: {
        front: 0.55,
        rear: 0.12,
        driverSide: 0.22,
        passengerSide: 0.18,
        dashboard: 0.06,
        rearCabin: 0.08,
        wheelFront: 0.28,
        wheelRear: 0.14,
      },
      exterior: {},
      wheelAndTire: {},
      interior: {},
    },
    sceneAndEditability: partial.sceneAndEditability,
  });
}

const exterior = minimalAnalysis({ photoType: "exterior", cropState: "full_vehicle", viewAngle: "front_three_quarter" });
assert.equal(exterior.editStrategy, "EXTERIOR_ENV_SWAP");

const dash = minimalAnalysis({
  photoType: "dashboard",
  shotType: "dashboard_closeup",
  cropState: "tight_crop",
  viewAngle: "interior",
});
assert.equal(dash.editStrategy, "INTERIOR_CONSTRAINED_AMBIENT");

const cabin = minimalAnalysis({
  photoType: "interior",
  shotType: "back_seats_from_front_side",
  cropState: "full_vehicle",
  viewAngle: "interior",
  observedFacts: {
    vehicleAreaVisibility: {
      front: 0,
      rear: 0,
      driverSide: 0,
      passengerSide: 0,
      dashboard: 0.3,
      rearCabin: 0.55,
      wheelFront: 0,
      wheelRear: 0,
    },
    exterior: {},
    wheelAndTire: {},
    interior: {},
  },
});
assert.equal(cabin.editStrategy, "INTERIOR_GLASS_ENV_SWAP");

const trunk = minimalAnalysis({ photoType: "trunk", cropState: "full_vehicle" });
assert.equal(trunk.editStrategy, "TRUNK_OPENING");

// Mild dutch tilt + windshield vista: allow glass swap, but lock horizon roll to the cabin.
const obliqueDriverTilted = minimalAnalysis({
  photoType: "interior",
  shotType: "view_from_front_door",
  cropState: "full_vehicle",
  viewAngle: "interior",
  cameraProfile: "eye-level, medium distance, slight tilt, normal lens",
  vehiclePose: "driver-biased interior, off-center, steering-wheel obstruction, open driver door",
  observedFacts: {
    vehicleAreaVisibility: {
      front: 0.05,
      rear: 0.02,
      driverSide: 0.55,
      passengerSide: 0.2,
      dashboard: 0.72,
      rearCabin: 0.15,
      wheelFront: 0,
      wheelRear: 0,
    },
    exterior: {},
    wheelAndTire: {},
    interior: {},
  },
});
assert.equal(obliqueDriverTilted.editStrategy, "INTERIOR_GLASS_ENV_SWAP");
assert.equal(obliqueDriverTilted.enhanceFrameKind, "interior_through_glass");
assert.ok(!obliqueDriverTilted.riskFlags.includes("interior_composition_fragile"));

const tiltedGlassSwapPrompt = buildSimpleEnhancePrompt({
  background: "brickell",
  lighting: "daytime",
  analysis: obliqueDriverTilted,
  locationLabelText: "Brickell, Miami, Florida",
  locationSceneText:
    "Brickell, Miami, Florida. Modern glass high-rises, clean streets, palm trees, blue sky with soft clouds.",
});
assert.match(tiltedGlassSwapPrompt, /replace ONLY the real-world scenery visible through/i);
assert.match(tiltedGlassSwapPrompt, /Horizon \/ camera-roll lock/i);
assert.match(tiltedGlassSwapPrompt, /slight camera roll \/ tilted horizon/i);
assert.doesNotMatch(tiltedGlassSwapPrompt, /lighting refinement and image cleanup only/i);

// Fisheye / macro interiors still force lighting cleanup (unsafe for glass swap).
const fisheyeMacroInterior = minimalAnalysis({
  photoType: "interior",
  shotType: "dashboard_closeup",
  cropState: "tight_crop",
  viewAngle: "interior",
  cameraProfile: "eye-level, close-up, level horizon, fisheye",
  vehiclePose: "dashboard cluster macro",
  observedFacts: {
    vehicleAreaVisibility: {
      front: 0,
      rear: 0,
      driverSide: 0.1,
      passengerSide: 0.1,
      dashboard: 0.9,
      rearCabin: 0.05,
      wheelFront: 0,
      wheelRear: 0,
    },
    exterior: {},
    wheelAndTire: {},
    interior: {},
  },
});
assert.equal(fisheyeMacroInterior.editStrategy, "INTERIOR_CONSTRAINED_AMBIENT");
assert.equal(fisheyeMacroInterior.enhanceFrameKind, "interior_lighting_cleanup");
assert.ok(fisheyeMacroInterior.riskFlags.includes("interior_composition_fragile"));

const fragileInteriorCleanupPrompt = buildSimpleEnhancePrompt({
  background: "brickell",
  lighting: "daytime",
  analysis: fisheyeMacroInterior,
  locationLabelText: "Brickell, Miami, Florida",
  locationSceneText:
    "Brickell, Miami, Florida. Modern glass high-rises, clean streets, palm trees, blue sky with soft clouds.",
});
assert.match(fragileInteriorCleanupPrompt, /lighting refinement and image cleanup only/i);
assert.doesNotMatch(fragileInteriorCleanupPrompt, /replace ONLY the real-world scenery visible through/i);

// Vision mis-tags interior cockpit macro as exterior; observables should recover interior strategy.
const mislabeledCockpit = normalizePhotoAnalysis({
  make: "Cadillac",
  model: "unknown",
  photoType: "exterior",
  shotType: "front_3_4",
  viewAngle: "front_three_quarter",
  cropState: "tight_crop",
  observedFacts: {
    vehicleAreaVisibility: {
      front: 0.12,
      rear: 0.08,
      driverSide: 0.1,
      passengerSide: 0.09,
      dashboard: 0.48,
      rearCabin: 0.15,
      wheelFront: 0.05,
      wheelRear: 0.04,
    },
    exterior: {},
    wheelAndTire: {},
    interior: {},
  },
});
assert.equal(mislabeledCockpit.editStrategy, "INTERIOR_CONSTRAINED_AMBIENT");
assert.equal(mislabeledCockpit.photoType, "dashboard");
assert.ok(mislabeledCockpit.issues.includes("reclassified_interior_from_exterior_vision"));

const realExterior = normalizePhotoAnalysis({
  make: "Cadillac",
  model: "unknown",
  photoType: "exterior",
  shotType: "front_3_4",
  viewAngle: "front_three_quarter",
  cropState: "full_vehicle",
  observedFacts: {
    vehicleAreaVisibility: {
      front: 0.72,
      rear: 0.2,
      driverSide: 0.35,
      passengerSide: 0.28,
      dashboard: 0.08,
      rearCabin: 0.05,
      wheelFront: 0.4,
      wheelRear: 0.22,
    },
    exterior: {},
    wheelAndTire: {},
    interior: {},
  },
});
assert.equal(realExterior.editStrategy, "EXTERIOR_ENV_SWAP");
assert.equal(realExterior.photoType, "exterior");

// Bird's-eye / surround UI on a screen inside the cabin — never treat as full exterior swap.
const embeddedSurroundUi = normalizePhotoAnalysis({
  make: "Cadillac",
  model: "unknown",
  photoType: "exterior",
  cropState: "tight_crop",
  shotType: "front_3_4",
  viewAngle: "front_three_quarter",
  observedFacts: {
    vehicleAreaVisibility: {
      front: 0.62,
      rear: 0.1,
      driverSide: 0.22,
      passengerSide: 0.18,
      dashboard: 0.2,
      rearCabin: 0.06,
      wheelFront: 0.42,
      wheelRear: 0.12,
    },
    exterior: {},
    wheelAndTire: {},
    interior: {},
  },
  sceneAndEditability: {
    photoType: "exterior",
    viewAngle: "front_three_quarter",
    shotType: "front_3_4",
    facingDirection: "straight",
    motionState: "unknown",
    cropState: "tight_crop",
    surfaceState: "clean",
    reflectionProfile: null,
    issues: [],
    riskFlags: [],
    editabilityScore: 0.65,
    sceneDomain: "exterior",
    glassExposure: "large",
    embeddedSyntheticExteriorInDisplay: true,
    embeddedSyntheticExteriorConfidence: 0.82,
    framingClass: "unknown",
    contentOrientation: "unknown",
  },
});
assert.notEqual(embeddedSurroundUi.editStrategy, "EXTERIOR_ENV_SWAP");

// Tight frame, almost no wheels, modest dash scores — still cabin macro, not hero exterior.
const lowDashWheelsHidden = normalizePhotoAnalysis({
  make: "Cadillac",
  model: "unknown",
  photoType: "exterior",
  cropState: "tight_crop",
  shotType: "front_3_4",
  observedFacts: {
    vehicleAreaVisibility: {
      front: 0.14,
      rear: 0.08,
      driverSide: 0.1,
      passengerSide: 0.09,
      dashboard: 0.14,
      rearCabin: 0.1,
      wheelFront: 0.06,
      wheelRear: 0.05,
    },
    exterior: {},
    wheelAndTire: {},
    interior: {},
  },
});
assert.equal(lowDashWheelsHidden.editStrategy, "INTERIOR_CONSTRAINED_AMBIENT");

// Between-seat / console shot: vision often inflates driverSide+passengerSide (seat bolsters); must not block interior recovery.
const betweenSeatCupHolder = normalizePhotoAnalysis({
  make: "Tesla",
  model: "model_y",
  photoType: "exterior",
  shotType: "unknown",
  viewAngle: "unknown",
  cropState: "full_vehicle",
  observedFacts: {
    vehicleAreaVisibility: {
      front: 0.02,
      rear: 0.01,
      driverSide: 0.78,
      passengerSide: 0.76,
      dashboard: 0.06,
      rearCabin: 0.14,
      wheelFront: 0,
      wheelRear: 0,
    },
    exterior: {},
    wheelAndTire: {},
    interior: {},
  },
});
assert.equal(betweenSeatCupHolder.editStrategy, "INTERIOR_CONSTRAINED_AMBIENT");
assert.equal(betweenSeatCupHolder.enhanceFrameKind, "interior_lighting_cleanup");

const interiorLocationPrompt = buildSimpleEnhancePrompt({
  background: "brickell",
  lighting: "daytime",
  analysis: betweenSeatCupHolder,
  locationLabelText: "Brickell, Miami, Florida",
  locationSceneText:
    "Brickell, Miami, Florida. Modern glass high-rises, clean streets, palm trees, blue sky with soft clouds.",
});
assert.match(interiorLocationPrompt, /interior\/detail vehicle photo/i);
assert.match(interiorLocationPrompt, /only where it can naturally exist/i);
assert.match(interiorLocationPrompt, /Do NOT place the interior outdoors/i);
assert.match(interiorLocationPrompt, /do not force a background/i);
assert.match(interiorLocationPrompt, /do not change the crop to expose scenery/i);
assert.match(interiorLocationPrompt, /Brickell, Miami, Florida/i);
assert.doesNotMatch(interiorLocationPrompt, /lighting refinement and image cleanup only/i);

const noAnalysisLocationPrompt = buildSimpleEnhancePrompt({
  background: "bill_baggs",
  lighting: "sunset",
  analysis: null,
  locationLabelText: "Bill Baggs Cape Florida State Park",
  locationSceneText:
    "Bill Baggs Cape Florida State Park in Key Biscayne, Miami, Florida. Lighthouse, palms, beach, coastal road.",
});
assert.match(noAnalysisLocationPrompt, /First determine whether the uploaded image is an exterior vehicle photo or an interior\/detail vehicle photo/i);
assert.match(noAnalysisLocationPrompt, /Primary preservation rule/i);
assert.match(noAnalysisLocationPrompt, /Never remove, crop away, cover, redesign, distort, replace, blur, mask, stretch, or invent vehicle\/interior parts/i);
assert.match(noAnalysisLocationPrompt, /Do not place the interior outdoors/i);
assert.match(noAnalysisLocationPrompt, /If little or no exterior view is visible, do not force a visible background/i);
assert.match(noAnalysisLocationPrompt, /Do not widen, crop, zoom, pan, shift seats/i);
assert.match(noAnalysisLocationPrompt, /Bill Baggs Cape Florida State Park/i);
assert.doesNotMatch(noAnalysisLocationPrompt, /the car is the ONLY element preserved/i);

const exteriorRelightPrompt = buildSimpleEnhancePrompt({
  background: "brickell",
  lighting: "daytime",
  analysis: exterior,
  locationLabelText: "Brickell, Miami, Florida",
  locationSceneText:
    "Brickell, Miami, Florida. Modern glass high-rises, clean streets, palm trees, blue sky with soft clouds.",
  lightingText: "neutral daytime lighting with realistic white balance",
});
assert.match(exteriorRelightPrompt, /Exterior relight mandate/i);
assert.match(exteriorRelightPrompt, /Replace ALL reflection content/i);
assert.match(exteriorRelightPrompt, /studio softboxes/i);
assert.match(exteriorRelightPrompt, /must NOT remain on the car body/i);
assert.match(exteriorRelightPrompt, /recalculate ground contact shadows/i);
assert.match(exteriorRelightPrompt, /Do NOT preserve lighting-dependent artifacts/i);

console.log("editStrategy tests passed");
