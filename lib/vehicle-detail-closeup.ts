import type { PhotoAnalysis } from "@/lib/photo-analysis";
import { isCabinOverviewShotType } from "@/lib/vision-scene-editability";

export type DetailCloseupType =
  | "wheel"
  | "light"
  | "badge"
  | "screen"
  | "mirror"
  | "trim"
  | "rear_corner"
  | "charge_port"
  | "fender_marker"
  | "rear_badge_trunk"
  | "generic"
  | null;

/** Single implementation shared by prompt routing, QA, and generation-routing. */
export function getDetailCloseupType(analysis?: PhotoAnalysis | null): Exclude<DetailCloseupType, null> | null {
  if (!analysis) return null;
  const cueText = [
    analysis.cameraProfile?.toLowerCase() ?? "",
    analysis.vehiclePose?.toLowerCase() ?? "",
    analysis.shotType?.toLowerCase() ?? "",
    analysis.wheelSpec?.toLowerCase() ?? "",
    analysis.customFeatures.map((feature) => feature.label.toLowerCase()).join(" "),
  ]
    .filter(Boolean)
    .join(" ");
  const cabinOverview = isCabinOverviewShotType(analysis.shotType);
  const framingMacro = analysis.sceneAndEditability?.framingClass === "control_macro";
  const compositionSensitive =
    analysis.cropState === "tight_crop" ||
    analysis.cropState === "partial_cutoff" ||
    analysis.cropState === "occluded" ||
    /close|closeup|close-up|detail|macro|tight|cropped|partial|cutoff|off-center|off center|oblique/i.test(cueText);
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
  const lightCuePresent = /headlight|taillight|tail light|lamp|light bar|lightbar|drl|daytime running/i.test(cueText);
  const badgeCuePresent = /logo|badge|emblem|wordmark|crest/i.test(cueText);
  const screenCuePresent =
    /screen|display|touchscreen|cluster|instrument|infotainment|stalk|shifter|prndl|gear selector|column shift|digital cluster|center stack|start\s*stop|engine\s*start|parking camera|360|bird|top.?down|maps?\s*ui/i.test(
      cueText
    );
  const mirrorCuePresent = /mirror|mirror cap|side mirror|wing mirror/i.test(cueText);
  const trimCuePresent =
    /door handle|handle|window trim|chrome delete|beltline|surround trim|side trim|applique|pillar trim/i.test(cueText);
  const rearCornerCuePresent =
    /rear quarter|rear-quarter|rear corner|bumper corner|rear bumper|rear fascia corner|quarter panel|rear valance/i.test(
      cueText
    );
  const chargePortCuePresent =
    /charge port|charge-port|charging port|charging-port|port door|charge door|charge flap/i.test(cueText);
  const fenderMarkerCuePresent =
    /side marker|side repeater|fender camera|fender marker|side camera|turn repeater|blinker repeater/i.test(cueText);
  const rearBadgeTrunkCuePresent =
    /rear badge|rear emblem|rear logo|trunk badge|liftgate badge|trunk shutline|liftgate shutline|rear wordmark/i.test(
      cueText
    );

  if (
    analysis.photoType === "exterior" &&
    ((wheelVisibility >= 0.34 &&
      (analysis.cropState !== "full_vehicle" || compositionSensitive || wheelFeaturePresent || wheelCuePresent)) ||
      (wheelVisibility >= 0.24 && (compositionSensitive || wheelFeaturePresent || wheelCuePresent)))
  ) {
    return "wheel";
  }
  if (
    analysis.photoType === "exterior" &&
    lightCuePresent &&
    (compositionSensitive || analysis.cropState !== "full_vehicle")
  ) {
    return "light";
  }
  if (
    analysis.photoType === "exterior" &&
    badgeCuePresent &&
    (compositionSensitive || analysis.cropState !== "full_vehicle")
  ) {
    return "badge";
  }
  if (
    analysis.photoType === "exterior" &&
    mirrorCuePresent &&
    (compositionSensitive || analysis.cropState !== "full_vehicle")
  ) {
    return "mirror";
  }
  if (
    analysis.photoType === "exterior" &&
    trimCuePresent &&
    (compositionSensitive || analysis.cropState !== "full_vehicle")
  ) {
    return "trim";
  }
  if (
    analysis.photoType === "exterior" &&
    rearCornerCuePresent &&
    (compositionSensitive || analysis.cropState !== "full_vehicle")
  ) {
    return "rear_corner";
  }
  if (
    analysis.photoType === "exterior" &&
    chargePortCuePresent &&
    (compositionSensitive || analysis.cropState !== "full_vehicle")
  ) {
    return "charge_port";
  }
  if (
    analysis.photoType === "exterior" &&
    fenderMarkerCuePresent &&
    (compositionSensitive || analysis.cropState !== "full_vehicle")
  ) {
    return "fender_marker";
  }
  if (
    analysis.photoType === "exterior" &&
    rearBadgeTrunkCuePresent &&
    (compositionSensitive || analysis.cropState !== "full_vehicle")
  ) {
    return "rear_badge_trunk";
  }
  const dashboardVisibility = analysis.observedFacts?.vehicleAreaVisibility.dashboard ?? 0;
  if (
    (analysis.photoType === "exterior" || analysis.photoType === "unknown") &&
    (compositionSensitive || analysis.shotType === "dashboard_closeup") &&
    (screenCuePresent || dashboardVisibility >= 0.3)
  ) {
    return "screen";
  }
  // Cabin overviews often have partial_cutoff + a sliver of the center screen — that is NOT a
  // screen close-up. Only treat true dash/macro/screen crops as "screen".
  if (
    (analysis.photoType === "dashboard" || analysis.photoType === "interior" || analysis.photoType === "seats") &&
    !cabinOverview &&
    (analysis.shotType === "dashboard_closeup" ||
      framingMacro ||
      screenCuePresent ||
      (analysis.photoType === "dashboard" && compositionSensitive))
  ) {
    return "screen";
  }
  if (compositionSensitive && !cabinOverview) {
    return "generic";
  }
  return null;
}
