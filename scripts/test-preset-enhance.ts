/**
 * Preset enhance pipeline regressions:
 * - Short Background + Lighting + Enhance prompts only
 * - Soft-ref when catalog preview exists and background ≠ keep_same
 * - No scenic essays / strategy TASK blocks
 * - Analysis no longer forces keep_same
 */
import assert from "node:assert/strict";
import { getLocationSoftReferenceImage, LOCATION_CATALOG_BY_ID } from "../lib/location-catalog";
import { shouldAttachLocationSoftReference } from "../lib/location-soft-reference";
import {
  normalizePhotoAnalysis,
  shouldForceKeepSameEnhanceBackground,
} from "../lib/photo-analysis";
import {
  buildPresetEnhancePrompt,
  buildSimpleEnhancePrompt,
  buildEnhancePrompt,
  isKeepSameEnhanceBackground,
  normalizeEnhanceBackgroundId,
} from "../lib/turo-enhance";

const canada = LOCATION_CATALOG_BY_ID.get("canada") ?? LOCATION_CATALOG_BY_ID.get("ottawa_parliament_waterfront");
const canadaId = LOCATION_CATALOG_BY_ID.has("canada") ? "canada" : "ottawa_parliament_waterfront";
const canadaEntry = LOCATION_CATALOG_BY_ID.get(canadaId);
assert.ok(canadaEntry, `expected catalog entry for ${canadaId}`);

// --- Prompt: exterior Canada (manual "Cambia el location a Canada" quality) ---
const canadaPrompt = buildPresetEnhancePrompt({
  background: canadaId,
  lighting: "daytime",
  locationLabel: canadaEntry.label,
  backgroundLabel: canadaEntry.label,
});
assert.ok(canadaPrompt.length < 1000, `prompt too long: ${canadaPrompt.length}`);
assert.match(canadaPrompt, /Keep this exact vehicle from the upload/i);
assert.match(canadaPrompt, new RegExp(`Replace the entire location with ${canadaEntry.label.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}`));
assert.match(canadaPrompt, /12pm midday/i);
assert.match(canadaPrompt, /Do not keep the original illumination/i);
assert.match(canadaPrompt, /Keep the car's pose/i);
assert.match(canadaPrompt, /original place must not remain/i);
assert.match(canadaPrompt, /Do not keep the upload's road, bridge/i);
assert.doesNotMatch(canadaPrompt, /Secondary polish|without changing the scene/i);
assert.doesNotMatch(canadaPrompt, /TASK:|Peace Tower|gothic revival|scenic|EXTERIOR_ENV_SWAP|Background:\s*/i);
assert.doesNotMatch(canadaPrompt, /Structural lock|APPLY LOCATION THROUGH EXISTING OPENING/i);

const locationBeatsEnhance = buildPresetEnhancePrompt({
  background: canadaId,
  lighting: "dawn",
  enhanceMode: "photo-enhancer",
  locationLabel: canadaEntry.label,
  locationScene:
    "Rickenbacker Causeway in Miami, Florida. A paved overlook with palms and the downtown skyline. Lighting and sky must follow the selected lighting preset and stay consistent with the directional light already on the vehicle.",
});
assert.match(locationBeatsEnhance, /Replace the entire location/i);
assert.match(locationBeatsEnhance, /7am sunrise/i);
assert.match(locationBeatsEnhance, /Rickenbacker Causeway in Miami/i);
assert.doesNotMatch(locationBeatsEnhance, /directional light already/i);
assert.doesNotMatch(locationBeatsEnhance, /Secondary polish|without changing the scene|thumbnail punch/i);

// keep_same / none unification
assert.equal(normalizeEnhanceBackgroundId("keep_same"), "none");
assert.equal(normalizeEnhanceBackgroundId("none"), "none");
assert.equal(isKeepSameEnhanceBackground("keep_same"), true);
assert.equal(isKeepSameEnhanceBackground(canadaId), false);

const polishPrompt = buildPresetEnhancePrompt({
  background: "keep_same",
  lighting: "keep_same",
  enhanceMode: "photo-enhancer",
});
assert.match(polishPrompt, /Keep the same location/i);
assert.match(polishPrompt, /Improve photo quality only/i);
assert.match(polishPrompt, /Keep the same lighting/i);
assert.match(polishPrompt, /clarity|contrast|thumbnail/i);
assert.match(polishPrompt, /dirt|photographer|reflections/i);

const noCleanupPrompt = buildPresetEnhancePrompt({
  background: "keep_same",
  lighting: "keep_same",
  enhanceMode: null,
});
assert.doesNotMatch(noCleanupPrompt, /dirt|photographer/i);

// Deprecated wrappers must also emit short preset prompts
const wrapped = buildSimpleEnhancePrompt({
  background: canadaId,
  lighting: "sunset",
  analysis: normalizePhotoAnalysis({ photoType: "exterior" }),
  backgroundLabel: canadaEntry.label,
  locationLabelText: canadaEntry.label,
  locationSceneText: "Peace Tower gothic revival Ottawa River essay that must not appear",
  lightingText: "sunset",
  hasBackgroundReference: true,
});
assert.ok(wrapped.length < 1000);
assert.doesNotMatch(wrapped, /Peace Tower|gothic revival/);
assert.equal(buildEnhancePrompt({ background: canadaId, lighting: "daytime", locationLabelText: canadaEntry.label }).length < 1000, true);

// --- Soft-ref: optional when preview exists; never on keep_same ---
const softRef = getLocationSoftReferenceImage(canadaEntry);
assert.equal(
  shouldAttachLocationSoftReference({
    softReferenceImage: softRef,
    keepSameBackground: false,
  }),
  Boolean(softRef)
);
assert.equal(
  shouldAttachLocationSoftReference({
    softReferenceImage: softRef ?? "/locations/any-preview.png",
    keepSameBackground: true,
  }),
  false
);
assert.equal(
  shouldAttachLocationSoftReference({
    softReferenceImage: null,
    keepSameBackground: false,
  }),
  false
);
// Analysis no longer gates soft-ref
assert.equal(
  shouldAttachLocationSoftReference({
    softReferenceImage: "/locations/ottawa-preview.png",
    analysis: normalizePhotoAnalysis({ photoType: "dashboard" }),
  }),
  true
);

// --- Backend batch gate: dashboard/cockpit force Keep same; trunk still gets location ---
const trunk = normalizePhotoAnalysis({
  photoType: "trunk",
  shotType: "trunk",
  cropState: "partial_cutoff",
  viewAngle: "interior",
});
const dashboard = normalizePhotoAnalysis({
  photoType: "dashboard",
  shotType: "dashboard_closeup",
  cropState: "partial_cutoff",
  viewAngle: "interior",
});
assert.equal(shouldForceKeepSameEnhanceBackground(trunk), false);
assert.equal(
  shouldForceKeepSameEnhanceBackground(dashboard),
  true,
  "tight dashboard_closeup macros still force Keep same"
);

// Through-glass dashboard overview (steering + windshield) must ALLOW location — policy bug.
const dashThroughGlass = normalizePhotoAnalysis({
  photoType: "dashboard",
  shotType: "dashboard_mid_backseat",
  cropState: "unknown",
  sceneAndEditability: {
    photoType: "dashboard",
    shotType: "dashboard_mid_backseat",
    sceneDomain: "interior_cabin",
    glassExposure: "moderate",
    framingClass: "cabin_wide",
  },
});
assert.equal(shouldForceKeepSameEnhanceBackground(dashThroughGlass), false);
assert.match(
  buildPresetEnhancePrompt({
    background: canadaId,
    lighting: "night",
    locationLabel: canadaEntry.label,
  }),
  /Replace the entire location/
);

const trunkPrompt = buildPresetEnhancePrompt({
  background: canadaId,
  lighting: "daytime",
  locationLabel: canadaEntry.label,
});
assert.match(trunkPrompt, /Replace the entire location/);
assert.match(trunkPrompt, /Do not keep the original illumination/i);
assert.doesNotMatch(trunkPrompt, /Peace Tower|INTERIOR LIGHTING \+ CLEANUP ONLY|Structural lock/i);

// Prompt builder itself still accepts a location; submitEnhanceJob forces keep_same upstream.
const dashPrompt = buildPresetEnhancePrompt({
  background: "none",
  lighting: "keep_same",
});
assert.match(dashPrompt, /Keep the same location/i);
assert.match(dashPrompt, /Improve photo quality only/i);
assert.match(dashPrompt, /Keep the same lighting/i);

const closedInterior = buildPresetEnhancePrompt({
  background: canadaId,
  lighting: "sunset",
  locationLabel: canadaEntry.label,
  locationScene: canadaEntry.prompt,
  lightingOnly: true,
  hasLocationPreview: true,
});
assert.match(closedInterior, /closed interior with no outdoor view/i);
assert.match(closedInterior, /Do not cut, crop, or open a door/i);
assert.match(closedInterior, /5pm sunset/i);
assert.doesNotMatch(closedInterior, /Replace the entire location|location's preview/i);

const causeway = LOCATION_CATALOG_BY_ID.get("rickenbacker_causeway");
const bridge = LOCATION_CATALOG_BY_ID.get("rickenbacker_causeway_rickenbacker_bridge");
const brickell = LOCATION_CATALOG_BY_ID.get("brickell");
assert.notEqual(causeway?.prompt, bridge?.prompt);
assert.match(causeway?.prompt ?? "", /No bridge span/i);
assert.match(bridge?.prompt ?? "", /bridge spanning the water/i);
assert.match(brickell?.prompt ?? "", /No bay, no bridge/i);
const causewayPrompt = buildPresetEnhancePrompt({
  background: "rickenbacker_causeway",
  lighting: "daytime",
  locationLabel: causeway?.label,
  locationScene: causeway?.prompt,
  hasLocationPreview: true,
});
const bridgePrompt = buildPresetEnhancePrompt({
  background: "rickenbacker_causeway_rickenbacker_bridge",
  lighting: "daytime",
  locationLabel: bridge?.label,
  locationScene: bridge?.prompt,
  hasLocationPreview: true,
});
assert.notEqual(causewayPrompt, bridgePrompt);
assert.match(causewayPrompt, /extra image is that location's preview/i);
assert.doesNotMatch(causewayPrompt, /No bridge span[\s\S]*bridge spanning the water/i);

// Interior with visible glass and a location picked: the location goes through the windows.
const throughGlassInterior = buildPresetEnhancePrompt({
  background: "wynwood",
  lighting: "daytime",
  locationLabel: "Wynwood",
  surroundingsOnly: true,
  hasLocationPreview: true,
});
assert.match(throughGlassInterior, /Keep the cabin exactly as uploaded/i);
assert.match(throughGlassInterior, /windshield, side windows[\s\S]*open door[\s\S]*with Wynwood/i);
assert.match(throughGlassInterior, /Do not leave a blank white, grey, or blown-out glow/i);
assert.match(throughGlassInterior, /Use it only for what is seen through the glass and door openings/i);
assert.match(throughGlassInterior, /Do not cut doors, pillars, or trim/i);
assert.doesNotMatch(throughGlassInterior, /closed interior with no outdoor view|Replace the entire location/i);

console.log("ok: preset enhance regressions passed");
