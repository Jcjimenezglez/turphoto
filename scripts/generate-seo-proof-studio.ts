/**
 * Regenerate HQ seo-proof befores/scene-afters + white-studio afters.
 *
 * Befores/scene-afters: from location originals + directory-kit 2x splits.
 * Studio whites: openai/gpt-image-2.5/flare/edit (Shoturo enhance model) → white studio.
 *
 * Usage:
 *   npx tsx --env-file=.env.local scripts/generate-seo-proof-studio.ts
 *   npx tsx --env-file=.env.local scripts/generate-seo-proof-studio.ts silverado
 */
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { fal } from "@fal-ai/client";
import sharp from "sharp";

const ROOT = process.cwd();
const OUT_DIR = path.join(ROOT, "public/seo-proof");
const TARGET_WIDTH = 1600;
const TARGET_HEIGHT = 1000;
const WEBP_QUALITY = 90;

type CarKey = "cybertruck" | "silverado" | "classic" | "sedanMiami";

type SourceSpec =
  | { kind: "file"; path: string; label: string }
  | { kind: "compareHalf"; path: string; side: "left" | "right"; label: string };

const SOURCES: Record<CarKey, SourceSpec> = {
  cybertruck: {
    kind: "compareHalf",
    path: "public/directory-kit/ph-compare-cybertruck-2x.jpg",
    side: "left",
    label: "Cybertruck",
  },
  silverado: {
    kind: "file",
    path: "public/locations/chevy-silverado-original.webp",
    label: "Silverado",
  },
  classic: {
    kind: "file",
    path: "public/locations/classic-street-original.webp",
    label: "classic car",
  },
  sedanMiami: {
    kind: "file",
    path: "public/locations/model-y-waterfront-original.webp",
    label: "Model Y",
  },
};

const SCENE_AFTERS: Partial<Record<CarKey, SourceSpec>> = {
  cybertruck: {
    kind: "compareHalf",
    path: "public/directory-kit/ph-compare-cybertruck-2x.jpg",
    side: "right",
    label: "Cybertruck after",
  },
  silverado: {
    kind: "file",
    path: "public/locations/chevy-silverado-improved.webp",
    label: "Silverado after",
  },
  classic: {
    kind: "file",
    path: "public/locations/classic-street-improved.webp",
    label: "classic after",
  },
  sedanMiami: {
    kind: "file",
    path: "public/locations/model-y-waterfront-improved.webp",
    label: "Model Y after",
  },
};

const STUDIO_LABEL: Record<CarKey, string> = {
  cybertruck: "stainless steel Tesla Cybertruck",
  silverado: "silver Chevrolet Silverado pickup truck",
  classic: "light blue classic convertible car",
  sedanMiami: "black Tesla Model Y",
};

function requireFalKey() {
  const key = process.env.FAL_KEY;
  if (!key) throw new Error("FAL_KEY missing — run with --env-file=.env.local");
  fal.config({ credentials: key });
}

function fileStem(key: CarKey): string {
  return key === "sedanMiami" ? "sedan-miami" : key;
}

async function loadSource(spec: SourceSpec): Promise<Buffer> {
  const abs = path.join(ROOT, spec.path);
  if (spec.kind === "file") {
    return sharp(abs).rotate().toBuffer();
  }

  const meta = await sharp(abs).metadata();
  const width = meta.width ?? 0;
  const height = meta.height ?? 0;
  const half = Math.floor(width / 2);
  const topCrop = Math.round(height * 0.08);
  const left = spec.side === "left" ? 0 : half;
  const extractW = spec.side === "left" ? half : width - half;

  return sharp(abs)
    .extract({ left, top: topCrop, width: extractW, height: height - topCrop })
    .toBuffer();
}

async function toLandscapeHqWebp(input: Buffer, outPath: string) {
  await sharp(input)
    .resize({
      width: TARGET_WIDTH,
      height: TARGET_HEIGHT,
      fit: "cover",
      position: "centre",
    })
    .webp({ quality: WEBP_QUALITY, effort: 5 })
    .toFile(outPath);
}

async function generateWhiteStudio(beforeBuf: Buffer, label: string): Promise<Buffer> {
  const framed = await sharp(beforeBuf)
    .resize({
      width: TARGET_WIDTH,
      height: TARGET_HEIGHT,
      fit: "cover",
      position: "centre",
    })
    .jpeg({ quality: 95 })
    .toBuffer();

  const uploaded = await fal.storage.upload(
    new Blob([new Uint8Array(framed)], { type: "image/jpeg" })
  );

  const result = await fal.subscribe("openai/gpt-image-2.5/flare/edit", {
    input: {
      image_urls: [uploaded],
      prompt: `Remove the entire background behind this exact ${label}. Place the same real vehicle on a clean pure white photography studio background with a soft natural ground shadow under the tires. Keep the car identical: paint, wheels, glass, geometry. No new background scenery, no text. Professional e-commerce product photo style like PhotoRoom white studio.`,
      num_images: 1,
      image_size: "landscape_16_9",
      quality: "high",
      output_format: "png",
    },
    logs: false,
  });

  const data = result.data as { images?: Array<{ url?: string }>; image?: { url?: string } };
  const url = data.images?.[0]?.url ?? data.image?.url;
  if (!url) throw new Error("gpt-image-2.5 flare returned no image URL");

  const res = await fetch(url);
  if (!res.ok) throw new Error(`Failed to download studio result: ${res.status}`);
  return Buffer.from(await res.arrayBuffer());
}

async function processCar(key: CarKey) {
  const src = SOURCES[key];
  console.log(`\n→ ${key} (${src.label})`);

  const beforeBuf = await loadSource(src);
  const beforeOut = path.join(OUT_DIR, `${fileStem(key)}-before.webp`);
  await toLandscapeHqWebp(beforeBuf, beforeOut);
  console.log(`  wrote ${path.relative(ROOT, beforeOut)}`);

  const sceneSpec = SCENE_AFTERS[key];
  if (sceneSpec) {
    const afterBuf = await loadSource(sceneSpec);
    const afterOut = path.join(OUT_DIR, `${fileStem(key)}-after.webp`);
    await toLandscapeHqWebp(afterBuf, afterOut);
    console.log(`  wrote ${path.relative(ROOT, afterOut)}`);
  }

  console.log("  gpt-image-2.5 flare → white studio…");
  const studio = await generateWhiteStudio(beforeBuf, STUDIO_LABEL[key]);
  const studioOut = path.join(OUT_DIR, `${fileStem(key)}-studio-white.webp`);
  await toLandscapeHqWebp(studio, studioOut);
  console.log(`  wrote ${path.relative(ROOT, studioOut)}`);
}

async function writeSideBySide(key: CarKey) {
  const stem = fileStem(key);
  const before = path.join(OUT_DIR, `${stem}-before.webp`);
  const after = path.join(OUT_DIR, `${stem}-after.webp`);
  const side = path.join(OUT_DIR, `${stem}-side-by-side.webp`);
  const left = await sharp(before).resize({ height: TARGET_HEIGHT }).toBuffer();
  const right = await sharp(after).resize({ height: TARGET_HEIGHT }).toBuffer();
  const lw = (await sharp(left).metadata()).width ?? TARGET_WIDTH;
  const rw = (await sharp(right).metadata()).width ?? TARGET_WIDTH;
  await sharp({
    create: { width: lw + rw, height: TARGET_HEIGHT, channels: 3, background: "#ffffff" },
  })
    .composite([
      { input: left, left: 0, top: 0 },
      { input: right, left: lw, top: 0 },
    ])
    .webp({ quality: WEBP_QUALITY })
    .toFile(side);
  console.log(`  wrote ${path.relative(ROOT, side)}`);
}

async function main() {
  requireFalKey();
  await mkdir(OUT_DIR, { recursive: true });

  const only = process.argv[2] as CarKey | undefined;
  const keys = (only ? [only] : (Object.keys(SOURCES) as CarKey[]));

  for (const key of keys) {
    await processCar(key);
  }
  for (const key of keys) {
    await writeSideBySide(key);
  }

  await writeFile(path.join(OUT_DIR, ".generated-at"), new Date().toISOString() + "\n");
  console.log("\nDone.");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
