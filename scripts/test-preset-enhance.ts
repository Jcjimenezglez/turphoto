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
import { buildPresetEnhanceImageUrls, planPresetEnhance } from "../lib/preset-enhance-plan";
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
assert.match(closedInterior, /No location change for interiors/i);
assert.match(closedInterior, /Do not add, open, or cut any window, door, or panel/i);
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

// Interiors NEVER get a location (Dec 2026, reverses PR #71). Cabin and the real view through the
// glass stay as shot; never a blank white/grey window, never a catalog scene in the glass.
const interiorWynwood = buildPresetEnhancePrompt({
  background: "wynwood",
  lighting: "daytime",
  locationLabel: "Wynwood",
  locationScene: "Colorful murals and street art",
  shotKind: "interior",
  hasLocationPreview: false,
});
assert.match(interiorWynwood, /No location change for interiors/i);
assert.match(interiorWynwood, /Keep this exact cabin from the upload/i);
assert.match(interiorWynwood, /dark interior stays dark/i);
assert.match(interiorWynwood, /Keep everything visible through the windshield, windows[\s\S]*exactly as in the upload/i);
assert.match(interiorWynwood, /do not turn it white, grey, or blank/i);
assert.doesNotMatch(interiorWynwood, /Wynwood|murals|Replace the entire location|preview|closed interior with no outdoor view/i);

// Exteriors with a selected location: always that location, never a garage / studio / white room.
for (const [id, label] of [
  ["wynwood", "Wynwood"],
  ["brickell", "Brickell"],
] as const) {
  const exteriorPrompt = buildPresetEnhancePrompt({
    background: id,
    lighting: "daytime",
    locationLabel: label,
    shotKind: "exterior",
    hasLocationPreview: true,
  });
  assert.match(exteriorPrompt, new RegExp("Replace the entire location with " + label));
  assert.match(exteriorPrompt, new RegExp("The car must stand in " + label));
  assert.match(exteriorPrompt, /never a garage, studio, showroom, or plain white or grey backdrop/i);
  assert.match(exteriorPrompt, /never cut out onto an empty background/i);
  assert.match(exteriorPrompt, /same camera angle, and the same crop/i);
  assert.doesNotMatch(exteriorPrompt, /interior photo of the car|No location change/i);
}
const trunkWynwood = buildPresetEnhancePrompt({
  background: "wynwood",
  lighting: "daytime",
  locationLabel: "Wynwood",
  shotKind: "trunk",
  hasLocationPreview: true,
});
assert.match(trunkWynwood, /Replace the entire location with Wynwood/);
assert.match(trunkWynwood, /Keep the open trunk or liftgate and the cargo area exactly as uploaded/);
assert.match(trunkWynwood, /never a garage/);

// Unknown composition (no usable vision): the model branches on the pixels; never the old
// "closed interior" prompt that turned exteriors into white rooms / invented cabins.
const unknownWynwood = buildPresetEnhancePrompt({
  background: "wynwood",
  lighting: "daytime",
  locationLabel: "Wynwood",
  shotKind: "unknown",
});
assert.match(unknownWynwood, /If it shows the outside[\s\S]*replace only the background with Wynwood/i);
assert.match(unknownWynwood, /If it shows the inside of the cabin[\s\S]*Keep this exact cabin/i);
assert.match(unknownWynwood, /never a garage/i);
assert.match(unknownWynwood, /Never turn an exterior photo into an interior/i);
assert.doesNotMatch(unknownWynwood, /closed interior with no outdoor view/i);

// --- Routing plan: per-photo vision, preview only for exterior swaps, own image first ---
const seatOwn = normalizePhotoAnalysis({ photoType: "seats", shotType: "back_seats_from_front_side", viewAngle: "interior" });
const seatPlan = planPresetEnhance({ ownAnalysis: seatOwn, keepSameBackground: false, hasLocationPreview: true });
assert.deepEqual(seatPlan, { shotKind: "interior", locationSwap: false, attachLocationPreview: false, includeLocationScene: false });
const exteriorOwn = normalizePhotoAnalysis({ photoType: "exterior", shotType: "front_3_4", viewAngle: "front_3_4" });
const exteriorPlan = planPresetEnhance({ ownAnalysis: exteriorOwn, keepSameBackground: false, hasLocationPreview: true });
assert.deepEqual(exteriorPlan, { shotKind: "exterior", locationSwap: true, attachLocationPreview: true, includeLocationScene: true });
const unknownPlan = planPresetEnhance({ ownAnalysis: null, keepSameBackground: false, hasLocationPreview: true });
assert.equal(unknownPlan.shotKind, "unknown");
assert.equal(unknownPlan.attachLocationPreview, false, "unknown shots never get the preview image");
assert.equal(planPresetEnhance({ ownAnalysis: exteriorOwn, keepSameBackground: true, hasLocationPreview: false }).locationSwap, false);

const ownUpload = "https://v3b.fal.media/files/b/x/photo-7-own.png";
assert.deepEqual(buildPresetEnhanceImageUrls(ownUpload, []), [ownUpload]);
assert.deepEqual(buildPresetEnhanceImageUrls(ownUpload, ["https://cdn/loc/wynwood.png"]), [ownUpload, "https://cdn/loc/wynwood.png"]);
assert.equal(buildPresetEnhanceImageUrls(ownUpload, ["https://a/1.png", "https://a/2.png"]).length, 2, "at most one extra (location) image");
assert.throws(() => buildPresetEnhanceImageUrls("  ", ["https://cdn/loc/wynwood.png"]));

console.log("ok: preset enhance regressions passed");
