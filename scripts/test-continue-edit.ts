#!/usr/bin/env tsx
import assert from "node:assert/strict";
import {
  buildContinueEditInputs,
  defaultContinueEditSelection,
  listContinueEditPhotos,
  resolveNextEditImageUrl,
  type ContinueEditSourcePhoto,
} from "../lib/continue-edit";

const photo: ContinueEditSourcePhoto = {
  originalUrl: "https://cdn.example/original.jpg",
  enhancedUrl: "https://cdn.example/enhanced.jpg",
  shotId: "front_3_4",
  analysis: { make: "Tesla", model: "model_y" },
  manualIdentity: { make: "Tesla", model: "Model Y", year: 2023 },
  width: 4000,
  height: 3000,
};

const listed = listContinueEditPhotos([
  { url: photo.originalUrl, enhanced: photo.enhancedUrl, shotId: photo.shotId },
  { url: "https://cdn.example/no-result.jpg" },
  { url: "  ", enhanced: "https://cdn.example/skip.jpg" },
]);
assert.equal(listed.length, 1);
assert.equal(listed[0]?.enhancedUrl, photo.enhancedUrl);

const defaults = defaultContinueEditSelection();
assert.deepEqual(defaults, { includeOriginal: false, includeEnhanced: true });

const fromAfter = buildContinueEditInputs(photo, defaults);
assert.equal(fromAfter.length, 1);
assert.equal(fromAfter[0]?.from, "enhanced");
assert.equal(fromAfter[0]?.url, photo.enhancedUrl);

assert.equal(
  resolveNextEditImageUrl({ originalUrl: photo.originalUrl, enhancedUrl: photo.enhancedUrl }),
  photo.enhancedUrl
);
assert.equal(
  resolveNextEditImageUrl({ originalUrl: photo.originalUrl, enhancedUrl: "  " }),
  photo.originalUrl
);
assert.equal(resolveNextEditImageUrl({ originalUrl: photo.originalUrl }), photo.originalUrl);

const fromBefore = buildContinueEditInputs(photo, {
  includeOriginal: true,
  includeEnhanced: false,
});
assert.equal(fromBefore.length, 1);
assert.equal(fromBefore[0]?.from, "original");

const fromBoth = buildContinueEditInputs(photo, {
  includeOriginal: true,
  includeEnhanced: true,
});
assert.equal(fromBoth.length, 2);

const empty = buildContinueEditInputs(photo, {
  includeOriginal: false,
  includeEnhanced: false,
});
assert.equal(empty.length, 0);

const duplicateUrl = buildContinueEditInputs(
  { ...photo, enhancedUrl: photo.originalUrl },
  { includeOriginal: true, includeEnhanced: true }
);
assert.equal(duplicateUrl.length, 1);

console.log("ok - continue-edit selection helpers");
