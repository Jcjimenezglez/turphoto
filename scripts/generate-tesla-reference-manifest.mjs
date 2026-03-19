import { promises as fs } from "node:fs";
import path from "node:path";

const workspaceRoot = process.cwd();
const teslaRoot = path.join(workspaceRoot, "Tesla");
const outputPath = path.join(teslaRoot, "reference-manifest.json");

const trimMappings = new Map([
  ["Model 3/Rear-Wheel Drive", { trimId: "model_3_base", displayLabel: "Model 3 Base" }],
  ["Model 3/Premium Rear-Wheel Drive & All-Wheel Drive", { trimId: "model_3_premium", displayLabel: "Model 3 Premium" }],
  ["Model 3/Performance All-Wheel Drive", { trimId: "model_3_performance", displayLabel: "Model 3 Performance" }],
  ["Model Y/Rear-Wheel Drive & All-Wheel Drive", { trimId: "model_y_base", displayLabel: "Model Y Base" }],
  ["Model Y/Premium Rear-Wheel Drive & All-Wheel Drive", { trimId: "model_y_premium", displayLabel: "Model Y Premium" }],
  ["Model Y/Performance All-Wheel Drive", { trimId: "model_y_performance", displayLabel: "Model Y Performance" }],
  ["Model S/All-Wheel Drive", { trimId: "model_s_base", displayLabel: "Model S Base" }],
  ["Model S/Plaid", { trimId: "model_s_plaid", displayLabel: "Model S Plaid" }],
  ["Model X/All-Wheel Drive", { trimId: "model_x_base", displayLabel: "Model X Base" }],
  ["Model X/Plaid", { trimId: "model_x_plaid", displayLabel: "Model X Plaid" }],
  ["Cybertruck/Dual Motor All-Wheel Drive", { trimId: "cybertruck_dual_motor", displayLabel: "Cybertruck Dual Motor" }],
  ["Cybertruck/Premium All-Wheel Drive", { trimId: "cybertruck_premium", displayLabel: "Cybertruck Premium" }],
  ["Cybertruck/Cyberbeast", { trimId: "cybertruck_cyberbeast", displayLabel: "Cybertruck Cyberbeast" }],
]);

const preferredAngleOrder = ["front", "front_three_quarter", "side", "rear_three_quarter", "rear", "detail"];
const preferredPrimaryAngles = ["front_three_quarter", "side", "rear_three_quarter", "detail"];

function normalizeLabel(value) {
  return value
    .normalize("NFKD")
    .replace(/\p{M}/gu, "")
    .replace(/[\u2019']/g, "'")
    .replace(/[\u201c\u201d]/g, '"')
    .toLowerCase();
}

function stripExtension(fileName) {
  return fileName.replace(/\.[^.]+$/u, "");
}

function extractColorway(label) {
  if (label.includes("diamond black")) return "Diamond Black";
  if (label.includes("pearl white multi-coat")) return "Pearl White Multi-Coat";
  if (label.includes("white multi-coat")) return "White Multi-Coat";
  return null;
}

function stripColorway(label) {
  return label
    .replace(/\s+diamond black$/iu, "")
    .replace(/\s+pearl white multi-coat$/iu, "")
    .replace(/\s+white multi-coat$/iu, "")
    .trim();
}

function extractWheelPackage(label) {
  const stripped = stripColorway(stripExtension(label));
  const explicitMatch = stripped.match(/(\d+["\u2019\u201d]*\s+[a-z0-9 .-]*wheels?)/iu);
  if (explicitMatch?.[1]) return explicitMatch[1].replace(/\s+/g, " ").trim();
  const impliedMatch = stripped.match(/^(\d+["\u2019\u201d]*\s+[a-z0-9 .-]+)$/iu);
  if (impliedMatch?.[1]) return impliedMatch[1].replace(/\s+/g, " ").trim();
  return null;
}

function extractInteriorTheme(label) {
  if (label.includes("black and white")) return "Black and White";
  if (label.includes("all black")) return "All Black";
  if (label.includes("black interior")) return "Black";
  if (label.includes("cream")) return "Cream";
  if (label.includes("white decor")) return "White Decor";
  if (label.includes("tactical grey decor")) return "Tactical Grey Decor";
  return null;
}

function inferImageMetadata(fileName) {
  const label = stripExtension(fileName);
  const normalized = normalizeLabel(label);
  const colorway = extractColorway(normalized);
  const wheelPackage = extractWheelPackage(label);
  const interiorTheme = extractInteriorTheme(normalized);
  const metadata = {
    label,
    colorway,
    wheelPackage,
    interiorTheme,
    viewAngle: "unknown",
    category: "unknown",
    priority: 9,
    usableForTrimDetection: false,
    reviewStatus: "user_labeled",
    notes: "Named by user",
  };

  if (normalized.includes("front 3:4 angle")) {
    return {
      ...metadata,
      viewAngle: "front_three_quarter",
      category: "exterior_full_vehicle",
      priority: 1,
      usableForTrimDetection: true,
      notes: "User-labeled front three-quarter",
    };
  }

  if (normalized.includes("rear 3:4 angle")) {
    return {
      ...metadata,
      viewAngle: "rear_three_quarter",
      category: "exterior_full_vehicle",
      priority: 1,
      usableForTrimDetection: true,
      notes: "User-labeled rear three-quarter",
    };
  }

  if (normalized.includes("driver's side") || normalized.includes("drivers side")) {
    return {
      ...metadata,
      viewAngle: "side",
      category: "exterior_full_vehicle",
      priority: 1,
      usableForTrimDetection: true,
      notes: "User-labeled side profile",
    };
  }

  if (normalized.includes("top")) {
    return {
      ...metadata,
      viewAngle: "detail",
      category: "detail_unknown",
      priority: 6,
      usableForTrimDetection: false,
      notes: "Top-view detail",
    };
  }

  if (normalized.includes("bottom")) {
    return {
      ...metadata,
      viewAngle: "detail",
      category: "detail_unknown",
      priority: 6,
      usableForTrimDetection: false,
      notes: "Bottom-view detail",
    };
  }

  if (normalized.includes("decor")) {
    return {
      ...metadata,
      viewAngle: "detail",
      category: "detail_unknown",
      priority: 6,
      usableForTrimDetection: false,
      notes: "Interior decor detail",
    };
  }

  if (normalized.includes("textile seats")) {
    return {
      ...metadata,
      viewAngle: "detail",
      category: "detail_unknown",
      priority: 6,
      usableForTrimDetection: false,
      notes: "Seat material detail",
    };
  }

  if (normalized.includes("steering") || normalized.includes("yoke steering")) {
    return {
      ...metadata,
      viewAngle: "interior",
      category: "interior_front",
      priority: 5,
      usableForTrimDetection: false,
      notes: "Front interior steering detail",
    };
  }

  if (normalized.includes("interior front") || (normalized.endsWith(" front") && interiorTheme)) {
    return {
      ...metadata,
      viewAngle: "interior",
      category: "interior_front",
      priority: 5,
      usableForTrimDetection: false,
      notes: "Front interior view",
    };
  }

  if (normalized.includes("interior back") || (normalized.endsWith(" back") && interiorTheme)) {
    return {
      ...metadata,
      viewAngle: "interior",
      category: "interior_rear",
      priority: 5,
      usableForTrimDetection: false,
      notes: "Rear interior view",
    };
  }

  if (normalized.includes("wheels")) {
    return {
      ...metadata,
      viewAngle: "detail",
      category: "wheel_closeup",
      priority: normalized.includes("driver's side") || normalized.includes("drivers side") || normalized.includes("rear 3:4 angle") ? 2 : 1,
      usableForTrimDetection: true,
      notes: "Wheel package detail",
    };
  }

  if (/^\d/u.test(normalized) && wheelPackage) {
    return {
      ...metadata,
      wheelPackage,
      viewAngle: "detail",
      category: "wheel_closeup",
      priority: 1,
      usableForTrimDetection: true,
      notes: "Wheel package detail",
    };
  }

  if (normalized.includes("front")) {
    return {
      ...metadata,
      viewAngle: "interior",
      category: "interior_front",
      priority: 5,
      usableForTrimDetection: false,
      notes: "Front view that appears interior-focused",
    };
  }

  if (normalized.includes("back")) {
    return {
      ...metadata,
      viewAngle: "interior",
      category: "interior_rear",
      priority: 5,
      usableForTrimDetection: false,
      notes: "Back view that appears interior-focused",
    };
  }

  return metadata;
}

function trimSpecificPriorityAdjustment(trimId, metadata) {
  const wheel = normalizeLabel(metadata.wheelPackage ?? "");
  if (!wheel) return 0;
  if (trimId === "model_3_premium" && wheel.includes("nova")) {
    return metadata.category === "wheel_closeup" ? -1 : 0;
  }
  if (trimId === "model_y_premium" && wheel.includes("helix")) {
    return metadata.category === "wheel_closeup" ? -1 : 0;
  }
  if (trimId === "cybertruck_premium" && wheel.includes("cyber wheels")) {
    return metadata.category === "wheel_closeup" ? -2 : -1;
  }
  if (trimId === "model_s_plaid" && metadata.category === "wheel_closeup" && wheel.includes("velarium")) return -1;
  if (trimId === "model_x_plaid" && metadata.category === "wheel_closeup" && wheel.includes("machina")) return -1;
  if (trimId === "cybertruck_cyberbeast" && wheel.includes("cyber wheels")) {
    return metadata.category === "wheel_closeup" ? -2 : -1;
  }
  return 0;
}

function toPosix(relativePath) {
  return relativePath.split(path.sep).join("/");
}

function byPriority(a, b) {
  return (
    a.priority - b.priority ||
    preferredAngleOrder.indexOf(a.viewAngle) - preferredAngleOrder.indexOf(b.viewAngle) ||
    a.path.localeCompare(b.path)
  );
}

async function walk(dir) {
  const entries = await fs.readdir(dir, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...(await walk(full)));
      continue;
    }
    files.push(full);
  }
  return files;
}

function inferTemplate(fileName) {
  return templates[fileName] ?? {
    viewAngle: "unknown",
    category: "unknown",
    priority: 9,
    usableForTrimDetection: false,
    reviewStatus: "needs_review",
    notes: "Unknown filename pattern",
  };
}

function buildSelectedRefs(images) {
  const usable = images.filter((image) => image.usableForTrimDetection).sort(byPriority);
  const primary = [];
  for (const angle of preferredPrimaryAngles) {
    const match = usable.find((image) => image.viewAngle === angle);
    if (match && !primary.includes(match.path)) primary.push(match.path);
  }
  for (const image of usable) {
    if (primary.length >= 4) break;
    if (!primary.includes(image.path)) primary.push(image.path);
  }
  return {
    primary,
    byAngle: Object.fromEntries(
      ["front", "front_three_quarter", "side", "rear_three_quarter", "rear", "detail"].map((angle) => [
        angle,
        usable.filter((image) => image.viewAngle === angle).slice(0, 2).map((image) => image.path),
      ])
    ),
  };
}

const allFiles = await walk(teslaRoot);
const imageFiles = allFiles.filter((file) => /\.(avif|png|jpe?g|webp)$/i.test(file));

const images = imageFiles
  .map((file) => {
    const relativePath = toPosix(path.relative(workspaceRoot, file));
    if (!relativePath.startsWith("Tesla/")) return null;
    const parts = relativePath.split("/");
    if (parts.length < 3) return null;
    const trimFolder = `${parts[1]}/${parts[2]}`;
    const trimInfo = trimMappings.get(trimFolder);
    if (!trimInfo) return null;
    const fileName = parts.at(-1);
    if (!fileName) return null;
    const inferred = inferImageMetadata(fileName);
    const adjustedPriority = Math.max(0, inferred.priority + trimSpecificPriorityAdjustment(trimInfo.trimId, inferred));
    return {
      path: relativePath,
      trimId: trimInfo.trimId,
      displayLabel: trimInfo.displayLabel,
      sourceFolder: trimFolder,
      fileName,
      ...inferred,
      priority: adjustedPriority,
    };
  })
  .filter(Boolean)
  .sort((a, b) => a.trimId.localeCompare(b.trimId) || byPriority(a, b));

const trims = {};
for (const image of images) {
  if (!trims[image.trimId]) {
    trims[image.trimId] = {
      displayLabel: image.displayLabel,
      sourceFolder: image.sourceFolder,
      selectedDetectionRefs: { primary: [], byAngle: {} },
      images: [],
    };
  }
  trims[image.trimId].images.push({
    path: image.path,
    fileName: image.fileName,
    label: image.label,
    colorway: image.colorway,
    wheelPackage: image.wheelPackage,
    interiorTheme: image.interiorTheme,
    viewAngle: image.viewAngle,
    category: image.category,
    priority: image.priority,
    usableForTrimDetection: image.usableForTrimDetection,
    reviewStatus: image.reviewStatus,
    notes: image.notes,
  });
}

for (const trim of Object.values(trims)) {
  trim.selectedDetectionRefs = buildSelectedRefs(trim.images);
}

const manifest = {
  version: 1,
  updatedAt: new Date().toISOString(),
  notes: [
    "This file is safe to edit manually.",
    "reviewStatus can be changed to approved once you verify an image label.",
    "selectedDetectionRefs controls which references are preferred for trim matching.",
    "This manifest was regenerated from user-labeled filenames in Tesla/.",
  ],
  trims,
};

await fs.writeFile(outputPath, `${JSON.stringify(manifest, null, 2)}\n`, "utf8");
console.log(`Wrote ${outputPath}`);
