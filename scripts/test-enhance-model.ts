/**
 * Enhance provider routing: Nano Banana 3 Edit by default, gpt-image-2.5 as the rollback and
 * fallback, and a car-lock mask for exterior / trunk location swaps.
 */
import assert from "node:assert/strict";
import sharp from "sharp";
import { buildCarLockMask, carLockGrowPx } from "../lib/car-lock-mask";
import {
  GPT_IMAGE_MODEL,
  NANO_BANANA_3_MAX_LONG_EDGE,
  NANO_BANANA_3_MODEL,
  buildNanoBanana3Input,
  chooseProviderAttempt,
  parseEnhanceModelId,
  pickNanoBanana3Resolution,
  planEnhanceProvider,
  resolveConfiguredEnhanceModel,
  submitWithFallback,
  type ProviderAttempt,
} from "../lib/enhance-models";
import { capEnhanceLongEdge } from "../lib/enhance-image-size";
import { buildPresetEnhanceImageUrls } from "../lib/preset-enhance-plan";

async function main() {
  // --- Which model is configured ---
  assert.equal(resolveConfiguredEnhanceModel(undefined).model, NANO_BANANA_3_MODEL, "default is Nano Banana 3");
  assert.equal(resolveConfiguredEnhanceModel("").model, NANO_BANANA_3_MODEL);
  assert.equal(resolveConfiguredEnhanceModel("gpt-image-2.5").model, GPT_IMAGE_MODEL, "one env value rolls back");
  assert.equal(resolveConfiguredEnhanceModel(" GPT-Image-2.5 ").model, GPT_IMAGE_MODEL);
  assert.equal(resolveConfiguredEnhanceModel(GPT_IMAGE_MODEL).model, GPT_IMAGE_MODEL, "full fal ids work too");
  assert.equal(resolveConfiguredEnhanceModel("nano-banana-3").model, NANO_BANANA_3_MODEL);
  const typo = resolveConfiguredEnhanceModel("gpt-image-3");
  assert.equal(typo.model, NANO_BANANA_3_MODEL, "an unknown value never picks a random model");
  assert.equal(typo.invalid, "gpt-image-3", "and the caller can warn about it");
  assert.equal(parseEnhanceModelId(GPT_IMAGE_MODEL), GPT_IMAGE_MODEL);
  assert.equal(parseEnhanceModelId("openai/something-else"), null);
  assert.equal(parseEnhanceModelId(42), null);

  // --- What each shot needs from the provider ---
  assert.deepEqual(planEnhanceProvider({ configured: NANO_BANANA_3_MODEL, locationSwap: true }), {
    model: NANO_BANANA_3_MODEL,
    carLock: true,
  });
  assert.deepEqual(planEnhanceProvider({ configured: NANO_BANANA_3_MODEL, locationSwap: false }), {
    model: NANO_BANANA_3_MODEL,
    carLock: false,
  });
  assert.deepEqual(planEnhanceProvider({ configured: GPT_IMAGE_MODEL, locationSwap: true }), { model: GPT_IMAGE_MODEL });

  // --- Mask outcome decides the model actually used ---
  const swap = planEnhanceProvider({ configured: NANO_BANANA_3_MODEL, locationSwap: true });
  assert.deepEqual(chooseProviderAttempt(swap, { kind: "ready", url: "https://fal.media/mask.png" }), {
    attempt: { model: NANO_BANANA_3_MODEL, maskUrl: "https://fal.media/mask.png" },
    fallbackReason: null,
  });
  const noMask = chooseProviderAttempt(swap, { kind: "failed", reason: "bria_timeout" });
  assert.deepEqual(noMask.attempt, { model: GPT_IMAGE_MODEL }, "no mask: do not risk unmasked Nano Banana on an exterior");
  assert.equal(noMask.fallbackReason, "car_mask_bria_timeout");
  const interior = planEnhanceProvider({ configured: NANO_BANANA_3_MODEL, locationSwap: false });
  assert.deepEqual(chooseProviderAttempt(interior, null), {
    attempt: { model: NANO_BANANA_3_MODEL, maskUrl: null },
    fallbackReason: null,
  });
  assert.deepEqual(chooseProviderAttempt({ model: GPT_IMAGE_MODEL }, null).attempt, { model: GPT_IMAGE_MODEL });

  // --- Nano Banana 3 request body ---
  const urls = buildPresetEnhanceImageUrls("https://fal.media/own.png", ["https://fal.media/preview.jpg"]);
  const withMask = buildNanoBanana3Input({
    imageUrls: urls,
    prompt: "p",
    maskUrl: "https://fal.media/mask.png",
    size: { width: 1200, height: 896 },
  });
  assert.deepEqual(withMask.image_urls, ["https://fal.media/own.png", "https://fal.media/preview.jpg"]);
  assert.equal(withMask.mask_url, "https://fal.media/mask.png");
  assert.equal(withMask.output_format, "png");
  assert.equal(withMask.aspect_ratio, "auto");
  assert.equal(withMask.num_images, 1);
  assert.equal(withMask.resolution, "1K");
  assert.ok(!("quality" in withMask) && !("image_size" in withMask), "gpt-only fields stay out of the Nano Banana body");
  const noMaskInput = buildNanoBanana3Input({ imageUrls: ["https://fal.media/own.png"], prompt: "p", maskUrl: null, size: { width: 1280, height: 768 } });
  assert.ok(!("mask_url" in noMaskInput), "no mask key at all when there is no mask");
  assert.equal(pickNanoBanana3Resolution({ width: 1242, height: 745 }), "1K", "small uploads are not upscaled");
  assert.equal(pickNanoBanana3Resolution({ width: 1200, height: 900 }), "1K");
  assert.equal(pickNanoBanana3Resolution({ width: 2560, height: 1712 }), "2K", "big uploads keep listing resolution");

  // --- Working copy size for Nano Banana 3 (2560 px masked requests were rejected with 422) ---
  const capped = capEnhanceLongEdge({ width: 2560, height: 1712 }, NANO_BANANA_3_MAX_LONG_EDGE);
  assert.ok(Math.max(capped.width, capped.height) <= NANO_BANANA_3_MAX_LONG_EDGE, JSON.stringify(capped));
  assert.ok(capped.width % 16 === 0 && capped.height % 16 === 0, "stays on the 16 px grid");
  assert.ok(Math.abs(capped.width / capped.height - 2560 / 1712) < 0.01, "keeps the aspect ratio");
  const portrait = capEnhanceLongEdge({ width: 1712, height: 2560 }, NANO_BANANA_3_MAX_LONG_EDGE);
  assert.ok(portrait.height <= NANO_BANANA_3_MAX_LONG_EDGE && portrait.width < portrait.height);
  const untouched = { width: 1248, height: 752 };
  assert.equal(capEnhanceLongEdge(untouched, NANO_BANANA_3_MAX_LONG_EDGE), untouched, "small sizes pass through");

  // --- Fallback when the provider rejects the submit ---
  const calls: string[] = [];
  const primary: ProviderAttempt = { model: NANO_BANANA_3_MODEL, maskUrl: null };
  const ok = await submitWithFallback(primary, async (a) => {
    calls.push(a.model);
    return { requestId: "r1" };
  });
  assert.deepEqual([...calls], [NANO_BANANA_3_MODEL]);
  assert.equal(ok.fallbackReason, null);
  calls.length = 0;
  const fell = await submitWithFallback(primary, async (a) => {
    calls.push(a.model);
    if (a.model === NANO_BANANA_3_MODEL) throw new Error("422 unprocessable");
    return { requestId: "r2" };
  });
  assert.deepEqual([...calls], [NANO_BANANA_3_MODEL, GPT_IMAGE_MODEL]);
  assert.equal(fell.attempt.model, GPT_IMAGE_MODEL, "the job records the model that really took it");
  assert.equal(fell.fallbackReason, "nano_banana_3_submit_failed");
  await assert.rejects(
    submitWithFallback({ model: GPT_IMAGE_MODEL }, async () => {
      throw new Error("down");
    }),
    /down/,
    "the old model has no further fallback"
  );
  calls.length = 0;
  await assert.rejects(
    submitWithFallback(primary, async (a) => {
      calls.push(a.model);
      throw new Error(a.model + " down");
    }),
    /gpt-image-2.5\/flare\/edit down/,
    "when both fail the caller sees the last error"
  );
  assert.deepEqual([...calls], [NANO_BANANA_3_MODEL, GPT_IMAGE_MODEL]);

  // --- Car-lock mask: black = locked car, white = editable background ---
  const W = 200;
  const H = 100;
  const rgba = Buffer.alloc(W * H * 4);
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const i = (y * W + x) * 4;
      const inCar = x >= 50 && x < 150 && y >= 25 && y < 75;
      rgba[i] = 200;
      rgba[i + 1] = 0;
      rgba[i + 2] = 0;
      rgba[i + 3] = inCar ? 255 : 0;
    }
  }
  const cutout = await sharp(rgba, { raw: { width: W, height: H, channels: 4 } }).png().toBuffer();
  const built = await buildCarLockMask(cutout, { width: W, height: H });
  assert.equal(built.kind, "ready");
  if (built.kind !== "ready") return;
  const meta = await sharp(built.png).metadata();
  assert.equal(meta.format, "png");
  assert.deepEqual([meta.width, meta.height], [W, H], "mask matches the working image exactly");
  const px = await sharp(built.png).greyscale().raw().toBuffer();
  const at = (x: number, y: number) => px[y * W + x];
  assert.equal(at(100, 50), 0, "car centre is locked");
  assert.equal(at(5, 5), 255, "far background is editable");
  assert.equal(at(30, 50), 255, "background well outside the car is editable");
  assert.equal(at(48, 50), 0, "the mask grows past the cutout edge so fringe pixels stay locked");
  assert.equal(at(100, 12), 255, "background above the car is editable");
  assert.equal(at(100, 21), 0, "and the margin applies on every side");
  assert.ok(built.carCoverage > 0.25 && built.carCoverage < 0.4, "coverage " + built.carCoverage);
  assert.ok(carLockGrowPx({ width: 2560, height: 1712 }) > carLockGrowPx({ width: 1200, height: 900 }), "growth scales with resolution");
  assert.equal(carLockGrowPx({ width: 1200, height: 900 }), 4);

  // A cutout at another size is resampled to the working image size.
  const small = await sharp(cutout).resize(100, 50).png().toBuffer();
  const resized = await buildCarLockMask(small, { width: W, height: H });
  assert.equal(resized.kind, "ready");
  if (resized.kind === "ready") assert.deepEqual([(await sharp(resized.png).metadata()).width, (await sharp(resized.png).metadata()).height], [W, H]);

  // Bria found nothing, or kept everything: both mean the mask cannot be trusted.
  const empty = await sharp({ create: { width: W, height: H, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } }).png().toBuffer();
  assert.deepEqual(await buildCarLockMask(empty, { width: W, height: H }), { kind: "failed", reason: "empty_cutout" });
  const opaque = await sharp({ create: { width: W, height: H, channels: 3, background: { r: 9, g: 9, b: 9 } } }).jpeg().toBuffer();
  assert.deepEqual(await buildCarLockMask(opaque, { width: W, height: H }), { kind: "failed", reason: "full_frame_cutout" });
  assert.deepEqual(await buildCarLockMask(Buffer.from("not an image"), { width: W, height: H }), { kind: "failed", reason: "unreadable_cutout" });

  console.log("ok: enhance model routing and car-lock mask");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
