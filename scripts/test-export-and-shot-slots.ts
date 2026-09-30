#!/usr/bin/env tsx
import assert from "node:assert/strict";
import sharp from "sharp";
import { canResizeExportWithoutUpscale, renderExportImage } from "../lib/export-resize";
import { normalizePhotoAnalysis, type PhotoAnalysis } from "../lib/photo-analysis";
import { buildSessionReferenceContext, getSessionReferenceSlot } from "../lib/session-360-references";

function analysis(partial: Partial<PhotoAnalysis> & Pick<PhotoAnalysis, "photoType" | "shotType">): PhotoAnalysis {
  return normalizePhotoAnalysis({
    make: "Nissan",
    model: "altima",
    photoType: partial.photoType,
    shotType: partial.shotType,
    viewAngle: partial.viewAngle ?? (partial.photoType === "exterior" ? "rear" : "interior"),
    cropState: partial.cropState ?? "full_vehicle",
  });
}

const rear = analysis({ photoType: "exterior", shotType: "rear", viewAngle: "rear" });
const side = analysis({ photoType: "exterior", shotType: "driver_side", viewAngle: "side" });
const cabin = analysis({
  photoType: "interior",
  shotType: "view_from_front_door",
  viewAngle: "interior",
});

// Positional Turo id "fromfrontdoor" must not relabel a real rear/side frame.
assert.equal(getSessionReferenceSlot({ shotId: "fromfrontdoor", analysis: rear }), "rear");
assert.equal(getSessionReferenceSlot({ shotId: "backseats", analysis: side }), "driverside");
assert.equal(getSessionReferenceSlot({ shotId: "frontseats", analysis: cabin }), "fromfrontdoor");

// Exterior with no named angle still must not become a cabin slot.
const unnamedExterior = analysis({ photoType: "exterior", shotType: "unknown", viewAngle: "unknown" });
assert.equal(
  getSessionReferenceSlot({ shotId: "dashboardcloseup", analysis: unnamedExterior }),
  "other_exterior"
);

const context = buildSessionReferenceContext({
  currentPhotoUrl: "https://cdn.example/rear.jpg",
  currentShotId: "fromfrontdoor",
  currentAnalysis: rear,
  photos: [
    {
      url: "https://cdn.example/front.jpg",
      shotId: "front_3_4",
      analysis: analysis({ photoType: "exterior", shotType: "front_3_4", viewAngle: "front_three_quarter" }),
    },
    {
      url: "https://cdn.example/cabin.jpg",
      shotId: "fromfrontdoor",
      analysis: cabin,
    },
    {
      url: "https://cdn.example/rear.jpg",
      shotId: "fromfrontdoor",
      analysis: rear,
    },
  ],
});

assert.ok(context);
assert.equal(context.selectedReferences.some((ref) => ref.slot === "fromfrontdoor"), false);
assert.equal(context.selectedReferences.some((ref) => ref.referenceUrl.includes("cabin")), false);
assert.equal(context.selectedReferences.some((ref) => ref.slot === "front_3_4"), true);

const cabinContext = buildSessionReferenceContext({
  currentPhotoUrl: "https://cdn.example/cabin.jpg",
  currentShotId: "rear",
  currentAnalysis: cabin,
  photos: [
    {
      url: "https://cdn.example/front.jpg",
      shotId: "front",
      analysis: analysis({ photoType: "exterior", shotType: "front", viewAngle: "front" }),
    },
    {
      url: "https://cdn.example/seats.jpg",
      shotId: "rear",
      analysis: analysis({ photoType: "seats", shotType: "front_seats", viewAngle: "interior" }),
    },
    {
      url: "https://cdn.example/cabin.jpg",
      shotId: "rear",
      analysis: cabin,
    },
  ],
});
assert.ok(cabinContext);
assert.equal(cabinContext.selectedReferences.some((ref) => ref.referenceUrl.includes("front.jpg")), false);
assert.equal(cabinContext.selectedReferences.some((ref) => ref.slot === "frontseats"), true);

assert.equal(canResizeExportWithoutUpscale(2560, 1712, 5000, 3354), false);
assert.equal(canResizeExportWithoutUpscale(6000, 4000, 5000, 3354), true);
assert.equal(canResizeExportWithoutUpscale(2560, 1712, 1600, 1200), true);

async function main() {
const falSized = await sharp({
  create: { width: 2560, height: 1712, channels: 3, background: { r: 40, g: 80, b: 120 } },
})
  .jpeg()
  .toBuffer();

const turoDownload = await renderExportImage(falSized, {
  format: "jpeg",
  width: 5000,
  height: 3354,
  fit: "cover",
});
const turoMeta = await sharp(turoDownload).metadata();
assert.equal(turoMeta.width, 2560);
assert.equal(turoMeta.height, 1712);

const big = await sharp({
  create: { width: 6000, height: 4000, channels: 3, background: { r: 200, g: 20, b: 20 } },
})
  .jpeg()
  .toBuffer();
const downscaled = await renderExportImage(big, {
  format: "jpeg",
  width: 1600,
  height: 1200,
  fit: "cover",
});
const downMeta = await sharp(downscaled).metadata();
assert.equal(downMeta.width, 1600);
assert.equal(downMeta.height, 1200);

const legacyTuro = await renderExportImage(big, {
  format: "jpeg",
  fallbackWidth: 5000,
  fallbackHeight: 3354,
});
const legacyMeta = await sharp(legacyTuro).metadata();
assert.equal(legacyMeta.width, 5000);
assert.equal(legacyMeta.height, 3354);

console.log("export and shot-slot tests passed", {
  rearSlot: getSessionReferenceSlot({ shotId: "fromfrontdoor", analysis: rear }),
  turoDownload: { width: turoMeta.width, height: turoMeta.height },
  marketplace: { width: downMeta.width, height: downMeta.height },
});
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
