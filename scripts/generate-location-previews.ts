/**
 * Generate location picker preview images with fal openai/gpt-image-2.5/flare (text-to-image).
 * Targets picker entries (TURO_BACKGROUND_OPTIONS) that lack their own generated preview.
 *
 * Usage:
 *   npx tsx scripts/generate-location-previews.ts
 *   npx tsx scripts/generate-location-previews.ts --spots-only
 *   npx tsx scripts/generate-location-previews.ts --limit 3
 *   npx tsx scripts/generate-location-previews.ts --id montreal_old_montreal
 *   npx tsx scripts/generate-location-previews.ts --city toronto
 *   npx tsx scripts/generate-location-previews.ts --dry-run
 */

import { mkdirSync, writeFileSync, existsSync } from "node:fs";
import { resolve, join } from "node:path";
import dotenv from "dotenv";
import { fal } from "@fal-ai/client";
import sharp from "sharp";
import { TURO_BACKGROUND_OPTIONS } from "../lib/create-options";
import {
  LOCATION_CATALOG_BY_ID,
  hasNativeLocationPreview,
  type LocationCatalogEntry,
} from "../lib/location-catalog";
import {
  LOCATION_PREVIEW_MANIFEST,
  type LocationPreviewEntry,
} from "../lib/location-preview-manifest";

dotenv.config({ path: ".env.local" });
dotenv.config();

const PREVIEW_MODEL = "openai/gpt-image-2.5/flare/text-to-image" as const;
const PREVIEW_IMAGE_SIZE = "landscape_4_3" as const;
const PREVIEW_QUALITY = "medium" as const;
const PREVIEW_OUTPUT_WIDTH = 1024;
const PREVIEW_WEBP_QUALITY = 82;
const GENERATION_TIMEOUT_MS = 120_000;
const PREVIEWS_DIR = resolve(process.cwd(), "public/locations/previews");
const MANIFEST_PATH = resolve(process.cwd(), "lib/location-preview-manifest.ts");

type CliOptions = {
  dryRun: boolean;
  limit: number | null;
  ids: Set<string> | null;
  citySlug: string | null;
  skipExisting: boolean;
  spotsOnly: boolean;
};

function parseArgs(): CliOptions {
  const args = process.argv.slice(2);
  let dryRun = false;
  let limit: number | null = null;
  let skipExisting = true;
  let spotsOnly = false;
  let citySlug: string | null = null;
  const ids = new Set<string>();

  for (let i = 0; i < args.length; i += 1) {
    const arg = args[i];
    if (arg === "--dry-run") dryRun = true;
    else if (arg === "--force") skipExisting = false;
    else if (arg === "--spots-only") spotsOnly = true;
    else if (arg === "--limit") {
      limit = Number.parseInt(args[++i] ?? "", 10);
      if (!Number.isFinite(limit) || limit < 1) throw new Error("Invalid --limit value");
    } else if (arg === "--city") {
      const city = args[++i];
      if (!city) throw new Error("--city requires a city slug");
      citySlug = city;
    } else if (arg === "--id") {
      const id = args[++i];
      if (!id) throw new Error("--id requires a catalog entry id");
      ids.add(id);
    }
  }

  return {
    dryRun,
    limit,
    ids: ids.size > 0 ? ids : null,
    citySlug,
    skipExisting,
    spotsOnly,
  };
}

function getPickerEntryIds() {
  return TURO_BACKGROUND_OPTIONS.map((option) => option.id).filter(
    (id) => id !== "none" && id !== "studio"
  );
}

function buildPreviewPrompt(entry: LocationCatalogEntry) {
  const locationLine = entry.prompt?.trim() || `${entry.label} in ${entry.cityName}, ${entry.stateName}`;
  return [
    "Professional automotive listing photography backdrop.",
    "Empty scene with no vehicles, no people, no pedestrians, no traffic, and no readable license plates.",
    "Wide landscape composition with open dry pavement, driveway, or clean roadway in the foreground where a car could be parked.",
    locationLine,
    "Realistic local architecture, vegetation, and lighting that clearly matches this specific place.",
    "Photorealistic, sharp, clean, believable environment for a vehicle listing photo.",
  ].join(" ");
}

function previewPublicPath(entryId: string) {
  return `/locations/previews/${entryId}.webp`;
}

function previewFilePath(entryId: string) {
  return join(PREVIEWS_DIR, `${entryId}.webp`);
}

function extractGeneratedImageUrl(result: unknown) {
  if (!result || typeof result !== "object") return null;
  const record = result as Record<string, unknown>;
  const images = (record.data as { images?: { url?: string }[] } | undefined)?.images;
  const directImages = record.images as Array<{ url?: string }> | undefined;
  const url = images?.[0]?.url ?? directImages?.[0]?.url;
  return typeof url === "string" && url.trim() ? url : null;
}

async function withTimeout<T>(promise: Promise<T>, timeoutMs: number, message: string) {
  let timer: NodeJS.Timeout | undefined;
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new Error(message)), timeoutMs);
  });
  try {
    return await Promise.race([promise, timeout]);
  } finally {
    if (timer) clearTimeout(timer);
  }
}

async function downloadAndOptimize(url: string, outputPath: string) {
  const response = await fetch(url, { signal: AbortSignal.timeout(60_000) });
  if (!response.ok) {
    throw new Error(`Failed to download generated image (${response.status})`);
  }
  const buffer = Buffer.from(await response.arrayBuffer());
  const optimized = await sharp(buffer)
    .rotate()
    .resize({
      width: PREVIEW_OUTPUT_WIDTH,
      withoutEnlargement: true,
      fit: "inside",
    })
    .webp({ quality: PREVIEW_WEBP_QUALITY, effort: 4 })
    .toBuffer();
  writeFileSync(outputPath, optimized);
}

function serializeManifest(manifest: Record<string, LocationPreviewEntry>) {
  const lines = Object.entries(manifest)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([id, value]) => {
      const placeholderFrom = value.placeholderFrom
        ? `,\n    placeholderFrom: "${value.placeholderFrom}"`
        : "";
      return `  ${JSON.stringify(id)}: {\n    previewImage: ${JSON.stringify(value.previewImage)},\n    source: "${value.source}"${placeholderFrom},\n  }`;
    });

  return `/**
 * Placeholder and generated preview thumbnails for location picker entries.
 * Native Miami overrides in LOCATION_HIERARCHY_OVERRIDES take precedence at merge time.
 * Regenerate placeholders with: npx tsx scripts/assign-location-preview-placeholders.ts
 * Generate images with: npx tsx scripts/generate-location-previews.ts
 */

export type LocationPreviewEntry = {
  previewImage: string;
  source: "native" | "placeholder" | "generated";
  placeholderFrom?: string;
};

/** Catalog entry id → preview thumbnail metadata. */
export const LOCATION_PREVIEW_MANIFEST: Record<string, LocationPreviewEntry> = {
${lines.join(",\n")},
};

export function getLocationPreviewManifestEntry(
  entryId: string
): Pick<LocationPreviewEntry, "previewImage"> | undefined {
  const entry = LOCATION_PREVIEW_MANIFEST[entryId];
  return entry ? { previewImage: entry.previewImage } : undefined;
}
`;
}

function writeManifest(manifest: Record<string, LocationPreviewEntry>) {
  writeFileSync(MANIFEST_PATH, serializeManifest(manifest), "utf8");
}

function shouldGenerateTarget(id: string, options: CliOptions) {
  if (options.ids && !options.ids.has(id)) return false;

  const catalogEntry = LOCATION_CATALOG_BY_ID.get(id);
  if (!catalogEntry) {
    console.warn(`Skipping ${id}: missing catalog entry`);
    return false;
  }

  if (options.spotsOnly && catalogEntry.kind !== "spot") return false;
  if (hasNativeLocationPreview(id)) return false;

  const manifestEntry = LOCATION_PREVIEW_MANIFEST[id];
  const outputPath = previewFilePath(id);
  if (
    options.skipExisting &&
    manifestEntry?.source === "generated" &&
    existsSync(outputPath)
  ) {
    return false;
  }

  return true;
}

function getCityCatalogEntryIds(citySlug: string) {
  return [...LOCATION_CATALOG_BY_ID.values()]
    .filter(
      (entry) =>
        entry.citySlug === citySlug && (entry.kind === "neighborhood" || entry.kind === "spot")
    )
    .map((entry) => entry.id);
}

function getTargets(options: CliOptions) {
  const pickerIds = options.ids
    ? [...options.ids]
    : options.citySlug
      ? getCityCatalogEntryIds(options.citySlug)
      : getPickerEntryIds();
  const filtered = pickerIds.filter((id) => shouldGenerateTarget(id, options));
  return options.limit ? filtered.slice(0, options.limit) : filtered;
}

async function generatePreview(entryId: string) {
  const entry = LOCATION_CATALOG_BY_ID.get(entryId);
  if (!entry) throw new Error(`Missing catalog entry for ${entryId}`);

  const falKey = process.env.FAL_KEY?.trim();
  if (!falKey) throw new Error("FAL_KEY not set. Add it to .env.local");

  fal.config({ credentials: falKey });

  const prompt = buildPreviewPrompt(entry);
  const result = await withTimeout(
    fal.subscribe(PREVIEW_MODEL, {
      input: {
        prompt,
        image_size: PREVIEW_IMAGE_SIZE,
        quality: PREVIEW_QUALITY,
        num_images: 1,
        output_format: "png",
      },
    }),
    GENERATION_TIMEOUT_MS,
    `Generation timed out for ${entryId}`
  );

  const imageUrl = extractGeneratedImageUrl(result);
  if (!imageUrl) throw new Error(`No image URL returned for ${entryId}`);

  const outputPath = previewFilePath(entryId);
  await downloadAndOptimize(imageUrl, outputPath);
  return previewPublicPath(entryId);
}

async function main() {
  const options = parseArgs();
  const manifest: Record<string, LocationPreviewEntry> = { ...LOCATION_PREVIEW_MANIFEST };
  const targets = getTargets(options);

  if (targets.length === 0) {
    console.log("No picker previews to generate.");
    return;
  }

  mkdirSync(PREVIEWS_DIR, { recursive: true });

  console.log(`Model: ${PREVIEW_MODEL}`);
  console.log(`Mode: ${options.spotsOnly ? "spots-only" : "all missing picker entries"}`);
  console.log(`Targets: ${targets.length}`);
  if (options.dryRun) {
    for (const id of targets) {
      const entry = LOCATION_CATALOG_BY_ID.get(id)!;
      console.log(`\n[${id}] ${entry.label}`);
      console.log(buildPreviewPrompt(entry));
    }
    return;
  }

  let generated = 0;
  let skipped = 0;
  let failed = 0;

  for (const id of targets) {
    const outputPath = previewFilePath(id);
    if (options.skipExisting && existsSync(outputPath) && manifest[id]?.source === "generated") {
      console.log(`Skip ${id} (already generated)`);
      skipped += 1;
      continue;
    }

    const entry = LOCATION_CATALOG_BY_ID.get(id)!;
    console.log(`Generating ${id} (${entry.label})...`);

    try {
      const previewImage = await generatePreview(id);
      manifest[id] = {
        previewImage,
        source: "generated",
      };
      writeManifest(manifest);
      generated += 1;
      console.log(`Saved ${previewImage}`);
    } catch (error) {
      failed += 1;
      console.error(`Failed ${id}:`, error instanceof Error ? error.message : error);
    }
  }

  console.log(`Done. generated=${generated} skipped=${skipped} failed=${failed}`);
  if (failed > 0) process.exitCode = 1;
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
