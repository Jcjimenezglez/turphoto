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
assert.equal(isInteriorLightingOnlyEnhance(backSeats), false);

// 2) Through-glass: allow Brickell through glass, cabin-locked prompt, no heuristic mask.
const policy = getTeslaEditPolicy(backSeats);
assert.equal(policy.allowBackgroundSwap, true);
assert.equal(policy.mode, "background_replace");
assert.match(policy.reason, /Through-glass interior/i);

const throughGlassPrompt = buildSimpleEnhancePrompt({
  background: "brickell",
  lighting: "sunrise",
  analysis: backSeats,
  locationLabelText: "Brickell, Miami, Florida",
  locationSceneText: "Brickell skyline and streets.",
});
assert.match(throughGlassPrompt, /THROUGH-GLASS BACKGROUND \+ CABIN CLEANUP ONLY/i);
assert.match(throughGlassPrompt, /SAME CABIN ABOVE ALL ELSE/i);
assert.match(throughGlassPrompt, /Brickell, Miami, Florida/i);
assert.match(throughGlassPrompt, /replace ONLY the real-world scenery visible through/i);
assert.match(throughGlassPrompt, /remove people|clean visible dirt/i);
assert.match(throughGlassPrompt, /Emitting-display lock/i);
assert.doesNotMatch(throughGlassPrompt, /INTERIOR LIGHTING \+ CLEANUP ONLY/i);
assert.equal(shouldAttachInteriorGlassMask(backSeats), false);

const throughGlassWithRef = buildSimpleEnhancePrompt({
  background: "brickell",
  lighting: "sunrise",
  analysis: backSeats,
  locationLabelText: "Brickell, Miami, Florida",
  locationSceneText: "Brickell skyline and streets.",
  hasBackgroundReference: true,
});
assert.match(throughGlassWithRef, /Pick-location preview/i);
assert.match(throughGlassWithRef, /not a generic Miami street/i);

// Windshield-forward cabin also gets through-glass location.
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
assert.equal(isInteriorLightingOnlyEnhance(windshieldCabin), false);
assert.equal(getTeslaEditPolicy(windshieldCabin).allowBackgroundSwap, true);
const windshieldPrompt = buildSimpleEnhancePrompt({
  background: "design_district",
  lighting: "sunset",
  analysis: windshieldCabin,
  locationLabelText: "Design District",
  locationSceneText: "Murals and palms.",
});
assert.match(windshieldPrompt, /THROUGH-GLASS BACKGROUND \+ CABIN CLEANUP ONLY/i);
assert.match(windshieldPrompt, /Design District/i);
assert.doesNotMatch(windshieldPrompt, /INTERIOR LIGHTING \+ CLEANUP ONLY/i);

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
assert.equal(isInteriorLightingOnlyEnhance(dashCloseup), true);
assert.equal(getTeslaEditPolicy(dashCloseup).allowBackgroundSwap, false);
const dashPrompt = buildSimpleEnhancePrompt({
  background: "brickell",
  lighting: "daytime",
  analysis: dashCloseup,
  locationLabelText: "Brickell, Miami, Florida",
  locationSceneText: "Brickell skyline.",
});
assert.match(dashPrompt, /INTERIOR LIGHTING \+ CLEANUP ONLY/i);
assert.doesNotMatch(dashPrompt, /Brickell|THROUGH-GLASS/i);

console.log("through-glass cabin-locked policy tests passed");
