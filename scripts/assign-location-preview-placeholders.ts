/**
 * Assigns placeholder preview images to Phase 1 picker entries
 * that lack native preview assets. Reuses Miami thumbnails by scene type.
 *
 * Usage: npx tsx scripts/assign-location-preview-placeholders.ts
 */

import { writeFileSync } from "node:fs";
import { resolve } from "node:path";
import {
  LOCATION_CATALOG,
  hasNativeLocationPreview,
  type LocationCatalogEntry,
} from "../lib/location-catalog";
import { TURO_BACKGROUND_OPTIONS } from "../lib/create-options";

const PLACEHOLDER_ASSETS = {
  ocean: {
    previewImage: "/locations/miami-beach-original.webp",
    placeholderFrom: "key_biscayne",
  },
  bridge: {
    previewImage: "/locations/rickenbacker-causeway.webp",
    placeholderFrom: "rickenbacker_causeway",
  },
  marina: {
    previewImage: "/locations/matheson-hammock-park-marina.webp",
    placeholderFrom: "southwest_coconut_grove_matheson_hammock_park_marina",
  },
  nature: {
    previewImage: "/locations/coconut-grove.png",
    placeholderFrom: "coconut_grove",
  },
  urban: {
    previewImage: "/locations/wynwood-preview.png",
    placeholderFrom: "wynwood",
  },
} as const;

function pickPlaceholder(entry: LocationCatalogEntry) {
  const tags = entry.tags ?? [];
  const groupSlug = entry.groupSlug ?? "";

  if (groupSlug === "bridge" || tags.includes("bridge")) return PLACEHOLDER_ASSETS.bridge;
  if (groupSlug === "marina" || tags.includes("marina")) return PLACEHOLDER_ASSETS.marina;
  if (groupSlug === "ocean" || tags.includes("ocean")) return PLACEHOLDER_ASSETS.ocean;
  if (groupSlug === "nature" || tags.includes("nature")) return PLACEHOLDER_ASSETS.nature;
  return PLACEHOLDER_ASSETS.urban;
}

function getPickerEntryIds() {
  return new Set(
    TURO_BACKGROUND_OPTIONS.map((option) => option.id).filter((id) => id !== "none" && id !== "studio")
  );
}

function shouldAssignPlaceholder(entry: LocationCatalogEntry, pickerIds: Set<string>) {
  if (!pickerIds.has(entry.id)) return false;
  if (hasNativeLocationPreview(entry.id)) return false;

  if (entry.kind === "spot" && entry.parentId && pickerIds.has(entry.parentId)) {
    if (!hasNativeLocationPreview(entry.parentId)) return false;
  }

  return true;
}

function serializeManifest(
  manifest: Record<string, { previewImage: string; source: string; placeholderFrom?: string }>
) {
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
 * Regenerate with: npx tsx scripts/assign-location-preview-placeholders.ts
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

function main() {
  const pickerIds = getPickerEntryIds();
  const manifest: Record<string, { previewImage: string; source: string; placeholderFrom?: string }> = {};

  for (const entry of LOCATION_CATALOG) {
    if (!shouldAssignPlaceholder(entry, pickerIds)) continue;

    const placeholder = pickPlaceholder(entry);
    manifest[entry.id] = {
      previewImage: placeholder.previewImage,
      source: "placeholder",
      placeholderFrom: placeholder.placeholderFrom,
    };
  }

  const outputPath = resolve(process.cwd(), "lib/location-preview-manifest.ts");
  writeFileSync(outputPath, serializeManifest(manifest), "utf8");

  const pickerTotal = pickerIds.size;
  const nativeCount = [...pickerIds].filter((id) => hasNativeLocationPreview(id)).length;
  console.log(`Picker entries: ${pickerTotal}`);
  console.log(`Native previews: ${nativeCount}`);
  console.log(`Placeholder previews: ${Object.keys(manifest).length}`);
  console.log(`Wrote manifest to ${outputPath}`);
}

main();
