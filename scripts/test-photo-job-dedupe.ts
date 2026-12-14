/**
 * Duplicate-generation guard: an automatic re-enqueue must never regenerate (and charge) a photo
 * that already finished with the same upload, location, lighting, and edit source.
 */
import assert from "node:assert/strict";
import { isSameFinishedPhotoJob } from "../lib/photo-job-dedupe";

const done = {
  original_url: "https://v3b.fal.media/files/b/0ab63096/front.jpg",
  background: "wynwood",
  lighting: "daytime",
  input_meta: { width: 2496, height: 1408 },
};

// Same slot re-sent by the client (stale queued state, watchdog, page reload): skip.
assert.equal(
  isSameFinishedPhotoJob(done, {
    originalUrl: "https://v3b.fal.media/files/b/0ab63096/front.jpg?token=refreshed",
    background: "wynwood",
    lighting: "daytime",
    inputMeta: { width: 2496, height: 1408 },
  }),
  true
);
// Location or lighting changed: this is a new edit, run it.
assert.equal(isSameFinishedPhotoJob(done, { originalUrl: done.original_url, background: "brickell", lighting: "daytime" }), false);
assert.equal(isSameFinishedPhotoJob(done, { originalUrl: done.original_url, background: "wynwood", lighting: "sunset" }), false);
// Different upload in the slot: run it.
assert.equal(isSameFinishedPhotoJob(done, { originalUrl: "https://v3b.fal.media/files/b/0ab63096/rear.jpg", background: "wynwood", lighting: "daytime" }), false);
// Different edit source: run it.
assert.equal(
  isSameFinishedPhotoJob(done, {
    originalUrl: done.original_url,
    background: "wynwood",
    lighting: "daytime",
    inputMeta: { sourceImageUrl: "https://v3b.fal.media/files/b/x/other.png" },
  }),
  false
);
// Case / whitespace in settings do not create a second generation.
assert.equal(isSameFinishedPhotoJob(done, { originalUrl: done.original_url, background: " Wynwood ", lighting: "DAYTIME" }), true);

console.log("ok: photo job dedupe");
