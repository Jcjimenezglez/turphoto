/**
 * Enhance model routing: gpt-image-2.6 Flare by default, gpt-image-2.5 Flare as the one-value
 * rollback and the fallback when 2.6 rejects a submit.
 */
import assert from "node:assert/strict";
import {
  DEFAULT_REASONING_EFFORT,
  GPT_IMAGE_2_5_MODEL,
  GPT_IMAGE_2_6_MODEL,
  buildGptImageEditInput,
  parseEnhanceModelId,
  resolveConfiguredEnhanceModel,
  resolveReasoningEffort,
  submitWithFallback,
} from "../lib/enhance-models";
import { buildPresetEnhanceImageUrls } from "../lib/preset-enhance-plan";

async function main() {
  // --- Which model is configured ---
  assert.equal(GPT_IMAGE_2_6_MODEL, "openai/gpt-image-2.6/flare/edit");
  assert.equal(GPT_IMAGE_2_5_MODEL, "openai/gpt-image-2.5/flare/edit");
  assert.equal(resolveConfiguredEnhanceModel(undefined).model, GPT_IMAGE_2_6_MODEL, "default is 2.6 Flare");
  assert.equal(resolveConfiguredEnhanceModel("  ").model, GPT_IMAGE_2_6_MODEL);
  assert.equal(resolveConfiguredEnhanceModel("gpt-image-2.5").model, GPT_IMAGE_2_5_MODEL, "one env value rolls back");
  assert.equal(resolveConfiguredEnhanceModel(" GPT-Image-2.5 ").model, GPT_IMAGE_2_5_MODEL);
  assert.equal(resolveConfiguredEnhanceModel(GPT_IMAGE_2_5_MODEL).model, GPT_IMAGE_2_5_MODEL, "full fal ids work too");
  assert.equal(resolveConfiguredEnhanceModel("gpt-image-2.6").model, GPT_IMAGE_2_6_MODEL);
  const typo = resolveConfiguredEnhanceModel("gpt-image-2.55");
  assert.equal(typo.model, GPT_IMAGE_2_6_MODEL, "an unknown value never picks a random model");
  assert.equal(typo.invalid, "gpt-image-2.55", "and the caller can warn about it");
  assert.equal(parseEnhanceModelId(GPT_IMAGE_2_5_MODEL), GPT_IMAGE_2_5_MODEL, "a job saved on 2.5 still polls 2.5");
  assert.equal(parseEnhanceModelId("openai/something-else"), null);
  assert.equal(parseEnhanceModelId(42), null);

  // --- reasoning_effort ---
  assert.equal(resolveReasoningEffort(undefined).effort, DEFAULT_REASONING_EFFORT);
  assert.equal(resolveReasoningEffort("low").effort, "low");
  assert.equal(resolveReasoningEffort(" High ").effort, "high");
  const badEffort = resolveReasoningEffort("extreme");
  assert.equal(badEffort.effort, DEFAULT_REASONING_EFFORT);
  assert.equal(badEffort.invalid, "extreme");

  // --- Request bodies ---
  const urls = buildPresetEnhanceImageUrls("https://fal.media/own.png", ["https://fal.media/preview.jpg"]);
  const common = { imageUrls: urls, prompt: "p", imageSize: { width: 1200, height: 896 }, quality: "high" as const, outputFormat: "png" as const };
  const v26 = buildGptImageEditInput({ ...common, model: GPT_IMAGE_2_6_MODEL, reasoningEffort: "low" });
  assert.deepEqual(v26, {
    image_urls: ["https://fal.media/own.png", "https://fal.media/preview.jpg"],
    prompt: "p",
    num_images: 1,
    image_size: { width: 1200, height: 896 },
    quality: "high",
    output_format: "png",
    reasoning_effort: "low",
  });
  const v25 = buildGptImageEditInput({ ...common, model: GPT_IMAGE_2_5_MODEL, reasoningEffort: "low" });
  assert.ok(!("reasoning_effort" in v25), "2.5 has no reasoning_effort, so the field never reaches it");
  assert.deepEqual(Object.keys(v25).sort(), ["image_size", "image_urls", "num_images", "output_format", "prompt", "quality"]);
  assert.ok(!("mask_url" in v26), "no mask in this change");

  // --- Fallback when the provider rejects the submit ---
  const calls: string[] = [];
  const ok = await submitWithFallback(GPT_IMAGE_2_6_MODEL, async (model) => {
    calls.push(model);
    return { requestId: "r1" };
  });
  assert.deepEqual([...calls], [GPT_IMAGE_2_6_MODEL]);
  assert.equal(ok.model, GPT_IMAGE_2_6_MODEL);
  assert.equal(ok.fallbackReason, null);
  calls.length = 0;
  const fell = await submitWithFallback(GPT_IMAGE_2_6_MODEL, async (model) => {
    calls.push(model);
    if (model === GPT_IMAGE_2_6_MODEL) throw new Error("422 unprocessable");
    return { requestId: "r2" };
  });
  assert.deepEqual([...calls], [GPT_IMAGE_2_6_MODEL, GPT_IMAGE_2_5_MODEL]);
  assert.equal(fell.model, GPT_IMAGE_2_5_MODEL, "the job records the model that really took it");
  assert.equal(fell.fallbackReason, "gpt_image_2_6_submit_failed");
  await assert.rejects(
    submitWithFallback(GPT_IMAGE_2_5_MODEL, async () => {
      throw new Error("down");
    }),
    /down/,
    "2.5 has nothing to fall back to"
  );
  calls.length = 0;
  await assert.rejects(
    submitWithFallback(GPT_IMAGE_2_6_MODEL, async (model) => {
      calls.push(model);
      throw new Error(model + " down");
    }),
    /gpt-image-2.5\/flare\/edit down/,
    "when both fail the caller sees the last error"
  );
  assert.deepEqual([...calls], [GPT_IMAGE_2_6_MODEL, GPT_IMAGE_2_5_MODEL]);

  console.log("ok: enhance model routing");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
