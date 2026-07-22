import assert from "node:assert/strict";
import sharp from "sharp";
import { getTeslaEditPolicy } from "../lib/brand-policies";
import { buildInteriorGlassEditMaskPng } from "../lib/interior-glass-mask";
import { normalizePhotoAnalysis, type PhotoAnalysis } from "../lib/photo-analysis";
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

// 2) Policy must allow catalog location swap for through-glass cabin overviews.
const policy = getTeslaEditPolicy(backSeats);
assert.equal(policy.allowBackgroundSwap, true);
assert.equal(policy.mode, "background_replace");
assert.doesNotMatch(policy.reason, /Cockpit screen\/detail close-up/i);

const throughGlassPrompt = buildSimpleEnhancePrompt({
  background: "key_biscayne_bill_baggs_lighthouse",
  lighting: "sunrise",
  analysis: backSeats,
  locationLabelText: "Key Biscayne Bill Baggs lighthouse",
  locationSceneText: "Lighthouse, palms, coastal sunrise.",
});
assert.match(throughGlassPrompt, /THROUGH-GLASS BACKGROUND ONLY/i);
assert.match(throughGlassPrompt, /Key Biscayne Bill Baggs lighthouse/i);
assert.doesNotMatch(throughGlassPrompt, /Keep the original exterior glimpses/i);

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

// 3) Mask must be RGBA with transparent editable regions (OpenAI/gpt-image-2 convention).
async function assertMaskAlpha() {
  const maskPng = await buildInteriorGlassEditMaskPng({
    width: 320,
    height: 240,
    analysis: backSeats,
  });
  const meta = await sharp(maskPng).metadata();
  assert.equal(meta.hasAlpha, true);
  assert.equal(meta.channels, 4);

  const { data, info } = await sharp(maskPng).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  let transparent = 0;
  let opaque = 0;
  for (let i = 3; i < data.length; i += info.channels) {
    if (data[i] === 0) transparent += 1;
    else if (data[i] === 255) opaque += 1;
  }
  assert.ok(transparent > 0, "mask must have transparent (editable) pixels");
  assert.ok(opaque > 0, "mask must have opaque (preserve) pixels");

  function sampleAlpha(x0: number, x1: number, y0: number, y1: number) {
    let edit = 0;
    let n = 0;
    for (let y = y0; y < y1; y += 1) {
      for (let x = x0; x < x1; x += 1) {
        const i = (y * info.width + x) * info.channels;
        n += 1;
        if (data[i + 3] === 0) edit += 1;
      }
    }
    return edit / n;
  }
  const rightWindowEditRatio = sampleAlpha(
    Math.floor(info.width * 0.55),
    Math.floor(info.width * 0.95),
    Math.floor(info.height * 0.25),
    Math.floor(info.height * 0.7)
  );
  assert.ok(rightWindowEditRatio > 0.6, `expected side window editable, got ${rightWindowEditRatio}`);
}

assertMaskAlpha()
  .then(() => {
    console.log("through-glass policy + mask alpha tests passed");
  })
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
