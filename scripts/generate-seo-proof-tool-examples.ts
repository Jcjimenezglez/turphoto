/**
 * Generate HQ seo-proof assets for tool marketing pages.
 *
 * Variants: before, after (scene), studio-white, studio-black, enhanced,
 * brightened, beautified, blur-bg.
 *
 * Usage:
 *   npx tsx --env-file=.env.local scripts/generate-seo-proof-tool-examples.ts
 *   npx tsx --env-file=.env.local scripts/generate-seo-proof-tool-examples.ts --variant enhance
 *   npx tsx --env-file=.env.local scripts/generate-seo-proof-tool-examples.ts --car silverado --variant brighten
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

type VariantKey =
  | "studioWhite"
  | "studioBlack"
  | "enhance"
  | "brighten"
  | "beautify"
  | "blur";

type SourceSpec =
  | { kind: "file"; path: string; label: string }
  | { kind: "compareHalf"; path: string; side: "left" | "right"; label: string };

const SOURCES: Record<CarKey, SourceSpec> = {
  cybertruck: {
    kind: "file",
    path: "public/locations/rickenbacker-original.webp",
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

const SCENE_AFTERS: Record<CarKey, SourceSpec> = {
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

const CAR_LABEL: Record<CarKey, string> = {
  cybertruck: "stainless steel Tesla Cybertruck",
  silverado: "silver Chevrolet Silverado pickup truck",
  classic: "light blue classic convertible car",
  sedanMiami: "black Tesla Model Y",
};

const VARIANT_SUFFIX: Record<VariantKey, string> = {
  studioWhite: "studio-white",
  studioBlack: "studio-black",
  enhance: "enhanced",
  brighten: "brightened",
  beautify: "beautified",
  blur: "blur-bg",
};

const VARIANT_PROMPTS: Record<VariantKey, (label: string) => string> = {
  studioWhite: (label) =>
    `Remove the entire background behind this exact ${label}. Place the same real vehicle on a clean pure white photography studio background with a soft natural ground shadow under the tires. Keep the car identical: paint, wheels, glass, geometry. No new background scenery, no text. Professional e-commerce product photo style like PhotoRoom white studio.`,
  studioBlack: (label) =>
    `Remove the entire background behind this exact ${label}. Place the same real vehicle on a pure black photography studio background with subtle rim light and a soft ground shadow under the tires. Keep the car identical: paint, wheels, glass, geometry. Premium luxury listing hero style. No text.`,
  enhance: (label) =>
    `Enhance this exact ${label} listing photo while keeping the SAME background, SAME location, and SAME composition. Improve clarity, sharpness, exposure, and neutral white balance. Do not remove or replace the background. Do not change the vehicle. Realistic automotive photo enhancement only.`,
  brighten: (label) =>
    `Brighten this underexposed ${label} listing photo while keeping the SAME background and SAME location. Lift shadows on paint, glass, and wheels so the vehicle reads clearly at thumbnail size. Do not replace the background. Keep the car identical.`,
  beautify: (label) =>
    `Improve this ${label} listing photo for marketplace presentation: replace the weak original background with a clean professional listing scene, relight the vehicle believably, and improve clarity. Keep the exact same real car—paint, wheels, badges, geometry. Listing-ready automotive photo.`,
  blur: (label) =>
    `Keep this exact ${label} sharp and in focus. Apply a natural depth-of-field blur ONLY to the background (driveway, trees, lot). The vehicle must stay crisp. Do not replace the scene entirely—soft blur behind the car only.`,
};

function requireFalKey() {
  const key = process.env.FAL_KEY;
  if (!key) throw new Error("FAL_KEY missing — run with --env-file=.env.local");
  fal.config({ credentials: key });
}

function fileStem(key: CarKey): string {
  return key === "sedanMiami" ? "sedan-miami" : key;
}

function parseArgs() {
  const args = process.argv.slice(2);
  let car: CarKey | undefined;
  let variant: VariantKey | undefined;
  let skipBase = false;

  for (let i = 0; i < args.length; i++) {
    if (args[i] === "--car" && args[i + 1]) {
      car = args[++i] as CarKey;
    } else if (args[i] === "--variant" && args[i + 1]) {
      variant = args[++i] as VariantKey;
    } else if (args[i] === "--skip-base") {
      skipBase = true;
    } else if (!args[i]!.startsWith("--")) {
      car = args[i] as CarKey;
    }
  }

  return { car, variant, skipBase };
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

async function frameBeforeJpeg(beforeBuf: Buffer): Promise<Buffer> {
  return sharp(beforeBuf)
    .resize({
      width: TARGET_WIDTH,
      height: TARGET_HEIGHT,
      fit: "cover",
      position: "centre",
    })
    .jpeg({ quality: 95 })
    .toBuffer();
}

async function generateVariant(
  beforeBuf: Buffer,
  variant: VariantKey,
  label: string
): Promise<Buffer> {
  const framed = await frameBeforeJpeg(beforeBuf);
  const uploaded = await fal.storage.upload(
    new Blob([new Uint8Array(framed)], { type: "image/jpeg" })
  );

  const result = await fal.subscribe("openai/gpt-image-2.5/flare/edit", {
    input: {
      image_urls: [uploaded],
      prompt: VARIANT_PROMPTS[variant](label),
      num_images: 1,
      image_size: "landscape_16_9",
      quality: "high",
      output_format: "png",
    },
    logs: false,
  });

  const data = result.data as { images?: Array<{ url?: string }>; image?: { url?: string } };
  const url = data.images?.[0]?.url ?? data.image?.url;
  if (!url) throw new Error(`gpt-image-2.5 flare returned no image URL for ${variant}`);

  const res = await fetch(url);
  if (!res.ok) throw new Error(`Failed to download ${variant} result: ${res.status}`);
  return Buffer.from(await res.arrayBuffer());
}

async function writeBaseAssets(key: CarKey, beforeBuf: Buffer) {
  const stem = fileStem(key);
  const beforeOut = path.join(OUT_DIR, `${stem}-before.webp`);
  await toLandscapeHqWebp(beforeBuf, beforeOut);
  console.log(`  wrote ${path.relative(ROOT, beforeOut)}`);

  const sceneBuf = await loadSource(SCENE_AFTERS[key]);
  const afterOut = path.join(OUT_DIR, `${stem}-after.webp`);
  await toLandscapeHqWebp(sceneBuf, afterOut);
  console.log(`  wrote ${path.relative(ROOT, afterOut)}`);
}

async function processVariant(key: CarKey, variant: VariantKey, beforeBuf: Buffer) {
  const stem = fileStem(key);
  const outPath = path.join(OUT_DIR, `${stem}-${VARIANT_SUFFIX[variant]}.webp`);
  console.log(`  gpt-image-2.5 flare → ${variant}…`);
  const result = await generateVariant(beforeBuf, variant, CAR_LABEL[key]);
  await toLandscapeHqWebp(result, outPath);
  console.log(`  wrote ${path.relative(ROOT, outPath)}`);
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

const ALL_VARIANTS: VariantKey[] = [
  "studioWhite",
  "studioBlack",
  "enhance",
  "brighten",
  "beautify",
  "blur",
];

async function main() {
  requireFalKey();
  await mkdir(OUT_DIR, { recursive: true });

  const { car: onlyCar, variant: onlyVariant, skipBase } = parseArgs();
  const cars = (onlyCar ? [onlyCar] : (Object.keys(SOURCES) as CarKey[]));
  const variants = onlyVariant ? [onlyVariant] : ALL_VARIANTS;

  for (const key of cars) {
    const src = SOURCES[key];
    console.log(`\n→ ${key} (${src.label})`);
    const beforeBuf = await loadSource(src);

    if (!skipBase && !onlyVariant) {
      await writeBaseAssets(key, beforeBuf);
    }

    for (const variant of variants) {
      await processVariant(key, variant, beforeBuf);
    }
  }

  if (!onlyVariant) {
    for (const key of cars) {
      await writeSideBySide(key);
    }
  }

  await writeFile(path.join(OUT_DIR, ".generated-at"), new Date().toISOString() + "\n");
  console.log("\nDone.");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
