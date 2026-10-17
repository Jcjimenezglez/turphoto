import assert from "node:assert/strict";
import {
  getCanonicalBatchAnalysis,
  interiorClearlyHasNoVisibleGlass,
  isInteriorLightingOnlyEnhance,
  mergePhotoWithCanonicalAnalysis,
  normalizePhotoAnalysis,
  resolveInteriorLocationRouting,
  type PhotoAnalysis,
} from "../lib/photo-analysis";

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

// Production failure: back seats with a real side-window vista was routed to lighting-only
// because vision said glass=none + framing=control_macro + crop=partial_cutoff.
const backSeatsWithWindow = normalizePhotoAnalysis({
  make: "Tesla",
  model: "model_y",
  photoType: "interior",
  shotType: "back_seats_from_front_side",
  viewAngle: "interior",
  cropState: "partial_cutoff",
  sceneAndEditability: {
    sceneDomain: "interior_cabin",
    glassExposure: "none",
    framingClass: "control_macro",
    photoType: "interior",
    shotType: "back_seats_from_front_side",
    cropState: "partial_cutoff",
  },
  observedFacts: null,
});
assert.equal(backSeatsWithWindow.editStrategy, "INTERIOR_GLASS_ENV_SWAP");
assert.equal(backSeatsWithWindow.enhanceFrameKind, "interior_through_glass");
assert.ok(["moderate", "large"].includes(backSeatsWithWindow.sceneAndEditability?.glassExposure ?? ""));
assert.equal(backSeatsWithWindow.sceneAndEditability?.framingClass, "cabin_wide");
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

// Production failure: vision left photoType=unknown but brand evidence names the steering-wheel crest.
// Must NOT route to EXTERIOR_ENV_SWAP (that invented a full Macan exterior from a wheel close-up).
const unknownWheelCrest = normalizePhotoAnalysis({
  make: "Porsche",
  model: "panamera",
  photoType: "unknown",
  shotType: "unknown",
  cropState: "unknown",
  viewAngle: "unknown",
  interiorColor: "black",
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
  resolvedIdentity: {
    brand: "Porsche",
    modelFamily: "panamera",
    why: ["vision_brand_evidence:Porsche crest on steering wheel center"],
  },
  identityHypotheses: [
    {
      brand: "Porsche",
      score: 0.5,
      positiveEvidence: ["vision_brand_evidence:Porsche crest on steering wheel center"],
    },
  ],
});
assert.equal(unknownWheelCrest.photoType, "dashboard");
assert.equal(unknownWheelCrest.editStrategy, "INTERIOR_CONSTRAINED_AMBIENT");
assert.equal(unknownWheelCrest.enhanceFrameKind, "interior_lighting_cleanup");
assert.ok(unknownWheelCrest.issues.includes("reclassified_interior_from_exterior_vision"));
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

// Steering-wheel / cluster close-up: even if vision claims large glass, do not through-glass location swap.
const steeringWheelCloseup = normalizePhotoAnalysis({
  make: "Porsche",
  model: "unknown",
  photoType: "interior",
  shotType: "dashboard_closeup",
  viewAngle: "interior",
  cropState: "tight_crop",
  cameraProfile: "shallow depth of field, steering wheel close-up",
  sceneAndEditability: {
    sceneDomain: "interior_cabin",
    glassExposure: "large",
    framingClass: "cabin_wide",
  },
  observedFacts: {
    vehicleAreaVisibility: {
      front: 0.05,
      rear: 0.02,
      driverSide: 0.12,
      passengerSide: 0.08,
      dashboard: 0.72,
      rearCabin: 0.08,
      wheelFront: 0,
      wheelRear: 0,
    },
    exterior: {},
    wheelAndTire: {},
    interior: {},
  },
});
assert.equal(steeringWheelCloseup.editStrategy, "INTERIOR_CONSTRAINED_AMBIENT");
assert.equal(steeringWheelCloseup.enhanceFrameKind, "interior_lighting_cleanup");
// No usable through-glass vista: ignore catalog location; cleanup + lighting only.

// Production failure (fesalazar12): mixed exterior+interior batch. Canonical was dashboard /
// interior_macro and merge stamped that sceneDomain onto a clear side-profile exterior,
// routing it to INTERIOR_CONSTRAINED_AMBIENT (model then invented a cabin).
const contaminatedExteriorSide = normalizePhotoAnalysis({
  make: "Hyundai",
  model: "kona",
  photoType: "exterior",
  shotType: "passenger_side",
  viewAngle: "side",
  cropState: "full_vehicle",
  sceneAndEditability: {
    photoType: "exterior",
    shotType: "passenger_side",
    viewAngle: "side",
    cropState: "full_vehicle",
    sceneDomain: "interior_macro",
    glassExposure: "large",
    framingClass: "exterior_hero",
    issues: [
      "composition_repair_pass",
      "reclassified_interior_from_exterior_vision",
      "photoType_sceneDomain_mismatch_review",
    ],
    riskFlags: ["interior_composition_fragile"],
  },
  observedFacts: null,
});
assert.equal(contaminatedExteriorSide.editStrategy, "EXTERIOR_ENV_SWAP");
assert.equal(contaminatedExteriorSide.enhanceFrameKind, "exterior_listing");
assert.equal(contaminatedExteriorSide.sceneAndEditability?.sceneDomain, "exterior");
assert.ok(!contaminatedExteriorSide.riskFlags.includes("interior_composition_fragile"));

const contaminatedExteriorRear = normalizePhotoAnalysis({
  make: "Hyundai",
  model: "kona",
  photoType: "exterior",
  shotType: "rear_3_4",
  viewAngle: "rear_three_quarter",
  cropState: "full_vehicle",
  sceneAndEditability: {
    photoType: "exterior",
    shotType: "rear_3_4",
    viewAngle: "rear_three_quarter",
    cropState: "full_vehicle",
    sceneDomain: "interior_macro",
    glassExposure: "large",
    framingClass: "exterior_hero",
    issues: ["reclassified_interior_from_exterior_vision", "photoType_sceneDomain_mismatch_review"],
    riskFlags: ["interior_composition_fragile"],
  },
  observedFacts: null,
});
assert.equal(contaminatedExteriorRear.editStrategy, "EXTERIOR_ENV_SWAP");
assert.equal(contaminatedExteriorRear.sceneAndEditability?.sceneDomain, "exterior");

const cabinCanonical = normalizePhotoAnalysis({
  make: "Hyundai",
  model: "kona",
  photoType: "dashboard",
  shotType: "dashboard_closeup",
  viewAngle: "interior",
  cropState: "tight_crop",
  sceneAndEditability: {
    photoType: "dashboard",
    shotType: "dashboard_closeup",
    viewAngle: "interior",
    cropState: "tight_crop",
    sceneDomain: "interior_macro",
    glassExposure: "none",
    framingClass: "dashboard_detail",
    issues: ["reclassified_interior_from_exterior_vision"],
    riskFlags: [],
  },
  customFeatures: [
    {
      tag: "unknown",
      label: "steering wheel crest",
      confidence: 0.9,
      severity: "important",
      evidence: [],
    },
  ],
  observedFacts: {
    vehicleAreaVisibility: {
      front: 0,
      rear: 0,
      driverSide: 0.1,
      passengerSide: 0.1,
      dashboard: 0.85,
      rearCabin: 0.1,
      wheelFront: 0,
      wheelRear: 0,
    },
    exterior: {},
    wheelAndTire: {},
    interior: { cluster: [{ value: true, confidence: 0.9 }] },
  },
});
assert.equal(cabinCanonical.editStrategy, "INTERIOR_CONSTRAINED_AMBIENT");

const mergedExteriorWithCabinCanonical = mergePhotoWithCanonicalAnalysis(
  contaminatedExteriorSide,
  cabinCanonical
);
assert.ok(mergedExteriorWithCabinCanonical);
assert.equal(mergedExteriorWithCabinCanonical!.photoType, "exterior");
assert.equal(mergedExteriorWithCabinCanonical!.shotType, "passenger_side");
assert.equal(mergedExteriorWithCabinCanonical!.editStrategy, "EXTERIOR_ENV_SWAP");
assert.equal(mergedExteriorWithCabinCanonical!.enhanceFrameKind, "exterior_listing");
assert.equal(mergedExteriorWithCabinCanonical!.sceneAndEditability?.sceneDomain, "exterior");
assert.doesNotMatch(
  (mergedExteriorWithCabinCanonical!.sceneAndEditability?.issues ?? []).join(" "),
  /reclassified_interior_from_exterior_vision/
);

const batchCanonical = getCanonicalBatchAnalysis([contaminatedExteriorSide, cabinCanonical]);
assert.ok(batchCanonical);
assert.equal(batchCanonical!.photoType, "exterior");
assert.equal(batchCanonical!.editStrategy, "EXTERIOR_ENV_SWAP");
assert.equal(batchCanonical!.sceneAndEditability?.sceneDomain, "exterior");

const interiorKeptInterior = mergePhotoWithCanonicalAnalysis(cabinCanonical, contaminatedExteriorSide);
assert.ok(interiorKeptInterior);
assert.equal(interiorKeptInterior!.photoType, "dashboard");
assert.equal(interiorKeptInterior!.editStrategy, "INTERIOR_CONSTRAINED_AMBIENT");
assert.notEqual(interiorKeptInterior!.sceneAndEditability?.sceneDomain, "exterior");

// Production failure (jcjimenezglez photo 7): cupholder/console tight crop mislabeled as
// front_seats + cabin_wide + glass=moderate → INTERIOR_GLASS_ENV_SWAP invented a Miami
// windshield dashboard hero with nothing in common with the upload.
const consoleCupholderMislabeledAsFrontSeats = normalizePhotoAnalysis({
  make: "Tesla",
  model: "model_y",
  photoType: "interior",
  shotType: "front_seats",
  viewAngle: "interior",
  cropState: "tight_crop",
  sceneAndEditability: {
    photoType: "interior",
    shotType: "front_seats",
    viewAngle: "interior",
    cropState: "tight_crop",
    sceneDomain: "interior_cabin",
    glassExposure: "moderate",
    framingClass: "cabin_wide",
    issues: ["composition_inconsistency:cabin_visibility_missing"],
    riskFlags: [],
  },
  observedFacts: null,
});
assert.equal(consoleCupholderMislabeledAsFrontSeats.editStrategy, "INTERIOR_CONSTRAINED_AMBIENT");
assert.equal(consoleCupholderMislabeledAsFrontSeats.enhanceFrameKind, "interior_lighting_cleanup");
assert.equal(consoleCupholderMislabeledAsFrontSeats.sceneAndEditability?.glassExposure, "none");
// Fail-closed: front_seats + glass=moderate without visibility/depth evidence must NOT
// through-glass (labels alone invented Miami windshield heroes from cabin macros).
const frontSeatsLabelOnlyNoVista = normalizePhotoAnalysis({
  make: "Tesla",
  model: "model_y",
  photoType: "interior",
  shotType: "front_seats",
  viewAngle: "interior",
  cropState: "partial_cutoff",
  sceneAndEditability: {
    photoType: "interior",
    shotType: "front_seats",
    viewAngle: "interior",
    cropState: "partial_cutoff",
    sceneDomain: "interior_cabin",
    glassExposure: "moderate",
    framingClass: "cabin_wide",
  },
  observedFacts: null,
});
assert.equal(frontSeatsLabelOnlyNoVista.editStrategy, "INTERIOR_CONSTRAINED_AMBIENT");
assert.equal(frontSeatsLabelOnlyNoVista.enhanceFrameKind, "interior_lighting_cleanup");

// Ambiguous domain must never default into through-glass.
const ambiguousInterior = normalizePhotoAnalysis({
  make: "Tesla",
  model: "model_y",
  photoType: "interior",
  shotType: "unknown",
  viewAngle: "interior",
  cropState: "full_vehicle",
  sceneAndEditability: {
    sceneDomain: "ambiguous",
    glassExposure: "moderate",
    framingClass: "cabin_wide",
  },
  observedFacts: {
    vehicleAreaVisibility: {
      front: 0,
      rear: 0,
      driverSide: 0.2,
      passengerSide: 0.2,
      dashboard: 0.4,
      rearCabin: 0.4,
      wheelFront: 0,
      wheelRear: 0,
    },
    exterior: {},
    wheelAndTire: {},
    interior: {},
  },
});
assert.equal(ambiguousInterior.editStrategy, "INTERIOR_CONSTRAINED_AMBIENT");

// Production failure (Oct 15 2026, Wynwood batch): vision returned photoType/shotType "unknown"
// for every exterior, while two cabin photos were dashboard_mid_backseat. The batch canonical
// became the cabin shot and the merge filled "unknown" composition from it, so all exteriors
// ran the closed-interior lighting-only prompt and came back in a blank white room.
const unknownExterior = minimalAnalysis({ photoType: "unknown" });
assert.equal(unknownExterior.editStrategy, "EXTERIOR_ENV_SWAP");
const dashboardCanonical = normalizePhotoAnalysis({
  make: "Tesla",
  model: "model_y",
  photoType: "dashboard",
  shotType: "dashboard_mid_backseat",
  viewAngle: "interior",
  cropState: "unknown",
  sceneAndEditability: {
    photoType: "dashboard",
    shotType: "dashboard_mid_backseat",
    viewAngle: "interior",
    cropState: "unknown",
    sceneDomain: "interior_cabin",
    glassExposure: "moderate",
    framingClass: "cabin_wide",
    issues: ["reclassified_interior_from_exterior_vision"],
    riskFlags: [],
  },
});
const mergedUnknownExterior = mergePhotoWithCanonicalAnalysis(unknownExterior, dashboardCanonical);
assert.ok(mergedUnknownExterior);
assert.equal(mergedUnknownExterior!.photoType, "unknown");
assert.equal(mergedUnknownExterior!.shotType, "unknown");
assert.notEqual(mergedUnknownExterior!.viewAngle, "interior");
assert.equal(mergedUnknownExterior!.editStrategy, "EXTERIOR_ENV_SWAP");
assert.equal(isInteriorLightingOnlyEnhance(mergedUnknownExterior!), false);

// Production failure (Oct 17 2026, Nissan Rogue driver-side dashboard shot, Wynwood selected):
// vision said dashboard_mid_backseat + cabin_wide + glass=moderate (INTERIOR_GLASS_ENV_SWAP), but
// submit forced every cabin photo without glass=large to "closed interior, no exterior location".
// The windshield, side window, and open door came back as a blank white glow.
const driverDashWithGlass = normalizePhotoAnalysis({
  make: "Nissan",
  model: "rogue",
  photoType: "dashboard",
  shotType: "dashboard_mid_backseat",
  viewAngle: "unknown",
  cropState: "unknown",
  sceneAndEditability: {
    photoType: "dashboard",
    shotType: "dashboard_mid_backseat",
    viewAngle: "unknown",
    cropState: "unknown",
    sceneDomain: "interior_cabin",
    glassExposure: "moderate",
    framingClass: "cabin_wide",
    issues: ["reclassified_interior_from_exterior_vision"],
    riskFlags: [],
  },
});
assert.equal(interiorClearlyHasNoVisibleGlass(driverDashWithGlass), false);
const dashWithLocation = resolveInteriorLocationRouting(driverDashWithGlass, { keepSameBackground: false });
assert.equal(dashWithLocation.interiorFrame, true);
assert.equal(dashWithLocation.lightingOnlyInterior, false);
assert.equal(dashWithLocation.surroundingsOnly, true);
// No location picked: keep the closed-interior lighting-only path.
const dashKeepSame = resolveInteriorLocationRouting(driverDashWithGlass, { keepSameBackground: true });
assert.equal(dashKeepSame.lightingOnlyInterior, true);
assert.equal(dashKeepSame.surroundingsOnly, false);

// Unknown glass on a cabin overview defaults to "glass visible" → location through the windows.
const seatsUnknownGlass = normalizePhotoAnalysis({
  make: "Nissan",
  model: "rogue",
  photoType: "seats",
  shotType: "back_seats_from_front_side",
  viewAngle: "interior",
  cropState: "unknown",
});
assert.equal(interiorClearlyHasNoVisibleGlass(seatsUnknownGlass), false);
assert.equal(resolveInteriorLocationRouting(seatsUnknownGlass, { keepSameBackground: false }).surroundingsOnly, true);

// Cockpit macro with no glass in view stays lighting-only even with a location picked.
const glasslessMacro = normalizePhotoAnalysis({
  make: "Nissan",
  model: "rogue",
  photoType: "dashboard",
  shotType: "dashboard_closeup",
  viewAngle: "interior",
  cropState: "tight_crop",
  sceneAndEditability: {
    photoType: "dashboard",
    shotType: "dashboard_closeup",
    viewAngle: "interior",
    cropState: "tight_crop",
    sceneDomain: "interior_macro",
    glassExposure: "none",
    framingClass: "control_macro",
    issues: [],
    riskFlags: [],
  },
});
assert.equal(interiorClearlyHasNoVisibleGlass(glasslessMacro), true);
const macroRouting = resolveInteriorLocationRouting(glasslessMacro, { keepSameBackground: false });
assert.equal(macroRouting.lightingOnlyInterior, true);
assert.equal(macroRouting.surroundingsOnly, false);

// Exterior heroes are untouched: full location replacement, not the through-glass path.
const exteriorRouting = resolveInteriorLocationRouting(exterior, { keepSameBackground: false });
assert.equal(exteriorRouting.interiorFrame, false);
assert.equal(exteriorRouting.lightingOnlyInterior, false);
assert.equal(exteriorRouting.surroundingsOnly, false);

console.log("editStrategy tests passed");
