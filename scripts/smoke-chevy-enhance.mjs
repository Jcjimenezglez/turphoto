import { readFileSync, writeFileSync } from "fs";
import { resolve } from "path";
import { fal } from "@fal-ai/client";
import sharp from "sharp";

const root = "/Users/julius/turphoto";
const envText = readFileSync(resolve(root, ".env.local"), "utf8");
const falKey = envText.match(/^FAL_KEY=(.+)$/m)?.[1]?.trim().replace(/^["']|["']$/g, "");
if (!falKey) throw new Error("FAL_KEY missing");
fal.config({ credentials: falKey });

const { resolveEnhanceImageSize } = await import(resolve(root, "lib/enhance-image-size.ts"));
const { buildInteriorGlassEditMaskPng } = await import(resolve(root, "lib/interior-glass-mask.ts"));

const originalUrl =
  "https://v3b.fal.media/files/b/0aa336d0/z3LVUl88sYlT0VQyDN9bd_jlRurwnAcvdjAHRlFtPTh_IMG_6145.jpeg";

const origRes = await fetch(originalUrl);
const origBuf = Buffer.from(await origRes.arrayBuffer());
const meta = await sharp(origBuf).rotate().metadata();
const source = { width: meta.width, height: meta.height };
const requested = resolveEnhanceImageSize(source.width, source.height);
console.log("source", source, "requested", requested);

// Pre-resize input to requested size so mask + image_urls[0] match (fal requirement)
const workingPng = await sharp(origBuf)
  .rotate()
  .resize(requested.width, requested.height, { fit: "fill" })
  .png()
  .toBuffer();
const workingUrl = await fal.storage.upload(new Blob([workingPng], { type: "image/png" }));
console.log("working uploaded", workingUrl, requested);

const analysis = {
  photoType: "interior",
  viewAngle: "interior",
  editStrategy: "INTERIOR_GLASS_ENV_SWAP",
  sceneAndEditability: { glassExposure: "large" },
};
const maskPng = await buildInteriorGlassEditMaskPng({
  width: requested.width,
  height: requested.height,
  analysis,
});
const maskUrl = await fal.storage.upload(new Blob([maskPng], { type: "image/png" }));
console.log("mask uploaded", maskUrl);

const prompt = `TASK: THROUGH-GLASS BACKGROUND ONLY.
Keep this EXACT interior from the upload — same seats, dash, wheel, console, trim, screens, materials, crop, and camera angle. Do NOT turn this into an exterior car photo.
Replace ONLY the real-world scenery visible through the vehicle's transparent side, rear, and windshield glass with Rickenbacker Causeway / Biscayne Bay waterfront, Miami.
Scene (through-glass only): Bay causeway, water, distant skyline, palms, bright Florida daylight.
If little glass is visible, do not invent windows or widen the frame — keep the cabin and only nudge ambient color / faint reflections.
Keep cabin lighting anchored to the upload; only adjust light coming through glass.
Do not paint scenery onto seats, plastics, or active screen UI.
Style: real unfiltered phone listing photo, not CGI.
No text, logos, watermarks, or people.`;

const result = await fal.subscribe("openai/gpt-image-2.5/flare/edit", {
  input: {
    image_urls: [workingUrl],
    prompt,
    num_images: 1,
    image_size: requested,
    quality: "high",
    output_format: "png",
    mask_url: maskUrl,
  },
  logs: true,
  onQueueUpdate: (u) => {
    if (u.status) console.log("status", u.status);
  },
});

const out = result?.data?.images?.[0] ?? result?.images?.[0];
if (!out?.url) {
  console.error(JSON.stringify(result).slice(0, 2000));
  throw new Error("no output");
}
console.log("output meta", { width: out.width, height: out.height, url: out.url });

const outRes = await fetch(out.url);
const outBuf = Buffer.from(await outRes.arrayBuffer());
const outMeta = await sharp(outBuf).metadata();
writeFileSync("/tmp/chevy-smoke-after.png", outBuf);
console.log("saved /tmp/chevy-smoke-after.png", outMeta.width, outMeta.height);

const longEdge = Math.max(outMeta.width ?? 0, outMeta.height ?? 0);
if (longEdge < 1920) {
  throw new Error(`FAIL long edge ${longEdge} < 1920`);
}
console.log("SMOKE_PASS longEdge=", longEdge);
