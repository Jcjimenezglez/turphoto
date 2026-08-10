/**
 * Soft-ref + catalog preview regressions for preset enhance path.
 */
import assert from "node:assert/strict";
import {
  getLocationSoftReferenceImage,
  LOCATION_CATALOG_BY_ID,
} from "../lib/location-catalog";
import { shouldAttachLocationSoftReference } from "../lib/location-soft-reference";
import { buildPresetEnhancePrompt } from "../lib/turo-enhance";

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

// 2) Soft-ref attaches whenever a preview exists and background is not keep_same.
assert.equal(
  shouldAttachLocationSoftReference({
    softReferenceImage: "/locations/key-biscayne-preview.png",
    keepSameBackground: false,
  }),
  true
);
assert.equal(
  shouldAttachLocationSoftReference({
    softReferenceImage: "/locations/key-biscayne-preview.png",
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

// 3) Short prompt for Key Biscayne — no catalog essay dump.
const prompt = buildPresetEnhancePrompt({
  background: "key_biscayne",
  lighting: "daytime",
  locationLabel: keyBiscayne.label,
  backgroundLabel: keyBiscayne.label,
});
assert.ok(prompt.length < 1000);
assert.match(prompt, /Change the location\/background to/i);
assert.doesNotMatch(prompt, /Mediterranean|residential street|TASK:/i);

console.log("ok: location soft-reference regressions passed");
