export type BrandFamily = "tesla" | "unknown";

export type TeslaModel =
  | "model_3"
  | "model_y"
  | "model_s"
  | "model_x"
  | "cybertruck"
  | "roadster"
  | "unknown";

export type PhotoType =
  | "exterior"
  | "interior"
  | "dashboard"
  | "trunk"
  | "seats"
  | "unknown";

export type ViewAngle =
  | "front"
  | "front_three_quarter"
  | "side"
  | "rear"
  | "rear_three_quarter"
  | "interior"
  | "unknown";

export type CustomFeatureSeverity = "critical" | "important" | "minor";

export type QaDecision = "pass" | "pass_with_warning" | "retry" | "fail";

export type CustomFeatureTag =
  | "aftermarket_wheels"
  | "matte_wrap"
  | "gloss_wrap"
  | "roof_rack"
  | "roof_box"
  | "tinted_windows"
  | "chrome_delete"
  | "spoiler"
  | "body_kit"
  | "badge_change"
  | "caliper_color"
  | "ride_height_change"
  | "mud_flaps"
  | "mirror_caps"
  | "wheel_covers"
  | "decal"
  | "accessory"
  | "unknown";

export type CustomFeature = {
  tag: CustomFeatureTag;
  label: string;
  severity: CustomFeatureSeverity;
  confidence: number;
};

export type PhotoAnalysis = {
  brandFamily: BrandFamily;
  make: string | null;
  model: TeslaModel;
  modelLabel: string | null;
  yearGuess: number | null;
  color: string | null;
  photoType: PhotoType;
  viewAngle: ViewAngle;
  editabilityScore: number;
  identityConfidence: number;
  issues: string[];
  customFeatures: CustomFeature[];
  customFeatureConfidence: number;
  carLabel: string | null;
};

export type PhotoQa = {
  sameVehicleScore: number;
  sameModelScore: number;
  sameColorScore: number;
  sameCustomizationScore: number;
  customizationDiffs: string[];
  backgroundMatchScore: number;
  artifactFlags: string[];
  decision: QaDecision;
  reason: string;
};

function clampScore(value: unknown, fallback: number) {
  if (typeof value !== "number" || Number.isNaN(value)) return fallback;
  return Math.min(1, Math.max(0, value));
}

function normalizeText(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return trimmed ? trimmed : null;
}

function normalizeYear(value: unknown): number | null {
  if (typeof value === "number" && Number.isFinite(value)) return Math.round(value);
  if (typeof value === "string") {
    const match = value.match(/\b(20\d{2})\b/);
    if (match) return Number(match[1]);
  }
  return null;
}

function normalizeIssueList(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value
    .map((item) => normalizeText(item))
    .filter((item): item is string => Boolean(item))
    .slice(0, 8);
}

function normalizePhotoType(value: unknown): PhotoType {
  const v = normalizeText(value)?.toLowerCase().replace(/\s+/g, "_");
  switch (v) {
    case "exterior":
    case "interior":
    case "dashboard":
    case "trunk":
    case "seats":
      return v;
    default:
      return "unknown";
  }
}

function normalizeViewAngle(value: unknown): ViewAngle {
  const v = normalizeText(value)?.toLowerCase().replace(/\s+/g, "_");
  switch (v) {
    case "front":
    case "front_three_quarter":
    case "side":
    case "rear":
    case "rear_three_quarter":
    case "interior":
      return v;
    default:
      return "unknown";
  }
}

export function normalizeTeslaModel(value: unknown): TeslaModel {
  const v = normalizeText(value)?.toLowerCase().replace(/[\s-]+/g, "_");
  switch (v) {
    case "model_3":
    case "tesla_model_3":
      return "model_3";
    case "model_y":
    case "tesla_model_y":
      return "model_y";
    case "model_s":
    case "tesla_model_s":
      return "model_s";
    case "model_x":
    case "tesla_model_x":
      return "model_x";
    case "cybertruck":
    case "tesla_cybertruck":
      return "cybertruck";
    case "roadster":
    case "tesla_roadster":
      return "roadster";
    default:
      return "unknown";
  }
}

export function formatTeslaModel(model: TeslaModel): string | null {
  switch (model) {
    case "model_3":
      return "Model 3";
    case "model_y":
      return "Model Y";
    case "model_s":
      return "Model S";
    case "model_x":
      return "Model X";
    case "cybertruck":
      return "Cybertruck";
    case "roadster":
      return "Roadster";
    default:
      return null;
  }
}

function inferBrandFamily(make: string | null, model: TeslaModel): BrandFamily {
  if ((make && make.toLowerCase() === "tesla") || model !== "unknown") return "tesla";
  return "unknown";
}

function normalizeFeatureTag(value: unknown): CustomFeatureTag {
  const v = normalizeText(value)?.toLowerCase().replace(/[\s-]+/g, "_");
  switch (v) {
    case "aftermarket_wheels":
    case "wheels":
      return "aftermarket_wheels";
    case "matte_wrap":
      return "matte_wrap";
    case "gloss_wrap":
    case "wrap":
      return "gloss_wrap";
    case "roof_rack":
      return "roof_rack";
    case "roof_box":
      return "roof_box";
    case "tinted_windows":
    case "window_tint":
      return "tinted_windows";
    case "chrome_delete":
      return "chrome_delete";
    case "spoiler":
      return "spoiler";
    case "body_kit":
      return "body_kit";
    case "badge_change":
    case "badges":
      return "badge_change";
    case "caliper_color":
      return "caliper_color";
    case "ride_height_change":
    case "suspension":
      return "ride_height_change";
    case "mud_flaps":
      return "mud_flaps";
    case "mirror_caps":
      return "mirror_caps";
    case "wheel_covers":
      return "wheel_covers";
    case "decal":
      return "decal";
    case "accessory":
      return "accessory";
    default:
      return "unknown";
  }
}

function normalizeSeverity(value: unknown): CustomFeatureSeverity {
  const v = normalizeText(value)?.toLowerCase();
  switch (v) {
    case "critical":
    case "important":
    case "minor":
      return v;
    default:
      return "important";
  }
}

function titleCaseTag(tag: string) {
  return tag
    .split("_")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

function normalizeCustomFeatures(value: unknown): CustomFeature[] {
  if (!Array.isArray(value)) return [];
  return value
    .map((item) => {
      if (!item || typeof item !== "object") return null;
      const record = item as Record<string, unknown>;
      const tag = normalizeFeatureTag(record.tag ?? record.feature);
      const label = normalizeText(record.label) ?? titleCaseTag(tag);
      return {
        tag,
        label,
        severity: normalizeSeverity(record.severity),
        confidence: clampScore(record.confidence, 0.7),
      } satisfies CustomFeature;
    })
    .filter((item): item is CustomFeature => Boolean(item));
}

function buildCarLabel(make: string | null, model: TeslaModel, yearGuess: number | null, color: string | null) {
  const parts = [make, formatTeslaModel(model), yearGuess ? String(yearGuess) : null, color].filter(Boolean);
  return parts.length ? parts.join(" ") : null;
}

export function normalizePhotoAnalysis(raw: unknown): PhotoAnalysis {
  const record = raw && typeof raw === "object" ? (raw as Record<string, unknown>) : {};
  const make = normalizeText(record.make);
  const model = normalizeTeslaModel(record.model);
  const customFeatures = normalizeCustomFeatures(record.customFeatures);
  const customFeatureConfidence =
    customFeatures.length > 0
      ? customFeatures.reduce((total, feature) => total + feature.confidence, 0) / customFeatures.length
      : 0;

  return {
    brandFamily: inferBrandFamily(make, model),
    make,
    model,
    modelLabel: formatTeslaModel(model),
    yearGuess: normalizeYear(record.yearGuess),
    color: normalizeText(record.color),
    photoType: normalizePhotoType(record.photoType),
    viewAngle: normalizeViewAngle(record.viewAngle),
    editabilityScore: clampScore(record.editabilityScore, 0.5),
    identityConfidence: clampScore(record.identityConfidence, 0.5),
    issues: normalizeIssueList(record.issues),
    customFeatures,
    customFeatureConfidence,
    carLabel:
      normalizeText(record.carLabel) ??
      buildCarLabel(make, model, normalizeYear(record.yearGuess), normalizeText(record.color)),
  };
}

export function normalizePhotoQa(raw: unknown): PhotoQa {
  const record = raw && typeof raw === "object" ? (raw as Record<string, unknown>) : {};
  const decisionRaw = normalizeText(record.decision)?.toLowerCase();
  const decision: QaDecision =
    decisionRaw === "pass" ||
    decisionRaw === "pass_with_warning" ||
    decisionRaw === "retry" ||
    decisionRaw === "fail"
      ? decisionRaw
      : "fail";

  return {
    sameVehicleScore: clampScore(record.sameVehicleScore, 0),
    sameModelScore: clampScore(record.sameModelScore, 0),
    sameColorScore: clampScore(record.sameColorScore, 0),
    sameCustomizationScore: clampScore(record.sameCustomizationScore, 0),
    customizationDiffs: normalizeIssueList(record.customizationDiffs),
    backgroundMatchScore: clampScore(record.backgroundMatchScore, 0),
    artifactFlags: normalizeIssueList(record.artifactFlags),
    decision,
    reason: normalizeText(record.reason) ?? "QA failed",
  };
}

export function getPrimaryPhotoAnalysis(analyses: Array<PhotoAnalysis | undefined>) {
  return analyses
    .filter((analysis): analysis is PhotoAnalysis => Boolean(analysis))
    .sort((a, b) => b.identityConfidence - a.identityConfidence)[0] ?? null;
}

export function buildPreserveSummary(analysis?: PhotoAnalysis | null) {
  if (!analysis) return [];
  const summary = [analysis.carLabel]
    .concat(analysis.customFeatures.filter((feature) => feature.severity !== "minor").map((feature) => feature.label))
    .filter(Boolean);
  return summary.slice(0, 4);
}
