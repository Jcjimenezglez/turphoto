import assert from "node:assert/strict";
import {
  correctionDegreesForContentOrientation,
  isSidewaysContentOrientation,
  normalizeContentOrientation,
} from "../lib/image-orientation";

assert.equal(normalizeContentOrientation("upright"), "upright");
assert.equal(normalizeContentOrientation("rotated_90_ccw"), "rotated_90_ccw");
assert.equal(normalizeContentOrientation("rotated 90 CW"), "rotated_90_cw");
assert.equal(normalizeContentOrientation("upside-down"), "rotated_180");
assert.equal(normalizeContentOrientation("nope"), "unknown");

assert.equal(isSidewaysContentOrientation("upright"), false);
assert.equal(isSidewaysContentOrientation("rotated_90_ccw"), true);
assert.equal(isSidewaysContentOrientation("rotated_180"), true);

assert.equal(correctionDegreesForContentOrientation("rotated_90_ccw"), 90);
assert.equal(correctionDegreesForContentOrientation("rotated_90_cw"), 270);
assert.equal(correctionDegreesForContentOrientation("rotated_180"), 180);
assert.equal(correctionDegreesForContentOrientation("upright"), null);

console.log("test-image-orientation: ok");
