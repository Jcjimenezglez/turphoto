import "server-only";

import { readFile } from "node:fs/promises";
import path from "node:path";

type TeslaReferenceViewAngle =
  | "front"
  | "front_three_quarter"
  | "side"
  | "rear_three_quarter"
  | "rear"
  | "detail"
  | "interior"
  | "unknown";

type TeslaReferenceCategory =
  | "exterior_full_vehicle"
  | "wheel_closeup"
  | "interior_front"
  | "interior_rear"
  | "detail_unknown"
  | "unknown";

type TeslaReferenceManifestImage = {
  path: string;
  fileName: string;
  colorway?: string | null;
  viewAngle: TeslaReferenceViewAngle;
  category: TeslaReferenceCategory;
  priority: number;
  usableForTrimDetection: boolean;
  reviewStatus: string;
  notes?: string;
};

type TeslaReferenceManifestTrim = {
  displayLabel: string;
  sourceFolder: string;
  selectedDetectionRefs: {
    primary: string[];
    byAngle: Record<string, string[]>;
  };
  images: TeslaReferenceManifestImage[];
};

type TeslaReferenceManifest = {
  version: number;
  updatedAt: string;
  notes: string[];
  trims: Record<string, TeslaReferenceManifestTrim>;
};

let cachedManifest: Promise<TeslaReferenceManifest | null> | null = null;

async function loadTeslaReferenceManifest() {
  try {
    const manifestPath = path.join(process.cwd(), "Tesla", "reference-manifest.json");
    const raw = await readFile(manifestPath, "utf8");
    return JSON.parse(raw) as TeslaReferenceManifest;
  } catch {
    return null;
  }
}

export async function getTeslaReferenceManifest() {
  if (!cachedManifest) {
    cachedManifest = loadTeslaReferenceManifest();
  }
  return cachedManifest;
}

function uniquePaths(paths: Array<string | null | undefined>) {
  return Array.from(new Set(paths.filter((value): value is string => Boolean(value))));
}

function preferredAnglesForInput(
  viewAngle?: string | null,
  preferFrontLightingAnchors?: boolean,
  preferFrontGeometryAnchors?: boolean
) {
  switch (viewAngle) {
    case "front":
      return preferFrontGeometryAnchors
        ? ["front", "front_three_quarter", "side", "rear_three_quarter", "detail"]
        : ["front", "front_three_quarter", "detail", "side"];
    case "front_three_quarter":
      return preferFrontGeometryAnchors
        ? ["front_three_quarter", "front", "side", "rear_three_quarter", "detail"]
        : ["front_three_quarter", "detail", "side", "rear_three_quarter"];
    case "side":
      // Side-profile edits barely show the full front light signature — prefer refs that
      // clearly show Juniper upper/lower lamp structure when we need trim-accurate lighting.
      return preferFrontGeometryAnchors
        ? ["front_three_quarter", "side", "front", "rear_three_quarter", "detail"]
        : preferFrontLightingAnchors
        ? ["front_three_quarter", "detail", "side", "rear_three_quarter"]
        : ["side", "detail", "front_three_quarter", "rear_three_quarter"];
    case "rear":
      return ["rear", "rear_three_quarter", "detail", "side"];
    case "rear_three_quarter":
      return ["rear_three_quarter", "detail", "side", "front_three_quarter"];
    default:
      return ["front_three_quarter", "detail", "side", "rear_three_quarter"];
  }
}

function categoryWeight(category: TeslaReferenceCategory, preferFrontGeometryAnchors?: boolean) {
  if (preferFrontGeometryAnchors) {
    switch (category) {
      case "exterior_full_vehicle":
        return 0;
      case "wheel_closeup":
        return 6;
      default:
        return 8;
    }
  }
  switch (category) {
    case "exterior_full_vehicle":
      return 0;
    case "wheel_closeup":
      return 1;
    default:
      return 5;
  }
}

function colorHintWeight(colorway: string | null | undefined, preferredColorHint?: "light" | "dark" | null) {
  if (!preferredColorHint) return 0;
  const normalized = colorway?.toLowerCase() ?? "";
  if (!normalized) return 2;
  const isLight = /white|silver|quicksilver|lunar|pearl/i.test(normalized);
  if (preferredColorHint === "light") return isLight ? 0 : 2;
  return isLight ? 2 : 0;
}

function preferredColorwayWeight(
  colorway: string | null | undefined,
  preferredColorways?: string[] | null
) {
  if (!preferredColorways?.length) return 0;
  const normalized = colorway?.trim().toLowerCase() ?? "";
  if (!normalized) return 3;
  const exactIndex = preferredColorways.findIndex((entry) => normalized === entry.trim().toLowerCase());
  if (exactIndex >= 0) return exactIndex;
  const partialIndex = preferredColorways.findIndex((entry) => normalized.includes(entry.trim().toLowerCase()));
  if (partialIndex >= 0) return preferredColorways.length + partialIndex;
  return preferredColorways.length * 2 + 1;
}

function angleWeight(viewAngle: TeslaReferenceViewAngle, preferredAngles: string[]) {
  const index = preferredAngles.indexOf(viewAngle);
  return index >= 0 ? index : preferredAngles.length + 2;
}

export async function getTeslaTrimManifestImagePaths(options: {
  trimId: string | null | undefined;
  viewAngle?: string | null;
  limit?: number;
  /** Prefer front 3/4 + detail refs (e.g. Model Y side profile + Juniper lighting fidelity). */
  preferFrontLightingAnchors?: boolean;
  /** Prefer full-vehicle front references over wheel/detail refs for fascia preservation. */
  preferFrontGeometryAnchors?: boolean;
  /** Light vs dark uploaded paint cue to pick closer official refs. */
  preferredColorHint?: "light" | "dark" | null;
  /** Exact Tesla factory color names to prioritize when available. */
  preferredColorways?: string[] | null;
}) {
  const manifest = await getTeslaReferenceManifest();
  const trim = options.trimId ? manifest?.trims[options.trimId] : null;
  if (!trim) return [];

  const limit = Math.max(1, options.limit ?? 2);
  const preferredAngles = preferredAnglesForInput(
    options.viewAngle,
    options.preferFrontLightingAnchors,
    options.preferFrontGeometryAnchors
  );
  const angleSelected = preferredAngles.flatMap((angle) => trim.selectedDetectionRefs.byAngle[angle] ?? []);
  const fallbackPrimary = trim.selectedDetectionRefs.primary ?? [];
  const imageByPath = new Map(trim.images.map((image) => [image.path, image]));
  const preferredSelected = uniquePaths([...angleSelected, ...fallbackPrimary]);
  const ranked = trim.images
    .filter((image) =>
      image.usableForTrimDetection &&
      (!options.preferFrontGeometryAnchors || image.category === "exterior_full_vehicle")
    )
    .sort(
      (a, b) =>
        colorHintWeight(a.colorway, options.preferredColorHint) -
          colorHintWeight(b.colorway, options.preferredColorHint) ||
        categoryWeight(a.category, options.preferFrontGeometryAnchors) -
          categoryWeight(b.category, options.preferFrontGeometryAnchors) ||
        a.priority - b.priority
    );

  return uniquePaths([...preferredSelected, ...ranked.map((image) => image.path)])
    .sort((pathA, pathB) => {
      const imageA = imageByPath.get(pathA);
      const imageB = imageByPath.get(pathB);
      return (
        preferredColorwayWeight(imageA?.colorway, options.preferredColorways) -
          preferredColorwayWeight(imageB?.colorway, options.preferredColorways) ||
        angleWeight(imageA?.viewAngle ?? "unknown", preferredAngles) -
          angleWeight(imageB?.viewAngle ?? "unknown", preferredAngles) ||
        colorHintWeight(imageA?.colorway, options.preferredColorHint) -
          colorHintWeight(imageB?.colorway, options.preferredColorHint) ||
        categoryWeight(imageA?.category ?? "unknown", options.preferFrontGeometryAnchors) -
          categoryWeight(imageB?.category ?? "unknown", options.preferFrontGeometryAnchors) ||
        (imageA?.priority ?? Number.MAX_SAFE_INTEGER) - (imageB?.priority ?? Number.MAX_SAFE_INTEGER) ||
        preferredSelected.indexOf(pathA) - preferredSelected.indexOf(pathB)
      );
    })
    .slice(0, limit);
}
