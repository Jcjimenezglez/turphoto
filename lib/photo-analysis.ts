export type BrandFamily = "tesla" | "other" | "unknown";

export type VehicleModel = string;
export type TeslaModel = VehicleModel;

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

export type ShotType =
  | "front_3_4"
  | "rear_3_4"
  | "front"
  | "rear"
  | "passenger_side"
  | "driver_side"
  | "view_from_front_door"
  | "front_seats"
  | "back_seats_from_front_side"
  | "dashboard_mid_backseat"
  | "dashboard_closeup"
  | "trunk"
  | "unknown";

export type MotionState = "parked" | "moving" | "rolling_shot" | "unknown";

export type CropState = "full_vehicle" | "tight_crop" | "partial_cutoff" | "occluded" | "unknown";

export type SurfaceState = "dry" | "wet" | "rain_spots" | "dusty" | "road_spray" | "unknown";

export type FacingDirection = "left" | "right" | "straight" | "unknown";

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
  | "logo"
  | "emblem"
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
  model: VehicleModel;
  modelLabel: string | null;
  yearGuess: number | null;
  color: string | null;
  photoType: PhotoType;
  viewAngle: ViewAngle;
  shotType: ShotType;
  facingDirection: FacingDirection;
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
  sceneConsistencyScore: number;
  artifactFlags: string[];
  decision: QaDecision;
  reason: string;
};

export type SceneAnchor = {
  enhancedUrl: string;
  originalUrl?: string | null;
  background: string;
  lighting: string;
  analysis: PhotoAnalysis | null;
  shotId?: string | null;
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

function normalizeFacingDirection(value: unknown): FacingDirection {
  const v = normalizeText(value)?.toLowerCase().replace(/[\s-]+/g, "_");
  switch (v) {
    case "left":
    case "facing_left":
    case "points_left":
      return "left";
    case "right":
    case "facing_right":
    case "points_right":
      return "right";
    case "straight":
    case "center":
    case "head_on":
      return "straight";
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

function normalizeShotType(value: unknown): ShotType {
  const v = normalizeText(value)?.toLowerCase().replace(/['’]/g, "").replace(/[\s-]+/g, "_");
  switch (v) {
    case "front_3_4":
    case "front_three_quarter":
    case "front_three_quarter_angle":
      return "front_3_4";
    case "rear_3_4":
    case "rear_three_quarter":
    case "rear_three_quarter_angle":
      return "rear_3_4";
    case "front":
      return "front";
    case "rear":
      return "rear";
    case "passenger_side":
    case "passengers_side":
    case "passengerside":
    case "right_side":
      return "passenger_side";
    case "driver_side":
    case "drivers_side":
    case "driverside":
    case "left_side":
      return "driver_side";
    case "view_from_front_door":
    case "from_front_door":
    case "front_door_view":
      return "view_from_front_door";
    case "front_seats":
    case "frontseat":
    case "front_seat":
      return "front_seats";
    case "back_seats_from_front_side":
    case "back_seats":
    case "rear_seats_from_front_side":
    case "rear_seats":
      return "back_seats_from_front_side";
    case "dashboard_mid_backseat":
    case "dashboard_from_mid_backseat":
    case "dashboard_backseat":
      return "dashboard_mid_backseat";
    case "dashboard_closeup":
    case "dashboard_close_up":
    case "dashboard_close":
      return "dashboard_closeup";
    case "trunk":
      return "trunk";
    default:
      return "unknown";
  }
}

function inferLegacyShotType(photoType: PhotoType, viewAngle: ViewAngle): ShotType {
  if (photoType === "trunk") return "trunk";
  if (photoType === "dashboard") return "dashboard_mid_backseat";
  if (photoType === "seats") return "front_seats";
  if (photoType === "interior") return "view_from_front_door";
  if (photoType === "exterior") {
    if (viewAngle === "front_three_quarter") return "front_3_4";
    if (viewAngle === "rear_three_quarter") return "rear_3_4";
    if (viewAngle === "front") return "front";
    if (viewAngle === "rear") return "rear";
  }
  return "unknown";
}

function normalizeGenericModel(value: string) {
  return value
    .toLowerCase()
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "") || "unknown";
}

export function normalizeTeslaModel(value: unknown): VehicleModel {
  const v = normalizeText(value)?.toLowerCase().replace(/[\s-]+/g, "_");
  if (!v) return "unknown";

  if (/cyber_?truck|truck/.test(v)) return "cybertruck";
  if (/roadster/.test(v)) return "roadster";
  if (/model_?3|tesla_?3/.test(v)) return "model_3";
  if (/model_?y|tesla_?y/.test(v)) return "model_y";
  if (/model_?s|tesla_?s/.test(v)) return "model_s";
  if (/model_?x|tesla_?x/.test(v)) return "model_x";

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
      return normalizeGenericModel(v);
  }
}

export function formatTeslaModel(model: VehicleModel): string | null {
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
      return model && model !== "unknown"
        ? model
            .replace(/_/g, " ")
            .replace(/\b\w/g, (char) => char.toUpperCase())
        : null;
  }
}

function inferBrandFamily(make: string | null, model: VehicleModel): BrandFamily {
  if ((make && make.toLowerCase() === "tesla") || ["model_3", "model_y", "model_s", "model_x", "cybertruck", "roadster"].includes(model)) {
    return "tesla";
  }
  if ((make && make.trim()) || (model && model !== "unknown")) return "other";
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
    case "logo":
    case "brand_logo":
    case "manufacturer_logo":
      return "logo";
    case "emblem":
    case "badge":
    case "manufacturer_badge":
      return "emblem";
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

function containsBareMetalClaim(value: string | null | undefined) {
  return /\bstainless(?:\s+steel)?\b|\bunpainted\b|\bbare metal\b|\braw metal\b/i.test(value ?? "");
}

function containsCoatedFinishCue(value: string | null | undefined) {
  return /\bmatte\b|\bsatin\b|\bgloss\b|\bglossy\b|\bwrap\b|\bwrapped\b|\bppf\b|\bfilm\b|\bcoated\b|\bpaint(?:ed)?\b/i.test(value ?? "");
}

function hasWarmMetallicTone(value: string | null | undefined) {
  return /\bbronze\b|\bcopper\b|\bgold\b|\bamber\b|\bchampagne\b/i.test(value ?? "");
}

function hasReflectiveMatteCue(value: string | null | undefined) {
  return /\bmatte\b|\bsatin\b|\blow sheen\b|\bsoft sheen\b|\breflective matte\b|\bmatte with reflections\b/i.test(value ?? "");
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

function sanitizeAnalysisColor(
  color: string | null,
  model: VehicleModel,
  materialProfile: string | null,
  customFeatures: CustomFeature[],
  reflectionProfile: string | null
) {
  if (!color) return null;
  const stripped = color
    .replace(/\s*\((?:unpainted|bare metal|raw metal|stainless(?:\s+steel)?)\)\s*/gi, " ")
    .replace(/\s+/g, " ")
    .trim();
  const sanitized = stripped || null;
  if (!sanitized) return null;
  if (model !== "cybertruck") return sanitized;

  const featureText = customFeatures.map((feature) => feature.label).join(" ");
  const hasBareMetal = containsBareMetalClaim(sanitized);
  const hasCoatedCue =
    containsCoatedFinishCue(materialProfile) ||
    containsCoatedFinishCue(featureText) ||
    customFeatures.some((feature) => feature.tag === "matte_wrap" || feature.tag === "gloss_wrap");
  const hasWarmMetallicName = hasWarmMetallicTone(sanitized);
  const hasStrongWarmReflection =
    hasWarmMetallicName &&
    /\bwarm\b|\bgolden\b|\bsunset\b|\bstrong\b|\bbusy\b|\bskyline\b|\btree\b|\bglare\b/i.test(reflectionProfile ?? "");
  const looksReflectiveButNotBodyColor =
    hasWarmMetallicName &&
    /\breflection|reflections|reflective|skyline|trees|glass|glare|highlight|environment\b/i.test(
      reflectionProfile ?? ""
    );

  if (hasBareMetal && hasCoatedCue) return null;
  if (hasBareMetal) return null;
  if (model === "cybertruck" && hasWarmMetallicName) return null;
  if (model === "cybertruck" && looksReflectiveButNotBodyColor) return null;
  if (model === "cybertruck" && hasStrongWarmReflection) return null;
  return sanitized;
}

function sanitizeMaterialProfile(
  materialProfile: string | null,
  model: VehicleModel,
  color: string | null,
  customFeatures: CustomFeature[]
) {
  if (!materialProfile) return null;
  if (model !== "cybertruck") return materialProfile;

  const featureText = customFeatures.map((feature) => feature.label).join(" ");
  const hasBareMetal = containsBareMetalClaim(materialProfile);
  const hasCoatedCue =
    containsCoatedFinishCue(color) ||
    containsCoatedFinishCue(featureText) ||
    customFeatures.some((feature) => feature.tag === "matte_wrap" || feature.tag === "gloss_wrap");
  const matteReflectiveFeature = customFeatures.find((feature) =>
    hasReflectiveMatteCue(feature.label) ||
    feature.tag === "matte_wrap" ||
    (feature.tag === "body_finish" && /matte|satin/i.test(feature.label))
  );

  if (!hasBareMetal || !hasCoatedCue) return materialProfile;

  const finishFeature = matteReflectiveFeature ?? customFeatures.find((feature) =>
    containsCoatedFinishCue(feature.label) ||
    feature.tag === "matte_wrap" ||
    feature.tag === "gloss_wrap" ||
    feature.tag === "body_finish"
  );

  return finishFeature?.label ?? "matte or satin custom finish with environmental reflections";
}

function buildCarLabel(make: string | null, model: VehicleModel, yearGuess: number | null, color: string | null) {
  const parts = [make, formatTeslaModel(model), yearGuess ? String(yearGuess) : null, color].filter(Boolean);
  return parts.length ? parts.join(" ") : null;
}

export function getSafeCarLabel(input: {
  make?: string | null;
  model?: VehicleModel | string | null;
  modelLabel?: string | null;
  yearGuess?: number | null;
  color?: string | null;
  carLabel?: string | null;
} | null | undefined) {
  if (!input) return null;
  const rawCarLabel = normalizeText(input.carLabel);
  if (rawCarLabel && !containsBareMetalClaim(rawCarLabel)) return rawCarLabel;

  const make = normalizeText(input.make);
  const model =
    typeof input.model === "string" ? normalizeTeslaModel(input.model) : (input.model ?? "unknown");
  const modelLabel = normalizeText(input.modelLabel) ?? formatTeslaModel(model);
  const yearGuess = input.yearGuess ?? null;
  const color = normalizeText(input.color);
  const rebuilt = [make, modelLabel, yearGuess ? String(yearGuess) : null, color].filter(Boolean).join(" ");
  return rebuilt || rawCarLabel || null;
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

  const photoType = normalizePhotoType(record.photoType);
  const viewAngle = normalizeViewAngle(record.viewAngle);
  const shotType = normalizeShotType(record.shotType);
  const reflectionProfile = normalizeText(record.reflectionProfile);
  const rawColor = normalizeText(record.color);
  const rawMaterialProfile = normalizeText(record.materialProfile);
  const color = sanitizeAnalysisColor(rawColor, model, rawMaterialProfile, customFeatures, reflectionProfile);
  const materialProfile = sanitizeMaterialProfile(rawMaterialProfile, model, color, customFeatures);
  const yearGuess = normalizeYear(record.yearGuess);

  return {
    brandFamily: inferBrandFamily(make, model),
    make,
    model,
    modelLabel: formatTeslaModel(model),
    yearGuess,
    color,
    photoType,
    viewAngle,
    shotType: shotType === "unknown" ? inferLegacyShotType(photoType, viewAngle) : shotType,
    facingDirection: normalizeFacingDirection(record.facingDirection),
    editabilityScore: normalizeScore(record.editabilityScore, 0.5),
    identityConfidence: normalizeScore(record.identityConfidence, 0.5),
    motionState: normalizeMotionState(record.motionState),
    materialProfile,
    wheelSpec: normalizeText(record.wheelSpec),
    accessorySummary: normalizeText(record.accessorySummary),
    vehiclePose: normalizeText(record.vehiclePose),
    cameraProfile: normalizeText(record.cameraProfile),
    cropState: normalizeCropState(record.cropState),
    surfaceState: normalizeSurfaceState(record.surfaceState),
    reflectionProfile,
    issues: normalizeIssueList(record.issues),
    riskFlags: normalizeIssueList(record.riskFlags),
    customFeatures,
    customFeatureConfidence,
    carLabel:
      normalizeText(record.carLabel) ??
      buildCarLabel(make, model, yearGuess, color),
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
    sceneConsistencyScore: normalizeScore(record.sceneConsistencyScore, 1),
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

export function getCanonicalBatchAnalysis(analyses: Array<PhotoAnalysis | undefined>) {
  const candidates = analyses.filter((analysis): analysis is PhotoAnalysis => Boolean(analysis));
  if (!candidates.length) return null;

  return (
    [...candidates].sort((a, b) => {
      const exteriorBonus = (analysis: PhotoAnalysis) => (analysis.photoType === "exterior" ? 1 : 0);
      const modelBonus = (analysis: PhotoAnalysis) => (analysis.model !== "unknown" ? 1 : 0);
      const shotBonus = (analysis: PhotoAnalysis) => (analysis.shotType !== "unknown" ? 1 : 0);
      const featuresBonus = (analysis: PhotoAnalysis) => analysis.customFeatures.length;

      return (
        exteriorBonus(b) - exteriorBonus(a) ||
        modelBonus(b) - modelBonus(a) ||
        shotBonus(b) - shotBonus(a) ||
        b.identityConfidence - a.identityConfidence ||
        b.editabilityScore - a.editabilityScore ||
        featuresBonus(b) - featuresBonus(a)
      );
    })[0] ?? null
  );
}

function mergeFeatureLists(primary: CustomFeature[], secondary: CustomFeature[]) {
  const merged = [...primary];
  const seen = new Set(primary.map((feature) => `${feature.tag}:${feature.label.toLowerCase()}`));

  for (const feature of secondary) {
    const key = `${feature.tag}:${feature.label.toLowerCase()}`;
    if (seen.has(key)) continue;
    seen.add(key);
    merged.push(feature);
  }

  return merged;
}

function averageFeatureConfidence(features: CustomFeature[]) {
  if (!features.length) return 0;
  return features.reduce((total, feature) => total + feature.confidence, 0) / features.length;
}

export function mergePhotoWithCanonicalAnalysis(
  analysis: PhotoAnalysis | null | undefined,
  canonical: PhotoAnalysis | null | undefined
) {
  if (!analysis && !canonical) return null;
  if (!analysis) return canonical ?? null;
  if (!canonical) return analysis;

  const customFeatures = mergeFeatureLists(analysis.customFeatures, canonical.customFeatures);
  const make = canonical.make ?? analysis.make;
  const model = canonical.model !== "unknown" ? canonical.model : analysis.model;
  const yearGuess = canonical.yearGuess ?? analysis.yearGuess;
  const color = canonical.color ?? analysis.color;
  const materialProfile = analysis.materialProfile ?? canonical.materialProfile;
  const carLabel = buildCarLabel(make, model, yearGuess, color);

  return {
    ...analysis,
    brandFamily: canonical.brandFamily !== "unknown" ? canonical.brandFamily : analysis.brandFamily,
    make,
    model,
    modelLabel: formatTeslaModel(model) ?? canonical.modelLabel ?? analysis.modelLabel,
    yearGuess,
    color,
    shotType: analysis.shotType !== "unknown" ? analysis.shotType : canonical.shotType,
    facingDirection: analysis.facingDirection !== "unknown" ? analysis.facingDirection : canonical.facingDirection,
    identityConfidence: Math.max(analysis.identityConfidence, Math.min(0.98, canonical.identityConfidence * 0.98)),
    materialProfile,
    wheelSpec: analysis.wheelSpec ?? canonical.wheelSpec,
    accessorySummary: analysis.accessorySummary ?? canonical.accessorySummary,
    customFeatures,
    customFeatureConfidence: averageFeatureConfidence(customFeatures),
    carLabel,
  } satisfies PhotoAnalysis;
}

export function normalizeSceneAnchor(raw: unknown): SceneAnchor | null {
  if (!raw || typeof raw !== "object") return null;
  const record = raw as Record<string, unknown>;
  const enhancedUrl = normalizeText(record.enhancedUrl);
  const background = normalizeText(record.background);
  const lighting = normalizeText(record.lighting);

  if (!enhancedUrl || !background || !lighting) return null;

  return {
    enhancedUrl,
    originalUrl: normalizeText(record.originalUrl),
    background,
    lighting,
    analysis: record.analysis ? normalizePhotoAnalysis(record.analysis) : null,
    shotId: normalizeText(record.shotId),
  };
}

export function buildPreserveSummary(analysis?: PhotoAnalysis | null) {
  if (!analysis) return [];
  const priorityFeatureLabels = analysis.customFeatures
    .filter(
      (feature) =>
        feature.confidence >= 0.55 &&
        (feature.tag === "logo" ||
          feature.tag === "emblem" ||
          feature.tag === "badge_change" ||
          /logo|badge|emblem|wordmark|manufacturer/i.test(feature.label))
    )
    .map((feature) => feature.label);
  const summary = [getSafeCarLabel(analysis)]
    .concat(priorityFeatureLabels)
    .concat([analysis.materialProfile, analysis.wheelSpec, analysis.accessorySummary, analysis.facingDirection !== "unknown" ? `facing ${analysis.facingDirection}` : null])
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
