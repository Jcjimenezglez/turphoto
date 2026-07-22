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
assert.match(throughGlassPrompt, /CABIN PIXEL LOCK/i);
assert.match(throughGlassPrompt, /Emitting-display lock/i);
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

  // Windshield-forward Chevy-style: dash/screens must stay opaque (preserve).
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
  const windshieldMask = await buildInteriorGlassEditMaskPng({
    width: 320,
    height: 240,
    analysis: windshieldCabin,
  });
  const windshieldRaw = await sharp(windshieldMask).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  function sampleWindshield(x0: number, x1: number, y0: number, y1: number) {
    let edit = 0;
    let n = 0;
    for (let y = y0; y < y1; y += 1) {
      for (let x = x0; x < x1; x += 1) {
        const i = (y * windshieldRaw.info.width + x) * windshieldRaw.info.channels;
        n += 1;
        if (windshieldRaw.data[i + 3] === 0) edit += 1;
      }
    }
    return edit / n;
  }
  const dashScreensEdit = sampleWindshield(
    Math.floor(320 * 0.2),
    Math.floor(320 * 0.85),
    Math.floor(240 * 0.28),
    Math.floor(240 * 0.55)
  );
  const topGlassEdit = sampleWindshield(Math.floor(320 * 0.15), Math.floor(320 * 0.85), 0, Math.floor(240 * 0.18));
  assert.ok(dashScreensEdit < 0.05, `dash/screens should be preserved, got editable ${dashScreensEdit}`);
  assert.ok(topGlassEdit > 0.7, `windshield band should be editable, got ${topGlassEdit}`);

  // Composite must restore original cabin RGB in preserve regions.
  const { blendInteriorCabinBuffers } = await import("../lib/interior-glass-blend");
  const originalPng = await sharp({
    create: { width: 64, height: 48, channels: 3, background: { r: 10, g: 20, b: 30 } },
  })
    .png()
    .toBuffer();
  const enhancedPng = await sharp({
    create: { width: 64, height: 48, channels: 3, background: { r: 200, g: 210, b: 220 } },
  })
    .png()
    .toBuffer();
  const blended = await blendInteriorCabinBuffers({
    originalBuf: originalPng,
    enhancedBuf: enhancedPng,
    analysis: windshieldCabin,
    featherPx: 0,
  });
  const blendedRaw = await sharp(blended).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  // Sample mid-dash pixel — should match original cabin (10,20,30), not enhanced.
  const midY = Math.floor(48 * 0.45);
  const midX = Math.floor(64 * 0.5);
  const midI = (midY * 64 + midX) * blendedRaw.info.channels;
  assert.equal(blendedRaw.data[midI], 10);
  assert.equal(blendedRaw.data[midI + 1], 20);
  assert.equal(blendedRaw.data[midI + 2], 30);
  // Sample top glass — should match enhanced (200,210,220).
  const topI = (2 * 64 + midX) * blendedRaw.info.channels;
  assert.equal(blendedRaw.data[topI], 200);
  assert.equal(blendedRaw.data[topI + 1], 210);
  assert.equal(blendedRaw.data[topI + 2], 220);
}

assertMaskAlpha()
  .then(() => {
    console.log("through-glass policy + mask alpha tests passed");
  })
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
