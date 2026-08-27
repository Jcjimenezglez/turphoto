import assert from "node:assert/strict";
import { resolveEnhanceImageSize, resolveEnhanceWorkingCopy } from "../lib/enhance-image-size";

const phone = resolveEnhanceImageSize(4032, 3024);
assert.equal(phone.width % 16, 0);
assert.equal(phone.height % 16, 0);
assert.ok(Math.max(phone.width, phone.height) <= 2560);
assert.ok(phone.width * phone.height >= 655_360);
assert.ok(phone.width * phone.height <= 8_294_400);
assert.equal(phone.width, 2560);
assert.equal(phone.height, 1920);

const landscape = resolveEnhanceImageSize(1242, 745);
assert.equal(landscape.width % 16, 0);
assert.equal(landscape.height % 16, 0);
assert.ok(Math.max(landscape.width, landscape.height) <= 2560);
// Small inputs stay near native (snapped), not forced down to ~944.
assert.ok(Math.max(landscape.width, landscape.height) >= 1248 || landscape.width >= 1232);

const tiny = resolveEnhanceImageSize(640, 480);
assert.ok(tiny.width * tiny.height >= 655_360);

const turoCanvas = resolveEnhanceWorkingCopy(4032, 3024, "turo");
assert.equal(turoCanvas.fit, "cover");
assert.ok(Math.abs(turoCanvas.size.width / turoCanvas.size.height - 5000 / 3354) < 0.02);

const marketplaceCanvas = resolveEnhanceWorkingCopy(640, 480, "marketplace");
assert.equal(marketplaceCanvas.size.width, 1600);
assert.equal(marketplaceCanvas.size.height, 1200);

console.log("enhance-image-size tests passed", { phone, landscape, tiny, turoCanvas, marketplaceCanvas });
