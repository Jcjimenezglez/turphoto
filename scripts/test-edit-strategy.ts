import assert from "node:assert/strict";
import {
  mergeIdentityOnlyWithCanonicalAnalysis,
  normalizePhotoAnalysis,
  shouldUseEnhanceOnlyForFrame,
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
assert.equal(cabin.enhanceFrameKind, "interior_through_glass");
assert.equal(shouldUseEnhanceOnlyForFrame(cabin), false);

const trunk = minimalAnalysis({ photoType: "trunk", cropState: "full_vehicle" });
assert.equal(trunk.editStrategy, "TRUNK_OPENING");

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
  },
});
assert.notEqual(embeddedSurroundUi.editStrategy, "EXTERIOR_ENV_SWAP");
assert.equal(embeddedSurroundUi.enhanceFrameKind, "interior_lighting_cleanup");
assert.equal(shouldUseEnhanceOnlyForFrame(embeddedSurroundUi), true);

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
assert.equal(shouldUseEnhanceOnlyForFrame(betweenSeatCupHolder), true);

const interiorConsoleNoBackground = normalizePhotoAnalysis({
  make: "Toyota",
  model: "corolla",
  photoType: "interior",
  shotType: "unknown",
  viewAngle: "interior",
  cropState: "tight_crop",
  observedFacts: {
    vehicleAreaVisibility: {
      front: 0.04,
      rear: 0.02,
      driverSide: 0.36,
      passengerSide: 0.38,
      dashboard: 0.14,
      rearCabin: 0.1,
      wheelFront: 0,
      wheelRear: 0,
    },
    exterior: {},
    wheelAndTire: {},
    interior: {
      cupHolders: { value: true, confidence: 0.81 },
      centerConsole: { value: true, confidence: 0.79 },
    },
  },
});
assert.equal(interiorConsoleNoBackground.enhanceFrameKind, "interior_lighting_cleanup");
assert.equal(shouldUseEnhanceOnlyForFrame(interiorConsoleNoBackground), true);

const dashboardScreenMapVisible = normalizePhotoAnalysis({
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
      dashboard: 0.76,
      rearCabin: 0.04,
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
    editabilityScore: 0.76,
    sceneDomain: "interior_macro",
    glassExposure: "none",
    embeddedSyntheticExteriorInDisplay: true,
    embeddedSyntheticExteriorConfidence: 0.9,
    framingClass: "dashboard_detail",
  },
});
assert.equal(dashboardScreenMapVisible.editStrategy, "INTERIOR_CONSTRAINED_AMBIENT");
assert.equal(dashboardScreenMapVisible.enhanceFrameKind, "interior_lighting_cleanup");
assert.equal(shouldUseEnhanceOnlyForFrame(dashboardScreenMapVisible), true);

const rearSeatInteriorNoBackground = normalizePhotoAnalysis({
  make: "Nissan",
  model: "altima",
  photoType: "interior",
  shotType: "back_seats_from_front_side",
  viewAngle: "interior",
  cropState: "full_vehicle",
  observedFacts: {
    vehicleAreaVisibility: {
      front: 0.02,
      rear: 0.01,
      driverSide: 0.56,
      passengerSide: 0.58,
      dashboard: 0.06,
      rearCabin: 0.36,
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
    shotType: "back_seats_from_front_side",
    facingDirection: "unknown",
    motionState: "unknown",
    cropState: "full_vehicle",
    surfaceState: "unknown",
    reflectionProfile: null,
    issues: [],
    riskFlags: [],
    editabilityScore: 0.71,
    sceneDomain: "interior_cabin",
    glassExposure: "moderate",
    embeddedSyntheticExteriorInDisplay: false,
    embeddedSyntheticExteriorConfidence: 0,
    framingClass: "cabin_wide",
  },
});
assert.equal(rearSeatInteriorNoBackground.editStrategy, "INTERIOR_CONSTRAINED_AMBIENT");
assert.equal(rearSeatInteriorNoBackground.enhanceFrameKind, "interior_lighting_cleanup");
assert.equal(shouldUseEnhanceOnlyForFrame(rearSeatInteriorNoBackground), true);

const interiorWithUsableWindowBackground = normalizePhotoAnalysis({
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
      driverSide: 0.26,
      passengerSide: 0.28,
      dashboard: 0.24,
      rearCabin: 0.22,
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
    editabilityScore: 0.79,
    sceneDomain: "interior_cabin",
    glassExposure: "large",
    embeddedSyntheticExteriorInDisplay: false,
    embeddedSyntheticExteriorConfidence: 0,
    framingClass: "cabin_wide",
  },
});
assert.equal(interiorWithUsableWindowBackground.editStrategy, "INTERIOR_GLASS_ENV_SWAP");
assert.equal(interiorWithUsableWindowBackground.enhanceFrameKind, "interior_through_glass");
assert.equal(shouldUseEnhanceOnlyForFrame(interiorWithUsableWindowBackground), false);

const canonicalExteriorIdentity = normalizePhotoAnalysis({
  make: "Tesla",
  model: "model_y",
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
const identityMergedInterior = mergeIdentityOnlyWithCanonicalAnalysis(
  dashboardScreenMapVisible,
  canonicalExteriorIdentity
);
assert.equal(identityMergedInterior?.make, "Tesla");
assert.equal(identityMergedInterior?.photoType, "dashboard");
assert.equal(identityMergedInterior?.shotType, "dashboard_closeup");
assert.equal(identityMergedInterior?.enhanceFrameKind, "interior_lighting_cleanup");
assert.equal(shouldUseEnhanceOnlyForFrame(identityMergedInterior!), true);

// Mixed batch: per-photo interior_through_glass merged with canonical exterior must keep its own composition.
const identityMergedInteriorGlass = mergeIdentityOnlyWithCanonicalAnalysis(
  interiorWithUsableWindowBackground,
  canonicalExteriorIdentity
);
assert.equal(identityMergedInteriorGlass?.make, "Tesla");
assert.equal(identityMergedInteriorGlass?.photoType, "interior");
assert.equal(identityMergedInteriorGlass?.viewAngle, "interior");
assert.equal(identityMergedInteriorGlass?.shotType, "dashboard_mid_backseat");
assert.equal(identityMergedInteriorGlass?.editStrategy, "INTERIOR_GLASS_ENV_SWAP");
assert.equal(identityMergedInteriorGlass?.enhanceFrameKind, "interior_through_glass");

// Mixed batch: per-photo exterior + canonical exterior keeps exterior. (sanity check)
const identityMergedExterior = mergeIdentityOnlyWithCanonicalAnalysis(
  realExterior,
  canonicalExteriorIdentity
);
assert.equal(identityMergedExterior?.editStrategy, "EXTERIOR_ENV_SWAP");
assert.equal(identityMergedExterior?.enhanceFrameKind, "exterior_listing");

// Vision mislabel: photo of front seats but vision returned shotType=front_3_4 + photoType=exterior.
// Heuristic should recover to interior_lighting_cleanup so the prompt is interior-focused.
const frontSeatsMislabeledAsExterior = normalizePhotoAnalysis({
  make: "Honda",
  model: "civic",
  photoType: "exterior",
  shotType: "front_seats",
  viewAngle: "front_three_quarter",
  cropState: "full_vehicle",
  observedFacts: {
    vehicleAreaVisibility: {
      front: 0.06,
      rear: 0.0,
      driverSide: 0.32,
      passengerSide: 0.34,
      dashboard: 0.18,
      rearCabin: 0.04,
      wheelFront: 0.0,
      wheelRear: 0.0,
    },
    exterior: {},
    wheelAndTire: {},
    interior: {},
  },
});
assert.equal(frontSeatsMislabeledAsExterior.editStrategy, "INTERIOR_CONSTRAINED_AMBIENT");
assert.equal(frontSeatsMislabeledAsExterior.enhanceFrameKind, "interior_lighting_cleanup");
assert.equal(shouldUseEnhanceOnlyForFrame(frontSeatsMislabeledAsExterior), true);

// Vision mislabel: shotType=view_from_front_door but vision says photoType=exterior. Recover to interior.
const viewFromFrontDoorMislabeled = normalizePhotoAnalysis({
  make: "Hyundai",
  model: "elantra",
  photoType: "exterior",
  shotType: "view_from_front_door",
  viewAngle: "front_three_quarter",
  cropState: "full_vehicle",
  observedFacts: {
    vehicleAreaVisibility: {
      front: 0.04,
      rear: 0.02,
      driverSide: 0.28,
      passengerSide: 0.36,
      dashboard: 0.22,
      rearCabin: 0.18,
      wheelFront: 0.0,
      wheelRear: 0.0,
    },
    exterior: {},
    wheelAndTire: {},
    interior: {},
  },
});
assert.notEqual(viewFromFrontDoorMislabeled.editStrategy, "EXTERIOR_ENV_SWAP");
assert.notEqual(viewFromFrontDoorMislabeled.enhanceFrameKind, "exterior_listing");

console.log("editStrategy tests passed");
