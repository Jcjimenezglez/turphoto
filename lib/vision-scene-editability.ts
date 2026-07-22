import {
  normalizePhotoAnalysis,
  type PhotoAnalysis,
  type SceneAndEditability,
  type ShotType,
  type GlassExposureBand,
  type SceneFramingClass,
} from "@/lib/photo-analysis";

const CABIN_OVERVIEW_SHOT_TYPES: ReadonlySet<ShotType> = new Set([
  "view_from_front_door",
  "front_seats",
  "back_seats_from_front_side",
  "dashboard_mid_backseat",
]);

export function isCabinOverviewShotType(shotType: ShotType | null | undefined): boolean {
  return Boolean(shotType && CABIN_OVERVIEW_SHOT_TYPES.has(shotType));
}

/**
 * Hard classification rules for vision → editStrategy / prompt routing.
 * Appended to detect-car prompts so photoType / glass / framing stop defaulting to unknown.
 */
export const SCENE_EDITABILITY_VISION_RULES = `
SCENE / EDITABILITY CLASSIFICATION (REQUIRED — drives enhance prompt selection):
Decide these fields BEFORE inventing identity details. Never leave photoType or sceneDomain as unknown/ambiguous when the frame content is clear.

1) photoType — pick the best match:
- exterior: outdoor/listing view of the car body, wheels, or exterior detail (headlight, badge, mirror, wheel close-up).
- interior: cabin overview with seats/door panels and usually window glass.
- dashboard: steering wheel, instrument cluster, center stack, stalk, shifter, or screen-led close-up where cabin controls dominate and little/no exterior body is visible.
- seats: seats are the primary subject.
- trunk: cargo area / open liftgate / trunk opening.
- unknown: ONLY if the image is truly unreadable (extreme blur/crop with no car cues). Prefer dashboard or interior over unknown when a steering wheel, crest-on-wheel, cluster, airbag emboss, or console is visible.

2) sceneDomain:
- exterior: camera outside the vehicle.
- interior_cabin: camera inside with a readable cabin vista (often through-glass scenery).
- interior_macro: camera inside, tight on controls/wheel/screen/console with little cabin depth.
- trunk: cargo opening.
- ambiguous: ONLY when you genuinely cannot tell inside vs outside.

3) glassExposure — estimate what % of the FRAME shows the REAL outdoor world through PHYSICAL glass (windshield / side / rear). Not infotainment maps, not camera 360 UI, not cabin light reflections:
- none: ~0% outdoor through glass (typical steering-wheel / cluster / console macros with no windows).
- sliver: a thin strip (~under 8%).
- moderate: meaningful window area (~8–35%) but cabin still dominates.
- large: windshield/side/rear glass is a major share (~35%+).
- unknown: only if glass vs solid trim cannot be judged.
If ANY clear outdoor scenery (street, trees, cars, sky, buildings) is visible through a window, glassExposure MUST be moderate or large — never none.

4) framingClass:
- exterior_hero: full/partial vehicle listing exterior.
- cabin_wide: wide interior with seats + glass (back seats, from front door, front seats overview).
- dashboard_detail: wheel / cluster / mid-dash led.
- control_macro: extreme close-up of stalk/knob/screen/console only.
- trunk_opening: trunk/cargo.
- unknown: last resort.
Never label a back-seat / cabin overview as control_macro.

5) shotType shortcuts (HARD LOCKS):
- steering wheel / crest-on-wheel / AIRBAG hub / cluster peek with NO outdoor window vista → dashboard_closeup + photoType dashboard + sceneDomain interior_macro + glassExposure none + framingClass dashboard_detail|control_macro.
- back_seats_from_front_side / front_seats / view_from_front_door / dashboard_mid_backseat → photoType interior|seats + sceneDomain interior_cabin + framingClass cabin_wide + glassExposure moderate|large (NEVER none, NEVER control_macro when outdoor scenery is visible through glass).
- exterior three-quarter listing → front_3_4 / rear_3_4 + exterior + exterior_hero.

6) observedFacts.vehicleAreaVisibility MUST be filled (0-1) even on interiors:
- For wheel/dash macros: dashboard high (often ≥0.55), front/rear/wheels near 0, rearCabin low.
- For back seats / cabin overviews: rearCabin high (often ≥0.4), dashboard lower, wheels near 0.
- For exterior heroes: body/wheels high, dashboard near 0.

7) Consistency locks:
- If brandEvidence mentions steering wheel / crest on wheel / cabin / cluster → photoType must NOT be exterior or unknown; use dashboard (or interior).
- Never set sceneDomain=exterior when the camera is clearly inside the cabin.
- Never set glassExposure=large when no outdoor scenery is visible through glass.
- Never set glassExposure=none when outdoor scenery is clearly visible through a side/rear/windshield window.
`.trim();

export const COMPOSITION_REPAIR_PROMPT = `
Re-analyze ONLY composition/editability for this vehicle photo. Return JSON only with this shape:
{"photoType":"exterior|interior|dashboard|trunk|seats|unknown","viewAngle":"front|front_three_quarter|side|rear|rear_three_quarter|interior|unknown","shotType":"front_3_4|rear_3_4|front|rear|passenger_side|driver_side|wheel_closeup|exterior_detail|view_from_front_door|front_seats|back_seats_from_front_side|dashboard_mid_backseat|dashboard_closeup|trunk|unknown","cropState":"full_vehicle|tight_crop|partial_cutoff|occluded|unknown","cameraProfile":string|null,"vehiclePose":string|null,"observedFacts":{"vehicleAreaVisibility":{"front":0-1,"rear":0-1,"driverSide":0-1,"passengerSide":0-1,"dashboard":0-1,"rearCabin":0-1,"wheelFront":0-1,"wheelRear":0-1}},"sceneAndEditability":{"photoType":"exterior|interior|dashboard|trunk|seats|unknown","viewAngle":"front|front_three_quarter|side|rear|rear_three_quarter|interior|unknown","shotType":string,"cropState":string,"sceneDomain":"exterior|interior_cabin|interior_macro|trunk|ambiguous","glassExposure":"none|sliver|moderate|large|unknown","framingClass":"cabin_wide|dashboard_detail|control_macro|exterior_hero|trunk_opening|unknown","editabilityScore":0-1,"issues":[string],"riskFlags":[string],"embeddedSyntheticExteriorInDisplay":boolean,"embeddedSyntheticExteriorConfidence":0-1,"contentOrientation":"upright|rotated_90_cw|rotated_90_ccw|rotated_180|unknown"}}

${SCENE_EDITABILITY_VISION_RULES}

First estimate what percent of the frame is outdoor scenery through PHYSICAL glass, then map to glassExposure bands.
Prevent misroutes:
- Steering-wheel close-up with no windows → dashboard / interior_macro / glass none / NEVER exterior.
- Back seats / cabin overview with a visible side or rear window to the outdoors → interior_cabin / cabin_wide / glass moderate|large / NEVER glass none / NEVER control_macro.
`.trim();

export const COMPOSITION_REPAIR_SYSTEM_PROMPT = `
You are an automotive composition classifier. Reply with valid JSON only.
Your only job is photoType, shotType, cropState, glassExposure, sceneDomain, framingClass, and vehicleAreaVisibility.
Identity (make/model/year) is out of scope. Prefer a concrete interior/dashboard/exterior label over unknown/ambiguous whenever cabin or body cues are visible.
${SCENE_EDITABILITY_VISION_RULES}
`.trim();

export type CompositionInconsistencyReason =
  | "cabin_overview_glass_too_low"
  | "cabin_overview_framing_macro"
  | "interior_cabin_glass_none_with_rear_cabin"
  | "control_macro_with_cabin_depth"
  | "photo_type_unknown"
  | "scene_domain_ambiguous"
  | "glass_unknown"
  | "cabin_framing_unknown"
  | "cabin_visibility_missing"
  | "wheel_evidence_exterior_route";

/**
 * Confident-wrong composition labels that must force repair / overrides.
 */
export function getCompositionInconsistencyReasons(
  analysis: PhotoAnalysis | null | undefined
): CompositionInconsistencyReason[] {
  if (!analysis) return ["photo_type_unknown"];
  const reasons: CompositionInconsistencyReason[] = [];
  const scene = analysis.sceneAndEditability;
  const glass = scene?.glassExposure ?? "unknown";
  const framing = scene?.framingClass ?? "unknown";
  const domain = scene?.sceneDomain ?? "ambiguous";
  const vis = analysis.observedFacts?.vehicleAreaVisibility;
  const isCabin =
    analysis.photoType === "interior" || analysis.photoType === "dashboard" || analysis.photoType === "seats";

  if (analysis.photoType === "unknown") reasons.push("photo_type_unknown");
  if (!scene || domain === "ambiguous") reasons.push("scene_domain_ambiguous");
  if (glass === "unknown") reasons.push("glass_unknown");
  if (framing === "unknown" && isCabin) reasons.push("cabin_framing_unknown");
  if (!vis && isCabin) reasons.push("cabin_visibility_missing");

  if (isCabinOverviewShotType(analysis.shotType)) {
    if (glass === "none" || glass === "sliver" || glass === "unknown") {
      reasons.push("cabin_overview_glass_too_low");
    }
    if (framing === "control_macro" || framing === "dashboard_detail") {
      reasons.push("cabin_overview_framing_macro");
    }
  }

  if (
    (analysis.photoType === "interior" || analysis.photoType === "seats") &&
    domain === "interior_cabin" &&
    glass === "none" &&
    (vis?.rearCabin ?? 0) >= 0.35
  ) {
    reasons.push("interior_cabin_glass_none_with_rear_cabin");
  }

  if (
    framing === "control_macro" &&
    analysis.cropState !== "tight_crop" &&
    ((vis?.rearCabin ?? 0) >= 0.28 || analysis.photoType === "seats" || isCabinOverviewShotType(analysis.shotType))
  ) {
    reasons.push("control_macro_with_cabin_depth");
  }

  const evidence = [
    ...(analysis.rawIdentitySuggestions?.brandEvidence ?? []),
    ...(analysis.resolvedIdentity?.why ?? []),
  ]
    .join(" ")
    .toLowerCase();
  if (
    /steering.?wheel|crest on (the )?steering|airbag|instrument cluster|cockpit/.test(evidence) &&
    (analysis.photoType === "exterior" || domain === "exterior")
  ) {
    reasons.push("wheel_evidence_exterior_route");
  }

  return Array.from(new Set(reasons));
}

export function isCompositionInconsistent(analysis: PhotoAnalysis | null | undefined): boolean {
  return getCompositionInconsistencyReasons(analysis).length > 0;
}

export function isCompositionClassificationWeak(analysis: PhotoAnalysis | null | undefined): boolean {
  return isCompositionInconsistent(analysis);
}

/** Always run a dedicated HARD composition pass for cabin-led or unknown frames. */
export function shouldAlwaysRunCompositionPass(analysis: PhotoAnalysis | null | undefined): boolean {
  if (!analysis) return true;
  return (
    analysis.photoType === "interior" ||
    analysis.photoType === "dashboard" ||
    analysis.photoType === "seats" ||
    analysis.photoType === "unknown" ||
    isCabinOverviewShotType(analysis.shotType) ||
    isCompositionClassificationWeak(analysis)
  );
}

function preferConcreteLabel<T extends string>(preferred: T | undefined | null, fallback: T, unknownToken: T): T {
  if (preferred && preferred !== unknownToken) return preferred;
  return fallback;
}

function cabinOverviewGlassFallback(shotType: ShotType | null | undefined): GlassExposureBand {
  return shotType === "back_seats_from_front_side" ? "large" : "moderate";
}

function resolveMergedGlassExposure(options: {
  shotType: ShotType;
  repairGlass: GlassExposureBand | undefined;
  baseGlass: GlassExposureBand | undefined;
}): GlassExposureBand {
  const { shotType, repairGlass, baseGlass } = options;
  if (isCabinOverviewShotType(shotType)) {
    if (repairGlass === "moderate" || repairGlass === "large") return repairGlass;
    if (baseGlass === "moderate" || baseGlass === "large") return baseGlass;
    return cabinOverviewGlassFallback(shotType);
  }
  if (repairGlass && repairGlass !== "unknown") return repairGlass;
  if (baseGlass && baseGlass !== "unknown") return baseGlass;
  return repairGlass ?? baseGlass ?? "unknown";
}

function resolveMergedFramingClass(options: {
  shotType: ShotType;
  repairFraming: SceneFramingClass | undefined;
  baseFraming: SceneFramingClass | undefined;
}): SceneFramingClass {
  const { shotType, repairFraming, baseFraming } = options;
  if (isCabinOverviewShotType(shotType)) {
    if (repairFraming === "cabin_wide") return "cabin_wide";
    if (baseFraming === "cabin_wide") return "cabin_wide";
    if (repairFraming && repairFraming !== "control_macro" && repairFraming !== "dashboard_detail" && repairFraming !== "unknown") {
      return repairFraming;
    }
    return "cabin_wide";
  }
  if (repairFraming && repairFraming !== "unknown") return repairFraming;
  if (baseFraming && baseFraming !== "unknown") return baseFraming;
  return repairFraming ?? baseFraming ?? "unknown";
}

/**
 * Deterministic overrides when vision stays confidently wrong after repair.
 */
export function applyCompositionConsistencyOverrides(analysis: PhotoAnalysis): PhotoAnalysis {
  const reasons = getCompositionInconsistencyReasons(analysis);
  if (!reasons.length) return analysis;

  const scene = analysis.sceneAndEditability;
  let photoType = analysis.photoType;
  let shotType = analysis.shotType;
  let glass = scene?.glassExposure ?? "unknown";
  let framing = scene?.framingClass ?? "unknown";
  let domain = scene?.sceneDomain ?? "ambiguous";
  const issues = [...(analysis.issues ?? [])];

  if (isCabinOverviewShotType(shotType)) {
    if (photoType === "dashboard" || photoType === "unknown") photoType = "interior";
    if (domain === "interior_macro" || domain === "ambiguous") domain = "interior_cabin";
    if (glass === "none" || glass === "sliver" || glass === "unknown") {
      glass = cabinOverviewGlassFallback(shotType);
    }
    if (framing === "control_macro" || framing === "dashboard_detail" || framing === "unknown") {
      framing = "cabin_wide";
    }
  }

  if (
    reasons.includes("interior_cabin_glass_none_with_rear_cabin") &&
    (glass === "none" || glass === "sliver")
  ) {
    glass = "moderate";
    if (framing === "control_macro") framing = "cabin_wide";
    if (domain === "interior_macro") domain = "interior_cabin";
  }

  if (reasons.includes("control_macro_with_cabin_depth") && framing === "control_macro") {
    framing = "cabin_wide";
    if (glass === "none") glass = "moderate";
  }

  issues.push("composition_inconsistency_unresolved");
  for (const reason of reasons) {
    issues.push(`composition_inconsistency:${reason}`);
  }

  return normalizePhotoAnalysis({
    ...analysis,
    photoType,
    shotType,
    sceneAndEditability: scene
      ? {
          ...scene,
          photoType,
          shotType,
          sceneDomain: domain,
          glassExposure: glass,
          framingClass: framing,
          issues: Array.from(new Set([...(scene.issues ?? []), ...issues])).slice(0, 16),
        }
      : scene,
    issues: Array.from(new Set(issues)).slice(0, 16),
  });
}

/**
 * Overlay a composition-only vision repair onto the base analysis without wiping identity.
 */
export function mergeCompositionRepair(base: PhotoAnalysis, repairRaw: unknown): PhotoAnalysis {
  const repair = normalizePhotoAnalysis(repairRaw);
  const nextPhotoType = preferConcreteLabel(repair.photoType, base.photoType, "unknown");
  const nextShotType = preferConcreteLabel(repair.shotType, base.shotType, "unknown");
  const nextCropState = preferConcreteLabel(repair.cropState, base.cropState, "unknown");
  const nextViewAngle = preferConcreteLabel(repair.viewAngle, base.viewAngle, "unknown");

  const baseScene = base.sceneAndEditability;
  const repairScene = repair.sceneAndEditability;
  const glassExposure = resolveMergedGlassExposure({
    shotType: nextShotType,
    repairGlass: repairScene?.glassExposure,
    baseGlass: baseScene?.glassExposure,
  });
  const framingClass = resolveMergedFramingClass({
    shotType: nextShotType,
    repairFraming: repairScene?.framingClass,
    baseFraming: baseScene?.framingClass,
  });
  const sceneDomain =
    isCabinOverviewShotType(nextShotType)
      ? "interior_cabin"
      : repairScene?.sceneDomain && repairScene.sceneDomain !== "ambiguous"
        ? repairScene.sceneDomain
        : baseScene?.sceneDomain && baseScene.sceneDomain !== "ambiguous"
          ? baseScene.sceneDomain
          : repairScene?.sceneDomain ?? baseScene?.sceneDomain ?? "ambiguous";

  const mergedScene: SceneAndEditability | null = repairScene
    ? {
        ...(baseScene ?? repairScene),
        ...repairScene,
        photoType: preferConcreteLabel(repairScene.photoType, nextPhotoType, "unknown"),
        shotType: preferConcreteLabel(repairScene.shotType, nextShotType, "unknown"),
        cropState: preferConcreteLabel(repairScene.cropState, nextCropState, "unknown"),
        viewAngle: preferConcreteLabel(repairScene.viewAngle, nextViewAngle, "unknown"),
        sceneDomain,
        glassExposure,
        framingClass,
        issues: Array.from(
          new Set([...(baseScene?.issues ?? []), ...(repairScene.issues ?? []), "composition_repair_pass"])
        ).slice(0, 16),
        riskFlags: Array.from(
          new Set([...(baseScene?.riskFlags ?? []), ...(repairScene.riskFlags ?? [])])
        ).slice(0, 16),
      }
    : baseScene
      ? {
          ...baseScene,
          sceneDomain,
          glassExposure,
          framingClass,
          issues: Array.from(new Set([...(baseScene.issues ?? []), "composition_repair_pass"])).slice(0, 16),
        }
      : null;

  const baseVis = base.observedFacts?.vehicleAreaVisibility;
  const repairVis = repair.observedFacts?.vehicleAreaVisibility;
  const observedFacts =
    repair.observedFacts || base.observedFacts
      ? {
          ...(base.observedFacts ?? {
            vehicleAreaVisibility: {
              front: 0,
              rear: 0,
              driverSide: 0,
              passengerSide: 0,
              dashboard: 0,
              rearCabin: 0,
              wheelFront: 0,
              wheelRear: 0,
            },
            exterior: {},
            wheelAndTire: {},
            interior: {},
          }),
          ...(repair.observedFacts ?? {}),
          vehicleAreaVisibility: repairVis ?? baseVis ?? {
            front: 0,
            rear: 0,
            driverSide: 0,
            passengerSide: 0,
            dashboard: 0,
            rearCabin: 0,
            wheelFront: 0,
            wheelRear: 0,
          },
        }
      : base.observedFacts;

  const merged = normalizePhotoAnalysis({
    ...base,
    photoType: isCabinOverviewShotType(nextShotType) && nextPhotoType === "dashboard" ? "interior" : nextPhotoType,
    shotType: nextShotType,
    cropState: nextCropState,
    viewAngle: nextViewAngle,
    cameraProfile: repair.cameraProfile || base.cameraProfile,
    vehiclePose: repair.vehiclePose || base.vehiclePose,
    observedFacts,
    sceneAndEditability: mergedScene,
    issues: Array.from(new Set([...(base.issues ?? []), "composition_repair_pass"])).slice(0, 16),
  });

  if (isCompositionInconsistent(merged)) {
    return applyCompositionConsistencyOverrides(merged);
  }
  return merged;
}
