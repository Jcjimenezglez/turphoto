import assert from "node:assert/strict";
import {
  getLocationSoftReferenceImage,
  LOCATION_CATALOG_BY_ID,
} from "../lib/location-catalog";
import { shouldAttachLocationSoftReference } from "../lib/location-soft-reference";
import { normalizePhotoAnalysis, type PhotoAnalysis } from "../lib/photo-analysis";
import { buildSimpleEnhancePrompt } from "../lib/turo-enhance";

function minimalAnalysis(partial: Partial<PhotoAnalysis> & Pick<PhotoAnalysis, "photoType">): PhotoAnalysis {
  return normalizePhotoAnalysis({
    make: "Tesla",
    model: "model_y",
    brandFamily: "tesla",
    photoType: partial.photoType,
    shotType: partial.shotType ?? "front_3_4",
    viewAngle: partial.viewAngle ?? "front_three_quarter",
    cropState: partial.cropState ?? "full_vehicle",
    cameraProfile: partial.cameraProfile ?? null,
    vehiclePose: partial.vehiclePose ?? null,
    customFeatures: partial.customFeatures ?? [],
    observedFacts: partial.observedFacts ?? {
      vehicleAreaVisibility: {
        front: 0.8,
        rear: 0.2,
        driverSide: 0.5,
        passengerSide: 0.5,
        dashboard: 0.05,
        rearCabin: 0.05,
        wheelFront: 0.4,
        wheelRear: 0.3,
      },
      exterior: {},
      wheelAndTire: {},
      interior: {},
    },
    sceneAndEditability: partial.sceneAndEditability,
  });
}

// 1) Preview-only locations resolve soft reference from Pick-location preview.
const keyBiscayne = LOCATION_CATALOG_BY_ID.get("key_biscayne");
assert.ok(keyBiscayne);
assert.equal(getLocationSoftReferenceImage(keyBiscayne), "/locations/key-biscayne-preview.png");
assert.match(keyBiscayne.prompt ?? "", /palm|Mediterranean|residential street/i);

const bayWaterfront = LOCATION_CATALOG_BY_ID.get("coconut_grove_biscayne_bay_waterfront");
assert.ok(bayWaterfront);
assert.equal(
  getLocationSoftReferenceImage(bayWaterfront),
  "/locations/biscayne-bay-waterfront-preview.png"
);
assert.match(bayWaterfront.prompt ?? "", /compass-rose|starburst|skyline/i);

// 2) Attach rules: exterior heroes only. Through-glass interiors stay text-only for place
// identity — outdoor soft refs caused cabin composition invent (console → Miami dash).
const exteriorHero = minimalAnalysis({
  photoType: "exterior",
  shotType: "front_3_4",
  cropState: "tight_crop", // previously blocked by full_vehicle gate; should now attach
  observedFacts: {
    vehicleAreaVisibility: {
      front: 0.9,
      rear: 0.3,
      driverSide: 0.7,
      passengerSide: 0.4,
      dashboard: 0.05,
      rearCabin: 0.05,
      wheelFront: 0.15,
      wheelRear: 0.1,
    },
    exterior: {},
    wheelAndTire: {},
    interior: {},
  },
});
assert.equal(
  shouldAttachLocationSoftReference({
    softReferenceImage: "/locations/key-biscayne-preview.png",
    analysis: exteriorHero,
  }),
  true
);

const exteriorDetail = minimalAnalysis({
  photoType: "exterior",
  shotType: "wheel_closeup",
  cropState: "tight_crop",
  cameraProfile: "wheel closeup macro",
  vehiclePose: "front wheel detail",
});
assert.equal(
  shouldAttachLocationSoftReference({
    softReferenceImage: "/locations/key-biscayne-preview.png",
    analysis: exteriorDetail,
  }),
  false
);

const throughGlass = minimalAnalysis({
  photoType: "interior",
  shotType: "back_seats_from_front_side",
  viewAngle: "interior",
  cropState: "partial_cutoff",
  sceneAndEditability: {
    glassExposure: "large",
    framingClass: "cabin_wide",
    sceneDomain: "interior_cabin",
    shotType: "back_seats_from_front_side",
    photoType: "interior",
    viewAngle: "interior",
  } as PhotoAnalysis["sceneAndEditability"],
});
assert.equal(throughGlass.editStrategy, "INTERIOR_GLASS_ENV_SWAP");
assert.equal(
  shouldAttachLocationSoftReference({
    softReferenceImage: "/locations/biscayne-bay-waterfront-preview.png",
    analysis: throughGlass,
  }),
  false
);

const dashMacro = minimalAnalysis({
  photoType: "dashboard",
  shotType: "dashboard_closeup",
  viewAngle: "interior",
  cropState: "tight_crop",
  sceneAndEditability: {
    glassExposure: "none",
    framingClass: "control_macro",
    sceneDomain: "interior_macro",
    shotType: "dashboard_closeup",
    photoType: "dashboard",
    viewAngle: "interior",
  } as PhotoAnalysis["sceneAndEditability"],
});
assert.equal(
  shouldAttachLocationSoftReference({
    softReferenceImage: "/locations/brickell-preview.png",
    analysis: dashMacro,
  }),
  false
);

// 3) Prompts tell the model to match Pick-location reference identity (exterior only).
const exteriorPrompt = buildSimpleEnhancePrompt({
  background: "key_biscayne",
  lighting: "daytime",
  analysis: exteriorHero,
  locationLabelText: "Key Biscayne, Miami, Florida",
  locationSceneText: keyBiscayne.prompt!,
  hasBackgroundReference: true,
});
assert.match(exteriorPrompt, /Pick-location preview/i);
assert.match(exteriorPrompt, /not a generic Miami stand-in/i);
assert.match(exteriorPrompt, /Key Biscayne/i);

const glassPrompt = buildSimpleEnhancePrompt({
  background: "coconut_grove_biscayne_bay_waterfront",
  lighting: "daytime",
  analysis: throughGlass,
  locationLabelText: "Biscayne Bay Waterfront",
  locationSceneText: bayWaterfront.prompt!,
  hasBackgroundReference: false,
});
assert.match(glassPrompt, /THROUGH-GLASS BACKGROUND \+ CABIN CLEANUP ONLY/i);
assert.match(glassPrompt, /VIEWPOINT LOCK/i);
assert.match(glassPrompt, /Biscayne Bay Waterfront|compass-rose|starburst|skyline/i);

console.log("test-location-soft-reference: ok");
