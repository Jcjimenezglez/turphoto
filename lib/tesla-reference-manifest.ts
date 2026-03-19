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
  preferFrontLightingAnchors?: boolean
) {
  switch (viewAngle) {
    case "front":
      return ["front", "front_three_quarter", "detail", "side"];
    case "front_three_quarter":
      return ["front_three_quarter", "detail", "side", "rear_three_quarter"];
    case "side":
      // Side-profile edits barely show the full front light signature — prefer refs that
      // clearly show Juniper upper/lower lamp structure when we need trim-accurate lighting.
      return preferFrontLightingAnchors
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

function categoryWeight(category: TeslaReferenceCategory) {
  switch (category) {
    case "exterior_full_vehicle":
      return 0;
    case "wheel_closeup":
      return 1;
    default:
      return 5;
  }
}

export async function getTeslaTrimManifestImagePaths(options: {
  trimId: string | null | undefined;
  viewAngle?: string | null;
  limit?: number;
  /** Prefer front 3/4 + detail refs (e.g. Model Y side profile + Juniper lighting fidelity). */
  preferFrontLightingAnchors?: boolean;
}) {
  const manifest = await getTeslaReferenceManifest();
  const trim = options.trimId ? manifest?.trims[options.trimId] : null;
  if (!trim) return [];

  const limit = Math.max(1, options.limit ?? 2);
  const preferredAngles = preferredAnglesForInput(options.viewAngle, options.preferFrontLightingAnchors);
  const angleSelected = preferredAngles.flatMap((angle) => trim.selectedDetectionRefs.byAngle[angle] ?? []);
  const fallbackPrimary = trim.selectedDetectionRefs.primary ?? [];
  const ranked = trim.images
    .filter((image) => image.usableForTrimDetection)
    .sort((a, b) => categoryWeight(a.category) - categoryWeight(b.category) || a.priority - b.priority);

  return uniquePaths([...angleSelected, ...fallbackPrimary, ...ranked.map((image) => image.path)]).slice(0, limit);
}
