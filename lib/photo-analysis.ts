import { refineDetectedBodyColor } from "@/lib/body-color";
import {
  getTeslaPaintRiskFlags,
  resolveTeslaPaint,
  type TeslaPaintMatch,
} from "@/lib/tesla-paint-codes";
import {
  formatTeslaTrimDisplayLabel,
  getTeslaTrimReferenceEntry,
  normalizeTeslaTrimId,
} from "@/lib/tesla-model-reference-library";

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
  | "wheel_closeup"
  | "exterior_detail"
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

export type ResolutionMode =
  | "exact_year"
  | "year_range"
  | "generation_only"
  | "user_confirmed"
  | "unknown";

export type PreservePriority = "critical" | "high" | "medium" | "low";

export type GenerationSensitivity = "critical" | "high" | "medium" | "low";

export type PartObservationValue = string | number | boolean | null;

export type PartObservation = {
  value: PartObservationValue;
  confidence: number;
  visibility?: number | null;
  evidenceSource?: string | null;
  generationSensitivity?: GenerationSensitivity | null;
  preservePriority?: PreservePriority | null;
};

export type VehicleAreaVisibility = {
  front: number;
  rear: number;
  driverSide: number;
  passengerSide: number;
  dashboard: number;
  rearCabin: number;
  wheelFront: number;
  wheelRear: number;
};

export type PartObservationSection = Record<string, PartObservation>;

export type ObservedFacts = {
  vehicleAreaVisibility: VehicleAreaVisibility;
  exterior: PartObservationSection;
  wheelAndTire: PartObservationSection;
  interior: PartObservationSection;
};

export type IdentityCandidate = {
  brand: string | null;
  modelFamily: string | null;
  generationCode: string | null;
  exactYear: number | null;
  yearRange: [number, number] | null;
  trim: string | null;
  trimMatchScore: number;
  score: number;
  positiveEvidence: string[];
  negativeEvidence: string[];
};

export type RawIdentitySuggestions = {
  makeSuggestion: string | null;
  makeConfidence: number;
  modelSuggestion: string | null;
  modelConfidence: number;
  trimSuggestion: string | null;
  trimSuggestionConfidence: number;
  yearSuggestion: number | null;
  yearRangeSuggestion: [number, number] | null;
  bodyStyleSuggestion: string | null;
  brandEvidence: string[];
  trimEvidence: string[];
  topAlternatives: string[];
};

export type ResolvedIdentity = {
  brand: string | null;
  modelFamily: string | null;
  generationCode: string | null;
  exactYear: number | null;
  yearRange: [number, number] | null;
  suggestedTrim: string | null;
  suggestedTrimConfidence: number;
  lockedTrim: string | null;
  lockedTrimConfidence: number;
  trimSource: string | null;
  trimEvidence: string[];
  trimCandidates: string[];
  trimConfidence: number;
  identityConfidence: number;
  exactYearConfidence: number;
  needsUserConfirmation: boolean;
  resolutionMode: ResolutionMode;
  why: string[];
};

/** Where the camera lives and what class of background edit applies. */
export type SceneDomain = "exterior" | "interior_cabin" | "interior_macro" | "trunk" | "ambiguous";

/** How much real window glass exposes the outside world (not screen UI). */
export type GlassExposureBand = "none" | "sliver" | "moderate" | "large" | "unknown";

/** Pixel-content uprightness relative to gravity/horizon (not vehicle facingDirection). */
export type ContentOrientation =
  | "upright"
  | "rotated_90_cw"
  | "rotated_90_ccw"
  | "rotated_180"
  | "unknown";

/** Canonical edit mode: prompts, routing, and QA read this only (plus scene fields). */
export type EditStrategy =
  | "EXTERIOR_ENV_SWAP"
  | "INTERIOR_GLASS_ENV_SWAP"
  | "INTERIOR_CONSTRAINED_AMBIENT"
  | "TRUNK_OPENING";

/** Product-facing enhance routing: what the upload is and how to treat location vs lighting. */
export type EnhanceFrameKind =
  | "exterior_listing"
  | "interior_lighting_cleanup"
  | "interior_through_glass"
  | "trunk_opening";

export type SceneFramingClass =
  | "cabin_wide"
  | "dashboard_detail"
  | "control_macro"
  | "exterior_hero"
  | "trunk_opening"
  | "unknown";

export type SceneAndEditability = {
  photoType: PhotoType;
  viewAngle: ViewAngle;
  shotType: ShotType;
  facingDirection: FacingDirection;
  motionState: MotionState;
  cropState: CropState;
  surfaceState: SurfaceState;
  reflectionProfile: string | null;
  issues: string[];
  riskFlags: string[];
  editabilityScore: number;
  sceneDomain: SceneDomain;
  glassExposure: GlassExposureBand;
  /** True when a dashboard/infotainment screen shows a synthetic exterior (360 cam, maps), not real glass. */
  embeddedSyntheticExteriorInDisplay: boolean;
  embeddedSyntheticExteriorConfidence: number;
  framingClass: SceneFramingClass;
  /** Whether the photo pixels themselves are sideways/upside-down vs a natural upright view. */
  contentOrientation: ContentOrientation;
};

export type ExpertFeature = {
  part: string;
  feature: string;
  confidence: number;
  visibility: number | null;
  preservePriority: PreservePriority;
  generationSensitive: boolean;
};

export type GenerationContract = {
  expertFeatures: string[];
  mustPreserveFeatures: string[];
  mustPreserveParts: string[];
  forbiddenDrifts: string[];
  uncertainFeatures: string[];
  faceliftSensitiveAreas: string[];
  generationSensitiveParts: string[];
  partLockMap: Record<string, string[]>;
  wheelAndTireFingerprint: string[];
  interiorGenerationFingerprint: string[];
  conflictFlags: string[];
};

export type CueLibraryPartDefinition = {
  requiredCues: string[];
  optionalCues: string[];
  negativeCues: string[];
  photoWeights: Record<string, number>;
};

export type CueLibraryEntry = {
  brand: string;
  modelFamily: VehicleModel;
  generationCode: string;
  yearRange: [number, number];
  trim: string | null;
  parts: Record<string, CueLibraryPartDefinition>;
  hardNegatives: string[];
  generationLocks: string[];
};

export type PhotoAnalysis = {
  brandFamily: BrandFamily;
  make: string | null;
  model: VehicleModel;
  modelLabel: string | null;
  rawIdentitySuggestions: RawIdentitySuggestions | null;
  yearGuess: number | null;
  detectedColor: string | null;
  interiorColor?: string | null;
  color: string | null;
  paintReferenceHex: string | null;
  teslaPaint: TeslaPaintMatch | null;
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
  observedFacts: ObservedFacts | null;
  identityHypotheses: IdentityCandidate[];
  resolvedIdentity: ResolvedIdentity | null;
  sceneAndEditability: SceneAndEditability | null;
  generationContract: GenerationContract | null;
  /** Derived from scene composition + photo type; drives prompts and QA. */
  editStrategy: EditStrategy;
  /** Stable label for API/UI/prompts; recomputed when analysis is merged. */
  enhanceFrameKind?: EnhanceFrameKind;
  editFragilityScore?: number;
  authorityParts?: string[];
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
  partScores: Record<string, number | null>;
  partFailures: string[];
  hardBlockReasons: string[];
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
  /** When true on studio backgrounds, prompt asks for a natural ground contact shadow. */
  instantShadows?: boolean;
  /** Optional Keep-same polish mode; does not replace lighting selection. */
  enhanceMode?: "photo-enhancer" | "image-brightener" | "car-photo-beautifier" | null;
  /**
   * Image to send to the model. When set, original_url stays the uploaded
   * identity/shot reference and is not shown as a Before/After picker.
   */
  sourceImageUrl?: string | null;
  /** Home canvas size (`RESIZE_PRESETS` id). Generate/edit at this aspect; download matches. */
  resizePresetId?: string | null;
};

export type InputQualityAssessment = {
  score: number;
  label: QualityLabel;
  reasons: string[];
  isStrong: boolean;
};

export type QualityLabel = "Bad" | "Needs work" | "Excellent";

export type FeedbackSignal = {
  source: "analysis" | "qa" | "session";
  code: string;
  severity: "info" | "warning" | "critical";
  message: string;
};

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

function normalizeHexColor(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim().toUpperCase();
  const expanded = trimmed.startsWith("#") ? trimmed.slice(1) : trimmed;
  if (!/^[0-9A-F]{6}$/.test(expanded)) return null;
  return `#${expanded}`;
}

function stripDerivedTeslaPaintFlags(riskFlags: string[]) {
  return riskFlags.filter(
    (flag) => !/^tesla_paint_locked$|^tesla_paint_code_|^tesla_gray_family$|^tesla_dark_gray_sensitive$|^tesla_dark_tone$/i.test(flag)
  );
}

function buildTeslaPaintState(options: {
  make: string | null;
  model: VehicleModel;
  yearGuess: number | null;
  detectedColor: string | null;
  paintReferenceHex: string | null;
  riskFlags: string[];
}) {
  const baseRiskFlags = stripDerivedTeslaPaintFlags(options.riskFlags);
  const teslaPaint =
    inferBrandFamily(options.make, options.model) === "tesla"
      ? resolveTeslaPaint({
          colorText: options.detectedColor,
          paintCodeText: options.detectedColor,
          paintReferenceHex: options.paintReferenceHex,
          yearGuess: options.yearGuess,
          model: options.model,
        })
      : null;
  return {
    color: teslaPaint?.displayName ?? options.detectedColor,
    teslaPaint,
    riskFlags: Array.from(new Set([...baseRiskFlags, ...getTeslaPaintRiskFlags(teslaPaint)])),
  };
}

function normalizeBoolean(value: unknown) {
  if (typeof value === "boolean") return value;
  if (typeof value === "string") {
    const normalized = value.trim().toLowerCase();
    if (["true", "yes", "present", "visible"].includes(normalized)) return true;
    if (["false", "no", "absent", "not_visible"].includes(normalized)) return false;
  }
  return null;
}

function normalizeYear(value: unknown): number | null {
  if (typeof value === "number" && Number.isFinite(value)) return Math.round(value);
  if (typeof value === "string") {
    const match = value.match(/\b(20\d{2})\b/);
    if (match) return Number(match[1]);
  }
  return null;
}

function normalizeYearRange(value: unknown): [number, number] | null {
  if (Array.isArray(value) && value.length >= 2) {
    const start = normalizeYear(value[0]);
    const end = normalizeYear(value[1]);
    if (start && end) return start <= end ? [start, end] : [end, start];
  }
  if (typeof value === "string") {
    const matches = value.match(/(20\d{2})/g);
    if (matches && matches.length >= 2) {
      const start = Number(matches[0]);
      const end = Number(matches[1]);
      return start <= end ? [start, end] : [end, start];
    }
  }
  return null;
}

function normalizePartObservationValue(value: unknown): PartObservationValue {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "boolean") return value;
  const normalizedBoolean = normalizeBoolean(value);
  if (normalizedBoolean !== null) return normalizedBoolean;
  return normalizeText(value);
}

function normalizePreservePriority(value: unknown): PreservePriority | null {
  const v = normalizeText(value)?.toLowerCase();
  switch (v) {
    case "critical":
    case "high":
    case "medium":
    case "low":
      return v;
    default:
      return null;
  }
}

function normalizeGenerationSensitivity(value: unknown): GenerationSensitivity | null {
  const v = normalizeText(value)?.toLowerCase();
  switch (v) {
    case "critical":
    case "high":
    case "medium":
    case "low":
      return v;
    default:
      return null;
  }
}

function normalizePartObservation(value: unknown): PartObservation | null {
  if (value === null || value === undefined) return null;
  if (typeof value !== "object") {
    return {
      value: normalizePartObservationValue(value),
      confidence: 0.5,
      visibility: null,
      evidenceSource: null,
      generationSensitivity: null,
      preservePriority: null,
    };
  }

  const record = value as Record<string, unknown>;
  return {
    value: normalizePartObservationValue(record.value ?? record.label ?? record.name),
    confidence: normalizeScore(record.confidence, 0.5),
    visibility: typeof record.visibility === "number" ? normalizeScore(record.visibility, 0) : null,
    evidenceSource: normalizeText(record.evidenceSource ?? record.source),
    generationSensitivity: normalizeGenerationSensitivity(record.generationSensitivity),
    preservePriority: normalizePreservePriority(record.preservePriority),
  };
}

function normalizeVehicleAreaVisibility(value: unknown): VehicleAreaVisibility {
  const record = value && typeof value === "object" ? (value as Record<string, unknown>) : {};
  return {
    front: normalizeScore(record.front, 0),
    rear: normalizeScore(record.rear, 0),
    driverSide: normalizeScore(record.driverSide ?? record.driver_side, 0),
    passengerSide: normalizeScore(record.passengerSide ?? record.passenger_side, 0),
    dashboard: normalizeScore(record.dashboard, 0),
    rearCabin: normalizeScore(record.rearCabin ?? record.rear_cabin, 0),
    wheelFront: normalizeScore(record.wheelFront ?? record.frontWheel ?? record.front_wheel, 0),
    wheelRear: normalizeScore(record.wheelRear ?? record.rearWheel ?? record.rear_wheel, 0),
  };
}

function normalizeObservationSection(value: unknown): PartObservationSection {
  const record = value && typeof value === "object" ? (value as Record<string, unknown>) : {};
  const entries = Object.entries(record)
    .map(([key, item]) => {
      const observation = normalizePartObservation(item);
      return observation ? [key, observation] : null;
    })
    .filter((item): item is [string, PartObservation] => Boolean(item));
  return Object.fromEntries(entries);
}

function normalizeObservedFacts(value: unknown): ObservedFacts | null {
  if (!value || typeof value !== "object") return null;
  const record = value as Record<string, unknown>;
  const observedFacts: ObservedFacts = {
    vehicleAreaVisibility: normalizeVehicleAreaVisibility(
      record.vehicleAreaVisibility ?? record.vehicle_area_visibility
    ),
    exterior: normalizeObservationSection(record.exterior),
    wheelAndTire: normalizeObservationSection(record.wheelAndTire ?? record.wheel_and_tire),
    interior: normalizeObservationSection(record.interior),
  };

  const vis = observedFacts.vehicleAreaVisibility;
  const hasVisibilityPayload =
    record.vehicleAreaVisibility !== undefined || record.vehicle_area_visibility !== undefined;
  const hasNonzeroVisibility =
    vis.dashboard +
      vis.rearCabin +
      vis.front +
      vis.rear +
      vis.driverSide +
      vis.passengerSide +
      vis.wheelFront +
      vis.wheelRear >
    0.0001;

  const hasContent =
    hasVisibilityPayload ||
    hasNonzeroVisibility ||
    Object.keys(observedFacts.exterior).length > 0 ||
    Object.keys(observedFacts.wheelAndTire).length > 0 ||
    Object.keys(observedFacts.interior).length > 0;

  return hasContent ? observedFacts : null;
}

function normalizeIdentityCandidates(value: unknown): IdentityCandidate[] {
  if (!Array.isArray(value)) return [];
  return value
    .map((item) => {
      if (!item || typeof item !== "object") return null;
      const record = item as Record<string, unknown>;
      return {
        brand: normalizeText(record.brand),
        modelFamily: normalizeText(record.modelFamily ?? record.model_family),
        generationCode: normalizeText(record.generationCode ?? record.generation_code),
        exactYear: normalizeYear(record.exactYear ?? record.year),
        yearRange: normalizeYearRange(record.yearRange ?? record.year_range),
        trim: normalizeTeslaTrimId(normalizeText(record.trim)) ?? normalizeText(record.trim),
        trimMatchScore: normalizeScore(
          record.trimMatchScore ?? record.trim_match_score,
          normalizeText(record.trim) ? normalizeScore(record.score, 0) : 0
        ),
        score: normalizeScore(record.score, 0),
        positiveEvidence: normalizeIssueList(record.positiveEvidence ?? record.positive_evidence),
        negativeEvidence: normalizeIssueList(record.negativeEvidence ?? record.negative_evidence),
      } satisfies IdentityCandidate;
    })
    .filter((item): item is IdentityCandidate => Boolean(item))
    .sort((a, b) => b.score - a.score)
    .slice(0, 5);
}

function normalizeRawIdentitySuggestions(value: unknown): RawIdentitySuggestions | null {
  if (!value || typeof value !== "object") return null;
  const record = value as Record<string, unknown>;
  const normalized: RawIdentitySuggestions = {
    makeSuggestion: normalizeText(record.makeSuggestion ?? record.make_suggestion),
    makeConfidence: normalizeScore(record.makeConfidence ?? record.make_confidence, 0),
    modelSuggestion: normalizeText(record.modelSuggestion ?? record.model_suggestion),
    modelConfidence: normalizeScore(record.modelConfidence ?? record.model_confidence, 0),
    trimSuggestion:
      normalizeTeslaTrimId(normalizeText(record.trimSuggestion ?? record.trim_suggestion)) ??
      normalizeText(record.trimSuggestion ?? record.trim_suggestion),
    trimSuggestionConfidence: normalizeScore(
      record.trimSuggestionConfidence ?? record.trim_suggestion_confidence,
      0
    ),
    yearSuggestion: normalizeYear(record.yearSuggestion ?? record.year_suggestion),
    yearRangeSuggestion: normalizeYearRange(record.yearRangeSuggestion ?? record.year_range_suggestion),
    bodyStyleSuggestion: normalizeText(record.bodyStyleSuggestion ?? record.body_style_suggestion),
    brandEvidence: normalizeIssueList(record.brandEvidence ?? record.brand_evidence).slice(0, 8),
    trimEvidence: normalizeIssueList(record.trimEvidence ?? record.trim_evidence).slice(0, 8),
    topAlternatives: normalizeIssueList(record.topAlternatives ?? record.top_alternatives).slice(0, 6),
  };
  const hasContent =
    Boolean(normalized.makeSuggestion) ||
    Boolean(normalized.modelSuggestion) ||
    Boolean(normalized.trimSuggestion) ||
    Boolean(normalized.yearSuggestion) ||
    Boolean(normalized.yearRangeSuggestion) ||
    Boolean(normalized.bodyStyleSuggestion) ||
    normalized.brandEvidence.length > 0 ||
    normalized.trimEvidence.length > 0 ||
    normalized.topAlternatives.length > 0;
  return hasContent ? normalized : null;
}

function normalizeResolutionMode(value: unknown): ResolutionMode {
  const v = normalizeText(value)?.toLowerCase().replace(/[\s-]+/g, "_");
  switch (v) {
    case "exact_year":
    case "year_range":
    case "generation_only":
    case "user_confirmed":
      return v;
    default:
      return "unknown";
  }
}

function normalizeResolvedIdentity(value: unknown): ResolvedIdentity | null {
  if (!value || typeof value !== "object") return null;
  const record = value as Record<string, unknown>;
  const legacyTrimCandidates = normalizeIssueList(record.trimCandidates ?? record.trim_candidates)
    .map((item) => normalizeTeslaTrimId(item) ?? item)
    .filter(Boolean);
  const legacyTrimConfidence = normalizeScore(record.trimConfidence ?? record.trim_confidence, 0);
  const suggestedTrim = normalizeTeslaTrimId(normalizeText(record.suggestedTrim ?? record.suggested_trim)) ??
    normalizeText(record.suggestedTrim ?? record.suggested_trim) ??
    legacyTrimCandidates[0] ??
    null;
  const suggestedTrimConfidence = normalizeScore(
    record.suggestedTrimConfidence ?? record.suggested_trim_confidence,
    suggestedTrim ? legacyTrimConfidence : 0
  );
  const lockedTrim = normalizeTeslaTrimId(normalizeText(record.lockedTrim ?? record.locked_trim)) ??
    normalizeText(record.lockedTrim ?? record.locked_trim) ??
    (legacyTrimCandidates.length === 1 && legacyTrimConfidence >= 0.74 ? legacyTrimCandidates[0] ?? null : null);
  const lockedTrimConfidence = normalizeScore(
    record.lockedTrimConfidence ?? record.locked_trim_confidence,
    lockedTrim ? Math.max(legacyTrimConfidence, suggestedTrimConfidence) : 0
  );
  const resolved: ResolvedIdentity = {
    brand: normalizeText(record.brand),
    modelFamily: normalizeText(record.modelFamily ?? record.model_family),
    generationCode: normalizeText(record.generationCode ?? record.generation_code),
    exactYear: normalizeYear(record.exactYear ?? record.year),
    yearRange: normalizeYearRange(record.yearRange ?? record.year_range),
    suggestedTrim,
    suggestedTrimConfidence,
    lockedTrim,
    lockedTrimConfidence,
    trimSource: normalizeText(record.trimSource ?? record.trim_source),
    trimEvidence: normalizeIssueList(record.trimEvidence ?? record.trim_evidence ?? record.why),
    trimCandidates: lockedTrim ? [lockedTrim] : [],
    trimConfidence: lockedTrimConfidence,
    identityConfidence: normalizeScore(record.identityConfidence, 0),
    exactYearConfidence: normalizeScore(record.exactYearConfidence, 0),
    needsUserConfirmation: Boolean(record.needsUserConfirmation),
    resolutionMode: normalizeResolutionMode(record.resolutionMode),
    why: normalizeIssueList(record.why),
  };
  return resolved.brand || resolved.modelFamily || resolved.generationCode ? resolved : null;
}

function mergeRawIdentitySuggestions(
  primary: RawIdentitySuggestions | null | undefined,
  secondary: RawIdentitySuggestions | null | undefined
) {
  if (!primary && !secondary) return null;
  if (!primary) return secondary ?? null;
  if (!secondary) return primary;
  return {
    makeSuggestion:
      primary.makeConfidence >= secondary.makeConfidence
        ? primary.makeSuggestion ?? secondary.makeSuggestion
        : secondary.makeSuggestion ?? primary.makeSuggestion,
    makeConfidence: Math.max(primary.makeConfidence, secondary.makeConfidence),
    modelSuggestion:
      primary.modelConfidence >= secondary.modelConfidence
        ? primary.modelSuggestion ?? secondary.modelSuggestion
        : secondary.modelSuggestion ?? primary.modelSuggestion,
    modelConfidence: Math.max(primary.modelConfidence, secondary.modelConfidence),
    trimSuggestion:
      primary.trimSuggestionConfidence >= secondary.trimSuggestionConfidence
        ? primary.trimSuggestion ?? secondary.trimSuggestion
        : secondary.trimSuggestion ?? primary.trimSuggestion,
    trimSuggestionConfidence: Math.max(
      primary.trimSuggestionConfidence,
      secondary.trimSuggestionConfidence
    ),
    yearSuggestion: primary.yearSuggestion ?? secondary.yearSuggestion,
    yearRangeSuggestion: primary.yearRangeSuggestion ?? secondary.yearRangeSuggestion,
    bodyStyleSuggestion: primary.bodyStyleSuggestion ?? secondary.bodyStyleSuggestion,
    brandEvidence: Array.from(new Set([...primary.brandEvidence, ...secondary.brandEvidence])).slice(0, 8),
    trimEvidence: Array.from(new Set([...primary.trimEvidence, ...secondary.trimEvidence])).slice(0, 8),
    topAlternatives: Array.from(new Set([...primary.topAlternatives, ...secondary.topAlternatives])).slice(0, 6),
  } satisfies RawIdentitySuggestions;
}

function normalizeSceneDomain(value: unknown): SceneDomain | null {
  const v = normalizeText(value)?.toLowerCase().replace(/[\s-]+/g, "_");
  switch (v) {
    case "exterior":
      return "exterior";
    case "interior_cabin":
    case "interior":
    case "cabin":
      return "interior_cabin";
    case "interior_macro":
    case "macro":
    case "dashboard_macro":
      return "interior_macro";
    case "trunk":
      return "trunk";
    case "ambiguous":
    case "mixed":
    case "unknown_scene":
      return "ambiguous";
    default:
      return null;
  }
}

function normalizeGlassExposure(value: unknown): GlassExposureBand | null {
  const v = normalizeText(value)?.toLowerCase();
  switch (v) {
    case "none":
    case "no_windows":
      return "none";
    case "sliver":
    case "minimal":
    case "tiny":
      return "sliver";
    case "moderate":
    case "medium":
      return "moderate";
    case "large":
    case "wide":
    case "expansive":
      return "large";
    case "unknown":
      return "unknown";
    default:
      return null;
  }
}

function normalizeContentOrientation(value: unknown): ContentOrientation {
  const v = normalizeText(value)?.toLowerCase().replace(/[\s-]+/g, "_") ?? "";
  switch (v) {
    case "upright":
    case "correct":
    case "level":
    case "normal":
      return "upright";
    case "rotated_90_cw":
    case "rotated_90_clockwise":
    case "90_cw":
      return "rotated_90_cw";
    case "rotated_90_ccw":
    case "rotated_90_counterclockwise":
    case "rotated_90_anticlockwise":
    case "90_ccw":
      return "rotated_90_ccw";
    case "rotated_180":
    case "upside_down":
    case "inverted":
      return "rotated_180";
    default:
      if (/90.*ccw|ccw.*90|counter.?clockwise|anticlockwise/.test(v)) return "rotated_90_ccw";
      if (/90.*cw|cw.*90|clockwise/.test(v)) return "rotated_90_cw";
      if (/180|upside.?down|inverted/.test(v)) return "rotated_180";
      return "unknown";
  }
}

export function isSidewaysContentOrientation(orientation: ContentOrientation | null | undefined): boolean {
  return (
    orientation === "rotated_90_cw" ||
    orientation === "rotated_90_ccw" ||
    orientation === "rotated_180"
  );
}

function normalizeSceneFramingClass(value: unknown): SceneFramingClass | null {
  const v = normalizeText(value)?.toLowerCase().replace(/[\s-]+/g, "_");
  switch (v) {
    case "cabin_wide":
    case "cabinwide":
      return "cabin_wide";
    case "dashboard_detail":
    case "dashboarddetail":
      return "dashboard_detail";
    case "control_macro":
    case "controlmacro":
      return "control_macro";
    case "exterior_hero":
    case "exteriorhero":
      return "exterior_hero";
    case "trunk_opening":
      return "trunk_opening";
    case "unknown":
      return "unknown";
    default:
      return null;
  }
}

function inferSceneDomainFromPhotoType(photoType: PhotoType): SceneDomain {
  switch (photoType) {
    case "trunk":
      return "trunk";
    case "exterior":
      return "exterior";
    case "dashboard":
      return "interior_macro";
    case "interior":
    case "seats":
      return "interior_cabin";
    default:
      return "ambiguous";
  }
}

function inferGlassExposureHeuristic(
  analysis: Pick<PhotoAnalysis, "photoType" | "shotType" | "cropState" | "observedFacts">,
  domain: SceneDomain
): GlassExposureBand {
  if (domain === "exterior" || domain === "trunk") return "large";

  // Cabin overviews first — never invent glass=none from partial_cutoff.
  if (isCabinOverviewShotType(analysis.shotType)) {
    const rear = analysis.observedFacts?.vehicleAreaVisibility.rearCabin ?? 0;
    if (analysis.shotType === "back_seats_from_front_side" || rear >= 0.5) return "large";
    if (analysis.shotType === "dashboard_mid_backseat" || analysis.shotType === "front_seats") {
      return rear >= 0.35 ? "moderate" : "moderate";
    }
    if (analysis.shotType === "view_from_front_door") return "moderate";
    return "moderate";
  }

  if (domain === "interior_macro" || analysis.photoType === "dashboard") {
    return analysis.shotType === "dashboard_closeup" ? "none" : "sliver";
  }
  const rear = analysis.observedFacts?.vehicleAreaVisibility.rearCabin ?? 0;
  const dash = analysis.observedFacts?.vehicleAreaVisibility.dashboard ?? 0;
  const extMax = analysis.observedFacts
    ? exteriorBodyVisibilityMax(analysis.observedFacts.vehicleAreaVisibility)
    : 0;
  // Wheel / cluster close-ups: no usable through-glass vista.
  if (analysis.shotType === "dashboard_closeup" || analysis.cropState === "tight_crop") {
    return "none";
  }
  // High dash with almost no rear cabin.
  if (dash >= 0.45 && rear < 0.22 && extMax < 0.2) return "sliver";
  if (rear >= 0.5) return "large";
  if (analysis.cropState === "full_vehicle" && dash >= 0.4) return "moderate";
  // partial_cutoff alone is common on cabin photos — do not force none.
  if (analysis.cropState === "partial_cutoff" || analysis.cropState === "occluded") return "sliver";
  if (analysis.cropState !== "full_vehicle") return "sliver";
  return "moderate";
}

function inferFramingClassFromAnalysis(analysis: Pick<PhotoAnalysis, "photoType" | "shotType" | "cropState">): SceneFramingClass {
  if (analysis.photoType === "trunk") return "trunk_opening";
  if (analysis.photoType === "exterior" && analysis.cropState === "full_vehicle") return "exterior_hero";
  if (isCabinOverviewShotType(analysis.shotType)) return "cabin_wide";
  if (analysis.photoType === "dashboard" || analysis.shotType === "dashboard_closeup") return "dashboard_detail";
  if (analysis.photoType === "interior" && analysis.cropState === "tight_crop") return "control_macro";
  if (analysis.photoType === "interior" || analysis.photoType === "seats") return "cabin_wide";
  return "unknown";
}

function isInteriorLikelyMacro(
  analysis: Pick<
    PhotoAnalysis,
    "photoType" | "shotType" | "cropState" | "cameraProfile" | "vehiclePose" | "observedFacts" | "sceneAndEditability"
  >
): boolean {
  // Cabin overviews with a through-glass vista are not macros — they need glass env swap.
  // Exception: tight_crop "front_seats" is often a console/cupholder tunnel mislabel with no glass.
  // photoType=dashboard alone is NOT a macro: dashboard_mid_backseat often shows windshield.
  if (
    analysis.shotType === "view_from_front_door" ||
    analysis.shotType === "front_seats" ||
    analysis.shotType === "back_seats_from_front_side" ||
    analysis.shotType === "dashboard_mid_backseat"
  ) {
    if (analysis.cropState === "tight_crop") return true;
    return false;
  }

  if (analysis.photoType === "dashboard") return true;
  if (analysis.photoType !== "interior") return false;
  if (analysis.shotType === "dashboard_closeup") return true;

  const framing = analysis.sceneAndEditability?.framingClass;
  if (framing === "cabin_wide") return false;

  const vis = analysis.observedFacts?.vehicleAreaVisibility;
  if (vis) {
    const extMax = exteriorBodyVisibilityMax(vis);
    // High dash + little body is only "macro" when the crop is tight or rear cabin is nearly absent.
    if (
      (vis.dashboard ?? 0) >= 0.38 &&
      extMax <= 0.28 &&
      (analysis.cropState === "tight_crop" ||
        analysis.cropState === "partial_cutoff" ||
        analysis.cropState === "occluded" ||
        (vis.rearCabin ?? 0) < 0.12)
    ) {
      return true;
    }
  }
  const cue = `${analysis.cameraProfile ?? ""} ${analysis.vehiclePose ?? ""} ${analysis.shotType}`.toLowerCase();
  // Avoid bare "steering" / "screen" — those appear in almost every driver cockpit overview.
  if (
    /close-?up|macro|detail|cluster close|stalk|shifter|screen close|display close|console bin|button|knob|cup.?holder|armrest|tunnel|storage bin|footwell|steering.?wheel close|wheel rim|airbag|shallow depth|bokeh|crest close/i.test(
      cue
    )
  ) {
    return true;
  }
  // High dash fill with almost no rear cabin / body = wheel or cluster detail, not a glass vista.
  if (vis && (vis.dashboard ?? 0) >= 0.5 && (vis.rearCabin ?? 0) < 0.18 && exteriorBodyVisibilityMax(vis) < 0.18) {
    return true;
  }
  if (
    analysis.cropState === "tight_crop" ||
    analysis.cropState === "partial_cutoff" ||
    analysis.cropState === "occluded"
  ) {
    return true;
  }
  return false;
}

function isCabinOverviewShotType(
  shotType: PhotoAnalysis["shotType"] | null | undefined
): boolean {
  return (
    shotType === "view_from_front_door" ||
    shotType === "front_seats" ||
    shotType === "back_seats_from_front_side" ||
    shotType === "dashboard_mid_backseat"
  );
}

/**
 * Extreme interior framing where through-glass location swap is unsafe
 * (fisheye/macro/tight crop). Mild dutch tilt alone is NOT fragile — those
 * shots need glass swap with a matching horizon roll lock instead.
 * Cabin overviews (back seats / from door / front seats) are never fragile
 * just because cropState is partial_cutoff or vision mislabels framingClass.
 */
export function isInteriorCompositionFragile(
  analysis: Pick<
    PhotoAnalysis,
    | "photoType"
    | "shotType"
    | "cropState"
    | "viewAngle"
    | "cameraProfile"
    | "vehiclePose"
    | "observedFacts"
    | "sceneAndEditability"
    | "riskFlags"
  >
): boolean {
  // Contaminated interior_* sceneDomain must not mark exterior heroes as fragile cabin frames.
  if (isConfidentExteriorListingFrame(analysis)) return false;

  const domain = analysis.sceneAndEditability?.sceneDomain;
  const interior =
    analysis.photoType === "interior" ||
    analysis.photoType === "seats" ||
    analysis.photoType === "dashboard" ||
    domain === "interior_cabin" ||
    domain === "interior_macro";
  if (!interior) return false;

  // Known cabin-overview listing shots allow through-glass — except tight macros that
  // vision mislabeled as front_seats/cabin_wide (cupholder/console tunnel crops).
  if (isCabinOverviewShotType(analysis.shotType) && analysis.cropState !== "tight_crop") {
    return false;
  }

  if (analysis.riskFlags.some((flag) => /interior_composition_fragile/i.test(flag))) {
    return true;
  }

  const cue = `${analysis.cameraProfile ?? ""} ${analysis.vehiclePose ?? ""} ${analysis.shotType}`.toLowerCase();
  const extremeLensOrMacro =
    /fisheye|ultra.?wide|barrel|keystone|macro|cluster close|screen close|control macro/i.test(cue);

  const shotFragile =
    analysis.shotType === "dashboard_closeup" ||
    analysis.sceneAndEditability?.framingClass === "control_macro";

  const cropFragile =
    analysis.cropState === "tight_crop" ||
    analysis.cropState === "partial_cutoff" ||
    analysis.cropState === "occluded";

  return extremeLensOrMacro || shotFragile || cropFragile;
}

/** Free-text cue that the cabin/camera is rolled relative to the image frame. */
export function describeInteriorCameraRoll(analysis?: PhotoAnalysis | null): string | null {
  if (!analysis) return null;
  const cue = `${analysis.cameraProfile ?? ""} ${analysis.vehiclePose ?? ""}`.toLowerCase();
  if (!cue.trim()) return null;
  if (/dutch|strong tilt|heavy tilt|severe tilt|rolled/i.test(cue)) {
    return "strong camera roll / dutch tilt";
  }
  if (/slight tilt|slightly tilted|mild tilt|horizon tilt|tilted horizon|not level|uneven horizon/i.test(cue)) {
    return "slight camera roll / tilted horizon";
  }
  if (/tilt/i.test(cue)) {
    return "camera roll / tilted horizon";
  }
  return null;
}

const RECLASSIFIED_INTERIOR_FROM_EXTERIOR_ISSUE = "reclassified_interior_from_exterior_vision";
/**
 * Stamped by mergePhotoWithCanonicalAnalysis: composition was already decided from this photo's
 * own vision. Later strategy calls on the merged analysis must not re-run the exterior→interior
 * reclassifier, because the merged identity evidence includes other photos' cabin evidence.
 */
export const COMPOSITION_FROM_PHOTO_VISION_ISSUE = "composition_from_photo_vision";

function compositionLockedToPhotoVision(analysis: Pick<PhotoAnalysis, "issues">): boolean {
  return (analysis.issues ?? []).includes(COMPOSITION_FROM_PHOTO_VISION_ISSUE);
}

/**
 * Exterior sheet metal + wheels only. `driverSide` / `passengerSide` are often high on between-seat
 * cabin shots (seat bolsters) and must not be treated as proof of an exterior listing frame.
 */
function exteriorBodyVisibilityMax(vis: VehicleAreaVisibility): number {
  return Math.max(vis.front, vis.rear, vis.wheelFront, vis.wheelRear);
}

function embeddedSyntheticExteriorOnScreen(analysis: PhotoAnalysis): boolean {
  const scene = analysis.sceneAndEditability;
  if (!scene?.embeddedSyntheticExteriorInDisplay) return false;
  return (scene.embeddedSyntheticExteriorConfidence ?? 0) >= 0.26;
}

function observedFactsSuggestInteriorCabin(analysis: PhotoAnalysis): boolean {
  const obs = analysis.observedFacts;
  if (!obs) return false;
  const pack = `${JSON.stringify(obs.interior)} ${JSON.stringify(obs.exterior)}`.toLowerCase();
  return /instrument|cluster|infotainment|touchscreen|stalk|gear selector|prndl|shifter|steering column|engine start|start\s*stop|cockpit|speedometer|hvac|climate vent|dash|parking camera|surround view|360|bird|top.?down|cup.?holder|armrest|center console|console bin|storage bin|footwell|floor mat|carpet|seat cushion|seat back|upholstery|stitch(ing)?|headliner|door card|door panel|glove box|tray|phone tray/i.test(
    pack
  );
}

function customFeaturesSuggestInterior(analysis: PhotoAnalysis): boolean {
  return analysis.customFeatures.some(
    (f) =>
      f.confidence >= 0.3 &&
      /stalk|shifter|cluster|screen|dashboard|cockpit|steering|start\s*stop|gear|infotainment|prndl|column|console|vent|cup.?holder|armrest|seat|upholstery|stitch|headliner|door card|door panel|glove box|tray|bin|footwell|floor mat|carpet|map pocket|seat belt|sun\s*visor|grab handle/i.test(
        f.label.toLowerCase()
      )
  );
}

/**
 * Vision often leaves photoType=unknown on steering-wheel macros, but brand/model evidence
 * still mentions the crest/logo on the wheel. That is enough to route as interior cleanup.
 */
function identityEvidenceSuggestsInteriorCabin(analysis: PhotoAnalysis): boolean {
  const chunks: string[] = [];
  const raw = analysis.rawIdentitySuggestions;
  if (raw?.brandEvidence?.length) chunks.push(...raw.brandEvidence);
  if (raw?.trimEvidence?.length) chunks.push(...raw.trimEvidence);
  if (raw?.makeSuggestion) chunks.push(String(raw.makeSuggestion));
  if (raw?.modelSuggestion) chunks.push(String(raw.modelSuggestion));
  if (raw?.bodyStyleSuggestion) chunks.push(String(raw.bodyStyleSuggestion));
  if (analysis.resolvedIdentity?.why?.length) chunks.push(...analysis.resolvedIdentity.why);
  for (const hyp of analysis.identityHypotheses ?? []) {
    if (hyp.positiveEvidence?.length) chunks.push(...hyp.positiveEvidence);
    if (hyp.negativeEvidence?.length) chunks.push(...hyp.negativeEvidence);
  }
  const pack = chunks.join(" ").toLowerCase();
  if (!pack.trim()) return false;
  return /steering.?wheel|steering column|dashboard|instrument cluster|cockpit|cabin interior|interior cabin|airbag|infotainment|center console|gear selector|seat bolster|wheel hub|crest on (the )?steering|logo on (the )?steering/i.test(
    pack
  );
}

/**
 * Returns true when the photo has essentially no visible exterior vehicle body, wheels, or outdoor scene:
 * a strong signal that the upload is an interior-only macro even if vision tagged it "exterior".
 */
function observedFactsShowNoExteriorPresence(analysis: PhotoAnalysis): boolean {
  const vis = analysis.observedFacts?.vehicleAreaVisibility;
  if (!vis) return false;
  return exteriorBodyVisibilityMax(vis) < 0.14;
}

function shotTypeImpliesCabin(analysis: Pick<PhotoAnalysis, "shotType">): boolean {
  return (
    analysis.shotType === "dashboard_mid_backseat" ||
    analysis.shotType === "front_seats" ||
    analysis.shotType === "back_seats_from_front_side" ||
    analysis.shotType === "dashboard_closeup"
  );
}

/**
 * Strong cabin-only framing mislabeled as exterior/unknown: no wheels, little body sheet metal, clear cabin signal.
 * Used before EXTERIOR_ENV_SWAP so console/tunnel shots never get full outdoor location prompts.
 */
export function isInteriorOnlyMislabeledExterior(analysis: PhotoAnalysis): boolean {
  if (analysis.photoType !== "exterior" && analysis.photoType !== "unknown") return false;
  if (compositionLockedToPhotoVision(analysis)) return false;

  // Clear exterior listing heroes must not be flipped by contaminated sceneDomain /
  // batch-canonical cabin evidence from other photos in the set.
  if (isConfidentExteriorListingFrame(analysis)) return false;

  if (analysis.viewAngle === "interior") return true;
  if (shotTypeImpliesCabin(analysis)) return true;

  const sceneDomain =
    analysis.sceneAndEditability?.sceneDomain ?? inferSceneDomainFromPhotoType(analysis.photoType);
  // sceneDomain alone is not enough — batch merge used to stamp interior_* onto exteriors.
  if (
    (sceneDomain === "interior_cabin" || sceneDomain === "interior_macro") &&
    analysis.sceneAndEditability?.framingClass !== "exterior_hero" &&
    !isFullCarHeroShot(analysis.shotType)
  ) {
    return true;
  }

  const noExteriorPresence = observedFactsShowNoExteriorPresence(analysis);
  const interiorSignal =
    observedFactsSuggestInteriorCabin(analysis) ||
    customFeaturesSuggestInterior(analysis) ||
    identityEvidenceSuggestsInteriorCabin(analysis);

  // Identity text often names the steering-wheel crest even when photoType stays unknown.
  if (identityEvidenceSuggestsInteriorCabin(analysis)) return true;

  // If vision simply has no exterior body/wheels visible, the upload cannot be a listing-style exterior shot.
  if (noExteriorPresence) return true;

  const vis = analysis.observedFacts?.vehicleAreaVisibility;
  if (vis) {
    const extMax = exteriorBodyVisibilityMax(vis);
    const wheelMax = Math.max(vis.wheelFront, vis.wheelRear);
    const cabinSignal = Math.max(vis.dashboard ?? 0, vis.rearCabin ?? 0);
    const cabinSum = (vis.dashboard ?? 0) + (vis.rearCabin ?? 0);
    if (wheelMax < 0.22 && extMax < 0.42 && cabinSignal >= 0.2) return true;
    if (extMax < 0.14 && wheelMax < 0.16 && cabinSum >= 0.18) return true;
    if (extMax < 0.18 && wheelMax < 0.22 && cabinSum >= 0.22) return true;
  }

  const tight =
    analysis.cropState === "tight_crop" ||
    analysis.cropState === "partial_cutoff" ||
    analysis.cropState === "occluded";
  const cue = `${analysis.cameraProfile ?? ""} ${analysis.vehiclePose ?? ""} ${analysis.shotType}`.toLowerCase();
  if (
    (tight || analysis.cropState === "unknown") &&
    (/console|armrest|cup|tunnel|between.?seats|center stack|storage|bin|wireless charge|phone tray|footwell|center console|seat|upholstery|carpet|floor mat|headliner|door card|door panel|glove box|tray|map pocket|seat belt|sun\s*visor|grab handle/i.test(
      cue
    ) ||
      interiorSignal)
  ) {
    return true;
  }

  // Last-resort fallback: no exterior visibility info AND strong interior cues → interior.
  if (!vis && interiorSignal) return true;

  return false;
}

/** Vision sometimes labels cockpit macros as exterior; use observables to recover interior routing. */
function shouldReclassifyInteriorLedShot(analysis: PhotoAnalysis): boolean {
  const pt = analysis.photoType;
  if (pt === "trunk" || pt === "interior" || pt === "seats" || pt === "dashboard") return false;
  if (compositionLockedToPhotoVision(analysis)) return false;

  // Never reclassify a confident exterior listing frame — even if a prior batch merge
  // stamped reclassified_interior_from_exterior_vision onto scene.issues.
  if (isConfidentExteriorListingFrame(analysis)) return false;

  const issues = analysis.issues ?? [];
  const sceneIssues = analysis.sceneAndEditability?.issues ?? [];
  if (issues.includes(RECLASSIFIED_INTERIOR_FROM_EXTERIOR_ISSUE) || sceneIssues.includes(RECLASSIFIED_INTERIOR_FROM_EXTERIOR_ISSUE)) {
    return false;
  }

  const eligible = pt === "exterior" || pt === "unknown";
  if (!eligible) return false;

  if (isInteriorOnlyMislabeledExterior(analysis)) return true;

  // Shot types that are always cabin/interior; vision sometimes tags these as exterior.
  if (
    analysis.shotType === "dashboard_mid_backseat" ||
    analysis.shotType === "front_seats" ||
    analysis.shotType === "back_seats_from_front_side"
  ) {
    return true;
  }

  if (embeddedSyntheticExteriorOnScreen(analysis)) return true;
  if (observedFactsSuggestInteriorCabin(analysis)) return true;
  if (customFeaturesSuggestInterior(analysis)) return true;
  if (identityEvidenceSuggestsInteriorCabin(analysis)) return true;

  const vis = analysis.observedFacts?.vehicleAreaVisibility;
  if (!vis) return false;

  const dash = vis.dashboard;
  const ext = exteriorBodyVisibilityMax(vis);
  const rearCab = vis.rearCabin;
  const cue = `${analysis.cameraProfile ?? ""} ${analysis.vehiclePose ?? ""} ${analysis.shotType}`.toLowerCase();
  const interiorCue =
    /interior|dashboard|cabin|cockpit|steering|cluster|stalk|shifter|knob|console|infotainment|screen|display|start\s*stop|engine\s*start/i.test(
      cue
    );

  const tight = analysis.cropState === "tight_crop" || analysis.cropState === "partial_cutoff";
  const wheelsLow = vis.wheelFront < 0.22 && vis.wheelRear < 0.22;

  if (dash >= 0.4 && ext <= 0.45 && rearCab <= 0.55) return true;
  if (tight && dash >= 0.28 && ext <= 0.42) return true;
  if (tight && dash >= 0.18 && ext <= 0.48) return true;
  if (interiorCue && dash >= 0.22 && ext <= 0.52) return true;
  if (tight && dash - ext >= 0.12) return true;
  if (dash - ext >= 0.18 && ext <= 0.5) return true;
  if (tight && wheelsLow && ext <= 0.42 && dash >= 0.12) return true;

  // Forward-looking interior from mid/rear cabin: both cabin zones visible, little exterior sheet metal or wheels.
  if (
    rearCab >= 0.28 &&
    dash >= 0.18 &&
    ext <= 0.62 &&
    vis.wheelFront < 0.38 &&
    vis.wheelRear < 0.38
  ) {
    return true;
  }

  return false;
}

function pickInteriorPhotoTypeFromLedObservables(analysis: PhotoAnalysis): "dashboard" | "interior" {
  const vis = analysis.observedFacts?.vehicleAreaVisibility;
  const tight = analysis.cropState === "tight_crop" || analysis.cropState === "partial_cutoff";
  const wheelMacro = identityEvidenceSuggestsInteriorCabin(analysis);

  if (
    embeddedSyntheticExteriorOnScreen(analysis) ||
    observedFactsSuggestInteriorCabin(analysis) ||
    customFeaturesSuggestInterior(analysis) ||
    wheelMacro
  ) {
    return tight || wheelMacro ? "dashboard" : "interior";
  }

  if (!vis) return wheelMacro ? "dashboard" : "interior";

  const dash = vis.dashboard;
  const rearCab = vis.rearCabin;

  if (tight && dash >= 0.22) return "dashboard";
  if (dash >= 0.36) return "dashboard";
  if (dash >= 0.26 && rearCab < 0.35) return "dashboard";
  return "interior";
}

function isFullCarHeroShot(shotType: ShotType): boolean {
  return (
    shotType === "front_3_4" ||
    shotType === "rear_3_4" ||
    shotType === "front" ||
    shotType === "rear" ||
    shotType === "driver_side" ||
    shotType === "passenger_side"
  );
}

/**
 * Confident listing-style exterior frame. Used to block batch-canonical contamination
 * (interior sceneDomain / cabin evidence bleeding onto a clear exterior hero).
 */
function isConfidentExteriorListingFrame(
  analysis: Pick<PhotoAnalysis, "photoType" | "shotType" | "cropState" | "sceneAndEditability"> &
    Partial<Pick<PhotoAnalysis, "viewAngle" | "observedFacts">>
): boolean {
  if (analysis.photoType !== "exterior") return false;
  if (analysis.viewAngle === "interior") return false;
  if (shotTypeImpliesCabin(analysis)) return false;
  if (analysis.shotType === "wheel_closeup" || analysis.shotType === "exterior_detail") return false;
  const vis = analysis.observedFacts?.vehicleAreaVisibility;
  if (vis) {
    const extMax = exteriorBodyVisibilityMax(vis);
    const wheelMax = Math.max(vis.wheelFront ?? 0, vis.wheelRear ?? 0);
    // Door panels, cup holders, and consoles have no body side or wheels in frame.
    if (extMax < 0.22 && wheelMax < 0.2) return false;
  }

  const framing = analysis.sceneAndEditability?.framingClass;
  // Hero shot types (side / 3/4 / front / rear) are enough on their own.
  if (isFullCarHeroShot(analysis.shotType)) return true;
  // exterior_hero framing + full vehicle, but only when shotType isn't an unknown cabin mislabel.
  if (framing === "exterior_hero" && analysis.cropState === "full_vehicle" && analysis.shotType !== "unknown") {
    return true;
  }
  return false;
}

function isCabinPhotoType(photoType: PhotoType): boolean {
  return photoType === "interior" || photoType === "dashboard" || photoType === "seats";
}

function sanitizeCompositionRiskFlags(
  analysis: Pick<PhotoAnalysis, "photoType" | "shotType" | "cropState" | "sceneAndEditability"> &
    Partial<Pick<PhotoAnalysis, "viewAngle">>,
  flags: string[]
): string[] {
  if (!isConfidentExteriorListingFrame(analysis) && !(analysis.photoType === "exterior" && isFullCarHeroShot(analysis.shotType))) {
    return flags;
  }
  return flags.filter((flag) => !/interior_composition_fragile/i.test(flag));
}

function applyMislabeledExteriorInteriorCorrection(analysis: PhotoAnalysis): PhotoAnalysis {
  if (!shouldReclassifyInteriorLedShot(analysis)) return analysis;

  const nextPhotoType = pickInteriorPhotoTypeFromLedObservables(analysis);
  const nextSceneDomain: SceneDomain = nextPhotoType === "dashboard" ? "interior_macro" : "interior_cabin";

  let nextShotType = analysis.shotType;
  if (nextPhotoType === "dashboard" && isFullCarHeroShot(nextShotType)) {
    nextShotType = "dashboard_closeup";
  } else if (nextPhotoType === "interior" && isFullCarHeroShot(nextShotType)) {
    nextShotType = "unknown";
  }

  const scene = analysis.sceneAndEditability;
  const issue = RECLASSIFIED_INTERIOR_FROM_EXTERIOR_ISSUE;

  const nextScene = scene
    ? {
        ...scene,
        photoType: nextPhotoType,
        sceneDomain: nextSceneDomain,
        shotType: nextShotType,
        issues: Array.from(new Set([...scene.issues, issue])).slice(0, 8),
      }
    : null;

  const baseIssues = [...(analysis.issues ?? [])];

  return {
    ...analysis,
    photoType: nextPhotoType,
    viewAngle: "interior",
    shotType: nextShotType,
    sceneAndEditability: nextScene,
    issues: Array.from(new Set([...baseIssues, issue])).slice(0, 16),
  };
}

/**
 * Fail-closed gate for through-glass location swap.
 * Requires a real cabin overview + usable glass + corroborating depth/vista cues.
 * Labels alone (e.g. front_seats + glass=moderate) are not enough — that path invented
 * windshield Miami heroes from console/cupholder macros.
 */
export function hasStrongThroughGlassEvidence(analysis: PhotoAnalysis): boolean {
  const scene = analysis.sceneAndEditability;
  const domain = scene?.sceneDomain ?? inferSceneDomainFromPhotoType(analysis.photoType);
  const glass = scene?.glassExposure ?? "unknown";
  const framing = scene?.framingClass ?? "unknown";
  const shot = analysis.shotType;
  const crop = analysis.cropState;
  const vis = analysis.observedFacts?.vehicleAreaVisibility;

  if (crop === "tight_crop") return false;
  if (framing === "control_macro" || framing === "dashboard_detail") return false;
  if (domain === "interior_macro" || domain === "ambiguous") return false;
  // photoType "dashboard" alone is NOT enough to reject — cabin overviews like
  // dashboard_mid_backseat often show a real windshield vista (Brickell/night swaps).
  // Only reject true cockpit macros mislabeled as dashboard without overview shot/glass.
  if (
    analysis.photoType === "dashboard" &&
    shot !== "dashboard_mid_backseat" &&
    shot !== "view_from_front_door" &&
    shot !== "front_seats" &&
    framing !== "cabin_wide"
  ) {
    return false;
  }
  if (glass !== "moderate" && glass !== "large") return false;
  if (isInteriorLikelyMacro(analysis) || isInteriorCompositionFragile(analysis)) return false;

  // front_seats alone is a mislabel magnet for console/tunnel macros — require cabin_wide
  // framing plus depth evidence. Stronger overview shot types can stand alone.
  const strongOverviewShot =
    shot === "back_seats_from_front_side" ||
    shot === "view_from_front_door" ||
    shot === "dashboard_mid_backseat";
  const frontSeatsOverview = shot === "front_seats" && framing === "cabin_wide";
  const cabinWideFrame = framing === "cabin_wide";
  if (!strongOverviewShot && !frontSeatsOverview && !cabinWideFrame) return false;

  if (vis) {
    const rear = vis.rearCabin ?? 0;
    const dash = vis.dashboard ?? 0;
    const extMax = exteriorBodyVisibilityMax(vis);
    // Tunnel / console / footwell: no meaningful through-glass vista.
    if (
      extMax < 0.14 &&
      dash < 0.28 &&
      rear < 0.36 &&
      shot !== "back_seats_from_front_side" &&
      shot !== "dashboard_mid_backseat"
    ) {
      return false;
    }
    // front_seats without cabin depth → treat as unsafe (often cupholders/armrest).
    if (shot === "front_seats" && rear < 0.28 && dash < 0.35) return false;
    // Dash-dominant with almost no rear cabin: do not invent a windshield vista.
    if (
      dash >= 0.42 &&
      rear < 0.22 &&
      extMax < 0.22 &&
      shot !== "back_seats_from_front_side" &&
      shot !== "view_from_front_door"
    ) {
      return false;
    }
  } else if (!strongOverviewShot) {
    // No visibility facts: only trust the strongest cabin-overview shot types.
    return false;
  }

  return true;
}

/** Deterministic strategy for prompts, routing, and QA. */
export function deriveEditStrategy(analysis: PhotoAnalysis): EditStrategy {
  const corrected = applyMislabeledExteriorInteriorCorrection(analysis);
  const sceneBase = corrected.sceneAndEditability;
  const scene = sceneBase ? applySceneCompositionDefaults(corrected, sceneBase) : null;
  const a = { ...corrected, sceneAndEditability: scene } as PhotoAnalysis;

  const domain: SceneDomain = scene?.sceneDomain ?? inferSceneDomainFromPhotoType(a.photoType);

  if (a.photoType === "trunk" || domain === "trunk") return "TRUNK_OPENING";

  // Confident exterior listing frames always get exterior swap — never let a contaminated
  // interior_* sceneDomain (from batch canonical merge) route them to cabin prompts.
  if (isConfidentExteriorListingFrame(a) && !isInteriorOnlyMislabeledExterior(a)) {
    return "EXTERIOR_ENV_SWAP";
  }

  const visionSaysInterior = domain === "interior_cabin" || domain === "interior_macro";
  if (isInteriorOnlyMislabeledExterior(a)) {
    return "INTERIOR_CONSTRAINED_AMBIENT";
  }
  if (a.photoType === "exterior" && !visionSaysInterior) {
    return "EXTERIOR_ENV_SWAP";
  }

  const isInteriorPhoto = isCabinPhotoType(a.photoType);
  const interiorClass = isInteriorPhoto || visionSaysInterior;

  if (!interiorClass) return "EXTERIOR_ENV_SWAP";

  // Fail closed: through-glass only with strong cabin+glass evidence. Everything else is
  // lighting/cleanup so a bad label cannot invent a different cabin vantage + location.
  if (!hasStrongThroughGlassEvidence(a)) {
    return "INTERIOR_CONSTRAINED_AMBIENT";
  }
  return "INTERIOR_GLASS_ENV_SWAP";
}

export function deriveEnhanceFrameKind(analysis: PhotoAnalysis): EnhanceFrameKind {
  if (isInteriorOnlyMislabeledExterior(analysis)) return "interior_lighting_cleanup";
  const strategy = deriveEditStrategy(analysis);
  switch (strategy) {
    case "TRUNK_OPENING":
      return "trunk_opening";
    case "EXTERIOR_ENV_SWAP":
      return "exterior_listing";
    case "INTERIOR_GLASS_ENV_SWAP":
      return "interior_through_glass";
    case "INTERIOR_CONSTRAINED_AMBIENT":
      return "interior_lighting_cleanup";
    default:
      return "exterior_listing";
  }
}

/**
 * Interior jobs with little/no usable through-glass vista: lighting + cleanup only.
 * Through-glass cabin overviews (`INTERIOR_GLASS_ENV_SWAP`) are NOT lighting-only —
 * catalog location may apply strictly through real window glass while the cabin stays locked.
 */
export function isInteriorLightingOnlyEnhance(analysis: PhotoAnalysis): boolean {
  const strategy = deriveEditStrategy(analysis);
  if (strategy === "INTERIOR_GLASS_ENV_SWAP") return false;
  if (strategy === "INTERIOR_CONSTRAINED_AMBIENT") return true;
  const frame = deriveEnhanceFrameKind(analysis);
  if (frame === "interior_through_glass") return false;
  if (frame === "interior_lighting_cleanup") return true;
  return false;
}

/**
 * Fail-closed gate for batch-safe enhance: force Keep same only on true cockpit macros
 * (tight steering/cluster/screen). Cabin overviews with real glass (dashboard_mid_backseat,
 * cabin_wide + moderate/large glass) still receive the user's picked location.
 */
export function shouldForceKeepSameEnhanceBackground(
  analysis: PhotoAnalysis | null | undefined,
  _options?: { lowInputQuality?: boolean }
): boolean {
  if (!analysis) return false;
  // Through-glass cabin overviews must keep the batch location (policy was wrong to block these).
  if (hasStrongThroughGlassEvidence(analysis)) return false;
  if (deriveEditStrategy(analysis) === "INTERIOR_GLASS_ENV_SWAP") return false;

  if (isInteriorLightingOnlyEnhance(analysis)) return true;
  if (deriveEnhanceFrameKind(analysis) === "interior_lighting_cleanup") return true;

  // True close-ups only — not every photoType=dashboard
  if (analysis.shotType === "dashboard_closeup") return true;
  const framing = analysis.sceneAndEditability?.framingClass;
  if (framing === "control_macro" || framing === "dashboard_detail") return true;
  if (analysis.cropState === "tight_crop" && analysis.photoType === "dashboard") return true;
  return false;
}

export type EnhanceShotKind = "exterior" | "interior" | "trunk" | "unknown";

const OWN_EVIDENCE_CABIN_CUE =
  /\b(seat|seats|seating|headrest|upholstery|steering|dashboard|dash\b|instrument|cluster|infotainment|touchscreen|center (console|stack)|console|cockpit|cabin|interior|airbag|armrest|cup.?holder|door (card|panel)|headliner|gear selector|shifter|vent)/i;
const OWN_EVIDENCE_EXTERIOR_CUE =
  /\b(fascia|headlight|headlamp|taillight|tail light|tail-light|liftgate|tailgate|trunk lid|hood|grille|bumper|silhouette|proportions|profile|body ?(side|shape|line)|roofline|side mirror|wing mirror|paint|wheel (cap|caps|center|centre|design|spoke)|alloy|rim|rims|tire|tyre|front light|rear light|light bar|light signature|badge on the (hood|liftgate|trunk))/i;

function ownIdentityEvidenceText(analysis: PhotoAnalysis): string {
  const chunks: string[] = [];
  const raw = analysis.rawIdentitySuggestions;
  if (raw?.brandEvidence?.length) chunks.push(...raw.brandEvidence);
  if (raw?.trimEvidence?.length) chunks.push(...raw.trimEvidence);
  for (const hyp of analysis.identityHypotheses ?? []) {
    if (hyp.positiveEvidence?.length) chunks.push(...hyp.positiveEvidence);
  }
  if (analysis.resolvedIdentity?.why?.length) chunks.push(...analysis.resolvedIdentity.why);
  for (const feature of analysis.customFeatures ?? []) chunks.push(feature.label);
  return chunks.join(" | ");
}

/**
 * How a preset enhance treats this upload. MUST be called with the photo's OWN vision analysis
 * (never the batch-merged one): composition never comes from another photo in the batch.
 *
 * - interior: keep the cabin and whatever is visible through its glass exactly as shot; lighting
 *   and cleanup only. No location is ever placed in or behind an interior (reverses PR #71).
 * - exterior / trunk: the chosen location replaces the background.
 * - unknown: vision gave no usable composition (quick pass only, analysis failed). The prompt
 *   lets the edit model branch on the pixels instead of guessing a cabin or exterior here.
 */
export function resolveEnhanceShotKind(analysis: PhotoAnalysis | null | undefined): EnhanceShotKind {
  if (!analysis) return "unknown";
  const corrected = applyMislabeledExteriorInteriorCorrection(analysis);
  const domain = corrected.sceneAndEditability?.sceneDomain ?? inferSceneDomainFromPhotoType(corrected.photoType);
  if (corrected.photoType === "trunk" || domain === "trunk") return "trunk";
  if (isCabinPhotoType(corrected.photoType)) return "interior";
  if (corrected.viewAngle === "interior" && corrected.photoType !== "exterior") return "interior";
  if (domain === "interior_cabin" || domain === "interior_macro") {
    return isConfidentExteriorListingFrame(corrected) ? "exterior" : "interior";
  }
  if (corrected.photoType === "exterior") return "exterior";

  // photoType unknown: use only this photo's own composition and evidence.
  if (isFullCarHeroShot(corrected.shotType) || isExteriorDetailShotType(corrected.shotType)) {
    return "exterior";
  }
  if (corrected.shotType === "trunk") return "trunk";
  if (shotTypeImpliesCabin(corrected)) return "interior";
  const vis = corrected.observedFacts?.vehicleAreaVisibility;
  if (vis) {
    const ext = exteriorBodyVisibilityMax(vis);
    const cabin = Math.max(vis.dashboard ?? 0, vis.rearCabin ?? 0);
    if (ext >= 0.35 && cabin < 0.2) return "exterior";
    if (cabin >= 0.35 && ext < 0.2) return "interior";
  }
  const evidence = ownIdentityEvidenceText(corrected);
  const cabinCue = OWN_EVIDENCE_CABIN_CUE.test(evidence);
  const exteriorCue = OWN_EVIDENCE_EXTERIOR_CUE.test(evidence.replace(/steering wheel/gi, "steering"));
  if (cabinCue && !exteriorCue) return "interior";
  if (exteriorCue && !cabinCue) return "exterior";
  return "unknown";
}

/** True when enhance may swap catalog location only through real window glass. */
export function isInteriorThroughGlassEnhance(analysis: PhotoAnalysis): boolean {
  return deriveEditStrategy(analysis) === "INTERIOR_GLASS_ENV_SWAP";
}

function applySceneCompositionDefaults(
  analysis: PhotoAnalysis,
  scene: SceneAndEditability
): SceneAndEditability {
  let domain = scene.sceneDomain ?? inferSceneDomainFromPhotoType(analysis.photoType);
  // Resolve photoType ↔ sceneDomain mismatches instead of only logging them.
  // Batch-canonical merge previously stamped interior_* onto clear exterior heroes.
  if (isConfidentExteriorListingFrame(analysis) || (analysis.photoType === "exterior" && isFullCarHeroShot(analysis.shotType))) {
    domain = "exterior";
  } else if (isCabinPhotoType(analysis.photoType) && (domain === "exterior" || domain === "ambiguous")) {
    domain = analysis.photoType === "dashboard" ? "interior_macro" : "interior_cabin";
  }
  // Cabin overview listing shots: never trust vision "none/sliver/unknown" glass or control_macro framing.
  // Skip glass inflation on tight_crop — those are often console/seat macros mislabeled as cabin_wide.
  if (isCabinOverviewShotType(analysis.shotType) && analysis.cropState !== "tight_crop") {
    if (domain === "interior_macro" || domain === "ambiguous") {
      domain = "interior_cabin";
    }
  }
  let glass = scene.glassExposure ?? inferGlassExposureHeuristic(analysis, domain);
  // Only inflate missing glass for shot types that almost always include a window vista.
  // Never invent glass for front_seats — that label is commonly wrong on console macros.
  if (
    (analysis.shotType === "back_seats_from_front_side" ||
      analysis.shotType === "view_from_front_door" ||
      analysis.shotType === "dashboard_mid_backseat") &&
    analysis.cropState !== "tight_crop" &&
    (glass === "none" || glass === "sliver" || glass === "unknown")
  ) {
    glass = inferGlassExposureHeuristic(analysis, domain);
    if (glass === "none" || glass === "sliver" || glass === "unknown") {
      glass = analysis.shotType === "back_seats_from_front_side" ? "large" : "moderate";
    }
  }
  if (analysis.cropState === "tight_crop" && (domain === "interior_cabin" || domain === "interior_macro" || isCabinPhotoType(analysis.photoType))) {
    // Tight interior crops almost never have a usable through-glass vista to swap.
    if (glass === "moderate" || glass === "large" || glass === "unknown") {
      glass = "none";
    }
    if (domain === "interior_cabin") domain = "interior_macro";
  }
  let framing = scene.framingClass ?? inferFramingClassFromAnalysis(analysis);
  if (isConfidentExteriorListingFrame(analysis) || (analysis.photoType === "exterior" && isFullCarHeroShot(analysis.shotType))) {
    if (framing === "cabin_wide" || framing === "dashboard_detail" || framing === "control_macro" || framing === "unknown") {
      framing = "exterior_hero";
    }
  }
  if (
    isCabinOverviewShotType(analysis.shotType) &&
    analysis.cropState !== "tight_crop" &&
    (framing === "control_macro" || framing === "dashboard_detail" || framing === "unknown")
  ) {
    framing = "cabin_wide";
  }
  if (analysis.cropState === "tight_crop" && isCabinPhotoType(analysis.photoType)) {
    if (framing === "cabin_wide" || framing === "unknown") {
      framing = "control_macro";
    }
  }
  const embedded = scene.embeddedSyntheticExteriorInDisplay;
  const embeddedConf = Number.isFinite(scene.embeddedSyntheticExteriorConfidence)
    ? scene.embeddedSyntheticExteriorConfidence
    : 0;
  const issues = [...scene.issues];
  if (analysis.photoType === "exterior" && (domain === "interior_cabin" || domain === "interior_macro")) {
    issues.push("photoType_sceneDomain_mismatch_review");
  }
  const contentOrientation = scene.contentOrientation ?? "unknown";
  const riskFlags = [...scene.riskFlags];
  if (isSidewaysContentOrientation(contentOrientation)) {
    riskFlags.push("sideways_content");
    issues.push("Photo appears rotated sideways or upside-down");
  }
  const sceneForFragile = {
    ...scene,
    sceneDomain: domain,
    glassExposure: glass,
    framingClass: framing,
  };
  const confidentExterior =
    isConfidentExteriorListingFrame(analysis) ||
    (analysis.photoType === "exterior" && isFullCarHeroShot(analysis.shotType));
  if (confidentExterior) {
    // Drop contaminated cabin-fragile flags stamped by a prior bad batch merge.
    for (let i = riskFlags.length - 1; i >= 0; i -= 1) {
      if (/interior_composition_fragile/i.test(riskFlags[i] ?? "")) riskFlags.splice(i, 1);
    }
    for (let i = issues.length - 1; i >= 0; i -= 1) {
      if (
        /Interior framing is fisheye|photoType_sceneDomain_mismatch_review|reclassified_interior_from_exterior_vision/i.test(
          issues[i] ?? ""
        )
      ) {
        issues.splice(i, 1);
      }
    }
  } else if (isInteriorCompositionFragile({ ...analysis, sceneAndEditability: sceneForFragile })) {
    riskFlags.push("interior_composition_fragile");
    issues.push("Interior framing is fisheye, macro, or tightly cropped — lighting cleanup only");
  }
  return {
    ...scene,
    sceneDomain: domain,
    glassExposure: glass,
    framingClass: framing,
    contentOrientation,
    embeddedSyntheticExteriorInDisplay: embedded,
    embeddedSyntheticExteriorConfidence: Math.min(1, Math.max(0, embeddedConf)),
    issues: Array.from(new Set(issues)).slice(0, 8),
    riskFlags: Array.from(new Set(riskFlags)).slice(0, 12),
  };
}

function normalizeSceneAndEditability(value: unknown): SceneAndEditability | null {
  if (!value || typeof value !== "object") return null;
  const record = value as Record<string, unknown>;
  const embeddedRaw = record.embeddedSyntheticExteriorInDisplay ?? record.embedded_synthetic_exterior_in_display;
  const embeddedConfRaw =
    record.embeddedSyntheticExteriorConfidence ?? record.embedded_synthetic_exterior_confidence;
  const embedded = normalizeBoolean(embeddedRaw);
  const embeddedConf =
    typeof embeddedConfRaw === "number" && Number.isFinite(embeddedConfRaw)
      ? normalizeScore(embeddedConfRaw, 0)
      : typeof embeddedConfRaw === "string"
        ? normalizeScore(Number(embeddedConfRaw), 0)
        : 0;
  return {
    photoType: normalizePhotoType(record.photoType),
    viewAngle: normalizeViewAngle(record.viewAngle),
    shotType: normalizeShotType(record.shotType),
    facingDirection: normalizeFacingDirection(record.facingDirection),
    motionState: normalizeMotionState(record.motionState),
    cropState: normalizeCropState(record.cropState),
    surfaceState: normalizeSurfaceState(record.surfaceState),
    reflectionProfile: normalizeText(record.reflectionProfile),
    issues: normalizeIssueList(record.issues),
    riskFlags: normalizeIssueList(record.riskFlags),
    editabilityScore: normalizeScore(record.editabilityScore, 0.5),
    sceneDomain: normalizeSceneDomain(record.sceneDomain) ?? "ambiguous",
    glassExposure: normalizeGlassExposure(record.glassExposure) ?? "unknown",
    embeddedSyntheticExteriorInDisplay: embedded === true,
    embeddedSyntheticExteriorConfidence: embedded === true ? Math.max(embeddedConf, 0.45) : embeddedConf,
    framingClass: normalizeSceneFramingClass(record.framingClass) ?? "unknown",
    contentOrientation: normalizeContentOrientation(
      record.contentOrientation ?? record.content_orientation
    ),
  };
}

function normalizeStringArray(value: unknown, limit = 12) {
  return normalizeIssueList(value).slice(0, limit);
}

function normalizeStringMap(value: unknown): Record<string, string[]> {
  if (!value || typeof value !== "object" || Array.isArray(value)) return {};
  const record = value as Record<string, unknown>;
  return Object.fromEntries(
    Object.entries(record).map(([key, item]) => [key, normalizeStringArray(item, 8)])
  );
}

function normalizeGenerationContract(value: unknown): GenerationContract | null {
  if (!value || typeof value !== "object") return null;
  const record = value as Record<string, unknown>;
  const normalized: GenerationContract = {
    expertFeatures: normalizeStringArray(record.expertFeatures ?? record.expert_features, 16),
    mustPreserveFeatures: normalizeStringArray(
      record.mustPreserveFeatures ?? record.must_preserve_features,
      16
    ),
    mustPreserveParts: normalizeStringArray(record.mustPreserveParts ?? record.must_preserve_parts, 12),
    forbiddenDrifts: normalizeStringArray(record.forbiddenDrifts ?? record.forbidden_drifts, 16),
    uncertainFeatures: normalizeStringArray(record.uncertainFeatures ?? record.uncertain_features, 12),
    faceliftSensitiveAreas: normalizeStringArray(
      record.faceliftSensitiveAreas ?? record.facelift_sensitive_areas,
      12
    ),
    generationSensitiveParts: normalizeStringArray(
      record.generationSensitiveParts ?? record.generation_sensitive_parts,
      12
    ),
    partLockMap: normalizeStringMap(record.partLockMap ?? record.part_lock_map),
    wheelAndTireFingerprint: normalizeStringArray(
      record.wheelAndTireFingerprint ?? record.wheel_and_tire_fingerprint,
      12
    ),
    interiorGenerationFingerprint: normalizeStringArray(
      record.interiorGenerationFingerprint ?? record.interior_generation_fingerprint,
      12
    ),
    conflictFlags: normalizeStringArray(record.conflictFlags ?? record.conflict_flags, 12),
  };

  const hasContent =
    normalized.expertFeatures.length > 0 ||
    normalized.mustPreserveFeatures.length > 0 ||
    normalized.forbiddenDrifts.length > 0 ||
    normalized.conflictFlags.length > 0;

  return hasContent ? normalized : null;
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

function normalizeNullableScoreMap(value: unknown): Record<string, number | null> {
  if (!value || typeof value !== "object" || Array.isArray(value)) return {};
  const record = value as Record<string, unknown>;
  return Object.fromEntries(
    Object.entries(record).map(([key, item]) => {
      if (item === null || item === undefined) return [key, null];
      return [key, normalizeScore(item, 0)];
    })
  );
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
    case "wheel_closeup":
    case "wheel_detail":
    case "wheel_close_up":
    case "wheel_macro":
      return "wheel_closeup";
    case "exterior_detail":
    case "detail_closeup":
    case "detail_close_up":
    case "closeup_detail":
    case "close_up_detail":
    case "detail":
      return "exterior_detail";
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

export function isExteriorDetailShotType(shotType: ShotType | null | undefined) {
  return shotType === "wheel_closeup" || shotType === "exterior_detail";
}

export function getExteriorDetailShotType(
  analysis?: Pick<
    PhotoAnalysis,
    | "photoType"
    | "shotType"
    | "viewAngle"
    | "cropState"
    | "cameraProfile"
    | "vehiclePose"
    | "wheelSpec"
    | "customFeatures"
    | "observedFacts"
  > | null
): Extract<ShotType, "wheel_closeup" | "exterior_detail"> | null {
  if (!analysis || analysis.photoType !== "exterior") return null;
  if (isExteriorDetailShotType(analysis.shotType)) return analysis.shotType;

  const cueText = [
    analysis.cameraProfile?.toLowerCase() ?? "",
    analysis.vehiclePose?.toLowerCase() ?? "",
    analysis.shotType?.toLowerCase() ?? "",
    analysis.wheelSpec?.toLowerCase() ?? "",
    analysis.customFeatures.map((feature) => feature.label.toLowerCase()).join(" "),
  ]
    .filter(Boolean)
    .join(" ");
  const compositionSensitive =
    analysis.cropState === "tight_crop" ||
    analysis.cropState === "partial_cutoff" ||
    analysis.cropState === "occluded" ||
    /close|closeup|close-up|detail|macro|tight|cropped|partial|cutoff|off-center|off center|oblique/i.test(
      cueText
    );
  const wheelVisibility = Math.max(
    analysis.observedFacts?.vehicleAreaVisibility.wheelFront ?? 0,
    analysis.observedFacts?.vehicleAreaVisibility.wheelRear ?? 0
  );
  const wheelFeaturePresent = analysis.customFeatures.some(
    (feature) => feature.confidence >= 0.55 && /wheel|rim|tire|tyre|wheel cover|aero cover/i.test(feature.label)
  );
  const wheelCuePresent =
    /wheel|rim|tire|tyre|wheel[\s_-]?cover|aero[\s_-]?cover|center[\s_-]?cap|hub|sidewall|wheel[\s_-]?arch|fender[\s_-]?arch/i.test(
      cueText
    );
  if (
    ((wheelVisibility >= 0.34 &&
      (analysis.cropState !== "full_vehicle" || compositionSensitive || wheelFeaturePresent || wheelCuePresent)) ||
      (wheelVisibility >= 0.24 && (compositionSensitive || wheelFeaturePresent || wheelCuePresent)))
  ) {
    return "wheel_closeup";
  }

  const explicitExteriorDetailCue =
    /headlight|taillight|tail light|lamp|light bar|lightbar|logo|badge|emblem|wordmark|crest|mirror|mirror cap|side mirror|door handle|window trim|chrome delete|rear quarter|rear corner|bumper corner|charge port|charge door|side marker|repeater|fender marker|trunk shutline|liftgate shutline/i.test(
      cueText
    );
  if (
    compositionSensitive &&
    (explicitExteriorDetailCue ||
      analysis.shotType === "unknown" ||
      analysis.shotType === "front_3_4" ||
      analysis.shotType === "rear_3_4")
  ) {
    return "exterior_detail";
  }

  return null;
}

function resolveStructuralAnalysisFields(baseAnalysis: PhotoAnalysis) {
  const inferredLegacyShotType =
    baseAnalysis.shotType === "unknown" ? inferLegacyShotType(baseAnalysis.photoType, baseAnalysis.viewAngle) : baseAnalysis.shotType;
  const exteriorDetailShotType = getExteriorDetailShotType({
    ...baseAnalysis,
    shotType: inferredLegacyShotType,
  });
  const resolvedShotType =
    exteriorDetailShotType ??
    (baseAnalysis.shotType === "unknown" ? inferredLegacyShotType : baseAnalysis.shotType);
  const resolvedViewAngle =
    exteriorDetailShotType && (baseAnalysis.viewAngle === "front_three_quarter" || baseAnalysis.viewAngle === "rear_three_quarter")
      ? "unknown"
      : baseAnalysis.viewAngle;

  const sceneFallbackDomain = inferSceneDomainFromPhotoType(baseAnalysis.photoType);
  const sceneBase: SceneAndEditability = {
    ...(baseAnalysis.sceneAndEditability ?? {
      photoType: baseAnalysis.photoType,
      viewAngle: resolvedViewAngle,
      shotType: resolvedShotType,
      facingDirection: baseAnalysis.facingDirection,
      motionState: baseAnalysis.motionState,
      cropState: baseAnalysis.cropState,
      surfaceState: baseAnalysis.surfaceState,
      reflectionProfile: baseAnalysis.reflectionProfile,
      issues: baseAnalysis.issues,
      riskFlags: baseAnalysis.riskFlags,
      editabilityScore: baseAnalysis.editabilityScore,
      sceneDomain: sceneFallbackDomain,
      glassExposure: inferGlassExposureHeuristic(baseAnalysis, sceneFallbackDomain),
      embeddedSyntheticExteriorInDisplay: false,
      embeddedSyntheticExteriorConfidence: 0,
      framingClass: inferFramingClassFromAnalysis(baseAnalysis),
      contentOrientation: "unknown",
    }),
    viewAngle: resolvedViewAngle,
    shotType: resolvedShotType,
    cropState: baseAnalysis.cropState,
  };

  return {
    shotType: resolvedShotType,
    viewAngle: resolvedViewAngle,
    sceneAndEditability: sceneBase,
  };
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
  const trimEntry = getTeslaTrimReferenceEntry(v);
  if (trimEntry) return trimEntry.modelFamily;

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
  const trimLabel = formatTeslaTrimDisplayLabel(model);
  if (trimLabel) return trimLabel;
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

export function inferTeslaGenerationFromYear(
  model: VehicleModel,
  year: number | null | undefined
): { generationCode: string | null; yearRange: [number, number] | null } {
  if (!year) {
    switch (model) {
      case "cybertruck":
        return { generationCode: "cybertruck_current", yearRange: [2024, 2026] };
      default:
        return { generationCode: null, yearRange: null };
    }
  }

  switch (model) {
    case "model_y":
      return year >= 2025
        ? { generationCode: "model_y_juniper", yearRange: [2025, 2026] }
        : { generationCode: "model_y_pre_refresh", yearRange: [2020, 2024] };
    case "model_3":
      return year >= 2024
        ? { generationCode: "model_3_highland", yearRange: [2024, 2026] }
        : { generationCode: "model_3_pre_highland", yearRange: [2018, 2023] };
    case "model_s":
      return year >= 2021
        ? { generationCode: "model_s_refresh", yearRange: [2021, 2026] }
        : { generationCode: "model_s", yearRange: null };
    case "model_x":
      return year >= 2021
        ? { generationCode: "model_x_refresh", yearRange: [2021, 2026] }
        : { generationCode: "model_x", yearRange: null };
    case "cybertruck":
      return { generationCode: "cybertruck_current", yearRange: [2024, 2026] };
    default:
      return { generationCode: null, yearRange: null };
  }
}

export function buildUserConfirmedResolvedIdentity(options: {
  make: string | null;
  model: VehicleModel;
  rawModel?: string | null;
  yearGuess?: number | null;
  fallbackResolvedIdentity?: ResolvedIdentity | null;
}) {
  const make = normalizeText(options.make);
  const model = normalizeTeslaModel(options.model);
  const manualTrim = normalizeTeslaTrimId(options.rawModel ?? options.model);
  const yearGuess = options.yearGuess ?? null;
  const fallback = options.fallbackResolvedIdentity ?? null;

  const isTesla = make?.toLowerCase() === "tesla" && model !== "unknown";
  const manualTeslaGeneration = isTesla ? inferTeslaGenerationFromYear(model, yearGuess) : null;
  const shouldReuseFallbackTrim = !isTesla || Boolean(manualTrim);
  const generationCode =
    manualTeslaGeneration?.generationCode ??
    (isTesla ? fallback?.generationCode ?? null : fallback?.generationCode ?? model ?? null);
  const yearRange =
    manualTeslaGeneration?.yearRange ??
    (yearGuess ? [yearGuess, yearGuess] : fallback?.yearRange ?? null);

  return {
    brand: make,
    modelFamily: model !== "unknown" ? model : fallback?.modelFamily ?? null,
    generationCode,
    exactYear: yearGuess,
    yearRange,
    suggestedTrim: manualTrim ?? (shouldReuseFallbackTrim ? fallback?.suggestedTrim ?? fallback?.lockedTrim ?? null : null),
    suggestedTrimConfidence: manualTrim ? 1 : shouldReuseFallbackTrim ? fallback?.suggestedTrimConfidence ?? fallback?.lockedTrimConfidence ?? 0 : 0,
    lockedTrim: manualTrim ?? (shouldReuseFallbackTrim ? fallback?.lockedTrim ?? null : null),
    lockedTrimConfidence: manualTrim ? 1 : shouldReuseFallbackTrim ? fallback?.lockedTrimConfidence ?? 0 : 0,
    trimSource: manualTrim ? "manual_confirmation" : shouldReuseFallbackTrim ? fallback?.trimSource ?? null : null,
    trimEvidence: manualTrim
      ? ["manual_trim_confirmation"]
      : shouldReuseFallbackTrim
        ? fallback?.trimEvidence ?? []
        : ["manual_trim_unresolved"],
    trimCandidates: manualTrim ? [manualTrim] : shouldReuseFallbackTrim ? fallback?.trimCandidates ?? [] : [],
    trimConfidence: manualTrim ? 1 : shouldReuseFallbackTrim ? fallback?.trimConfidence ?? 0 : 0,
    identityConfidence: 1,
    exactYearConfidence: yearGuess ? 1 : 0,
    needsUserConfirmation: false,
    resolutionMode: "user_confirmed" as const,
    why: [
      "manual_identity_confirmation",
      ...(generationCode ? [`manual_generation:${generationCode}`] : []),
      ...(yearGuess ? [`manual_year:${yearGuess}`] : []),
    ],
  } satisfies ResolvedIdentity;
}

const IDENTITY_SENSITIVE_OBSERVED_FACT_KEYS = new Set([
  "frontHeadlightShape",
  "frontLightBarPresent",
  "lowerMainLampsPresent",
  "legacyUpperLampPodsPresent",
  "frontLampArchitecture",
  "frontFasciaContour",
  "taillightSignature",
  "badgeAndEmblemLayout",
  "dashboardLayout",
  "doorPanelGeneration",
  "rearScreenPresent",
  "rearVentsOnly",
  "seatPattern",
  "consoleGeneration",
  "bodySurfacingProfile",
  "glasshouseShape",
]);

function stripIdentitySensitiveObservedFacts(observedFacts: ObservedFacts | null | undefined) {
  if (!observedFacts) return null;
  return {
    ...observedFacts,
    exterior: Object.fromEntries(
      Object.entries(observedFacts.exterior).filter(([key]) => !IDENTITY_SENSITIVE_OBSERVED_FACT_KEYS.has(key))
    ),
    interior: Object.fromEntries(
      Object.entries(observedFacts.interior).filter(([key]) => !IDENTITY_SENSITIVE_OBSERVED_FACT_KEYS.has(key))
    ),
  } satisfies ObservedFacts;
}

export function applyUserConfirmedIdentityToAnalysis(
  analysis: PhotoAnalysis | null | undefined,
  manualIdentity:
    | {
        make: string;
        model: string;
        year?: number | null;
        color?: string | null;
        interiorColor?: string | null;
      }
    | null
    | undefined
) {
  if (!analysis || !manualIdentity) return analysis ?? null;

  const make = normalizeText(manualIdentity.make) ?? analysis.make;
  const model = normalizeTeslaModel(manualIdentity.model);
  const yearGuess = manualIdentity.year ?? analysis.yearGuess;
  const detectedColor = normalizeText(manualIdentity.color) ?? analysis.detectedColor ?? analysis.color;
  const interiorColor = normalizeText(manualIdentity.interiorColor) ?? analysis.interiorColor ?? null;
  const paintReferenceHex = analysis.paintReferenceHex;
  const { color, teslaPaint, riskFlags } = buildTeslaPaintState({
    make,
    model,
    yearGuess,
    detectedColor,
    paintReferenceHex,
    riskFlags: analysis.riskFlags,
  });
  const resolvedIdentity = buildUserConfirmedResolvedIdentity({
    make,
    model,
    rawModel: typeof manualIdentity.model === "string" ? manualIdentity.model : null,
    yearGuess,
    fallbackResolvedIdentity: analysis.resolvedIdentity,
  });
  const previousTrimId = getLockedTrimId(analysis.resolvedIdentity);
  const nextTrimId = getLockedTrimId(resolvedIdentity);
  const trimChanged = previousTrimId !== nextTrimId;
  const identityChanged =
    normalizeText(analysis.make)?.toLowerCase() !== make?.toLowerCase() ||
    normalizeTeslaModel(analysis.model) !== model ||
    analysis.resolvedIdentity?.generationCode !== resolvedIdentity.generationCode ||
    analysis.resolvedIdentity?.exactYear !== resolvedIdentity.exactYear ||
    analysis.resolvedIdentity?.resolutionMode !== "user_confirmed" ||
    trimChanged;
  const observedFacts = identityChanged
    ? stripIdentitySensitiveObservedFacts(analysis.observedFacts)
    : analysis.observedFacts;
  const nextAnalysis = {
    ...analysis,
    brandFamily: inferBrandFamily(make, model),
    make,
    model,
    modelLabel: getPreferredTeslaModelLabel({ model, resolvedIdentity }) ?? analysis.modelLabel,
    rawIdentitySuggestions: null,
    yearGuess,
    detectedColor,
    interiorColor,
    color,
    paintReferenceHex,
    teslaPaint,
    carLabel: buildCarLabel(make, model, yearGuess, color, resolvedIdentity),
    riskFlags,
    identityConfidence: 1,
    identityHypotheses: [
      {
        brand: resolvedIdentity.brand,
        modelFamily: resolvedIdentity.modelFamily,
        generationCode: resolvedIdentity.generationCode,
        exactYear: resolvedIdentity.exactYear,
        yearRange: resolvedIdentity.yearRange,
        trim: getSuggestedTrimId({ resolvedIdentity }) ?? null,
        trimMatchScore:
          resolvedIdentity.suggestedTrimConfidence ??
          resolvedIdentity.lockedTrimConfidence ??
          0,
        score: 1,
        positiveEvidence: resolvedIdentity.why,
        negativeEvidence: [],
      },
    ],
    observedFacts,
    resolvedIdentity,
    generationContract: null,
    editStrategy: analysis.editStrategy,
  } as PhotoAnalysis;

  const correctedNext = applyMislabeledExteriorInteriorCorrection(nextAnalysis);
  const sceneFilled = correctedNext.sceneAndEditability
    ? applySceneCompositionDefaults(correctedNext, correctedNext.sceneAndEditability)
    : null;
  const withScene = {
    ...correctedNext,
    sceneAndEditability: sceneFilled,
    editStrategy: deriveEditStrategy({ ...correctedNext, sceneAndEditability: sceneFilled } as PhotoAnalysis),
  };

  return {
    ...withScene,
    enhanceFrameKind: deriveEnhanceFrameKind(withScene as PhotoAnalysis),
    generationContract: buildGenerationContract(withScene),
  };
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

export function formatVehicleTrimDisplayLabel(trim: string | null | undefined) {
  const normalizedTrim = normalizeTeslaTrimId(trim) ?? normalizeText(trim);
  if (!normalizedTrim) return null;
  return (
    formatTeslaTrimDisplayLabel(normalizedTrim) ??
    normalizedTrim.replace(/_/g, " ").replace(/\b\w/g, (character) => character.toUpperCase())
  );
}

export function getLockedTrimId(resolvedIdentity: ResolvedIdentity | null | undefined) {
  if (!resolvedIdentity) return null;
  if (resolvedIdentity.lockedTrim) return resolvedIdentity.lockedTrim;
  if (resolvedIdentity.trimCandidates.length === 1 && resolvedIdentity.trimConfidence >= 0.74) {
    return resolvedIdentity.trimCandidates[0] ?? null;
  }
  return null;
}

export function getLockedTrimConfidence(resolvedIdentity: ResolvedIdentity | null | undefined) {
  if (!resolvedIdentity) return 0;
  if (resolvedIdentity.lockedTrim) return resolvedIdentity.lockedTrimConfidence;
  return getLockedTrimId(resolvedIdentity) ? resolvedIdentity.trimConfidence : 0;
}

export function getSuggestedTrimId(options: {
  resolvedIdentity?: ResolvedIdentity | null;
  identityHypotheses?: IdentityCandidate[] | null;
  model?: VehicleModel | string | null;
}) {
  const lockedTrim = getLockedTrimId(options.resolvedIdentity);
  if (lockedTrim) return lockedTrim;
  if (options.resolvedIdentity?.suggestedTrim) return options.resolvedIdentity.suggestedTrim;
  const model =
    typeof options.model === "string" ? normalizeTeslaModel(options.model) : (options.model ?? "unknown");
  const bestSuggestedTrimCandidate = [...(options.identityHypotheses ?? [])]
    .filter((candidate) => normalizeTeslaModel(candidate.modelFamily ?? null) === model && Boolean(candidate.trim))
    .sort((a, b) => b.trimMatchScore - a.trimMatchScore || b.score - a.score)[0];
  return bestSuggestedTrimCandidate?.trim ?? null;
}

export function getPreferredTeslaTrimId(options: {
  resolvedIdentity?: ResolvedIdentity | null;
  identityHypotheses?: IdentityCandidate[] | null;
  model?: VehicleModel | string | null;
  rawTrimLabel?: string | null;
}) {
  const suggestedTrimId = getSuggestedTrimId(options);
  if (suggestedTrimId) return suggestedTrimId;
  if (shouldForceModelYBaseRwdConfirmationTrim(options)) return "model_y_base";
  const rawTrimLabel = normalizeText(options.rawTrimLabel);
  if (!rawTrimLabel) return null;
  if (shouldSuppressLegacyTeslaTrimLabel({ trimLabel: rawTrimLabel, model: options.model, resolvedIdentity: options.resolvedIdentity })) {
    return null;
  }
  return normalizeTeslaTrimId(rawTrimLabel) ?? rawTrimLabel;
}

export function getPreferredTeslaTrimConfidence(options: {
  resolvedIdentity?: ResolvedIdentity | null;
  identityHypotheses?: IdentityCandidate[] | null;
  model?: VehicleModel | string | null;
  rawTrimLabel?: string | null;
}) {
  const preferredTrimId = getPreferredTeslaTrimId(options);
  if (!preferredTrimId) return 0;

  const lockedTrimId = getLockedTrimId(options.resolvedIdentity);
  if (lockedTrimId === preferredTrimId) {
    return getLockedTrimConfidence(options.resolvedIdentity);
  }

  if (options.resolvedIdentity?.suggestedTrim === preferredTrimId) {
    return Math.max(
      options.resolvedIdentity.suggestedTrimConfidence ?? 0,
      options.resolvedIdentity.trimConfidence ?? 0
    );
  }

  const model =
    typeof options.model === "string" ? normalizeTeslaModel(options.model) : (options.model ?? "unknown");
  const hypothesisConfidence =
    [...(options.identityHypotheses ?? [])]
      .filter(
        (candidate) =>
          normalizeTeslaModel(candidate.modelFamily ?? null) === model && candidate.trim === preferredTrimId
      )
      .sort((a, b) => b.trimMatchScore - a.trimMatchScore || b.score - a.score)[0]?.trimMatchScore ?? 0;

  if (hypothesisConfidence > 0) return hypothesisConfidence;
  if (preferredTrimId === "model_y_base" && shouldForceModelYBaseRwdConfirmationTrim(options)) return 0.76;
  return 0;
}

function shouldUseResolvedTeslaTrimLabel(resolvedIdentity: ResolvedIdentity | null | undefined) {
  const lockedTrim = getLockedTrimId(resolvedIdentity);
  if (!lockedTrim) return false;
  return Boolean(formatVehicleTrimDisplayLabel(lockedTrim));
}

function getSuggestedTeslaTrimLabel(options: {
  model?: VehicleModel | string | null;
  resolvedIdentity?: ResolvedIdentity | null;
  identityHypotheses?: IdentityCandidate[] | null;
}) {
  return formatVehicleTrimDisplayLabel(getSuggestedTrimId(options));
}

function shouldSuppressLegacyTeslaTrimLabel(options: {
  trimLabel?: string | null;
  model?: VehicleModel | string | null;
  resolvedIdentity?: ResolvedIdentity | null;
}) {
  const trimLabel = normalizeText(options.trimLabel);
  if (!trimLabel) return false;
  const model =
    typeof options.model === "string" ? normalizeTeslaModel(options.model) : (options.model ?? "unknown");
  if (model !== "model_y") return false;
  if (!/\blong range\b/i.test(trimLabel)) return false;
  const generationCode = options.resolvedIdentity?.generationCode ?? null;
  const exactYear = options.resolvedIdentity?.exactYear ?? null;
  const yearRange = options.resolvedIdentity?.yearRange ?? null;
  return (
    generationCode === "model_y_juniper" ||
    Boolean(exactYear && exactYear >= 2025) ||
    Boolean(yearRange && yearRange[1] >= 2025)
  );
}

function shouldForceModelYBaseRwdConfirmationTrim(options: {
  model?: VehicleModel | string | null;
  resolvedIdentity?: ResolvedIdentity | null;
  identityHypotheses?: IdentityCandidate[] | null;
  rawTrimLabel?: string | null;
}) {
  const model =
    typeof options.model === "string" ? normalizeTeslaModel(options.model) : (options.model ?? "unknown");
  if (model !== "model_y") return false;

  const generationCode = options.resolvedIdentity?.generationCode ?? null;
  const exactYear = options.resolvedIdentity?.exactYear ?? null;
  const yearRange = options.resolvedIdentity?.yearRange ?? null;
  const isJuniper =
    generationCode === "model_y_juniper" ||
    Boolean(exactYear && exactYear >= 2025) ||
    Boolean(yearRange && yearRange[1] >= 2025);
  if (!isJuniper) return false;

  const existingSuggestedTrim = getSuggestedTrimId(options);
  if (existingSuggestedTrim) return false;

  const rawTrimLabel = normalizeText(options.rawTrimLabel);
  const evidenceText = [
    rawTrimLabel,
    ...(options.resolvedIdentity?.trimEvidence ?? []),
    ...(options.resolvedIdentity?.why ?? []),
    ...(options.identityHypotheses ?? []).flatMap((candidate) => [
      candidate.trim,
      ...(candidate.positiveEvidence ?? []),
      ...(candidate.negativeEvidence ?? []),
    ]),
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();

  if (
    /\b(premium|performance|plaid|helix|arachnid|all wheel drive|all-wheel drive|awd|dual motor)\b/.test(evidenceText)
  ) {
    return false;
  }

  return true;
}

export function getSuggestedTeslaTrimLabelForConfirmation(options: {
  model?: VehicleModel | string | null;
  resolvedIdentity?: ResolvedIdentity | null;
  identityHypotheses?: IdentityCandidate[] | null;
  rawTrimLabel?: string | null;
}) {
  const supportedTrimLabel = formatVehicleTrimDisplayLabel(getPreferredTeslaTrimId(options));
  if (supportedTrimLabel) return supportedTrimLabel;
  const rawTrimLabel = normalizeText(options.rawTrimLabel);
  if (!rawTrimLabel) return null;
  if (shouldSuppressLegacyTeslaTrimLabel({ trimLabel: rawTrimLabel, model: options.model, resolvedIdentity: options.resolvedIdentity })) {
    return null;
  }
  return formatVehicleTrimDisplayLabel(rawTrimLabel);
}

export function getPreferredTeslaModelLabel(options: {
  model?: VehicleModel | string | null;
  modelLabel?: string | null;
  resolvedIdentity?: ResolvedIdentity | null;
}) {
  const rawTrimId =
    typeof options.model === "string" ? normalizeTeslaTrimId(options.model) : null;
  if (rawTrimId) {
    return formatTeslaTrimDisplayLabel(rawTrimId) ?? normalizeText(options.modelLabel);
  }
  const model =
    typeof options.model === "string" ? normalizeTeslaModel(options.model) : (options.model ?? "unknown");
  if (shouldUseResolvedTeslaTrimLabel(options.resolvedIdentity)) {
    return formatVehicleTrimDisplayLabel(getLockedTrimId(options.resolvedIdentity)) ?? formatTeslaModel(model);
  }
  return normalizeText(options.modelLabel) ?? formatTeslaModel(model);
}

export function getSuggestedTeslaModelLabelForConfirmation(options: {
  model?: VehicleModel | string | null;
  modelLabel?: string | null;
  resolvedIdentity?: ResolvedIdentity | null;
  identityHypotheses?: IdentityCandidate[] | null;
  rawTrimLabel?: string | null;
}) {
  const rawTrimId =
    typeof options.model === "string" ? normalizeTeslaTrimId(options.model) : null;
  if (rawTrimId) {
    return formatTeslaTrimDisplayLabel(rawTrimId) ?? normalizeText(options.modelLabel);
  }
  const suggestedTrim = getSuggestedTeslaTrimLabelForConfirmation(options);
  if (suggestedTrim) return suggestedTrim;
  return getPreferredTeslaModelLabel(options);
}

function buildCarLabel(
  make: string | null,
  model: VehicleModel,
  yearGuess: number | null,
  color: string | null,
  resolvedIdentity?: ResolvedIdentity | null
) {
  const parts = [
    make,
    getPreferredTeslaModelLabel({ model, resolvedIdentity }),
    yearGuess ? String(yearGuess) : null,
    color,
  ].filter(Boolean);
  return parts.length ? parts.join(" ") : null;
}

const OBSERVATION_PART_LABELS: Record<string, { label: string; part: string; generationSensitive?: boolean }> = {
  frontHeadlightShape: { label: "front headlight shape", part: "frontHeadlights", generationSensitive: true },
  frontLightBarPresent: { label: "front light-bar presence", part: "frontHeadlights", generationSensitive: true },
  lowerMainLampsPresent: { label: "lower main lamps presence", part: "frontHeadlights", generationSensitive: true },
  legacyUpperLampPodsPresent: { label: "legacy upper lamp pods presence", part: "frontHeadlights", generationSensitive: true },
  frontLampArchitecture: { label: "front lamp architecture", part: "frontHeadlights", generationSensitive: true },
  frontTeslaBadgePresent: { label: "front Tesla badge presence", part: "badges" },
  frontTeslaBadgeAbsent: { label: "front Tesla badge absence", part: "badges" },
  taillightSignature: { label: "taillight signature", part: "taillights", generationSensitive: true },
  frontFasciaContour: { label: "front fascia contour", part: "frontFascia", generationSensitive: true },
  bodySurfacingProfile: { label: "body surfacing profile", part: "bodySurfacing", generationSensitive: true },
  glasshouseShape: { label: "glasshouse shape", part: "glasshouse", generationSensitive: true },
  driverFrontDoorOpen: { label: "driver front door open state", part: "doorPanels" },
  passengerFrontDoorOpen: { label: "passenger front door open state", part: "doorPanels" },
  driverRearDoorOpen: { label: "driver rear door open state", part: "doorPanels" },
  passengerRearDoorOpen: { label: "passenger rear door open state", part: "doorPanels" },
  hoodOpen: { label: "hood open state", part: "bodySurfacing" },
  frunkOpen: { label: "frunk open state", part: "bodySurfacing" },
  trunkOpen: { label: "trunk open state", part: "bodySurfacing" },
  liftgateOpen: { label: "liftgate open state", part: "bodySurfacing" },
  mirrorCapColor: { label: "mirror-cap color", part: "mirrorCaps" },
  mirrorCapFinish: { label: "mirror-cap finish", part: "mirrorCaps" },
  windowTrimFinish: { label: "window-trim finish", part: "windowTrim" },
  badgeAndEmblemLayout: { label: "badge and emblem layout", part: "badges" },
  wheelDesign: { label: "wheel design", part: "wheels", generationSensitive: true },
  wheelCoverType: { label: "wheel-cover type", part: "wheelCovers", generationSensitive: true },
  wheelFinish: { label: "wheel finish", part: "wheels" },
  tireBrandVisible: { label: "tire brand", part: "tires" },
  tireModelVisible: { label: "tire model", part: "tires" },
  tireSizeVisible: { label: "tire size", part: "tires" },
  dashboardLayout: { label: "dashboard layout", part: "dashboard", generationSensitive: true },
  doorPanelGeneration: { label: "door-panel generation", part: "doorPanels", generationSensitive: true },
  rearScreenPresent: { label: "rear-screen presence", part: "rearCabin", generationSensitive: true },
  rearVentsOnly: { label: "rear vents only", part: "rearCabin", generationSensitive: true },
  seatPattern: { label: "seat pattern", part: "seats", generationSensitive: true },
  consoleGeneration: { label: "center-console generation", part: "centerConsole", generationSensitive: true },
};

function formatObservedValue(value: PartObservationValue) {
  if (typeof value === "boolean") return value ? "present" : "absent";
  if (typeof value === "number") return String(value);
  return value ? String(value).replaceAll("_", " ") : "unknown";
}

function getObservationPriority(observation: PartObservation, generationSensitive = false): PreservePriority {
  if (observation.preservePriority) return observation.preservePriority;
  if (generationSensitive || observation.confidence >= 0.85) return "critical";
  if (observation.confidence >= 0.72) return "high";
  if (observation.confidence >= 0.56) return "medium";
  return "low";
}

function isKnownObservationValue(value: PartObservationValue) {
  return value !== null && value !== "unknown" && value !== "";
}

function isCriticalGenerationPart(part: string) {
  return [
    "frontHeadlights",
    "frontFascia",
    "taillights",
    "glasshouse",
    "dashboard",
    "doorPanels",
    "rearCabin",
    "centerConsole",
    "bodySurfacing",
  ].includes(part);
}

function getGenerationSpecificForbiddenDrifts(generationCode: string | null | undefined) {
  switch (generationCode) {
    case "model_y_juniper":
      return [
        "do_not_revert_to_legacy_model_y_headlights",
        "do_not_revert_to_old_model_y_front_fascia",
        "do_not_drift_into_model_3_highland_front",
        "do_not_remove_juniper_model_y_light_bar_impression",
        "do_not_add_legacy_upper_lamp_pods",
        "do_not_remove_lower_main_lamps",
      ];
    case "model_y_pre_refresh":
      return [
        "do_not_upgrade_to_juniper_front_end",
        "do_not_invent_rear_screen_when_source_has_vents_only",
        "do_not_replace_model_y_suv_front_with_model_3_like_nose",
        "do_not_add_juniper_light_bar",
        "do_not_add_split_lower_main_lamps",
      ];
    case "model_3_highland":
      return [
        "do_not_revert_to_pre_highland_headlights",
        "do_not_invent_legacy_model_3_dashboard_or_stalk_layout",
        "do_not_upgrade_body_proportions_into_model_s",
      ];
    case "model_3_pre_highland":
      return [
        "do_not_upgrade_to_highland_front_end",
        "do_not_invent_highland_dashboard_or_console",
        "do_not_sharpen_front_end_into_highland_shape",
      ];
    case "model_s_refresh":
      return [
        "do_not_shrink_into_model_3_or_model_y_proportions",
        "do_not_replace_model_s_front_with_generic_tesla_nose",
        "do_not_drop_model_s_full_size_liftback_identity",
        "do_not_add_plaid_aero_if_not_visible",
      ];
    case "model_x_refresh":
      return [
        "do_not_become_model_y_or_model_s_glasshouse",
        "do_not_lose_model_x_roofline_and_greenhouse_proportions",
        "do_not_replace_model_x_front_with_generic_tesla_nose",
        "do_not_lose_falcon_wing_architecture",
      ];
    case "cybertruck":
    case "cybertruck_current":
      return [
        "do_not_round_or_soften_cybertruck_body_planes",
        "do_not_replace_stainless_steel_character_with_painted_bodywork",
        "do_not_replace_cybertruck_light_bar_with_separate_headlights",
        "do_not_turn_cybertruck_into_generic_pickup_proportions",
      ];
    default:
      return [];
  }
}

function getFaceliftSensitiveAreas(generationCode: string | null | undefined) {
  switch (generationCode) {
    case "model_y_juniper":
    case "model_y_pre_refresh":
      return ["frontHeadlights", "frontFascia", "rearCabin", "doorPanels", "glasshouse"];
    case "model_3_highland":
    case "model_3_pre_highland":
      return ["frontHeadlights", "frontFascia", "dashboard", "centerConsole", "taillights"];
    case "model_s_refresh":
      return ["frontFascia", "taillights", "dashboard", "glasshouse", "bodySurfacing"];
    case "model_x_refresh":
      return ["frontFascia", "taillights", "glasshouse", "dashboard", "bodySurfacing"];
    case "cybertruck":
    case "cybertruck_current":
      return ["frontHeadlights", "bodySurfacing", "glasshouse", "wheels", "frontFascia"];
    default:
      return [];
  }
}

function buildContractConflictFlags(analysis: Pick<PhotoAnalysis, "identityHypotheses" | "resolvedIdentity" | "observedFacts" | "photoType">) {
  const flags = new Set<string>();
  const top = analysis.identityHypotheses[0] ?? null;
  const second = analysis.identityHypotheses[1] ?? null;
  const delta =
    top && second ? top.score - second.score : top?.score ?? analysis.resolvedIdentity?.identityConfidence ?? 0;

  if (analysis.resolvedIdentity?.needsUserConfirmation) flags.add("needs_user_confirmation");
  if (delta > 0 && delta < 0.12) flags.add("top_hypothesis_conflict");
  if (analysis.resolvedIdentity?.resolutionMode === "year_range") flags.add("year_range_only");
  if (analysis.resolvedIdentity?.resolutionMode === "generation_only") flags.add("generation_only");

  const rearScreen = analysis.observedFacts?.interior.rearScreenPresent;
  const rearVentsOnly = analysis.observedFacts?.interior.rearVentsOnly;
  const frontLightBar = analysis.observedFacts?.exterior.frontLightBarPresent;
  const lowerMainLamps = analysis.observedFacts?.exterior.lowerMainLampsPresent;
  const legacyUpperLampPods = analysis.observedFacts?.exterior.legacyUpperLampPodsPresent;
  const frontLampArchitecture = analysis.observedFacts?.exterior.frontLampArchitecture;
  const frontTeslaBadgePresent = analysis.observedFacts?.exterior.frontTeslaBadgePresent;
  const frontTeslaBadgeAbsent = analysis.observedFacts?.exterior.frontTeslaBadgeAbsent;
  if (
    rearScreen &&
    rearVentsOnly &&
    rearScreen.confidence >= 0.72 &&
    rearVentsOnly.confidence >= 0.72 &&
    rearScreen.value === true &&
    rearVentsOnly.value === true
  ) {
    flags.add("rear_cabin_conflict");
  }

  if (
    frontTeslaBadgePresent &&
    frontTeslaBadgeAbsent &&
    frontTeslaBadgePresent.confidence >= 0.72 &&
    frontTeslaBadgeAbsent.confidence >= 0.72 &&
    frontTeslaBadgePresent.value === true &&
    frontTeslaBadgeAbsent.value === true
  ) {
    flags.add("front_badge_presence_conflict");
  }

  if (
    frontLightBar &&
    legacyUpperLampPods &&
    frontLightBar.confidence >= 0.72 &&
    legacyUpperLampPods.confidence >= 0.72 &&
    frontLightBar.value === true &&
    legacyUpperLampPods.value === true
  ) {
    flags.add("front_lamp_identity_conflict");
  }

  if (
    frontLampArchitecture &&
    frontLampArchitecture.confidence >= 0.72 &&
    frontLampArchitecture.value === "split_lower_main_lamps" &&
    legacyUpperLampPods?.confidence &&
    legacyUpperLampPods.confidence >= 0.72 &&
    legacyUpperLampPods.value === true
  ) {
    flags.add("front_lamp_architecture_conflict");
  }

  if (
    frontLightBar &&
    lowerMainLamps &&
    frontLightBar.confidence >= 0.72 &&
    lowerMainLamps.confidence >= 0.72 &&
    frontLightBar.value === true &&
    lowerMainLamps.value === false
  ) {
    flags.add("incomplete_juniper_front_cues");
  }

  if ((analysis.observedFacts?.exterior.frontHeadlightShape?.confidence ?? 0) < 0.55 && analysis.photoType === "exterior") {
    flags.add("weak_front_identity_cues");
  }

  return Array.from(flags);
}

export function buildGenerationContract(analysis?: PhotoAnalysis | null): GenerationContract | null {
  if (!analysis?.observedFacts && !analysis?.resolvedIdentity) return null;

  const mustPreserveFeatures: string[] = [];
  const uncertainFeatures: string[] = [];
  const expertFeatures: string[] = [];
  const mustPreserveParts = new Set<string>();
  const generationSensitiveParts = new Set<string>();
  const partLockMap = new Map<string, string[]>();
  const wheelAndTireFingerprint: string[] = [];
  const interiorGenerationFingerprint: string[] = [];

  const addPartLock = (part: string, value: string) => {
    partLockMap.set(part, [...(partLockMap.get(part) ?? []), value]);
  };

  for (const [sectionName, section] of Object.entries({
    exterior: analysis.observedFacts?.exterior ?? {},
    wheelAndTire: analysis.observedFacts?.wheelAndTire ?? {},
    interior: analysis.observedFacts?.interior ?? {},
  })) {
    for (const [key, observation] of Object.entries(section)) {
      const descriptor = OBSERVATION_PART_LABELS[key];
      if (!descriptor || !isKnownObservationValue(observation.value)) continue;
      const formatted = `${descriptor.label}: ${formatObservedValue(observation.value)}`;
      const generationSensitive =
        observation.generationSensitivity === "critical" ||
        observation.generationSensitivity === "high" ||
        descriptor.generationSensitive === true ||
        isCriticalGenerationPart(descriptor.part);
      const preservePriority = getObservationPriority(observation, generationSensitive);

      if (observation.confidence >= 0.72) {
        expertFeatures.push(formatted);
        mustPreserveFeatures.push(`Keep ${formatted}.`);
        mustPreserveParts.add(descriptor.part);
        addPartLock(descriptor.part, formatted);
        if (generationSensitive) generationSensitiveParts.add(descriptor.part);
        if (sectionName === "wheelAndTire") wheelAndTireFingerprint.push(formatted);
        if (sectionName === "interior") interiorGenerationFingerprint.push(formatted);
      } else if (observation.confidence >= 0.45 && preservePriority !== "low") {
        uncertainFeatures.push(formatted);
      }
    }
  }

  const resolved = analysis.resolvedIdentity;
  if (resolved?.generationCode) {
    mustPreserveFeatures.unshift(`Preserve the detected generation exactly: ${resolved.generationCode}.`);
    mustPreserveParts.add("generation");
  }
  const preferredTrimId = getPreferredTeslaTrimId({
    model: analysis.model,
    resolvedIdentity: resolved,
    identityHypotheses: analysis.identityHypotheses,
    rawTrimLabel: analysis.rawIdentitySuggestions?.trimSuggestion,
  });
  if (formatVehicleTrimDisplayLabel(preferredTrimId)) {
    mustPreserveFeatures.unshift(
      `Preserve the detected Tesla trim exactly: ${formatVehicleTrimDisplayLabel(preferredTrimId)}.`
    );
    mustPreserveParts.add("generation");
  }
  if (resolved?.exactYear) {
    mustPreserveFeatures.unshift(`Preserve the detected exact-year identity cues for ${resolved.exactYear}.`);
  } else if (resolved?.yearRange) {
    uncertainFeatures.unshift(
      `Stay inside the detected visual year range ${resolved.yearRange[0]}-${resolved.yearRange[1]}.`
    );
  }

  const forbiddenDrifts = getGenerationSpecificForbiddenDrifts(resolved?.generationCode);
  const faceliftSensitiveAreas = getFaceliftSensitiveAreas(resolved?.generationCode);
  for (const part of faceliftSensitiveAreas) generationSensitiveParts.add(part);

  const conflictFlags = buildContractConflictFlags({
    identityHypotheses: analysis.identityHypotheses,
    resolvedIdentity: analysis.resolvedIdentity,
    observedFacts: analysis.observedFacts,
    photoType: analysis.photoType,
  });

  const normalizedPartLockMap = Object.fromEntries(
    [...partLockMap.entries()].map(([part, values]) => [part, Array.from(new Set(values)).slice(0, 4)])
  );

  if (!mustPreserveFeatures.length && !forbiddenDrifts.length && !conflictFlags.length) return null;

  return {
    expertFeatures: Array.from(new Set(expertFeatures)).slice(0, 16),
    mustPreserveFeatures: Array.from(new Set(mustPreserveFeatures)).slice(0, 16),
    mustPreserveParts: Array.from(mustPreserveParts),
    forbiddenDrifts: Array.from(new Set(forbiddenDrifts)).slice(0, 16),
    uncertainFeatures: Array.from(new Set(uncertainFeatures)).slice(0, 12),
    faceliftSensitiveAreas: Array.from(new Set(faceliftSensitiveAreas)),
    generationSensitiveParts: Array.from(generationSensitiveParts),
    partLockMap: normalizedPartLockMap,
    wheelAndTireFingerprint: Array.from(new Set(wheelAndTireFingerprint)).slice(0, 12),
    interiorGenerationFingerprint: Array.from(new Set(interiorGenerationFingerprint)).slice(0, 12),
    conflictFlags,
  };
}

export function getSafeCarLabel(input: {
  make?: string | null;
  model?: VehicleModel | string | null;
  modelLabel?: string | null;
  yearGuess?: number | null;
  color?: string | null;
  carLabel?: string | null;
  resolvedIdentity?: ResolvedIdentity | null | unknown;
  identityHypotheses?: IdentityCandidate[] | null | unknown;
} | null | undefined) {
  if (!input) return null;
  const rawCarLabel = normalizeText(input.carLabel);

  const make = normalizeText(input.make);
  const model =
    typeof input.model === "string" ? normalizeTeslaModel(input.model) : (input.model ?? "unknown");
  const resolvedIdentity =
    "resolvedIdentity" in input && input.resolvedIdentity && typeof input.resolvedIdentity === "object"
      ? normalizeResolvedIdentity(input.resolvedIdentity)
      : null;
  const identityHypotheses =
    "identityHypotheses" in input ? normalizeIdentityCandidates(input.identityHypotheses) : [];
  const modelLabel =
    getSuggestedTeslaModelLabelForConfirmation({
      model,
      modelLabel: input.modelLabel,
      resolvedIdentity,
      identityHypotheses,
    }) ?? formatTeslaModel(model);
  const yearGuess = input.yearGuess ?? null;
  const color = normalizeText(input.color);
  const rebuilt = [make, modelLabel, yearGuess ? String(yearGuess) : null, color].filter(Boolean).join(" ");
  if (rawCarLabel && !containsBareMetalClaim(rawCarLabel) && (!rebuilt || rawCarLabel === rebuilt)) return rawCarLabel;
  return rebuilt || rawCarLabel || null;
}

export function getConservativeCarLabel(input: {
  make?: string | null;
  model?: VehicleModel | string | null;
  modelLabel?: string | null;
  yearGuess?: number | null;
  color?: string | null;
  carLabel?: string | null;
  resolvedIdentity?: ResolvedIdentity | null | unknown;
} | null | undefined) {
  if (!input) return null;
  const rawCarLabel = normalizeText(input.carLabel);
  const make = normalizeText(input.make);
  const model =
    typeof input.model === "string" ? normalizeTeslaModel(input.model) : (input.model ?? "unknown");
  const resolvedIdentity =
    "resolvedIdentity" in input && input.resolvedIdentity && typeof input.resolvedIdentity === "object"
      ? normalizeResolvedIdentity(input.resolvedIdentity)
      : null;
  const modelLabel =
    getPreferredTeslaModelLabel({
      model,
      modelLabel: input.modelLabel,
      resolvedIdentity,
    }) ?? formatTeslaModel(model);
  const yearGuess = input.yearGuess ?? null;
  const color = normalizeText(input.color);
  const rebuilt = [make, modelLabel, yearGuess ? String(yearGuess) : null, color].filter(Boolean).join(" ");
  if (rawCarLabel && !containsBareMetalClaim(rawCarLabel) && (!rebuilt || rawCarLabel === rebuilt)) return rawCarLabel;
  return rebuilt || rawCarLabel || null;
}

export function normalizePhotoAnalysis(raw: unknown): PhotoAnalysis {
  const record = raw && typeof raw === "object" ? (raw as Record<string, unknown>) : {};
  const rawIdentitySuggestions = normalizeRawIdentitySuggestions(
    record.identitySuggestions ?? record.identity_suggestions ?? record.rawIdentitySuggestions ?? record.raw_identity_suggestions
  ) ?? normalizeRawIdentitySuggestions(record);
  const observedFacts = normalizeObservedFacts(record.observedFacts ?? record.observed_facts);
  const identityHypotheses = normalizeIdentityCandidates(
    record.identityHypotheses ?? record.identity_hypotheses
  );
  const resolvedIdentity = normalizeResolvedIdentity(
    record.resolvedIdentity ?? record.resolved_identity
  );
  const sceneAndEditability = normalizeSceneAndEditability(
    record.sceneAndEditability ?? record.scene_and_editability
  );
  const make =
    normalizeText(record.make) ??
    rawIdentitySuggestions?.makeSuggestion ??
    normalizeText(resolvedIdentity?.brand) ??
    normalizeText(identityHypotheses[0]?.brand);
  const model = normalizeTeslaModel(
    record.model ??
      rawIdentitySuggestions?.modelSuggestion ??
      resolvedIdentity?.modelFamily ??
      identityHypotheses[0]?.modelFamily
  );
  const customFeatures = normalizeCustomFeatures(record.customFeatures);
  const customFeatureConfidence =
    customFeatures.length > 0
      ? customFeatures.reduce((total, feature) => total + feature.confidence, 0) / customFeatures.length
      : 0;

  const photoType = sceneAndEditability?.photoType ?? normalizePhotoType(record.photoType);
  const viewAngle = sceneAndEditability?.viewAngle ?? normalizeViewAngle(record.viewAngle);
  const shotType = sceneAndEditability?.shotType ?? normalizeShotType(record.shotType);
  const reflectionProfile =
    sceneAndEditability?.reflectionProfile ?? normalizeText(record.reflectionProfile);
  const rawColor = normalizeText(record.detectedColor ?? record.detected_color ?? record.color);
  const interiorColor = normalizeText(record.interiorColor ?? record.interior_color);
  const rawMaterialProfile = normalizeText(record.materialProfile);
  const yearGuess =
    resolvedIdentity?.exactYear ??
    normalizeYear(
      record.yearGuess ??
        record.year ??
        rawIdentitySuggestions?.yearSuggestion ??
        identityHypotheses[0]?.exactYear
    );
  const detectedColor = sanitizeAnalysisColor(rawColor, model, rawMaterialProfile, customFeatures, reflectionProfile);
  const paintReferenceHex = normalizeHexColor(record.paintReferenceHex ?? record.paint_reference_hex);
  const derivedRiskFlags = sceneAndEditability?.riskFlags ?? normalizeIssueList(record.riskFlags);
  const { color, teslaPaint, riskFlags } = buildTeslaPaintState({
    make,
    model,
    yearGuess,
    detectedColor,
    paintReferenceHex,
    riskFlags: derivedRiskFlags,
  });
  const materialProfile = sanitizeMaterialProfile(rawMaterialProfile, model, color, customFeatures);

  const baseAnalysis = {
    brandFamily: inferBrandFamily(make, model),
    make,
    model,
    modelLabel:
      getPreferredTeslaModelLabel({
        model,
        modelLabel: rawIdentitySuggestions?.modelSuggestion ?? normalizeText(record.modelLabel),
        resolvedIdentity,
      }) ?? rawIdentitySuggestions?.modelSuggestion ?? null,
    rawIdentitySuggestions,
    yearGuess,
    detectedColor,
    interiorColor,
    color,
    paintReferenceHex,
    teslaPaint,
    photoType,
    viewAngle,
    shotType,
    facingDirection:
      sceneAndEditability?.facingDirection ?? normalizeFacingDirection(record.facingDirection),
    editabilityScore:
      sceneAndEditability?.editabilityScore ?? normalizeScore(record.editabilityScore, 0.5),
    identityConfidence:
      resolvedIdentity?.identityConfidence ??
      normalizeScore(record.identityConfidence, identityHypotheses[0]?.score ?? 0.5),
    motionState: sceneAndEditability?.motionState ?? normalizeMotionState(record.motionState),
    materialProfile,
    wheelSpec: normalizeText(record.wheelSpec),
    accessorySummary: normalizeText(record.accessorySummary),
    vehiclePose: normalizeText(record.vehiclePose),
    cameraProfile: normalizeText(record.cameraProfile),
    cropState: sceneAndEditability?.cropState ?? normalizeCropState(record.cropState),
    surfaceState: sceneAndEditability?.surfaceState ?? normalizeSurfaceState(record.surfaceState),
    reflectionProfile,
    issues: sceneAndEditability?.issues ?? normalizeIssueList(record.issues),
    riskFlags,
    customFeatures,
    customFeatureConfidence,
    carLabel:
      normalizeText(record.carLabel) ??
      buildCarLabel(make, model, yearGuess, color, resolvedIdentity),
    observedFacts,
    identityHypotheses,
    resolvedIdentity,
    sceneAndEditability:
      sceneAndEditability ??
      ({
        photoType,
        viewAngle,
        shotType,
        facingDirection: normalizeFacingDirection(record.facingDirection),
        motionState: normalizeMotionState(record.motionState),
        cropState: normalizeCropState(record.cropState),
        surfaceState: normalizeSurfaceState(record.surfaceState),
        reflectionProfile,
        issues: normalizeIssueList(record.issues),
        riskFlags: normalizeIssueList(record.riskFlags),
        editabilityScore: normalizeScore(record.editabilityScore, 0.5),
        sceneDomain: inferSceneDomainFromPhotoType(photoType),
        glassExposure: inferGlassExposureHeuristic(
          { photoType, shotType, cropState: normalizeCropState(record.cropState), observedFacts },
          inferSceneDomainFromPhotoType(photoType)
        ),
        embeddedSyntheticExteriorInDisplay: false,
        embeddedSyntheticExteriorConfidence: 0,
        framingClass: inferFramingClassFromAnalysis({
          photoType,
          shotType,
          cropState: normalizeCropState(record.cropState),
        }),
        contentOrientation: normalizeContentOrientation(record.contentOrientation),
      } satisfies SceneAndEditability),
    generationContract: null,
    editFragilityScore:
      typeof record.editFragilityScore === "number" ? normalizeScore(record.editFragilityScore, 0.5) : undefined,
    authorityParts: Array.isArray(record.authorityParts)
      ? record.authorityParts.filter((item): item is string => typeof item === "string").slice(0, 8)
      : undefined,
    editStrategy: "EXTERIOR_ENV_SWAP",
  } as PhotoAnalysis;

  const structuralFields = resolveStructuralAnalysisFields(baseAnalysis);
  const mergedStructural = applyMislabeledExteriorInteriorCorrection({
    ...baseAnalysis,
    ...structuralFields,
  } as PhotoAnalysis);
  const sceneFilled = mergedStructural.sceneAndEditability
    ? applySceneCompositionDefaults(mergedStructural, mergedStructural.sceneAndEditability)
    : null;
  const withSceneBase = {
    ...mergedStructural,
    sceneAndEditability: sceneFilled,
  } as PhotoAnalysis;
  const withScene = {
    ...withSceneBase,
    riskFlags: sanitizeCompositionRiskFlags(
      withSceneBase,
      Array.from(
        new Set([...(mergedStructural.riskFlags ?? []), ...((sceneFilled?.riskFlags as string[] | undefined) ?? [])])
      )
    ).slice(0, 16),
    issues: Array.from(
      new Set([...(mergedStructural.issues ?? []), ...((sceneFilled?.issues as string[] | undefined) ?? [])])
    )
      .filter((issue) => {
        if (!isConfidentExteriorListingFrame(withSceneBase) && !(withSceneBase.photoType === "exterior" && isFullCarHeroShot(withSceneBase.shotType))) {
          return true;
        }
        return !/Interior framing is fisheye|photoType_sceneDomain_mismatch_review|reclassified_interior_from_exterior_vision/i.test(issue);
      })
      .slice(0, 12),
    editStrategy: deriveEditStrategy(withSceneBase),
  };

  return {
    ...withScene,
    enhanceFrameKind: deriveEnhanceFrameKind(withScene as PhotoAnalysis),
    generationContract:
      normalizeGenerationContract(
        record.generationContract ??
          record.generation_contract ??
          record.expertGenerationContract ??
          record.expert_generation_contract
      ) ?? buildGenerationContract(withScene as PhotoAnalysis),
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
    partScores: normalizeNullableScoreMap(record.partScores),
    partFailures: normalizeIssueList(record.partFailures),
    hardBlockReasons: normalizeIssueList(record.hardBlockReasons),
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
  const base =
    [...candidates].sort((a, b) => {
      const exteriorBonus = (analysis: PhotoAnalysis) => (analysis.photoType === "exterior" ? 1 : 0);
      const modelBonus = (analysis: PhotoAnalysis) => (analysis.model !== "unknown" ? 1 : 0);
      const shotBonus = (analysis: PhotoAnalysis) => (analysis.shotType !== "unknown" ? 1 : 0);
      const featuresBonus = (analysis: PhotoAnalysis) => analysis.customFeatures.length;
      const resolvedIdentityBonus = (analysis: PhotoAnalysis) =>
        analysis.resolvedIdentity?.resolutionMode === "exact_year"
          ? 2
          : analysis.resolvedIdentity?.resolutionMode === "year_range"
            ? 1
            : 0;

      return (
        exteriorBonus(b) - exteriorBonus(a) ||
        resolvedIdentityBonus(b) - resolvedIdentityBonus(a) ||
        modelBonus(b) - modelBonus(a) ||
        shotBonus(b) - shotBonus(a) ||
        b.identityConfidence - a.identityConfidence ||
        b.editabilityScore - a.editabilityScore ||
        featuresBonus(b) - featuresBonus(a)
      );
    })[0] ?? null;

  if (!base) return null;

  const identityHypotheses = buildConsensusIdentityHypotheses(candidates);
  const resolvedIdentity = buildConsensusResolvedIdentity(identityHypotheses, base);
  // Identity-only consensus. Do NOT max cabin+exterior visibility across mixed batches —
  // that previously reclassified exterior anchors as dashboard via interior evidence bleed.
  const observedFacts = base.observedFacts;
  const yearGuess =
    resolvedIdentity?.exactYear ??
    base.yearGuess ??
    candidates.find((analysis) => analysis.yearGuess)?.yearGuess ??
    null;
  const make = resolvedIdentity?.brand ?? base.make;
  const model = normalizeTeslaModel(resolvedIdentity?.modelFamily ?? base.model);
  const detectedColor =
    [...candidates]
      .filter((analysis) => analysis.detectedColor ?? analysis.color)
      .sort((a, b) => b.identityConfidence - a.identityConfidence)[0]?.detectedColor ??
    base.detectedColor ??
    base.color;
  const interiorColor =
    [...candidates]
      .filter((analysis) => analysis.interiorColor)
      .sort((a, b) => b.identityConfidence - a.identityConfidence)[0]?.interiorColor ??
    base.interiorColor ??
    null;
  const paintReferenceHex =
    [...candidates]
      .filter((analysis) => analysis.paintReferenceHex)
      .sort((a, b) => b.identityConfidence - a.identityConfidence)[0]?.paintReferenceHex ??
    base.paintReferenceHex;
  const { color, teslaPaint, riskFlags } = buildTeslaPaintState({
    make,
    model,
    yearGuess,
    detectedColor,
    paintReferenceHex,
    riskFlags: candidates.flatMap((analysis) => analysis.riskFlags),
  });
  const customFeatures = candidates.reduce<CustomFeature[]>(
    (all, analysis) => mergeFeatureLists(all, analysis.customFeatures),
    []
  );
  const rawIdentitySuggestions = candidates.reduce<RawIdentitySuggestions | null>(
    (all, analysis) => mergeRawIdentitySuggestions(all, analysis.rawIdentitySuggestions),
    null
  );

  const merged = {
    ...base,
    make,
    model,
    modelLabel: getPreferredTeslaModelLabel({ model, resolvedIdentity }) ?? base.modelLabel,
    rawIdentitySuggestions,
    yearGuess,
    detectedColor,
    interiorColor,
    color,
    paintReferenceHex,
    teslaPaint,
    carLabel: buildCarLabel(make, model, yearGuess, color, resolvedIdentity),
    identityConfidence: resolvedIdentity?.identityConfidence ?? base.identityConfidence,
    riskFlags,
    // Keep the anchor photo's features for composition; consensus features are identity-only.
    customFeatures: base.customFeatures.length ? base.customFeatures : customFeatures,
    customFeatureConfidence: averageFeatureConfidence(
      base.customFeatures.length ? base.customFeatures : customFeatures
    ),
    observedFacts,
    identityHypotheses,
    resolvedIdentity,
    // Preserve the anchor photo's composition — never reclassify from other photos in the set.
    photoType: base.photoType,
    shotType: base.shotType,
    viewAngle: base.viewAngle,
    cropState: base.cropState,
    sceneAndEditability: base.sceneAndEditability,
    generationContract: null,
    editStrategy: base.editStrategy,
  } as PhotoAnalysis;

  const sceneFilled = merged.sceneAndEditability
    ? applySceneCompositionDefaults(merged, merged.sceneAndEditability)
    : null;
  const withScene = {
    ...merged,
    sceneAndEditability: sceneFilled,
    editStrategy: deriveEditStrategy({ ...merged, sceneAndEditability: sceneFilled } as PhotoAnalysis),
  };

  return {
    ...withScene,
    enhanceFrameKind: deriveEnhanceFrameKind(withScene as PhotoAnalysis),
    generationContract: buildGenerationContract(withScene),
  };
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

function getAnalysisSessionWeight(analysis: PhotoAnalysis) {
  const exteriorBonus = analysis.photoType === "exterior" ? 0.2 : 0;
  const exactYearBonus =
    analysis.resolvedIdentity?.resolutionMode === "exact_year"
      ? 0.18
      : analysis.resolvedIdentity?.resolutionMode === "year_range"
        ? 0.08
        : 0;
  const facingBonus = analysis.facingDirection !== "unknown" ? 0.04 : 0;
  const shotBonus = analysis.shotType !== "unknown" ? 0.05 : 0;
  return Math.max(
    0.2,
    analysis.identityConfidence * 0.7 + analysis.editabilityScore * 0.05 + exteriorBonus + exactYearBonus + facingBonus + shotBonus
  );
}

function getIdentityCandidateKey(candidate: IdentityCandidate) {
  return [
    candidate.brand ?? "unknown",
    candidate.modelFamily ?? "unknown",
    candidate.generationCode ?? "unknown",
    candidate.exactYear ?? "unknown",
    candidate.yearRange?.join("-") ?? "unknown",
    candidate.trim ?? "unknown",
  ].join("|");
}

function buildConsensusIdentityHypotheses(candidates: PhotoAnalysis[]) {
  const aggregated = new Map<
    string,
    IdentityCandidate & { weightedScore: number; supportCount: number }
  >();

  for (const analysis of candidates) {
    const hypotheses =
      analysis.identityHypotheses.length > 0
        ? analysis.identityHypotheses
        : analysis.resolvedIdentity
          ? [
              {
                brand: analysis.resolvedIdentity.brand,
                modelFamily: analysis.resolvedIdentity.modelFamily,
                generationCode: analysis.resolvedIdentity.generationCode,
                exactYear: analysis.resolvedIdentity.exactYear,
                yearRange: analysis.resolvedIdentity.yearRange,
                trim: getSuggestedTrimId({ resolvedIdentity: analysis.resolvedIdentity }) ?? null,
                trimMatchScore:
                  analysis.resolvedIdentity.suggestedTrimConfidence ??
                  analysis.resolvedIdentity.lockedTrimConfidence ??
                  0,
                score: analysis.resolvedIdentity.identityConfidence,
                positiveEvidence: analysis.resolvedIdentity.why,
                negativeEvidence: [],
              } satisfies IdentityCandidate,
            ]
          : [];

    const analysisWeight = getAnalysisSessionWeight(analysis);

    for (const candidate of hypotheses) {
      const key = getIdentityCandidateKey(candidate);
      const existing = aggregated.get(key);
      const nextWeightedScore = candidate.score * analysisWeight;
      if (!existing) {
        aggregated.set(key, {
          ...candidate,
          weightedScore: nextWeightedScore,
          supportCount: 1,
        });
        continue;
      }

      aggregated.set(key, {
        ...existing,
        score: Math.max(existing.score, candidate.score),
        weightedScore: existing.weightedScore + nextWeightedScore,
        supportCount: existing.supportCount + 1,
        positiveEvidence: Array.from(
          new Set([...existing.positiveEvidence, ...candidate.positiveEvidence])
        ).slice(0, 8),
        negativeEvidence: Array.from(
          new Set([...existing.negativeEvidence, ...candidate.negativeEvidence])
        ).slice(0, 8),
      });
    }
  }

  return [...aggregated.values()]
    .sort((a, b) => b.weightedScore - a.weightedScore || b.score - a.score)
    .map((item) => {
      const candidate = { ...item };
      delete (candidate as { weightedScore?: number }).weightedScore;
      delete (candidate as { supportCount?: number }).supportCount;
      return candidate as IdentityCandidate;
    })
    .slice(0, 5);
}

function mergeObservedFactSections(
  sections: PartObservationSection[]
): PartObservationSection {
  const merged = new Map<string, PartObservation>();

  for (const section of sections) {
    for (const [key, observation] of Object.entries(section)) {
      const existing = merged.get(key);
      if (!existing || observation.confidence > existing.confidence) {
        merged.set(key, observation);
      }
    }
  }

  return Object.fromEntries(merged.entries());
}

function buildConsensusObservedFacts(candidates: PhotoAnalysis[]): ObservedFacts | null {
  const observed = candidates
    .map((analysis) => analysis.observedFacts)
    .filter((item): item is ObservedFacts => Boolean(item));
  if (!observed.length) return null;

  const visibility = observed.reduce<VehicleAreaVisibility>(
    (acc, item) => ({
      front: Math.max(acc.front, item.vehicleAreaVisibility.front),
      rear: Math.max(acc.rear, item.vehicleAreaVisibility.rear),
      driverSide: Math.max(acc.driverSide, item.vehicleAreaVisibility.driverSide),
      passengerSide: Math.max(acc.passengerSide, item.vehicleAreaVisibility.passengerSide),
      dashboard: Math.max(acc.dashboard, item.vehicleAreaVisibility.dashboard),
      rearCabin: Math.max(acc.rearCabin, item.vehicleAreaVisibility.rearCabin),
      wheelFront: Math.max(acc.wheelFront, item.vehicleAreaVisibility.wheelFront),
      wheelRear: Math.max(acc.wheelRear, item.vehicleAreaVisibility.wheelRear),
    }),
    {
      front: 0,
      rear: 0,
      driverSide: 0,
      passengerSide: 0,
      dashboard: 0,
      rearCabin: 0,
      wheelFront: 0,
      wheelRear: 0,
    }
  );

  return {
    vehicleAreaVisibility: visibility,
    exterior: mergeObservedFactSections(observed.map((item) => item.exterior)),
    wheelAndTire: mergeObservedFactSections(observed.map((item) => item.wheelAndTire)),
    interior: mergeObservedFactSections(observed.map((item) => item.interior)),
  };
}

function buildConsensusResolvedIdentity(
  hypotheses: IdentityCandidate[],
  fallback: PhotoAnalysis | null
): ResolvedIdentity | null {
  const top = hypotheses[0] ?? null;
  const second = hypotheses[1] ?? null;
  if (!top) return fallback?.resolvedIdentity ?? null;

  const delta = second ? top.score - second.score : top.score;
  const exactYearConfidence =
    top.exactYear && delta >= 0.12 && top.score >= 0.84 ? Math.min(0.96, top.score - 0.04) : 0;
  const trimConfidence = top.trim ? top.trimMatchScore : 0;
  const suggestedTrim = top.trim ?? fallback?.resolvedIdentity?.suggestedTrim ?? null;
  const suggestedTrimConfidence = top.trim ? trimConfidence : fallback?.resolvedIdentity?.suggestedTrimConfidence ?? 0;
  const lockedTrim = top.trim && trimConfidence >= 0.74 ? top.trim : fallback?.resolvedIdentity?.lockedTrim ?? null;
  const lockedTrimConfidence =
    top.trim && trimConfidence >= 0.74
      ? trimConfidence
      : fallback?.resolvedIdentity?.lockedTrimConfidence ?? 0;

  return {
    brand: top.brand,
    modelFamily: top.modelFamily,
    generationCode: top.generationCode,
    exactYear: exactYearConfidence >= 0.72 ? top.exactYear : null,
    yearRange: top.yearRange,
    suggestedTrim,
    suggestedTrimConfidence,
    lockedTrim,
    lockedTrimConfidence,
    trimSource: top.trim ? "consensus_identity" : fallback?.resolvedIdentity?.trimSource ?? null,
    trimEvidence: top.trim ? top.positiveEvidence.slice(0, 6) : fallback?.resolvedIdentity?.trimEvidence ?? [],
    trimCandidates: lockedTrim ? [lockedTrim] : [],
    trimConfidence: lockedTrimConfidence,
    identityConfidence: Math.max(top.score, fallback?.resolvedIdentity?.identityConfidence ?? 0),
    exactYearConfidence,
    needsUserConfirmation:
      delta < 0.12 ||
      top.score < 0.78 ||
      (!top.exactYear && Boolean(top.yearRange)) ||
      fallback?.resolvedIdentity?.needsUserConfirmation === true,
    resolutionMode:
      exactYearConfidence >= 0.72
        ? "exact_year"
        : top.yearRange
          ? "year_range"
          : top.generationCode
            ? "generation_only"
            : "unknown",
    why: top.positiveEvidence.slice(0, 6),
  };
}

function mergeIdentityHypotheses(
  primary: IdentityCandidate[],
  secondary: IdentityCandidate[]
) {
  const merged = [...primary];
  const seen = new Set(
    primary.map(
      (candidate) =>
        `${candidate.brand}:${candidate.modelFamily}:${candidate.generationCode}:${candidate.exactYear}:${candidate.yearRange?.join("-")}:${candidate.trim ?? "unknown"}`
    )
  );

  for (const candidate of secondary) {
    const key = `${candidate.brand}:${candidate.modelFamily}:${candidate.generationCode}:${candidate.exactYear}:${candidate.yearRange?.join("-")}:${candidate.trim ?? "unknown"}`;
    if (seen.has(key)) continue;
    seen.add(key);
    merged.push(candidate);
  }

  return merged.sort((a, b) => b.score - a.score).slice(0, 5);
}

export function mergePhotoWithCanonicalAnalysis(
  analysis: PhotoAnalysis | null | undefined,
  canonical: PhotoAnalysis | null | undefined
) {
  if (!analysis && !canonical) return null;
  if (!analysis) {
    // No vision for THIS photo (detect-car timed out / failed). Returning the canonical as-is
    // gave every such photo the canonical's composition: in the Dec 13 2026 Model Y batch the
    // canonical was a dashboard shot, so all 14 other uploads (front, rear, trunk, wheel) were
    // labeled dashboard_mid_backseat and edited as closed interiors. Identity may be shared;
    // composition stays unknown so the photo routes on its own pixels.
    analysis = normalizePhotoAnalysis({ photoType: "unknown", issues: [], riskFlags: [], customFeatures: [] });
  }
  if (!canonical) return analysis;

  const customFeatures = mergeFeatureLists(analysis.customFeatures, canonical.customFeatures);
  const userConfirmedIdentity = analysis.resolvedIdentity?.resolutionMode === "user_confirmed";
  const resolvedIdentity = userConfirmedIdentity
    ? analysis.resolvedIdentity
    : canonical.resolvedIdentity ?? analysis.resolvedIdentity;
  const make = userConfirmedIdentity ? analysis.make ?? canonical.make : canonical.make ?? analysis.make;
  const model = userConfirmedIdentity
    ? analysis.model
    : canonical.model !== "unknown"
      ? canonical.model
      : analysis.model;
  const yearGuess =
    resolvedIdentity?.exactYear ??
    (userConfirmedIdentity ? analysis.yearGuess : null) ??
    canonical.yearGuess ??
    analysis.yearGuess;
  const detectedColor = analysis.detectedColor ?? canonical.detectedColor ?? canonical.color ?? analysis.color;
  const interiorColor = analysis.interiorColor ?? canonical.interiorColor ?? null;
  const paintReferenceHex = analysis.paintReferenceHex ?? canonical.paintReferenceHex;
  const { color, teslaPaint, riskFlags } = buildTeslaPaintState({
    make,
    model,
    yearGuess,
    detectedColor,
    paintReferenceHex,
    riskFlags: [...analysis.riskFlags, ...canonical.riskFlags],
  });
  const materialProfile = analysis.materialProfile ?? canonical.materialProfile;
  const carLabel = buildCarLabel(make, model, yearGuess, color, resolvedIdentity);
  const identityHypotheses = mergeIdentityHypotheses(
    analysis.identityHypotheses,
    canonical.identityHypotheses
  );
  const rawIdentitySuggestions = userConfirmedIdentity
    ? analysis.rawIdentitySuggestions
    : mergeRawIdentitySuggestions(analysis.rawIdentitySuggestions, canonical.rawIdentitySuggestions);
  // Composition is ALWAYS per-photo. Canonical is identity-only.
  // Spreading canonical.sceneAndEditability previously stamped interior_* sceneDomain /
  // reclassified_interior issues onto clear exterior heroes (and vice versa).
  //
  // Never fall back to canonical photoType / shotType / viewAngle when this photo's vision
  // says "unknown". In a mixed batch the canonical can be a cabin shot (e.g. dashboard_mid_backseat),
  // and inheriting it turned every "unknown" exterior into a closed interior: the user's location
  // (e.g. Wynwood) was dropped, the lighting-only interior prompt ran, and the model returned the
  // car in a blank white room. An "unknown" photo keeps "unknown" and routes on its own evidence.
  const mergedPhotoType = analysis.photoType;
  const mergedShotType = analysis.shotType;
  const mergedCropState = analysis.cropState;
  const mergedViewAngle = analysis.viewAngle;
  const mergedObserved = analysis.observedFacts ?? null;
  const sceneFallbackDomain = inferSceneDomainFromPhotoType(mergedPhotoType);
  const photoScene = analysis.sceneAndEditability;

  const merged = {
    ...analysis,
    brandFamily: userConfirmedIdentity
      ? analysis.brandFamily
      : canonical.brandFamily !== "unknown"
        ? canonical.brandFamily
        : analysis.brandFamily,
    make,
    model,
    modelLabel: getPreferredTeslaModelLabel({ model, resolvedIdentity }) ?? canonical.modelLabel ?? analysis.modelLabel,
    rawIdentitySuggestions,
    yearGuess,
    detectedColor,
    interiorColor,
    color,
    paintReferenceHex,
    teslaPaint,
    photoType: mergedPhotoType,
    viewAngle: mergedViewAngle,
    shotType: mergedShotType,
    facingDirection: analysis.facingDirection !== "unknown" ? analysis.facingDirection : canonical.facingDirection,
    identityConfidence: Math.max(analysis.identityConfidence, Math.min(0.98, canonical.identityConfidence * 0.98)),
    materialProfile,
    wheelSpec: analysis.wheelSpec ?? canonical.wheelSpec,
    accessorySummary: analysis.accessorySummary ?? canonical.accessorySummary,
    riskFlags,
    // Keep this photo's custom features for composition routing; canonical features are
    // identity helpers only and must not flip exterior↔interior via cabin feature labels.
    customFeatures: analysis.customFeatures.length ? analysis.customFeatures : canonical.customFeatures,
    customFeatureConfidence: averageFeatureConfidence(
      analysis.customFeatures.length ? analysis.customFeatures : canonical.customFeatures
    ),
    carLabel,
    observedFacts: mergedObserved,
    identityHypotheses: userConfirmedIdentity ? analysis.identityHypotheses : identityHypotheses,
    resolvedIdentity,
    cropState: mergedCropState,
    sceneAndEditability: {
      ...(photoScene ?? {
        photoType: mergedPhotoType,
        viewAngle: mergedViewAngle,
        shotType: mergedShotType,
        facingDirection:
          analysis.facingDirection !== "unknown" ? analysis.facingDirection : canonical.facingDirection,
        motionState: analysis.motionState !== "unknown" ? analysis.motionState : canonical.motionState,
        cropState: mergedCropState,
        surfaceState: analysis.surfaceState !== "unknown" ? analysis.surfaceState : canonical.surfaceState,
        reflectionProfile: analysis.reflectionProfile ?? canonical.reflectionProfile,
        issues: [...analysis.issues],
        riskFlags: [...analysis.riskFlags],
        editabilityScore: analysis.editabilityScore,
        sceneDomain: sceneFallbackDomain,
        glassExposure: inferGlassExposureHeuristic(
          {
            photoType: mergedPhotoType,
            shotType: mergedShotType,
            cropState: mergedCropState,
            observedFacts: mergedObserved,
          },
          sceneFallbackDomain
        ),
        embeddedSyntheticExteriorInDisplay: false,
        embeddedSyntheticExteriorConfidence: 0,
        framingClass: inferFramingClassFromAnalysis({
          photoType: mergedPhotoType,
          shotType: mergedShotType,
          cropState: mergedCropState,
        }),
        contentOrientation: "unknown" as ContentOrientation,
      }),
      photoType: mergedPhotoType,
      viewAngle: mergedViewAngle,
      shotType: mergedShotType,
      cropState: mergedCropState,
      sceneDomain:
        photoScene?.sceneDomain && photoScene.sceneDomain !== "ambiguous"
          ? photoScene.sceneDomain
          : sceneFallbackDomain,
      glassExposure:
        photoScene?.glassExposure && photoScene.glassExposure !== "unknown"
          ? photoScene.glassExposure
          : inferGlassExposureHeuristic(
              {
                photoType: mergedPhotoType,
                shotType: mergedShotType,
                cropState: mergedCropState,
                observedFacts: mergedObserved,
              },
              sceneFallbackDomain
            ),
      framingClass:
        photoScene?.framingClass && photoScene.framingClass !== "unknown"
          ? photoScene.framingClass
          : inferFramingClassFromAnalysis({
              photoType: mergedPhotoType,
              shotType: mergedShotType,
              cropState: mergedCropState,
            }),
      // Never inherit composition/reclassify issues from the batch canonical.
      issues: Array.from(new Set([...(analysis.issues ?? []), ...(photoScene?.issues ?? [])])).slice(0, 16),
      riskFlags: Array.from(new Set([...(analysis.riskFlags ?? []), ...(photoScene?.riskFlags ?? [])])).slice(
        0,
        16
      ),
      contentOrientation: (photoScene?.contentOrientation ?? "unknown") as ContentOrientation,
    },
    generationContract: null,
    editStrategy: analysis.editStrategy,
  } as PhotoAnalysis;

  // Exterior→interior reclassification looks at identity evidence text and custom features.
  // Those merged lists include the canonical photo's evidence ("center console architecture",
  // "seat design"), which flipped every quick-pass "unknown" exterior in a batch into a
  // dashboard shot. Decide composition from this photo's own evidence, then copy only the
  // composition fields onto the merged (identity-enriched) analysis.
  const ownEvidenceProbe = {
    ...merged,
    customFeatures: analysis.customFeatures,
    rawIdentitySuggestions: analysis.rawIdentitySuggestions,
    identityHypotheses: analysis.identityHypotheses,
    resolvedIdentity: analysis.resolvedIdentity,
  } as PhotoAnalysis;
  const correctedProbe = applyMislabeledExteriorInteriorCorrection(ownEvidenceProbe);
  const correctedMerged = {
    ...merged,
    photoType: correctedProbe.photoType,
    viewAngle: correctedProbe.viewAngle,
    shotType: correctedProbe.shotType,
    sceneAndEditability: correctedProbe.sceneAndEditability,
    issues: Array.from(new Set([COMPOSITION_FROM_PHOTO_VISION_ISSUE, ...(correctedProbe.issues ?? [])])).slice(0, 16),
  } as PhotoAnalysis;
  const sceneFilled = correctedMerged.sceneAndEditability
    ? applySceneCompositionDefaults(correctedMerged, correctedMerged.sceneAndEditability)
    : null;
  const ownStrategyProbe = { ...correctedProbe, sceneAndEditability: sceneFilled } as PhotoAnalysis;
  const withScene = {
    ...correctedMerged,
    sceneAndEditability: sceneFilled,
    editStrategy: deriveEditStrategy(ownStrategyProbe),
  };

  return {
    ...withScene,
    enhanceFrameKind: deriveEnhanceFrameKind(ownStrategyProbe),
    generationContract: buildGenerationContract(withScene),
  };
}

export function withPaintReferenceHex(
  analysis: PhotoAnalysis | null | undefined,
  paintReferenceHex: string | null | undefined
) {
  if (!analysis) return analysis ?? null;
  const normalizedPaintReferenceHex = normalizeHexColor(paintReferenceHex) ?? analysis.paintReferenceHex;
  const refinedDetectedColor = refineDetectedBodyColor(
    analysis.detectedColor ?? analysis.color,
    normalizedPaintReferenceHex
  );
  if (
    normalizedPaintReferenceHex === analysis.paintReferenceHex &&
    refinedDetectedColor === (analysis.detectedColor ?? analysis.color)
  ) {
    return analysis;
  }
  const { color, teslaPaint, riskFlags } = buildTeslaPaintState({
    make: analysis.make,
    model: analysis.model,
    yearGuess: analysis.yearGuess,
    detectedColor: refinedDetectedColor,
    paintReferenceHex: normalizedPaintReferenceHex,
    riskFlags: analysis.riskFlags,
  });
  const nextAnalysis = {
    ...analysis,
    detectedColor: refinedDetectedColor,
    color,
    paintReferenceHex: normalizedPaintReferenceHex,
    teslaPaint,
    riskFlags,
    carLabel: buildCarLabel(analysis.make, analysis.model, analysis.yearGuess, color, analysis.resolvedIdentity),
    generationContract: null,
    editStrategy: analysis.editStrategy,
  } as PhotoAnalysis;
  return {
    ...nextAnalysis,
    generationContract: buildGenerationContract(nextAnalysis),
  };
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
  const frontBadgeSummary = (() => {
    const present = analysis.observedFacts?.exterior?.frontTeslaBadgePresent;
    if (present && present.confidence >= 0.72 && present.value === true) return "front Tesla badge present";
    const absent = analysis.observedFacts?.exterior?.frontTeslaBadgeAbsent;
    if (absent && absent.confidence >= 0.72 && absent.value === true) return "front Tesla badge absent";
    const badgeLayout = analysis.observedFacts?.exterior?.badgeAndEmblemLayout;
    if (badgeLayout && badgeLayout.confidence >= 0.72 && typeof badgeLayout.value === "string") {
      return badgeLayout.value.replaceAll("_", " ");
    }
    return null;
  })();
  const panelStateSummary = Object.entries({
    hoodOpen: "hood",
    frunkOpen: "frunk",
    trunkOpen: "trunk",
    liftgateOpen: "liftgate",
    driverFrontDoorOpen: "driver front door",
    passengerFrontDoorOpen: "front passenger door",
    driverRearDoorOpen: "driver rear door",
    passengerRearDoorOpen: "rear passenger door",
  })
    .map(([key, label]) => {
      const observation = analysis.observedFacts?.exterior?.[key];
      if (!observation || observation.confidence < 0.72 || typeof observation.value !== "boolean") return null;
      return `${label} ${observation.value ? "open" : "closed"}`;
    })
    .filter((value): value is string => Boolean(value));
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
    .concat(frontBadgeSummary)
    .concat(priorityFeatureLabels)
    .concat(panelStateSummary)
    .concat([analysis.materialProfile, analysis.wheelSpec, analysis.accessorySummary, analysis.facingDirection !== "unknown" ? `facing ${analysis.facingDirection}` : null])
    .concat(
      analysis.customFeatures
        .filter((feature) => feature.severity !== "minor")
        .map((feature) => feature.label)
    )
    .filter(Boolean);
  return Array.from(new Set(summary)).slice(0, 6);
}

export function getAnalysisFeedbackSignals(analysis?: PhotoAnalysis | null): FeedbackSignal[] {
  if (!analysis) return [];
  const signals: FeedbackSignal[] = [];
  const generatedConflictFlags = analysis.generationContract?.conflictFlags ?? [];
  const resolved = analysis.resolvedIdentity;
  const topHypothesis = analysis.identityHypotheses[0];
  const secondHypothesis = analysis.identityHypotheses[1];
  const delta =
    topHypothesis && secondHypothesis ? topHypothesis.score - secondHypothesis.score : topHypothesis?.score ?? 0;

  if (!analysis.make || analysis.make.trim().toLowerCase() === "unknown" || analysis.model === "unknown") {
    signals.push({
      source: "analysis",
      code: "identity_unknown",
      severity: "critical",
      message: "Vehicle identity could not be determined confidently.",
    });
  }

  if (resolved?.needsUserConfirmation) {
    signals.push({
      source: "analysis",
      code: "needs_user_confirmation",
      severity: "warning",
      message: "Identity confidence is low enough that the user should confirm make, model, or year.",
    });
  }

  if (resolved?.resolutionMode === "year_range" && resolved.yearRange) {
    signals.push({
      source: "analysis",
      code: "year_range_only",
      severity: "info",
      message: `Exact year is uncertain; current identity is limited to ${resolved.yearRange[0]}-${resolved.yearRange[1]}.`,
    });
  }

  if (resolved?.resolutionMode === "generation_only") {
    signals.push({
      source: "analysis",
      code: "generation_only",
      severity: "warning",
      message: "Only vehicle generation could be resolved; exact year remains ambiguous.",
    });
  }

  if (delta > 0 && delta < 0.12) {
    signals.push({
      source: "analysis",
      code: "top_hypothesis_conflict",
      severity: "warning",
      message: "Top identity hypotheses are too close together to trust the exact match strongly.",
    });
  }

  if (generatedConflictFlags.includes("rear_cabin_conflict")) {
    signals.push({
      source: "analysis",
      code: "rear_cabin_conflict",
      severity: "warning",
      message: "Rear-cabin cues conflict between screen-present and vents-only interpretations.",
    });
  }

  if (generatedConflictFlags.includes("weak_front_identity_cues")) {
    signals.push({
      source: "analysis",
      code: "weak_front_identity_cues",
      severity: "info",
      message: "Front-end identity cues are weak in this photo, so year/generation confidence may be limited.",
    });
  }

  if (generatedConflictFlags.includes("front_lamp_identity_conflict")) {
    signals.push({
      source: "analysis",
      code: "front_lamp_identity_conflict",
      severity: "warning",
      message: "Front-lamp cues conflict between Juniper-style and legacy-upper-lamp interpretations.",
    });
  }

  if (generatedConflictFlags.includes("front_lamp_architecture_conflict")) {
    signals.push({
      source: "analysis",
      code: "front_lamp_architecture_conflict",
      severity: "warning",
      message: "Front lamp architecture cues conflict between split lower lamps and legacy upper lamp pods.",
    });
  }

  if (generatedConflictFlags.includes("incomplete_juniper_front_cues")) {
    signals.push({
      source: "analysis",
      code: "incomplete_juniper_front_cues",
      severity: "info",
      message: "Juniper front cues are partial or incomplete, so preserve the uploaded front conservatively.",
    });
  }

  if (
    analysis.observedFacts?.interior.rearScreenPresent?.confidence &&
    analysis.observedFacts?.interior.rearVentsOnly?.confidence &&
    analysis.observedFacts.interior.rearScreenPresent.confidence >= 0.72 &&
    analysis.observedFacts.interior.rearVentsOnly.confidence >= 0.72
  ) {
    signals.push({
      source: "analysis",
      code: "rear_cabin_conflict",
      severity: "warning",
      message: "Rear-cabin cues conflict between screen-present and vents-only interpretations.",
    });
  }

  if ((analysis.observedFacts?.exterior.frontHeadlightShape?.confidence ?? 0) < 0.55 && analysis.photoType === "exterior") {
    signals.push({
      source: "analysis",
      code: "weak_front_identity_cues",
      severity: "info",
      message: "Front-end identity cues are weak in this photo, so year/generation confidence may be limited.",
    });
  }

  return signals
    .filter((signal, index, list) => list.findIndex((item) => item.code === signal.code) === index)
    .slice(0, 8);
}

export function getQaFeedbackSignals(qa?: PhotoQa | null): FeedbackSignal[] {
  if (!qa) return [];
  const signals: FeedbackSignal[] = [];

  for (const reason of qa.hardBlockReasons) {
    signals.push({
      source: "qa",
      code: reason,
      severity: "critical",
      message: `QA hard block: ${reason.replaceAll("_", " ")}.`,
    });
  }

  for (const failure of qa.partFailures.slice(0, 6)) {
    signals.push({
      source: "qa",
      code: "part_failure",
      severity: "warning",
      message: `Part-level QA issue: ${failure}.`,
    });
  }

  for (const artifact of qa.artifactFlags.slice(0, 6)) {
    signals.push({
      source: "qa",
      code: artifact,
      severity: /mismatch|drift|wrong|missing|changed|deform|warped/i.test(artifact)
        ? "warning"
        : "info",
      message: `QA artifact flag: ${artifact.replaceAll("_", " ")}.`,
    });
  }

  return signals.slice(0, 12);
}

export function getLearningFeedbackSummary(options: {
  analysis?: PhotoAnalysis | null;
  qa?: PhotoQa | null;
}) {
  const analysisSignals = getAnalysisFeedbackSignals(options.analysis);
  const qaSignals = getQaFeedbackSignals(options.qa);
  const allSignals = [...analysisSignals, ...qaSignals];
  const hasCritical = allSignals.some((signal) => signal.severity === "critical");
  const hasWarnings = allSignals.some((signal) => signal.severity === "warning");

  return {
    analysisSignals,
    qaSignals,
    needsReview: hasCritical || hasWarnings,
    priority: hasCritical ? "critical" : hasWarnings ? "warning" : "info",
    topCodes: Array.from(new Set(allSignals.map((signal) => signal.code))).slice(0, 8),
  };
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
  }

  if (warnings.includes("Small")) {
    technicalScore -= 8;
  }

  if (matchesAny(combinedFlags, /sideways_content|content_orientation_unresolved/i)) {
    framingScore -= 18;
    editabilityScore -= 12;
    reasons.push("Photo looks rotated sideways or upside-down — rotate it upright for better results.");
  } else if (matchesAny(combinedFlags, /content_orientation_auto_corrected/i)) {
    reasons.push("We auto-rotated this photo to upright.");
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

/** True when the upload may produce weaker edits (lighting, resolution, framing) — user can still generate. */
export function isLowInputQualityForGeneration(assessment: InputQualityAssessment | null | undefined) {
  if (!assessment) return true;
  return !assessment.isStrong || assessment.score < 72;
}

/**
 * UI banner only: stricter than {@link isLowInputQualityForGeneration} so “okay” shots
 * (mid “Needs work” scores) don’t get nagged—only clearly weak uploads (same band as “Bad” label).
 */
export function shouldShowLimitedPhotoQualityBanner(
  assessment: InputQualityAssessment | null | undefined
) {
  if (!assessment) return false;
  return assessment.score < 61;
}

export function getQualityLabel(score: number): QualityLabel {
  if (score >= 86) return "Excellent";
  if (score >= 61) return "Needs work";
  return "Bad";
}
