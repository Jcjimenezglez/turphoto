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

export type MotionState = "parked" | "moving" | "rolling_shot" | "unknown";

export type CropState = "full_vehicle" | "tight_crop" | "partial_cutoff" | "occluded" | "unknown";

export type SurfaceState = "dry" | "wet" | "rain_spots" | "dusty" | "road_spray" | "unknown";

export type CustomFeatureSeverity = "critical" | "important" | "minor";

export type QaDecision = "pass" | "pass_with_warning" | "retry" | "fail";

export type CustomFeatureTag =
  | "body_finish"
  | "wheels"
  | "aftermarket_wheels"
  | "matte_wrap"
  | "gloss_wrap"
  | "roof_rack"
  | "roof_box"
  | "glass"
  | "trim"
  | "accessories"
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
  motionState: MotionState;
  materialProfile: string | null;
  wheelSpec: string | null;
  accessorySummary: string | null;
  vehiclePose: string | null;
  cameraProfile: string | null;
  cropState: CropState;
  surfaceState: SurfaceState;
  reflectionProfile: string | null;
  issues: string[];
  riskFlags: string[];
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
  lightingMatchScore: number;
  artifactFlags: string[];
  decision: QaDecision;
  reason: string;
};

export type InputPhotoMeta = {
  width?: number | null;
  height?: number | null;
  warnings?: string[];
};

export type InputQualityAssessment = {
  score: number;
  label: QualityLabel;
  reasons: string[];
  isStrong: boolean;
};

export type QualityLabel = "Bad" | "Needs work" | "Excellent";

function normalizeScore(value: unknown, fallback: number) {
  const numeric =
    typeof value === "number"
      ? value
      : typeof value === "string"
        ? Number(value.trim())
        : Number.NaN;

  if (!Number.isFinite(numeric)) return fallback;

  if (numeric > 1 && numeric <= 10) return Math.min(1, Math.max(0, numeric / 10));
  if (numeric > 10 && numeric <= 100) return Math.min(1, Math.max(0, numeric / 100));

  return Math.min(1, Math.max(0, numeric));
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
  if (typeof value === "string") {
    const single = normalizeText(value);
    return single ? [single] : [];
  }
  if (!Array.isArray(value)) return [];
  return value
    .map((item) => normalizeText(item))
    .filter((item): item is string => Boolean(item))
    .slice(0, 8);
}

function normalizeMotionState(value: unknown): MotionState {
  const v = normalizeText(value)?.toLowerCase().replace(/[\s-]+/g, "_");
  switch (v) {
    case "parked":
    case "stationary":
    case "static":
      return "parked";
    case "moving":
    case "driving":
    case "in_motion":
      return "moving";
    case "rolling_shot":
    case "rolling":
      return "rolling_shot";
    default:
      return "unknown";
  }
}

function normalizeCropState(value: unknown): CropState {
  const v = normalizeText(value)?.toLowerCase().replace(/[\s-]+/g, "_");
  switch (v) {
    case "full_vehicle":
    case "full_car":
      return "full_vehicle";
    case "tight_crop":
    case "tight":
      return "tight_crop";
    case "partial_cutoff":
    case "cutoff":
    case "cut_off":
      return "partial_cutoff";
    case "occluded":
    case "obstructed":
      return "occluded";
    default:
      return "unknown";
  }
}

function normalizeSurfaceState(value: unknown): SurfaceState {
  const v = normalizeText(value)?.toLowerCase().replace(/[\s-]+/g, "_");
  switch (v) {
    case "dry":
      return "dry";
    case "wet":
      return "wet";
    case "rain_spots":
    case "rain_drops":
    case "droplets":
      return "rain_spots";
    case "dusty":
      return "dusty";
    case "road_spray":
    case "spray":
      return "road_spray";
    default:
      return "unknown";
  }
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
      return "wheels";
    case "wheel_spec":
    case "wheel":
      return "wheels";
    case "aftermarket":
      return "aftermarket_wheels";
    case "body_finish":
    case "finish":
    case "material":
      return "body_finish";
    case "matte_wrap":
      return "matte_wrap";
    case "gloss_wrap":
    case "wrap":
      return "gloss_wrap";
    case "glass":
      return "glass";
    case "trim":
      return "trim";
    case "accessories":
      return "accessories";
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
        confidence: normalizeScore(record.confidence, 0.7),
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
    editabilityScore: normalizeScore(record.editabilityScore, 0.5),
    identityConfidence: normalizeScore(record.identityConfidence, 0.5),
    motionState: normalizeMotionState(record.motionState),
    materialProfile: normalizeText(record.materialProfile),
    wheelSpec: normalizeText(record.wheelSpec),
    accessorySummary: normalizeText(record.accessorySummary),
    vehiclePose: normalizeText(record.vehiclePose),
    cameraProfile: normalizeText(record.cameraProfile),
    cropState: normalizeCropState(record.cropState),
    surfaceState: normalizeSurfaceState(record.surfaceState),
    reflectionProfile: normalizeText(record.reflectionProfile),
    issues: normalizeIssueList(record.issues),
    riskFlags: normalizeIssueList(record.riskFlags),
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
    sameVehicleScore: normalizeScore(record.sameVehicleScore, 0),
    sameModelScore: normalizeScore(record.sameModelScore, 0),
    sameColorScore: normalizeScore(record.sameColorScore, 0),
    sameCustomizationScore: normalizeScore(record.sameCustomizationScore, 0),
    customizationDiffs: normalizeIssueList(record.customizationDiffs),
    backgroundMatchScore: normalizeScore(record.backgroundMatchScore, 0),
    lightingMatchScore: normalizeScore(record.lightingMatchScore, 0.5),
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
  const summary = [analysis.carLabel, analysis.materialProfile, analysis.wheelSpec, analysis.accessorySummary]
    .concat(
      analysis.customFeatures
        .filter((feature) => feature.severity !== "minor")
        .map((feature) => feature.label)
    )
    .filter(Boolean);
  return Array.from(new Set(summary)).slice(0, 6);
}

function clampPercent(value: number) {
  return Math.min(100, Math.max(0, Math.round(value)));
}

function clampWeight(value: number, max: number) {
  return Math.min(max, Math.max(0, value));
}

function matchesAny(items: string[], pattern: RegExp) {
  return items.some((item) => pattern.test(item));
}

export function deriveInputQualityAssessment(
  analysis?: PhotoAnalysis | null,
  meta?: InputPhotoMeta | null
): InputQualityAssessment {
  if (!analysis) {
    return {
      score: 25,
      label: "Bad",
      reasons: ["Vehicle analysis unavailable, so quality confidence is limited."],
      isStrong: false,
    };
  }

  const warnings = meta?.warnings ?? [];
  const issues = analysis.issues.map((issue) => issue.toLowerCase());
  const riskFlags = analysis.riskFlags.map((flag) => flag.toLowerCase());
  const combinedFlags = issues.concat(riskFlags);
  const width = meta?.width ?? 0;
  const height = meta?.height ?? 0;

  let technicalScore = 35;
  let framingScore = 25;
  let backgroundScore = 20;
  let editabilityScore = 20;
  const reasons: string[] = [];

  if (width > 0 && height > 0) {
    if (width >= 5000 && height >= 3000) {
      reasons.push("Meets Turo minimum resolution.");
    } else {
      technicalScore -= width < 3000 || height < 2000 ? 18 : 10;
      reasons.push("Below Turo minimum export resolution.");
    }
    if (height > width) {
      technicalScore -= 10;
      reasons.push("Portrait framing is not accepted by Turo.");
    }
  }

  if (warnings.includes("Small")) {
    technicalScore -= 8;
  }

  if (analysis.photoType === "exterior" && analysis.viewAngle !== "unknown") {
    reasons.push("Exterior angle is usable for a Turo listing.");
  } else if (analysis.photoType === "exterior") {
    framingScore -= 6;
    reasons.push("Exterior angle is unclear for Turo framing.");
  }

  if (analysis.cropState === "full_vehicle") {
    reasons.push("Vehicle framing is safe for Turo crops.");
  } else if (analysis.cropState === "tight_crop") {
    framingScore -= 8;
    reasons.push("Vehicle is framed a bit tightly for Turo crop safety.");
  } else if (analysis.cropState === "partial_cutoff") {
    framingScore -= 14;
    reasons.push("Vehicle is partially cut off, which hurts Turo framing.");
  } else if (analysis.cropState === "occluded") {
    framingScore -= 18;
    reasons.push("Vehicle is occluded, which is poor for Turo listing quality.");
  }

  if (analysis.motionState === "moving" || analysis.motionState === "rolling_shot") {
    framingScore -= 6;
    reasons.push("Motion makes a clean Turo-style listing image harder.");
  }

  if (matchesAny(combinedFlags, /blur|grain|noise|out of focus|wide-angle|distortion/)) {
    technicalScore -= 10;
    reasons.push("Technical quality issues reduce Turo readiness.");
  }

  if (matchesAny(combinedFlags, /busy|distract|reflection|glare|parked cars|background/)) {
    backgroundScore -= 8;
    reasons.push("Background distractions reduce listing quality.");
  }

  if (analysis.reflectionProfile && /strong|busy|glare|tree|skyline/i.test(analysis.reflectionProfile)) {
    backgroundScore -= 5;
  }

  if (analysis.surfaceState === "wet" || analysis.surfaceState === "rain_spots" || analysis.surfaceState === "road_spray") {
    backgroundScore -= 3;
    reasons.push("Surface/weather conditions make the image harder to cleanly present.");
  }

  editabilityScore = clampWeight(
    analysis.editabilityScore * 10 + analysis.identityConfidence * 10,
    20
  );

  if (analysis.identityConfidence < 0.8) {
    reasons.push("Vehicle identity confidence is not perfect.");
  }

  const score = clampPercent(technicalScore + framingScore + backgroundScore + editabilityScore);

  if (score >= 90) {
    reasons.unshift("This upload is already very strong for Turo.");
  } else if (score < 70) {
    reasons.unshift("This upload has clear quality issues relative to Turo standards.");
  }

  return {
    score,
    label: getQualityLabel(score),
    reasons: Array.from(new Set(reasons)).slice(0, 5),
    isStrong: score >= 86,
  };
}

export function getQualityLabel(score: number): QualityLabel {
  if (score >= 86) return "Excellent";
  if (score >= 61) return "Needs work";
  return "Bad";
}
