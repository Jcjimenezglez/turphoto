/**
 * Generate /home, /studio, and /lighting starter thumbnails.
 *
 * Each card uses a different car and brand. Studio colors must be generated
 * as real studio photos with contact shadows in the same color family as the
 * floor — never flood-fill a white cutout (that left gray halo shadows).
 *
 * Usage:
 *   npx tsx --env-file=.env.local scripts/generate-starter-previews.ts
 *   npx tsx --env-file=.env.local scripts/generate-starter-previews.ts --only lighting
 *   npx tsx --env-file=.env.local scripts/generate-starter-previews.ts --fallback-only
 */
import { copyFileSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fal } from "@fal-ai/client";
import sharp from "sharp";
import { STUDIO_PICKER_COLOR_SWATCHES } from "../lib/background-modes";

const ROOT = process.cwd();
const OUT_DIR = path.join(ROOT, "public/starters");
const SOURCE_KEEP_LIGHTING = path.join(ROOT, "public/locations/model-y-waterfront-original.webp");
const SOURCE_SAME_BACKGROUND = path.join(ROOT, "public/locations/chevy-silverado-improved.webp");
const SOURCE_WHITE_STUDIO = path.join(ROOT, "public/gallery/ju_front_3_4-26c39404-a86d-4387-b6bb-c7a50466b841.png");
const SOURCE_BLACK_STUDIO = path.join(ROOT, "public/locations/classic-street-improved.webp");
const TARGET_WIDTH = 1280;
const TARGET_HEIGHT = 960;
const WEBP_QUALITY = 86;
const GENERATION_TIMEOUT_MS = 120_000;

const LIGHTING_JOBS = [
  {
    id: "keep_same",
    file: "lighting-keep-same.webp",
    prompt:
      "Preserve the original lighting from the upload exactly. Only improve clarity, sharpness, and color consistency. Do not add new lighting direction or a color cast.",
  },
  {
    id: "dawn",
    file: "lighting-dawn-land-cruiser.webp",
    prompt:
      "Soft morning sunrise light with photographic white balance. Gentle sky warmth only; long soft shadows; avoid a heavy amber wash.",
  },
  {
    id: "daytime",
    file: "lighting-daytime-civic.webp",
    prompt:
      "Bright natural daylight with photographic white balance like a real outdoor phone photo. Clean natural contrast and realistic shadows that match a blue sky.",
  },
  {
    id: "sunset",
    file: "lighting-sunset-corvette.webp",
    prompt:
      "Natural late-afternoon sunset. Low sun with soft long shadows; peach, coral, and soft pink near the horizon. Warmth from directional sun, not a global orange filter.",
  },
  {
    id: "golden_hour",
    file: "lighting-golden-mclaren.webp",
    prompt:
      "Natural golden-hour directional sun. Warm highlights where light strikes surfaces; cooler shadows; sky shows a sunset gradient.",
  },
  {
    id: "night",
    file: "lighting-night-white-bmw.webp",
    prompt:
      "Night lighting, neutral and realistic, on a pearl-white car so the body stays readable against the dark scene. Headlights on. Do not use a black or dark-gray vehicle.",
  },
] as const;

function parseArgs() {
  const args = process.argv.slice(2);
  const only = args.includes("--only") ? args[args.indexOf("--only") + 1] : "all";
  return {
    only: only === "lighting" || only === "studio" || only === "cutout" ? only : "all",
    fallbackOnly: args.includes("--fallback-only"),
    force: args.includes("--force"),
  };
}

function outPath(file: string) {
  return path.join(OUT_DIR, file);
}

function shouldWrite(file: string, force: boolean) {
  return force || !existsSync(outPath(file));
}

function requireFalKey() {
  const key = process.env.FAL_KEY?.trim();
  if (!key) throw new Error("FAL_KEY missing");
  fal.config({ credentials: key });
}

async function withTimeout<T>(promise: Promise<T>, message: string) {
  let timer: NodeJS.Timeout | undefined;
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new Error(message)), GENERATION_TIMEOUT_MS);
  });
  try {
    return await Promise.race([promise, timeout]);
  } finally {
    if (timer) clearTimeout(timer);
  }
}

async function toCardWebp(input: Buffer | string, dest: string) {
  await sharp(input)
    .rotate()
    .resize({
      width: TARGET_WIDTH,
      height: TARGET_HEIGHT,
      fit: "cover",
      position: "centre",
    })
    .webp({ quality: WEBP_QUALITY, effort: 4 })
    .toFile(dest);
}

async function frameJpeg(inputPath: string) {
  return sharp(inputPath)
    .rotate()
    .resize({
      width: TARGET_WIDTH,
      height: TARGET_HEIGHT,
      fit: "cover",
      position: "centre",
    })
    .jpeg({ quality: 95 })
    .toBuffer();
}

function extractImageUrl(result: unknown) {
  if (!result || typeof result !== "object") return null;
  const record = result as {
    data?: { images?: Array<{ url?: string }>; image?: { url?: string } };
    images?: Array<{ url?: string }>;
    image?: { url?: string };
  };
  return (
    record.data?.images?.[0]?.url ??
    record.data?.image?.url ??
    record.images?.[0]?.url ??
    record.image?.url ??
    null
  );
}

async function falEdit(imagePath: string, prompt: string): Promise<Buffer> {
  const framed = await frameJpeg(imagePath);
  const uploaded = await fal.storage.upload(
    new Blob([new Uint8Array(framed)], { type: "image/jpeg" })
  );
  const result = await withTimeout(
    fal.subscribe("openai/gpt-image-2/edit", {
      input: {
        image_urls: [uploaded],
        prompt,
        num_images: 1,
        image_size: "landscape_4_3",
        quality: "high",
        output_format: "png",
      },
      logs: false,
    }),
    "fal.ai edit timed out"
  );
  const url = extractImageUrl(result);
  if (!url) throw new Error("fal.ai returned no image URL");
  const response = await fetch(url, { signal: AbortSignal.timeout(60_000) });
  if (!response.ok) throw new Error(`Download failed (${response.status})`);
  return Buffer.from(await response.arrayBuffer());
}

function parseHex(hex: string) {
  return {
    r: Number.parseInt(hex.slice(1, 3), 16),
    g: Number.parseInt(hex.slice(3, 5), 16),
    b: Number.parseInt(hex.slice(5, 7), 16),
  };
}

function isBackdropPixel(r: number, g: number, b: number) {
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  return lum >= 168 && max - min <= 42;
}

async function floodFillBackdrop(inputPath: string) {
  const { data, info } = await sharp(inputPath)
    .rotate()
    .resize({
      width: TARGET_WIDTH,
      height: TARGET_HEIGHT,
      fit: "cover",
      position: "centre",
    })
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const width = info.width ?? TARGET_WIDTH;
  const height = info.height ?? TARGET_HEIGHT;
  const pixels = new Uint8Array(data);
  const seen = new Uint8Array(width * height);
  const stack: number[] = [];

  const push = (x: number, y: number) => {
    if (x < 0 || y < 0 || x >= width || y >= height) return;
    const i = y * width + x;
    if (seen[i]) return;
    const o = i * 4;
    if (!isBackdropPixel(pixels[o]!, pixels[o + 1]!, pixels[o + 2]!)) return;
    seen[i] = 1;
    stack.push(i);
  };

  for (let x = 0; x < width; x += 1) {
    push(x, 0);
    push(x, height - 1);
  }
  for (let y = 0; y < height; y += 1) {
    push(0, y);
    push(width - 1, y);
  }

  while (stack.length) {
    const i = stack.pop()!;
    const x = i % width;
    const y = Math.floor(i / width);
    push(x - 1, y);
    push(x + 1, y);
    push(x, y - 1);
    push(x, y + 1);
  }

  return { pixels, seen, width, height };
}

async function recolorWhiteStudio(hex: string, dest: string) {
  const { r, g, b } = parseHex(hex);
  const { pixels, seen, width, height } = await floodFillBackdrop(SOURCE_WHITE_STUDIO);
  for (let i = 0; i < seen.length; i += 1) {
    if (!seen[i]) continue;
    const o = i * 4;
    const srcR = pixels[o]!;
    const srcG = pixels[o + 1]!;
    const srcB = pixels[o + 2]!;
    const lum = (0.2126 * srcR + 0.7152 * srcG + 0.0722 * srcB) / 255;
    const shade = 0.72 + lum * 0.28;
    pixels[o] = Math.round(r * shade);
    pixels[o + 1] = Math.round(g * shade);
    pixels[o + 2] = Math.round(b * shade);
    pixels[o + 3] = 255;
  }
  const png = await sharp(pixels, { raw: { width, height, channels: 4 } })
    .webp({ quality: WEBP_QUALITY, effort: 4 })
    .toBuffer();
  writeFileSync(dest, png);
}

async function writeCutoutCheckerboard(dest: string) {
  const { pixels, seen, width, height } = await floodFillBackdrop(SOURCE_WHITE_STUDIO);
  const cell = 28;
  const light = 245;
  const dark = 210;
  for (let i = 0; i < seen.length; i += 1) {
    if (!seen[i]) continue;
    const x = i % width;
    const y = Math.floor(i / width);
    const on = (Math.floor(x / cell) + Math.floor(y / cell)) % 2 === 0;
    const v = on ? light : dark;
    const o = i * 4;
    pixels[o] = v;
    pixels[o + 1] = v;
    pixels[o + 2] = v;
    pixels[o + 3] = 255;
  }
  const png = await sharp(pixels, { raw: { width, height, channels: 4 } })
    .webp({ quality: WEBP_QUALITY, effort: 4 })
    .toBuffer();
  writeFileSync(dest, png);
}

function lightingPrompt(carLabel: string, instruction: string) {
  return [
    `Keep this exact ${carLabel} unchanged: paint, wheels, glass, badges, body geometry, camera angle, and composition.`,
    instruction,
    "Photorealistic automotive listing photo. Realistic tire contact shadows that match the light. No text, no watermark, no extra cars or people.",
  ].join(" ");
}

function studioColorPrompt(carLabel: string, hex: string, label: string) {
  return [
    `Remove the entire background behind this exact ${carLabel}.`,
    `Place the same real vehicle on a clean seamless solid ${hex} (${label}) photography studio cyclorama.`,
    "CRITICAL: the car must sit on the floor with realistic tire contact shadows in a darker tint of the SAME studio color — not a gray or black oval, no halo, no cutout fringe.",
    "Paint and glass reflections must match the studio, not the original outdoor scene.",
    "Keep the car identical: paint, wheels, glass, geometry. Professional e-commerce product photo. No scenery, no text.",
  ].join(" ");
}

async function copyCard(src: string, dest: string) {
  if (src.endsWith(".webp") && dest.endsWith(".webp")) {
    await toCardWebp(src, dest);
    return;
  }
  copyFileSync(src, dest);
}

async function generateLighting(force: boolean, useFal: boolean) {
  if (shouldWrite("lighting-keep-same.webp", force)) {
    await copyCard(SOURCE_KEEP_LIGHTING, outPath("lighting-keep-same.webp"));
    console.log("  wrote lighting-keep-same.webp (Model Y original)");
  }
  for (const job of LIGHTING_JOBS) {
    if (job.id === "keep_same") continue;
    if (!shouldWrite(job.file, force)) {
      console.log(`  skip ${job.file}`);
      continue;
    }
    if (!useFal) {
      console.log(`  skip ${job.file} (no FAL_KEY; keeping committed unique-car preview)`);
      continue;
    }
    console.log(`  fal.ai lighting ${job.id}…`);
    const carLabel = job.id === "night" ? "pearl-white BMW 8 Series Gran Coupe" : "black Tesla Model Y";
    const buffer = await falEdit(SOURCE_KEEP_LIGHTING, lightingPrompt(carLabel, job.prompt));
    await toCardWebp(buffer, outPath(job.file));
    console.log(`  wrote ${job.file}`);
  }
}

const STUDIO_COLOR_SOURCES: Record<string, { file: string; label: string }> = {
  "Light gray": {
    file: "public/gallery/ju_front_3_4-d7cce60d-313d-4a1e-a2bd-06494d9d490d.png",
    label: "grey Mercedes-Benz G-Class",
  },
  Gray: {
    file: "public/gallery/ju_front_3_4-09196378-9198-4b77-b466-69b539dfe67e.png",
    label: "stainless Tesla Cybertruck",
  },
  Navy: {
    file: "public/gallery/ju_front_3_4-26c39404-a86d-4387-b6bb-c7a50466b841.png",
    label: "Ford Mustang GT",
  },
  Forest: {
    file: "public/locations/use-case-hummer-trees.webp",
    label: "bronze GMC Hummer EV",
  },
  Plum: {
    file: "public/gallery/ju_rear_3_4-00cbbdf9-81bd-4f25-afd1-13446bb3d47c.png",
    label: "cream Range Rover Sport",
  },
  Sand: {
    file: "public/locations/chevy-silverado-original.webp",
    label: "Jeep Wrangler Rubicon",
  },
};

async function generateStudio(force: boolean, useFal: boolean) {
  if (shouldWrite("studio-same-background.webp", force)) {
    await copyCard(SOURCE_SAME_BACKGROUND, outPath("studio-same-background.webp"));
    console.log("  wrote studio-same-background.webp");
  }
  if (shouldWrite("studio-white-porsche.webp", force) && useFal) {
    console.log("  fal.ai studio white…");
    const buffer = await falEdit(
      SOURCE_WHITE_STUDIO,
      studioColorPrompt("metallic grey Porsche 911 Cabriolet", "#FFFFFF", "White")
    );
    await toCardWebp(buffer, outPath("studio-white-porsche.webp"));
    console.log("  wrote studio-white-porsche.webp");
  } else if (shouldWrite("studio-white-porsche.webp", force)) {
    console.log("  skip studio-white-porsche.webp (no FAL_KEY; keeping committed Porsche preview)");
  }
  if (shouldWrite("studio-black-thunderbird.webp", force) && useFal) {
    console.log("  fal.ai studio black…");
    const buffer = await falEdit(
      SOURCE_BLACK_STUDIO,
      studioColorPrompt("light blue 1957 Ford Thunderbird", "#0A0A0A", "Black")
    );
    await toCardWebp(buffer, outPath("studio-black-thunderbird.webp"));
    console.log("  wrote studio-black-thunderbird.webp");
  } else if (shouldWrite("studio-black-thunderbird.webp", force)) {
    console.log("  skip studio-black-thunderbird.webp (no FAL_KEY; keeping committed Thunderbird preview)");
  }

  const STUDIO_COLOR_FILES: Record<string, string> = {
    "Light gray": "studio-light-gray-g-class.webp",
    Gray: "studio-gray-cybertruck.webp",
    Navy: "studio-navy-mustang.webp",
    Forest: "studio-forest-hummer.webp",
    Plum: "studio-plum-range-rover.webp",
    Sand: "studio-sand-jeep.webp",
  };

  for (const swatch of STUDIO_PICKER_COLOR_SWATCHES) {
    const file = STUDIO_COLOR_FILES[swatch.label] ?? `studio-${swatch.label.toLowerCase().replaceAll(" ", "-")}.webp`;
    if (!shouldWrite(file, force)) {
      console.log(`  skip ${file}`);
      continue;
    }
    const source = STUDIO_COLOR_SOURCES[swatch.label];
    if (useFal && source) {
      try {
        console.log(`  fal.ai studio ${swatch.label}…`);
        const buffer = await falEdit(
          path.join(ROOT, source.file),
          studioColorPrompt(source.label, swatch.hex, swatch.label)
        );
        await toCardWebp(buffer, outPath(file));
        console.log(`  wrote ${file}`);
        continue;
      } catch (error) {
        console.warn(`  fal.ai failed for ${swatch.label}; keeping committed file:`, error);
      }
    }
    console.log(`  skip ${file} (keep committed unique-car studio preview)`);
  }
}

async function generateCutout(force: boolean) {
  if (!shouldWrite("remove-background-bmw.webp", force)) {
    console.log("  skip remove-background-bmw.webp");
    return;
  }
  console.log("  skip remove-background-bmw.webp (keep committed BMW checkerboard preview)");
}

async function main() {
  const { only, fallbackOnly, force } = parseArgs();
  mkdirSync(OUT_DIR, { recursive: true });

  let useFal = false;
  if (!fallbackOnly) {
    try {
      requireFalKey();
      useFal = true;
      console.log("fal.ai: enabled");
    } catch {
      console.warn("FAL_KEY missing — keeping committed unique-car starter previews.");
    }
  } else {
    console.log("fallback-only: skipping fal.ai");
  }

  if (only === "all" || only === "studio") {
    console.log("\nStudio");
    await generateStudio(force, useFal);
  }
  if (only === "all" || only === "cutout") {
    console.log("\nRemove background");
    await generateCutout(force);
  }
  if (only === "all" || only === "lighting") {
    console.log("\nLighting");
    await generateLighting(force, useFal);
  }
  console.log("\nDone.");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
