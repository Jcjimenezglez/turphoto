import {
  normalizePhotoAnalysis,
  type PhotoAnalysis,
  type SceneAndEditability,
} from "@/lib/photo-analysis";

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

3) glassExposure — how much of the FRAME shows the REAL outdoor world through PHYSICAL glass (windshield / side / rear). Not infotainment maps, not camera 360 UI, not reflections of cabin lights:
- none: no outdoor scenery through glass (typical steering-wheel / cluster / console macros).
- sliver: a thin strip of outdoor world.
- moderate: meaningful window area but cabin still dominates.
- large: windshield/side glass is a major share of the frame.
- unknown: only if glass vs solid trim cannot be judged.

4) framingClass:
- exterior_hero: full/partial vehicle listing exterior.
- cabin_wide: wide interior with seats + glass.
- dashboard_detail: wheel / cluster / mid-dash led.
- control_macro: extreme close-up of stalk/knob/screen/console.
- trunk_opening: trunk/cargo.
- unknown: last resort.

5) shotType shortcuts:
- steering wheel / crest-on-wheel / AIRBAG hub / cluster peek → dashboard_closeup + photoType dashboard + sceneDomain interior_macro + glassExposure none (unless a real outdoor vista fills much of the frame).
- wide cabin looking out windshield → view_from_front_door or front_seats + interior + interior_cabin + glass moderate/large.
- exterior three-quarter listing → front_3_4 / rear_3_4 + exterior + exterior_hero.

6) observedFacts.vehicleAreaVisibility MUST be filled (0-1) even on interiors:
- For wheel/dash macros: dashboard high (often ≥0.55), front/rear/wheels near 0, rearCabin low.
- For exterior heroes: body/wheels high, dashboard near 0.

7) Consistency locks:
- If brandEvidence mentions steering wheel / crest on wheel / cabin / cluster → photoType must NOT be exterior or unknown; use dashboard (or interior).
- Never set sceneDomain=exterior when the camera is clearly inside the cabin.
- Never set glassExposure=large when no outdoor scenery is visible through glass.
`.trim();

export const COMPOSITION_REPAIR_PROMPT = `
Re-analyze ONLY composition/editability for this vehicle photo. Return JSON only with this shape:
{"photoType":"exterior|interior|dashboard|trunk|seats|unknown","viewAngle":"front|front_three_quarter|side|rear|rear_three_quarter|interior|unknown","shotType":"front_3_4|rear_3_4|front|rear|passenger_side|driver_side|wheel_closeup|exterior_detail|view_from_front_door|front_seats|back_seats_from_front_side|dashboard_mid_backseat|dashboard_closeup|trunk|unknown","cropState":"full_vehicle|tight_crop|partial_cutoff|occluded|unknown","cameraProfile":string|null,"vehiclePose":string|null,"observedFacts":{"vehicleAreaVisibility":{"front":0-1,"rear":0-1,"driverSide":0-1,"passengerSide":0-1,"dashboard":0-1,"rearCabin":0-1,"wheelFront":0-1,"wheelRear":0-1}},"sceneAndEditability":{"photoType":"exterior|interior|dashboard|trunk|seats|unknown","viewAngle":"front|front_three_quarter|side|rear|rear_three_quarter|interior|unknown","shotType":string,"cropState":string,"sceneDomain":"exterior|interior_cabin|interior_macro|trunk|ambiguous","glassExposure":"none|sliver|moderate|large|unknown","framingClass":"cabin_wide|dashboard_detail|control_macro|exterior_hero|trunk_opening|unknown","editabilityScore":0-1,"issues":[string],"riskFlags":[string],"embeddedSyntheticExteriorInDisplay":boolean,"embeddedSyntheticExteriorConfidence":0-1,"contentOrientation":"upright|rotated_90_cw|rotated_90_ccw|rotated_180|unknown"}}

${SCENE_EDITABILITY_VISION_RULES}

Focus on preventing misroutes: a steering-wheel close-up must be dashboard/interior_macro/glass none, NEVER exterior.
`.trim();

export const COMPOSITION_REPAIR_SYSTEM_PROMPT = `
You are an automotive composition classifier. Reply with valid JSON only.
Your only job is photoType, shotType, cropState, glassExposure, sceneDomain, framingClass, and vehicleAreaVisibility.
Identity (make/model/year) is out of scope. Prefer a concrete interior/dashboard/exterior label over unknown/ambiguous whenever cabin or body cues are visible.
${SCENE_EDITABILITY_VISION_RULES}
`.trim();

export function isCompositionClassificationWeak(analysis: PhotoAnalysis | null | undefined): boolean {
  if (!analysis) return true;
  const scene = analysis.sceneAndEditability;
  if (analysis.photoType === "unknown") return true;
  if (!scene || scene.sceneDomain === "ambiguous") return true;
  if (scene.glassExposure === "unknown") return true;
  const isCabin =
    analysis.photoType === "interior" || analysis.photoType === "dashboard" || analysis.photoType === "seats";
  if (scene.framingClass === "unknown" && isCabin) return true;
  const vis = analysis.observedFacts?.vehicleAreaVisibility;
  if (!vis && isCabin) return true;
  // Identity already named the wheel but routing still looks exterior-ish → force repair.
  const evidence = [
    ...(analysis.rawIdentitySuggestions?.brandEvidence ?? []),
    ...(analysis.resolvedIdentity?.why ?? []),
  ]
    .join(" ")
    .toLowerCase();
  if (
    /steering.?wheel|crest on (the )?steering|airbag|instrument cluster|cockpit/.test(evidence) &&
    (analysis.photoType === "exterior" || scene.sceneDomain === "exterior")
  ) {
    return true;
  }
  return false;
}

function preferConcreteLabel<T extends string>(preferred: T | undefined | null, fallback: T, unknownToken: T): T {
  if (preferred && preferred !== unknownToken) return preferred;
  return fallback;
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
  const mergedScene: SceneAndEditability | null = repairScene
    ? {
        ...(baseScene ?? repairScene),
        ...repairScene,
        photoType: preferConcreteLabel(repairScene.photoType, nextPhotoType, "unknown"),
        shotType: preferConcreteLabel(repairScene.shotType, nextShotType, "unknown"),
        cropState: preferConcreteLabel(repairScene.cropState, nextCropState, "unknown"),
        viewAngle: preferConcreteLabel(repairScene.viewAngle, nextViewAngle, "unknown"),
        sceneDomain:
          repairScene.sceneDomain && repairScene.sceneDomain !== "ambiguous"
            ? repairScene.sceneDomain
            : baseScene?.sceneDomain && baseScene.sceneDomain !== "ambiguous"
              ? baseScene.sceneDomain
              : repairScene.sceneDomain ?? baseScene?.sceneDomain ?? "ambiguous",
        glassExposure:
          repairScene.glassExposure && repairScene.glassExposure !== "unknown"
            ? repairScene.glassExposure
            : baseScene?.glassExposure && baseScene.glassExposure !== "unknown"
              ? baseScene.glassExposure
              : repairScene.glassExposure ?? baseScene?.glassExposure ?? "unknown",
        framingClass:
          repairScene.framingClass && repairScene.framingClass !== "unknown"
            ? repairScene.framingClass
            : baseScene?.framingClass && baseScene.framingClass !== "unknown"
              ? baseScene.framingClass
              : repairScene.framingClass ?? baseScene?.framingClass ?? "unknown",
        issues: Array.from(
          new Set([...(baseScene?.issues ?? []), ...(repairScene.issues ?? []), "composition_repair_pass"])
        ).slice(0, 16),
        riskFlags: Array.from(
          new Set([...(baseScene?.riskFlags ?? []), ...(repairScene.riskFlags ?? [])])
        ).slice(0, 16),
      }
    : baseScene;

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

  return normalizePhotoAnalysis({
    ...base,
    photoType: nextPhotoType,
    shotType: nextShotType,
    cropState: nextCropState,
    viewAngle: nextViewAngle,
    cameraProfile: repair.cameraProfile || base.cameraProfile,
    vehiclePose: repair.vehiclePose || base.vehiclePose,
    observedFacts,
    sceneAndEditability: mergedScene,
    issues: Array.from(new Set([...(base.issues ?? []), "composition_repair_pass"])).slice(0, 16),
  });
}
