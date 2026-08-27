#!/usr/bin/env tsx
import assert from "node:assert/strict";
import {
  HOME_CANVAS_PRESET_IDS,
  PRIMARY_HOME_CANVAS_PRESET_IDS,
  RESIZE_PRESETS,
  formatResizePresetDimensions,
  getHomeCanvasPresets,
  getHomeCanvasTileLabel,
  getResizePreset,
  parseHomeCanvasPresetId,
} from "../lib/resize-presets";
import { resolveEnhanceWorkingCopy } from "../lib/enhance-image-size";

const ids = RESIZE_PRESETS.map((preset) => preset.id);
assert.deepEqual(ids, ["original", "turo", "marketplace", "square", "instagram"]);

assert.equal(getResizePreset("turo").width, 5000);
assert.equal(getResizePreset("turo").height, 3354);
assert.equal(getResizePreset("marketplace").width, 1600);
assert.equal(getResizePreset("marketplace").height, 1200);

assert.deepEqual([...HOME_CANVAS_PRESET_IDS], ["turo", "marketplace", "square", "instagram"]);
assert.deepEqual(PRIMARY_HOME_CANVAS_PRESET_IDS, ["turo", "marketplace"]);
assert.equal(parseHomeCanvasPresetId("Turo"), "turo");
assert.equal(parseHomeCanvasPresetId("etsy"), null);
assert.equal(parseHomeCanvasPresetId("shopify"), null);

const home = getHomeCanvasPresets();
assert.deepEqual(
  home.map((preset) => preset.id),
  ["turo", "marketplace", "square", "instagram"]
);
assert.equal(getHomeCanvasTileLabel(getResizePreset("turo")), "Turo");
assert.equal(getHomeCanvasTileLabel(getResizePreset("marketplace")), "Marketplace");
assert.equal(formatResizePresetDimensions(getResizePreset("turo")), "5000×3354");

const skipped = resolveEnhanceWorkingCopy(4032, 3024, null);
assert.equal(skipped.fit, "fill");
assert.equal(skipped.size.width, 2560);
assert.equal(skipped.size.height, 1920);

const turo = resolveEnhanceWorkingCopy(4032, 3024, "turo");
assert.equal(turo.fit, "cover");
assert.equal(turo.size.width % 16, 0);
assert.equal(turo.size.height % 16, 0);
assert.ok(Math.max(turo.size.width, turo.size.height) <= 2560);
assert.ok(Math.abs(turo.size.width / turo.size.height - 5000 / 3354) < 0.02);

const marketplace = resolveEnhanceWorkingCopy(4032, 3024, "marketplace");
assert.equal(marketplace.fit, "cover");
assert.equal(marketplace.size.width, 1600);
assert.equal(marketplace.size.height, 1200);

const original = resolveEnhanceWorkingCopy(4032, 3024, "original");
assert.equal(original.fit, "fill");
assert.deepEqual(original.size, skipped.size);

console.log("resize-presets tests passed", { turo: turo.size, marketplace: marketplace.size });
