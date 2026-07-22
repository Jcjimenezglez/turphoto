import assert from "node:assert/strict";
import { getTeslaEditPolicy } from "../lib/brand-policies";
import { shouldAttachInteriorGlassMask } from "../lib/interior-glass-mask";
import {
  isInteriorLightingOnlyEnhance,
  normalizePhotoAnalysis,
  type PhotoAnalysis,
} from "../lib/photo-analysis";
import { buildSimpleEnhancePrompt } from "../lib/turo-enhance";
import { getDetailCloseupType } from "../lib/vehicle-detail-closeup";

function minimalAnalysis(partial: Partial<PhotoAnalysis> & Pick<PhotoAnalysis, "photoType">): PhotoAnalysis {
  return normalizePhotoAnalysis({
    make: "Tesla",
    model: "model_y",
    brandFamily: "tesla",
    photoType: partial.photoType,
    shotType: partial.shotType ?? "unknown",
    viewAngle: partial.viewAngle ?? "interior",
    cropState: partial.cropState ?? "unknown",
    cameraProfile: partial.cameraProfile ?? null,
    vehiclePose: partial.vehiclePose ?? null,
    customFeatures: partial.customFeatures ?? [],
    observedFacts: partial.observedFacts ?? {
      vehicleAreaVisibility: {
        front: 0.1,
        rear: 0.2,
        driverSide: 0.2,
        passengerSide: 0.4,
        dashboard: 0.15,
        rearCabin: 0.7,
        wheelFront: 0.05,
        wheelRear: 0.05,
      },
      exterior: {},
      wheelAndTire: {},
      interior: {},
    },
    sceneAndEditability: partial.sceneAndEditability,
  });
}

// 1) Back seats + partial_cutoff must NOT be a false "screen" close-up.
const backSeats = minimalAnalysis({
  photoType: "interior",
  shotType: "back_seats_from_front_side",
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
assert.notEqual(getDetailCloseupType(backSeats), "screen");
assert.equal(backSeats.editStrategy, "INTERIOR_GLASS_ENV_SWAP");
assert.equal(backSeats.enhanceFrameKind, "interior_through_glass");
assert.equal(isInteriorLightingOnlyEnhance(backSeats), true);

// 2) Option A: cabin locked — no catalog location swap, cleanup-only prompt, no glass mask.
const policy = getTeslaEditPolicy(backSeats);
assert.equal(policy.allowBackgroundSwap, false);
assert.equal(policy.mode, "cleanup_only");
assert.match(policy.reason, /Interior cabin photo/i);

const throughGlassPrompt = buildSimpleEnhancePrompt({
  background: "key_biscayne_bill_baggs_lighthouse",
  lighting: "sunrise",
  analysis: backSeats,
  locationLabelText: "Key Biscayne Bill Baggs lighthouse",
  locationSceneText: "Lighthouse, palms, coastal sunrise.",
});
assert.match(throughGlassPrompt, /INTERIOR LIGHTING \+ CLEANUP ONLY/i);
assert.match(throughGlassPrompt, /Keep this EXACT cabin from the upload/i);
assert.match(throughGlassPrompt, /No location swap/i);
assert.doesNotMatch(throughGlassPrompt, /THROUGH-GLASS BACKGROUND ONLY/i);
assert.doesNotMatch(throughGlassPrompt, /Key Biscayne|lighthouse/i);
assert.equal(shouldAttachInteriorGlassMask(backSeats), false);

// Windshield-forward cabin also cleanup-only.
const windshieldCabin = minimalAnalysis({
  photoType: "interior",
  shotType: "view_from_front_door",
  cropState: "partial_cutoff",
  sceneAndEditability: {
    glassExposure: "moderate",
    framingClass: "cabin_wide",
    sceneDomain: "interior_cabin",
    shotType: "view_from_front_door",
    photoType: "interior",
    viewAngle: "interior",
  } as PhotoAnalysis["sceneAndEditability"],
});
assert.equal(isInteriorLightingOnlyEnhance(windshieldCabin), true);
assert.equal(getTeslaEditPolicy(windshieldCabin).allowBackgroundSwap, false);
const windshieldPrompt = buildSimpleEnhancePrompt({
  background: "design_district",
  lighting: "sunset",
  analysis: windshieldCabin,
  locationLabelText: "Design District",
  locationSceneText: "Murals and palms.",
});
assert.match(windshieldPrompt, /INTERIOR LIGHTING \+ CLEANUP ONLY/i);
assert.doesNotMatch(windshieldPrompt, /Design District|THROUGH-GLASS/i);

// True dash/screen close-up still blocks location swap.
const dashCloseup = minimalAnalysis({
  photoType: "dashboard",
  shotType: "dashboard_closeup",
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
assert.equal(getDetailCloseupType(dashCloseup), "screen");
assert.equal(getTeslaEditPolicy(dashCloseup).allowBackgroundSwap, false);

console.log("interior cabin cleanup-only policy tests passed");
