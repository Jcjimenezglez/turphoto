import {
  type CustomFeature,
  type CueLibraryEntry,
  type IdentityCandidate,
  type ObservedFacts,
  type PartObservation,
  type ResolvedIdentity,
  type VehicleModel,
  normalizeTeslaModel,
} from "@/lib/photo-analysis";
import {
  buildTeslaTrimSignalText,
  getTeslaTrimEntriesForGeneration,
  type TeslaTrimId,
  scoreTeslaTrimFromSignals,
} from "@/lib/tesla-model-reference-library";

const TESLA_CUE_LIBRARY: CueLibraryEntry[] = [
  {
    brand: "tesla",
    modelFamily: "model_y",
    generationCode: "model_y_pre_refresh",
    yearRange: [2020, 2024],
    trim: null,
    parts: {
      frontHeadlights: {
        requiredCues: ["frontHeadlightShape:wide_soft"],
        optionalCues: [
          "frontFasciaContour:pre_refresh_sculpted",
          "glasshouseShape:model_y_like",
          "legacyUpperLampPodsPresent:true",
          "frontLampArchitecture:legacy_upper_headlamp_pods",
        ],
        negativeCues: [
          "frontHeadlightShape:slim_sharp",
          "rearScreenPresent:true",
          "frontLightBarPresent:true",
          "lowerMainLampsPresent:true",
          "frontLampArchitecture:split_lower_main_lamps",
        ],
        photoWeights: { front: 1, front_three_quarter: 0.95, interior: 0.2 },
      },
      frontFascia: {
        requiredCues: [],
        optionalCues: ["frontFasciaContour:pre_refresh_sculpted"],
        negativeCues: ["frontFasciaContour:refresh_smooth_minimal"],
        photoWeights: { front: 1, front_three_quarter: 0.92, side: 0.2 },
      },
      rearCabin: {
        requiredCues: [],
        optionalCues: ["rearVentsOnly:true", "doorPanelGeneration:pre_refresh"],
        negativeCues: ["rearScreenPresent:true", "doorPanelGeneration:refresh"],
        photoWeights: { interior: 1, seats: 0.95 },
      },
      doorPanels: {
        requiredCues: [],
        optionalCues: ["doorPanelGeneration:pre_refresh"],
        negativeCues: ["doorPanelGeneration:refresh"],
        photoWeights: { interior: 0.95, seats: 0.85 },
      },
    },
    hardNegatives: ["model_y_juniper"],
    generationLocks: ["frontHeadlights", "frontFascia", "rearCabin", "doorPanels"],
  },
  {
    brand: "tesla",
    modelFamily: "model_y",
    generationCode: "model_y_juniper",
    yearRange: [2025, 2026],
    trim: null,
    parts: {
      frontHeadlights: {
        requiredCues: ["frontHeadlightShape:slim_sharp"],
        optionalCues: [
          "frontFasciaContour:refresh_smooth_minimal",
          "glasshouseShape:model_y_like",
          "rearScreenPresent:true",
          "frontLightBarPresent:true",
          "lowerMainLampsPresent:true",
          "frontLampArchitecture:split_lower_main_lamps",
        ],
        negativeCues: [
          "frontHeadlightShape:wide_soft",
          "frontFasciaContour:pre_refresh_sculpted",
          "frontFasciaContour:highland_clean",
          "legacyUpperLampPodsPresent:true",
          "frontLampArchitecture:legacy_upper_headlamp_pods",
        ],
        photoWeights: { front: 1, front_three_quarter: 0.95, side: 0.35 },
      },
      frontFascia: {
        requiredCues: [],
        optionalCues: ["frontFasciaContour:refresh_smooth_minimal", "glasshouseShape:model_y_like"],
        negativeCues: ["frontFasciaContour:pre_refresh_sculpted", "frontFasciaContour:highland_clean"],
        photoWeights: { front: 1, front_three_quarter: 0.92, side: 0.2 },
      },
      rearCabin: {
        requiredCues: [],
        optionalCues: ["rearScreenPresent:true", "doorPanelGeneration:refresh"],
        negativeCues: ["rearVentsOnly:true", "doorPanelGeneration:pre_refresh"],
        photoWeights: { interior: 1, seats: 0.92, dashboard: 0.2 },
      },
      doorPanels: {
        requiredCues: [],
        optionalCues: ["doorPanelGeneration:refresh"],
        negativeCues: ["doorPanelGeneration:pre_refresh"],
        photoWeights: { interior: 0.95, seats: 0.85 },
      },
    },
    hardNegatives: ["model_y_pre_refresh"],
    generationLocks: ["frontHeadlights", "frontFascia", "rearCabin", "doorPanels"],
  },
  {
    brand: "tesla",
    modelFamily: "model_3",
    generationCode: "model_3_pre_highland",
    yearRange: [2018, 2023],
    trim: null,
    parts: {
      frontHeadlights: {
        requiredCues: ["frontHeadlightShape:wide_soft"],
        optionalCues: [
          "dashboardLayout:pre_highland",
          "consoleGeneration:pre_highland",
          "frontFasciaContour:pre_highland",
          "glasshouseShape:model_3_sedan_like",
          "bodySurfacingProfile:model_3_compact_sedan",
        ],
        negativeCues: [
          "frontHeadlightShape:slim_sharp",
          "dashboardLayout:highland",
          "glasshouseShape:model_s_liftback_like",
          "bodySurfacingProfile:model_s_long_low",
        ],
        photoWeights: { front: 1, front_three_quarter: 0.95, dashboard: 0.7 },
      },
      frontFascia: {
        requiredCues: [],
        optionalCues: ["frontFasciaContour:pre_highland", "bodySurfacingProfile:model_3_compact_sedan"],
        negativeCues: ["frontFasciaContour:model_s_refresh_clean", "frontFasciaContour:highland_clean"],
        photoWeights: { front: 1, front_three_quarter: 0.92, side: 0.35 },
      },
      glasshouse: {
        requiredCues: [],
        optionalCues: ["glasshouseShape:model_3_sedan_like"],
        negativeCues: ["glasshouseShape:model_s_liftback_like", "glasshouseShape:model_y_like"],
        photoWeights: { side: 1, front_three_quarter: 0.65, rear_three_quarter: 0.65 },
      },
      dashboard: {
        requiredCues: [],
        optionalCues: ["dashboardLayout:pre_highland", "consoleGeneration:pre_highland"],
        negativeCues: ["dashboardLayout:highland", "consoleGeneration:highland"],
        photoWeights: { dashboard: 1, interior: 0.85 },
      },
    },
    hardNegatives: ["model_3_highland"],
    generationLocks: ["frontHeadlights", "frontFascia", "glasshouse", "dashboard", "centerConsole"],
  },
  {
    brand: "tesla",
    modelFamily: "model_3",
    generationCode: "model_3_highland",
    yearRange: [2024, 2026],
    trim: null,
    parts: {
      frontHeadlights: {
        requiredCues: ["frontHeadlightShape:slim_sharp"],
        optionalCues: [
          "dashboardLayout:highland",
          "consoleGeneration:highland",
          "frontFasciaContour:highland_clean",
          "glasshouseShape:model_3_sedan_like",
          "bodySurfacingProfile:model_3_compact_sedan",
        ],
        negativeCues: [
          "frontHeadlightShape:wide_soft",
          "dashboardLayout:pre_highland",
          "glasshouseShape:model_s_liftback_like",
          "bodySurfacingProfile:model_s_long_low",
        ],
        photoWeights: { front: 1, front_three_quarter: 0.95, dashboard: 0.7 },
      },
      frontFascia: {
        requiredCues: [],
        optionalCues: ["frontFasciaContour:highland_clean", "bodySurfacingProfile:model_3_compact_sedan"],
        negativeCues: ["frontFasciaContour:model_s_refresh_clean", "frontFasciaContour:pre_highland"],
        photoWeights: { front: 1, front_three_quarter: 0.92, side: 0.35 },
      },
      glasshouse: {
        requiredCues: [],
        optionalCues: ["glasshouseShape:model_3_sedan_like"],
        negativeCues: ["glasshouseShape:model_s_liftback_like", "glasshouseShape:model_y_like"],
        photoWeights: { side: 1, front_three_quarter: 0.65, rear_three_quarter: 0.65 },
      },
      dashboard: {
        requiredCues: [],
        optionalCues: ["dashboardLayout:highland", "consoleGeneration:highland"],
        negativeCues: ["dashboardLayout:pre_highland", "consoleGeneration:pre_highland"],
        photoWeights: { dashboard: 1, interior: 0.85 },
      },
    },
    hardNegatives: ["model_3_pre_highland"],
    generationLocks: ["frontHeadlights", "frontFascia", "glasshouse", "dashboard", "centerConsole"],
  },
  {
    brand: "tesla",
    modelFamily: "cybertruck",
    generationCode: "cybertruck_current",
    yearRange: [2024, 2026],
    trim: null,
    parts: {
      frontHeadlights: {
        requiredCues: ["frontHeadlightShape:cybertruck_light_bar"],
        optionalCues: ["frontFasciaContour:cybertruck_planar", "bodySurfacingProfile:angular_exoskeleton"],
        negativeCues: ["frontHeadlightShape:slim_sharp", "frontHeadlightShape:narrow_tapered"],
        photoWeights: { front: 1, front_three_quarter: 0.95, side: 0.45 },
      },
      frontFascia: {
        requiredCues: [],
        optionalCues: ["frontFasciaContour:cybertruck_planar"],
        negativeCues: ["frontFasciaContour:model_x_refresh_clean", "frontFasciaContour:highland_clean"],
        photoWeights: { front: 1, front_three_quarter: 0.95, side: 0.5 },
      },
      bodySurfacing: {
        requiredCues: ["bodySurfacingProfile:angular_exoskeleton"],
        optionalCues: ["glasshouseShape:cybertruck_triangular", "wheelCoverType:cybertruck_aero_disc"],
        negativeCues: [
          "bodySurfacingProfile:model_x_large_glass_forward",
          "bodySurfacingProfile:model_y_compact_crossover",
          "bodySurfacingProfile:model_s_long_low",
        ],
        photoWeights: { front: 0.9, side: 1, rear_three_quarter: 0.95 },
      },
      glasshouse: {
        requiredCues: [],
        optionalCues: ["glasshouseShape:cybertruck_triangular"],
        negativeCues: ["glasshouseShape:model_x_tall_windshield", "glasshouseShape:model_y_like"],
        photoWeights: { side: 1, front_three_quarter: 0.65, rear_three_quarter: 0.65 },
      },
      taillights: {
        requiredCues: [],
        optionalCues: ["taillightSignature:cybertruck_full_width"],
        negativeCues: ["taillightSignature:model_s_wide_wraparound"],
        photoWeights: { rear: 1, rear_three_quarter: 0.92, side: 0.25 },
      },
    },
    hardNegatives: ["model_x_refresh", "model_y_juniper", "model_s_refresh"],
    generationLocks: ["frontHeadlights", "frontFascia", "bodySurfacing", "glasshouse", "wheels"],
  },
  {
    brand: "tesla",
    modelFamily: "model_s",
    generationCode: "model_s_refresh",
    yearRange: [2021, 2026],
    trim: null,
    parts: {
      frontHeadlights: {
        requiredCues: [],
        optionalCues: [
          "frontHeadlightShape:narrow_tapered",
          "glasshouseShape:model_s_liftback_like",
          "bodySurfacingProfile:model_s_long_low",
        ],
        negativeCues: ["glasshouseShape:model_3_sedan_like", "bodySurfacingProfile:model_3_compact_sedan"],
        photoWeights: { front: 1, front_three_quarter: 0.92, side: 0.35 },
      },
      frontFascia: {
        requiredCues: [],
        optionalCues: ["frontFasciaContour:model_s_refresh_clean", "bodySurfacingProfile:model_s_long_low"],
        negativeCues: ["frontFasciaContour:highland_clean", "frontFasciaContour:model_x_refresh_clean"],
        photoWeights: { front: 1, front_three_quarter: 0.94, side: 0.25 },
      },
      glasshouse: {
        requiredCues: [],
        optionalCues: ["glasshouseShape:model_s_liftback_like"],
        negativeCues: ["glasshouseShape:model_3_sedan_like", "glasshouseShape:model_y_like"],
        photoWeights: { side: 1, front_three_quarter: 0.72, rear_three_quarter: 0.72 },
      },
      bodySurfacing: {
        requiredCues: [],
        optionalCues: ["bodySurfacingProfile:model_s_long_low"],
        negativeCues: ["bodySurfacingProfile:model_3_compact_sedan", "bodySurfacingProfile:model_y_compact_crossover"],
        photoWeights: { side: 1, front_three_quarter: 0.8, rear_three_quarter: 0.7 },
      },
      taillights: {
        requiredCues: [],
        optionalCues: ["taillightSignature:model_s_wide_wraparound"],
        negativeCues: ["taillightSignature:model_3_sedan_signature", "taillightSignature:model_y_hatch_signature"],
        photoWeights: { rear: 1, rear_three_quarter: 0.92, side: 0.25 },
      },
      dashboard: {
        requiredCues: [],
        optionalCues: ["dashboardLayout:model_s_refresh", "consoleGeneration:model_s_refresh"],
        negativeCues: ["dashboardLayout:highland", "dashboardLayout:model_x_refresh"],
        photoWeights: { dashboard: 1, interior: 0.9 },
      },
    },
    hardNegatives: ["model_3_highland", "model_3_pre_highland"],
    generationLocks: ["frontHeadlights", "frontFascia", "glasshouse", "bodySurfacing", "dashboard", "taillights", "wheels"],
  },
  {
    brand: "tesla",
    modelFamily: "model_x",
    generationCode: "model_x_refresh",
    yearRange: [2021, 2026],
    trim: null,
    parts: {
      frontHeadlights: {
        requiredCues: [],
        optionalCues: [
          "frontHeadlightShape:narrow_tapered",
          "glasshouseShape:model_x_tall_windshield",
          "bodySurfacingProfile:model_x_large_glass_forward",
        ],
        negativeCues: ["glasshouseShape:model_y_like", "bodySurfacingProfile:model_y_compact_crossover"],
        photoWeights: { front: 1, front_three_quarter: 0.92, side: 0.35 },
      },
      frontFascia: {
        requiredCues: [],
        optionalCues: ["frontFasciaContour:model_x_refresh_clean", "glasshouseShape:model_x_tall_windshield"],
        negativeCues: ["frontFasciaContour:refresh_smooth_minimal", "frontFasciaContour:model_s_refresh_clean"],
        photoWeights: { front: 1, front_three_quarter: 0.94, side: 0.3 },
      },
      glasshouse: {
        requiredCues: [],
        optionalCues: ["glasshouseShape:model_x_tall_windshield"],
        negativeCues: ["glasshouseShape:model_y_like", "glasshouseShape:model_s_liftback_like"],
        photoWeights: { side: 1, front_three_quarter: 0.72, rear_three_quarter: 0.72 },
      },
      bodySurfacing: {
        requiredCues: [],
        optionalCues: ["bodySurfacingProfile:model_x_large_glass_forward"],
        negativeCues: ["bodySurfacingProfile:model_y_compact_crossover", "bodySurfacingProfile:model_s_long_low"],
        photoWeights: { side: 1, front_three_quarter: 0.78, rear_three_quarter: 0.72 },
      },
      dashboard: {
        requiredCues: [],
        optionalCues: ["dashboardLayout:model_x_refresh", "consoleGeneration:model_x_refresh"],
        negativeCues: ["dashboardLayout:model_s_refresh", "dashboardLayout:highland"],
        photoWeights: { dashboard: 1, interior: 0.9 },
      },
    },
    hardNegatives: ["model_y_juniper", "model_y_pre_refresh", "model_s_refresh"],
    generationLocks: ["frontHeadlights", "frontFascia", "glasshouse", "bodySurfacing", "dashboard", "wheels"],
  },
];

function toCueKey(value: string) {
  return value.trim().toLowerCase();
}

function getObservationSectionAndValue(
  observedFacts: ObservedFacts | null | undefined,
  cueKey: string
) {
  if (!observedFacts) return null;
  const [field, expected] = cueKey.split(":");
  if (!field || !expected) return null;
  const sections: Array<[string, Record<string, PartObservation>]> = [
    ["exterior", observedFacts.exterior],
    ["wheelAndTire", observedFacts.wheelAndTire],
    ["interior", observedFacts.interior],
  ];
  for (const [sectionName, section] of sections) {
    const observation = section[field];
    if (!observation) continue;
    const value =
      typeof observation.value === "boolean"
        ? String(observation.value)
        : typeof observation.value === "number"
          ? String(observation.value)
          : (observation.value ?? "").toString();
    return {
      sectionName,
      field,
      value: toCueKey(value),
      expected: toCueKey(expected),
      confidence: observation.confidence,
      visibility: observation.visibility ?? null,
    };
  }
  return null;
}

function getPrimaryAngleWeight(observedFacts: ObservedFacts | null | undefined, partName: string) {
  if (!observedFacts) {
    return {
      angle: "front",
      weight: 0.7,
    };
  }

  const visibility = observedFacts.vehicleAreaVisibility;
  const relevantWeights =
    partName === "frontHeadlights" || partName === "frontFascia"
      ? { front: visibility.front, front_three_quarter: Math.max(visibility.front, visibility.driverSide, visibility.passengerSide), side: Math.max(visibility.driverSide, visibility.passengerSide) }
      : partName === "rearCabin" || partName === "doorPanels" || partName === "dashboard"
        ? { interior: Math.max(visibility.dashboard, visibility.rearCabin), seats: visibility.rearCabin, dashboard: visibility.dashboard }
        : partName === "wheels"
          ? { front: visibility.wheelFront, side: Math.max(visibility.driverSide, visibility.passengerSide), rear_three_quarter: visibility.wheelRear }
          : { front: visibility.front, side: Math.max(visibility.driverSide, visibility.passengerSide), interior: Math.max(visibility.dashboard, visibility.rearCabin) };

  const [bestAngle, bestValue] =
    Object.entries(relevantWeights).sort((a, b) => (b[1] ?? 0) - (a[1] ?? 0))[0] ?? ["front", 0];

  return {
    angle: bestAngle,
    weight: Math.max(0.35, bestValue || 0.35),
  };
}

function scoreCueList(
  observedFacts: ObservedFacts | null | undefined,
  cues: string[],
  mode: "positive" | "negative",
  partName: string,
  photoWeights: Record<string, number>
) {
  const hits: string[] = [];
  let score = 0;
  const angleWeight = getPrimaryAngleWeight(observedFacts, partName);

  for (const cue of cues) {
    const observation = getObservationSectionAndValue(observedFacts, cue);
    if (!observation) continue;
    if (observation.value !== observation.expected) continue;
    hits.push(cue);
    const sectionBoost =
      observation.sectionName === "interior" && (partName === "rearCabin" || partName === "doorPanels" || partName === "dashboard")
        ? 1.08
        : observation.sectionName === "exterior" && (partName === "frontHeadlights" || partName === "frontFascia")
          ? 1.08
          : 1;
    const configuredAngleWeight = photoWeights[angleWeight.angle] ?? 0.7;
    const visibilityWeight = observation.visibility ?? angleWeight.weight;
    const cueScore =
      observation.confidence * configuredAngleWeight * Math.max(0.4, visibilityWeight) * sectionBoost;
    score += mode === "positive" ? cueScore : cueScore * 1.25;
  }

  return { hits, score };
}

function hasCueMatch(observedFacts: ObservedFacts | null | undefined, cueKey: string) {
  const observation = getObservationSectionAndValue(observedFacts, cueKey);
  if (!observation) return false;
  return observation.value === observation.expected && observation.confidence >= 0.68;
}

function getGenerationSynergyBonus(
  entry: CueLibraryEntry,
  observedFacts: ObservedFacts | null | undefined
) {
  if (!observedFacts) return { positive: 0, negative: 0, evidence: [] as string[] };

  const evidence: string[] = [];
  let positive = 0;
  let negative = 0;

  if (entry.modelFamily === "model_y" && entry.generationCode === "model_y_juniper") {
    const sharpHeadlights = hasCueMatch(observedFacts, "frontHeadlightShape:slim_sharp");
    const frontLightBar = hasCueMatch(observedFacts, "frontLightBarPresent:true");
    const lowerMainLamps = hasCueMatch(observedFacts, "lowerMainLampsPresent:true");
    const splitLampArchitecture = hasCueMatch(observedFacts, "frontLampArchitecture:split_lower_main_lamps");
    const refreshFascia = hasCueMatch(observedFacts, "frontFasciaContour:refresh_smooth_minimal");
    const modelYGlasshouse = hasCueMatch(observedFacts, "glasshouseShape:model_y_like");
    const rearScreen = hasCueMatch(observedFacts, "rearScreenPresent:true");
    const refreshDoorPanels = hasCueMatch(observedFacts, "doorPanelGeneration:refresh");
    const wideHeadlights = hasCueMatch(observedFacts, "frontHeadlightShape:wide_soft");
    const legacyUpperLampPods = hasCueMatch(observedFacts, "legacyUpperLampPodsPresent:true");
    const highlandCleanFascia = hasCueMatch(observedFacts, "frontFasciaContour:highland_clean");
    const rearVentsOnly = hasCueMatch(observedFacts, "rearVentsOnly:true");
    const preRefreshDoorPanels = hasCueMatch(observedFacts, "doorPanelGeneration:pre_refresh");

    if (frontLightBar && lowerMainLamps) {
      positive += 0.78;
      evidence.push("model_y_juniper_lightbar_lower_lamps_combo");
    }
    if (frontLightBar && splitLampArchitecture) {
      positive += 0.62;
      evidence.push("model_y_juniper_split_lamp_architecture");
    }
    if (sharpHeadlights && refreshFascia) {
      positive += 0.72;
      evidence.push("model_y_juniper_front_combo");
    }
    if (sharpHeadlights && modelYGlasshouse) {
      positive += 0.34;
      evidence.push("model_y_juniper_suv_proportions");
    }
    if (refreshFascia && modelYGlasshouse) {
      positive += 0.28;
      evidence.push("model_y_juniper_clean_front_suv_combo");
    }
    if (rearScreen && refreshDoorPanels) {
      positive += 0.68;
      evidence.push("model_y_juniper_rear_cabin_combo");
    }
    if (sharpHeadlights && rearScreen) {
      positive += 0.45;
      evidence.push("model_y_juniper_cross_exterior_interior_combo");
    }
    if (sharpHeadlights) {
      positive += 0.24;
      evidence.push("model_y_juniper_sharp_headlights");
    }
    if (frontLightBar) {
      positive += 0.28;
      evidence.push("model_y_juniper_front_lightbar");
    }
    if (lowerMainLamps) {
      positive += 0.24;
      evidence.push("model_y_juniper_lower_main_lamps");
    }
    if (splitLampArchitecture) {
      positive += 0.26;
      evidence.push("model_y_juniper_split_architecture");
    }
    if (refreshFascia) {
      positive += 0.24;
      evidence.push("model_y_juniper_fascia");
    }
    if (modelYGlasshouse) {
      positive += 0.18;
      evidence.push("model_y_juniper_model_y_glasshouse");
    }
    if (rearScreen) {
      positive += 0.24;
      evidence.push("model_y_juniper_rear_screen");
    }
    if (refreshDoorPanels) {
      positive += 0.18;
      evidence.push("model_y_juniper_door_panels");
    }
    if (rearVentsOnly) {
      negative += 0.4;
    }
    if (wideHeadlights) {
      negative += 0.34;
    }
    if (legacyUpperLampPods) {
      negative += 0.56;
    }
    if (preRefreshDoorPanels) {
      negative += 0.28;
    }
    if (highlandCleanFascia) {
      negative += 0.42;
    }
  }

  if (entry.modelFamily === "model_y" && entry.generationCode === "model_y_pre_refresh") {
    const wideHeadlights = hasCueMatch(observedFacts, "frontHeadlightShape:wide_soft");
    const legacyUpperLampPods = hasCueMatch(observedFacts, "legacyUpperLampPodsPresent:true");
    const legacyLampArchitecture = hasCueMatch(observedFacts, "frontLampArchitecture:legacy_upper_headlamp_pods");
    const preRefreshFascia = hasCueMatch(observedFacts, "frontFasciaContour:pre_refresh_sculpted");
    const rearVentsOnly = hasCueMatch(observedFacts, "rearVentsOnly:true");
    const preRefreshDoorPanels = hasCueMatch(observedFacts, "doorPanelGeneration:pre_refresh");
    const sharpHeadlights = hasCueMatch(observedFacts, "frontHeadlightShape:slim_sharp");
    const frontLightBar = hasCueMatch(observedFacts, "frontLightBarPresent:true");
    const lowerMainLamps = hasCueMatch(observedFacts, "lowerMainLampsPresent:true");
    const splitLampArchitecture = hasCueMatch(observedFacts, "frontLampArchitecture:split_lower_main_lamps");
    const rearScreen = hasCueMatch(observedFacts, "rearScreenPresent:true");
    const refreshDoorPanels = hasCueMatch(observedFacts, "doorPanelGeneration:refresh");

    if (legacyUpperLampPods && legacyLampArchitecture) {
      positive += 0.68;
      evidence.push("model_y_pre_refresh_legacy_lamp_combo");
    }
    if (wideHeadlights && preRefreshFascia) {
      positive += 0.45;
      evidence.push("model_y_pre_refresh_front_combo");
    }
    if (rearVentsOnly && preRefreshDoorPanels) {
      positive += 0.55;
      evidence.push("model_y_pre_refresh_rear_cabin_combo");
    }
    if (wideHeadlights) {
      positive += 0.16;
      evidence.push("model_y_pre_refresh_wide_headlights");
    }
    if (legacyUpperLampPods) {
      positive += 0.22;
      evidence.push("model_y_pre_refresh_legacy_upper_pods");
    }
    if (legacyLampArchitecture) {
      positive += 0.2;
      evidence.push("model_y_pre_refresh_legacy_architecture");
    }
    if (preRefreshFascia) {
      positive += 0.15;
      evidence.push("model_y_pre_refresh_fascia");
    }
    if (rearVentsOnly) {
      positive += 0.22;
      evidence.push("model_y_pre_refresh_rear_vents");
    }
    if (preRefreshDoorPanels) {
      positive += 0.16;
      evidence.push("model_y_pre_refresh_door_panels");
    }
    if (rearScreen) {
      negative += 0.5;
    }
    if (sharpHeadlights) {
      negative += 0.3;
    }
    if (frontLightBar || lowerMainLamps || splitLampArchitecture) {
      negative += 0.54;
    }
    if (refreshDoorPanels) {
      negative += 0.28;
    }
  }

  if (entry.modelFamily === "model_3" && entry.generationCode === "model_3_highland") {
    const sharpHeadlights = hasCueMatch(observedFacts, "frontHeadlightShape:slim_sharp");
    const highlandDash = hasCueMatch(observedFacts, "dashboardLayout:highland");
    const highlandConsole = hasCueMatch(observedFacts, "consoleGeneration:highland");
    const model3Glasshouse = hasCueMatch(observedFacts, "glasshouseShape:model_3_sedan_like");
    const compactSedanSurfacing = hasCueMatch(observedFacts, "bodySurfacingProfile:model_3_compact_sedan");
    const wideHeadlights = hasCueMatch(observedFacts, "frontHeadlightShape:wide_soft");
    const preDash = hasCueMatch(observedFacts, "dashboardLayout:pre_highland");
    const preConsole = hasCueMatch(observedFacts, "consoleGeneration:pre_highland");
    const modelSGlasshouse = hasCueMatch(observedFacts, "glasshouseShape:model_s_liftback_like");
    if (sharpHeadlights && (highlandDash || highlandConsole)) {
      positive += 0.55;
      evidence.push("model_3_highland_combo");
    }
    if (sharpHeadlights && model3Glasshouse) {
      positive += 0.28;
      evidence.push("model_3_highland_sedan_combo");
    }
    if (model3Glasshouse && compactSedanSurfacing) {
      positive += 0.22;
      evidence.push("model_3_highland_compact_sedan");
    }
    if (sharpHeadlights) {
      positive += 0.18;
      evidence.push("model_3_highland_sharp_headlights");
    }
    if (highlandDash) {
      positive += 0.22;
      evidence.push("model_3_highland_dashboard");
    }
    if (highlandConsole) {
      positive += 0.2;
      evidence.push("model_3_highland_console");
    }
    if (wideHeadlights) {
      negative += 0.28;
    }
    if (preDash || preConsole) {
      negative += 0.24;
    }
    if (modelSGlasshouse) {
      negative += 0.32;
    }
  }

  if (entry.modelFamily === "model_3" && entry.generationCode === "model_3_pre_highland") {
    const wideHeadlights = hasCueMatch(observedFacts, "frontHeadlightShape:wide_soft");
    const preDash = hasCueMatch(observedFacts, "dashboardLayout:pre_highland");
    const preConsole = hasCueMatch(observedFacts, "consoleGeneration:pre_highland");
    const model3Glasshouse = hasCueMatch(observedFacts, "glasshouseShape:model_3_sedan_like");
    const compactSedanSurfacing = hasCueMatch(observedFacts, "bodySurfacingProfile:model_3_compact_sedan");
    const sharpHeadlights = hasCueMatch(observedFacts, "frontHeadlightShape:slim_sharp");
    const highlandDash = hasCueMatch(observedFacts, "dashboardLayout:highland");
    const highlandConsole = hasCueMatch(observedFacts, "consoleGeneration:highland");
    const modelSGlasshouse = hasCueMatch(observedFacts, "glasshouseShape:model_s_liftback_like");
    if (wideHeadlights && (preDash || preConsole)) {
      positive += 0.45;
      evidence.push("model_3_pre_highland_combo");
    }
    if (wideHeadlights && model3Glasshouse) {
      positive += 0.26;
      evidence.push("model_3_pre_highland_sedan_combo");
    }
    if (model3Glasshouse && compactSedanSurfacing) {
      positive += 0.2;
      evidence.push("model_3_pre_highland_compact_sedan");
    }
    if (wideHeadlights) {
      positive += 0.16;
      evidence.push("model_3_pre_highland_wide_headlights");
    }
    if (preDash) {
      positive += 0.2;
      evidence.push("model_3_pre_highland_dashboard");
    }
    if (preConsole) {
      positive += 0.18;
      evidence.push("model_3_pre_highland_console");
    }
    if (sharpHeadlights) {
      negative += 0.28;
    }
    if (highlandDash || highlandConsole) {
      negative += 0.24;
    }
    if (modelSGlasshouse) {
      negative += 0.3;
    }
  }

  if (entry.modelFamily === "model_s" && entry.generationCode === "model_s_refresh") {
    const narrowTapered = hasCueMatch(observedFacts, "frontHeadlightShape:narrow_tapered");
    const modelSGlasshouse = hasCueMatch(observedFacts, "glasshouseShape:model_s_liftback_like");
    const modelSLongLow = hasCueMatch(observedFacts, "bodySurfacingProfile:model_s_long_low");
    const modelSFascia = hasCueMatch(observedFacts, "frontFasciaContour:model_s_refresh_clean");
    const modelSTail = hasCueMatch(observedFacts, "taillightSignature:model_s_wide_wraparound");
    const modelSDash = hasCueMatch(observedFacts, "dashboardLayout:model_s_refresh");
    const model3Glasshouse = hasCueMatch(observedFacts, "glasshouseShape:model_3_sedan_like");
    const compactSedan = hasCueMatch(observedFacts, "bodySurfacingProfile:model_3_compact_sedan");
    const highlandFascia = hasCueMatch(observedFacts, "frontFasciaContour:highland_clean");

    if (modelSGlasshouse && modelSLongLow) {
      positive += 0.64;
      evidence.push("model_s_flagship_proportions");
    }
    if (narrowTapered && modelSFascia) {
      positive += 0.34;
      evidence.push("model_s_front_identity");
    }
    if (modelSTail && modelSGlasshouse) {
      positive += 0.26;
      evidence.push("model_s_rear_profile_combo");
    }
    if (modelSDash && modelSGlasshouse) {
      positive += 0.22;
      evidence.push("model_s_interior_profile_combo");
    }
    if (model3Glasshouse || compactSedan) {
      negative += 0.42;
    }
    if (highlandFascia) {
      negative += 0.28;
    }
  }

  if (entry.modelFamily === "model_x" && entry.generationCode === "model_x_refresh") {
    const narrowTapered = hasCueMatch(observedFacts, "frontHeadlightShape:narrow_tapered");
    const modelXGlasshouse = hasCueMatch(observedFacts, "glasshouseShape:model_x_tall_windshield");
    const modelXSurfacing = hasCueMatch(observedFacts, "bodySurfacingProfile:model_x_large_glass_forward");
    const modelXFascia = hasCueMatch(observedFacts, "frontFasciaContour:model_x_refresh_clean");
    const modelXDash = hasCueMatch(observedFacts, "dashboardLayout:model_x_refresh");
    const modelYGlasshouse = hasCueMatch(observedFacts, "glasshouseShape:model_y_like");
    const modelYSurfacing = hasCueMatch(observedFacts, "bodySurfacingProfile:model_y_compact_crossover");

    if (modelXGlasshouse && modelXSurfacing) {
      positive += 0.7;
      evidence.push("model_x_large_glass_forward_combo");
    }
    if (narrowTapered && modelXFascia) {
      positive += 0.28;
      evidence.push("model_x_front_identity");
    }
    if (modelXDash && modelXGlasshouse) {
      positive += 0.22;
      evidence.push("model_x_interior_profile_combo");
    }
    if (modelYGlasshouse || modelYSurfacing) {
      negative += 0.46;
    }
  }

  if (entry.modelFamily === "cybertruck" && entry.generationCode === "cybertruck_current") {
    const cybertruckLightBar = hasCueMatch(observedFacts, "frontHeadlightShape:cybertruck_light_bar");
    const cybertruckPlanar = hasCueMatch(observedFacts, "frontFasciaContour:cybertruck_planar");
    const angularExo = hasCueMatch(observedFacts, "bodySurfacingProfile:angular_exoskeleton");
    const cybertruckGlasshouse = hasCueMatch(observedFacts, "glasshouseShape:cybertruck_triangular");
    const cybertruckRearBar = hasCueMatch(observedFacts, "taillightSignature:cybertruck_full_width");
    const modelXGlasshouse = hasCueMatch(observedFacts, "glasshouseShape:model_x_tall_windshield");
    const modelYGlasshouse = hasCueMatch(observedFacts, "glasshouseShape:model_y_like");
    const highlandFascia = hasCueMatch(observedFacts, "frontFasciaContour:highland_clean");

    if (cybertruckLightBar && cybertruckPlanar && angularExo) {
      positive += 0.88;
      evidence.push("cybertruck_front_body_combo");
    }
    if (angularExo && cybertruckGlasshouse) {
      positive += 0.6;
      evidence.push("cybertruck_wedge_silhouette");
    }
    if (cybertruckRearBar && angularExo) {
      positive += 0.24;
      evidence.push("cybertruck_rear_bar_combo");
    }
    if (modelXGlasshouse || modelYGlasshouse) {
      negative += 0.48;
    }
    if (highlandFascia) {
      negative += 0.36;
    }
  }

  return { positive, negative, evidence };
}

function getHardNegativePenalty(
  entry: CueLibraryEntry,
  observedFacts: ObservedFacts | null | undefined
) {
  if (!observedFacts || entry.hardNegatives.length === 0) {
    return { penalty: 0, evidence: [] as string[] };
  }

  let penalty = 0;
  const evidence: string[] = [];

  for (const generationCode of entry.hardNegatives) {
    const rival = TESLA_CUE_LIBRARY.find((candidate) => candidate.generationCode === generationCode);
    if (!rival) continue;

    let rivalScore = 0;
    for (const [partName, definition] of Object.entries(rival.parts)) {
      const required = scoreCueList(
        observedFacts,
        definition.requiredCues,
        "positive",
        partName,
        definition.photoWeights
      );
      const optional = scoreCueList(
        observedFacts,
        definition.optionalCues,
        "positive",
        partName,
        definition.photoWeights
      );
      rivalScore += required.score * 1.1 + optional.score * 0.8;
    }

    if (rivalScore >= 0.45) {
      penalty += Math.min(0.6, rivalScore * 0.28);
      evidence.push(`hard_negative_conflict:${generationCode}`);
    }
  }

  return { penalty, evidence };
}

function canVisuallyResolveExactYear(entry: CueLibraryEntry) {
  const [startYear, endYear] = entry.yearRange;
  if (startYear === endYear) return true;

  // For now, treat multi-year generations as visually ambiguous unless we later
  // add year-specific cues that can truly separate them.
  return false;
}

function isModelYJuniperFrontExact2026(observedFacts: ObservedFacts | null | undefined) {
  if (!observedFacts) return false;
  const frontLightBar = hasCueMatch(observedFacts, "frontLightBarPresent:true");
  const lowerMainLamps = hasCueMatch(observedFacts, "lowerMainLampsPresent:true");
  const splitLampArchitecture = hasCueMatch(observedFacts, "frontLampArchitecture:split_lower_main_lamps");
  const legacyUpperLampPods = hasCueMatch(observedFacts, "legacyUpperLampPodsPresent:true");
  const refreshFascia = hasCueMatch(observedFacts, "frontFasciaContour:refresh_smooth_minimal");
  const modelYGlasshouse = hasCueMatch(observedFacts, "glasshouseShape:model_y_like");
  return (
    frontLightBar &&
    lowerMainLamps &&
    splitLampArchitecture &&
    !legacyUpperLampPods &&
    (refreshFascia || modelYGlasshouse)
  );
}

function getVisuallyResolvedExactYear(
  entry: CueLibraryEntry,
  observedFacts: ObservedFacts | null | undefined,
  yearHint: number | null
) {
  if (entry.modelFamily === "model_y" && entry.generationCode === "model_y_juniper" && isModelYJuniperFrontExact2026(observedFacts)) {
    return 2026;
  }
  return yearHint && yearHint >= entry.yearRange[0] && yearHint <= entry.yearRange[1] ? yearHint : null;
}

function canEntryResolveExactYear(
  entry: CueLibraryEntry,
  observedFacts: ObservedFacts | null | undefined
) {
  if (entry.modelFamily === "model_y" && entry.generationCode === "model_y_juniper" && isModelYJuniperFrontExact2026(observedFacts)) {
    return true;
  }
  return canVisuallyResolveExactYear(entry);
}

function buildCandidateFromEntry(
  entry: CueLibraryEntry,
  observedFacts: ObservedFacts | null | undefined,
  modelHint: VehicleModel,
  yearHint: number | null
): IdentityCandidate {
  let positiveScore = 0;
  let negativeScore = 0;
  const positiveEvidence: string[] = [];
  const negativeEvidence: string[] = [];

  for (const [partName, definition] of Object.entries(entry.parts)) {
    const required = scoreCueList(
      observedFacts,
      definition.requiredCues,
      "positive",
      partName,
      definition.photoWeights
    );
    const optional = scoreCueList(
      observedFacts,
      definition.optionalCues,
      "positive",
      partName,
      definition.photoWeights
    );
    const negative = scoreCueList(
      observedFacts,
      definition.negativeCues,
      "negative",
      partName,
      definition.photoWeights
    );

    positiveScore += required.score * 1.4 + optional.score;
    negativeScore += negative.score;
    positiveEvidence.push(...required.hits, ...optional.hits);
    negativeEvidence.push(...negative.hits);
  }

  if (modelHint === entry.modelFamily) {
    positiveScore += 0.45;
    positiveEvidence.push(`modelHint:${entry.modelFamily}`);
  }

  if (yearHint && yearHint >= entry.yearRange[0] && yearHint <= entry.yearRange[1]) {
    positiveScore += 0.2;
    positiveEvidence.push(`yearHint:${yearHint}`);
  } else if (yearHint) {
    negativeScore += 0.25;
    negativeEvidence.push(`yearHint_outside_range:${yearHint}`);
  }

  const synergy = getGenerationSynergyBonus(entry, observedFacts);
  positiveScore += synergy.positive;
  negativeScore += synergy.negative;
  positiveEvidence.push(...synergy.evidence);

  const hardNegative = getHardNegativePenalty(entry, observedFacts);
  negativeScore += hardNegative.penalty;
  negativeEvidence.push(...hardNegative.evidence);

  const resolvedExactYear = getVisuallyResolvedExactYear(entry, observedFacts, yearHint);
  if (resolvedExactYear === 2026 && entry.modelFamily === "model_y" && entry.generationCode === "model_y_juniper") {
    positiveScore += 0.34;
    positiveEvidence.push("model_y_juniper_exact_2026_front_signature");
  }

  const rawScore = positiveScore - negativeScore;
  const normalizedScore = Math.max(0, Math.min(0.99, 0.45 + rawScore / 4));

  return {
    brand: entry.brand,
    modelFamily: entry.modelFamily,
    generationCode: entry.generationCode,
    exactYear: resolvedExactYear,
    yearRange: entry.yearRange,
    trim: entry.trim,
    trimMatchScore: entry.trim ? normalizedScore : 0,
    score: normalizedScore,
    positiveEvidence,
    negativeEvidence,
  };
}

function getObservedFactSignalValues(observedFacts: ObservedFacts | null | undefined) {
  if (!observedFacts) return [];
  const values: string[] = [];
  for (const section of [observedFacts.exterior, observedFacts.wheelAndTire, observedFacts.interior]) {
    for (const [key, observation] of Object.entries(section)) {
      if (observation.confidence < 0.68 || observation.value == null || observation.value === "unknown") continue;
      const value = typeof observation.value === "boolean" ? String(observation.value) : String(observation.value);
      values.push(`${key}:${value}`);
      values.push(value);
    }
  }
  return values;
}

function buildFallbackTrimCandidatesFromObservedFacts(
  candidate: IdentityCandidate,
  options: {
    observedFacts: ObservedFacts | null | undefined;
    signalText: string;
  }
) {
  if (candidate.modelFamily !== "model_y" || candidate.generationCode !== "model_y_juniper") {
    return [];
  }

  const observedFacts = options.observedFacts;
  const slimSharp = hasCueMatch(observedFacts, "frontHeadlightShape:slim_sharp");
  const refreshFascia = hasCueMatch(observedFacts, "frontFasciaContour:refresh_smooth_minimal");
  const lowerMainLamps = hasCueMatch(observedFacts, "lowerMainLampsPresent:true");
  const splitLampArchitecture = hasCueMatch(observedFacts, "frontLampArchitecture:split_lower_main_lamps");
  const debadgedFront =
    hasCueMatch(observedFacts, "frontTeslaBadgeAbsent:true") || hasCueMatch(observedFacts, "frontBrandLogoAbsent:true");
  const frontLogoPresent =
    hasCueMatch(observedFacts, "frontTeslaBadgePresent:true") || hasCueMatch(observedFacts, "frontBrandLogoPresent:true");
  const legacyUpperLampPods = hasCueMatch(observedFacts, "legacyUpperLampPodsPresent:true");

  const hasPremiumSignals =
    /\b(helix|aero cover|aero covers|black aero covers|aero disc|aero_disc|premium)\b/.test(options.signalText);
  const hasPerformanceSignals = /\b(arachnid|performance)\b/.test(options.signalText);

  const baseFrontSignature =
    slimSharp &&
    refreshFascia &&
    (splitLampArchitecture || lowerMainLamps) &&
    debadgedFront &&
    !frontLogoPresent &&
    !legacyUpperLampPods;

  if (!baseFrontSignature || hasPremiumSignals || hasPerformanceSignals) {
    return [];
  }

  return [
    {
      ...candidate,
      trim: "model_y_base" as TeslaTrimId,
      trimMatchScore: 0.73,
      score: Math.min(0.995, candidate.score + 0.016),
      positiveEvidence: Array.from(
        new Set([
          ...candidate.positiveEvidence,
          "trim_fallback:model_y_base_front_signature",
          "trim_fallback:model_y_base_debadged_front",
        ])
      ).slice(0, 10),
    },
  ];
}

function expandCandidateWithTrimSignals(
  candidate: IdentityCandidate,
  options: {
    observedFacts: ObservedFacts | null | undefined;
    wheelSpec?: string | null;
    accessorySummary?: string | null;
    materialProfile?: string | null;
    customFeatures?: CustomFeature[];
  }
) {
  const trimEntries = getTeslaTrimEntriesForGeneration({
    modelFamily: candidate.modelFamily,
    generationCode: candidate.generationCode,
  });
  if (!trimEntries.length) return [candidate];

  const signalText = buildTeslaTrimSignalText({
    wheelSpec: options.wheelSpec,
    accessorySummary: options.accessorySummary,
    materialProfile: options.materialProfile,
    customFeatureLabels: options.customFeatures?.map((feature) => feature.label),
    observedFactValues: getObservedFactSignalValues(options.observedFacts),
  });

  const trimMatches = trimEntries
    .map((entry) => ({
      entry,
      score: scoreTeslaTrimFromSignals({
        trimId: entry.trimId,
        signalText,
      }),
    }))
    .filter((item) => item.score >= 0.6)
    .sort((a, b) => b.score - a.score);

  if (!trimMatches.length) {
    const fallbackTrimCandidates = buildFallbackTrimCandidatesFromObservedFacts(candidate, {
      observedFacts: options.observedFacts,
      signalText,
    });
    return fallbackTrimCandidates.length ? fallbackTrimCandidates : [candidate];
  }

  return trimMatches.map(({ entry, score }) => ({
    ...candidate,
    trim: entry.trimId,
    trimMatchScore: score,
    score: Math.min(
      0.995,
      candidate.score +
        (score >= 0.9 ? 0.035 : score >= 0.78 ? 0.02 : 0.008)
    ),
    positiveEvidence: Array.from(new Set([...candidate.positiveEvidence, `trim_match:${entry.trimId}`])).slice(0, 10),
  }));
}

function buildTrimCandidates(top: IdentityCandidate | null, second: IdentityCandidate | null) {
  if (!top?.trim) return [];
  const trims = [top.trim];
  if (
    second?.trim &&
    second.trim !== top.trim &&
    second.modelFamily === top.modelFamily &&
    second.generationCode === top.generationCode &&
    top.score - second.score <= 0.06
  ) {
    trims.push(second.trim);
  }
  return Array.from(new Set(trims));
}

export function scoreTeslaIdentityFromObservedFacts(options: {
  observedFacts: ObservedFacts | null | undefined;
  modelHint?: VehicleModel | null;
  yearHint?: number | null;
  wheelSpec?: string | null;
  accessorySummary?: string | null;
  materialProfile?: string | null;
  customFeatures?: CustomFeature[];
}) {
  const modelHint = normalizeTeslaModel(options.modelHint ?? null);
  const candidates = TESLA_CUE_LIBRARY
    .filter((entry) => modelHint === "unknown" || entry.modelFamily === modelHint)
    .map((entry) =>
      buildCandidateFromEntry(entry, options.observedFacts, modelHint, options.yearHint ?? null)
    )
    .flatMap((candidate) =>
      expandCandidateWithTrimSignals(candidate, {
        observedFacts: options.observedFacts,
        wheelSpec: options.wheelSpec,
        accessorySummary: options.accessorySummary,
        materialProfile: options.materialProfile,
        customFeatures: options.customFeatures,
      })
    )
    .sort((a, b) => b.score - a.score || b.trimMatchScore - a.trimMatchScore);

  const top = candidates[0] ?? null;
  const second = candidates[1] ?? null;
  const topEntry = TESLA_CUE_LIBRARY.find(
    (entry) =>
      entry.modelFamily === top?.modelFamily &&
      entry.generationCode === top?.generationCode &&
      entry.yearRange[0] === top?.yearRange?.[0] &&
      entry.yearRange[1] === top?.yearRange?.[1]
  );

  if (!top || top.score < 0.6) {
    return {
      candidates,
      resolvedIdentity: null as ResolvedIdentity | null,
    };
  }

  const topDelta = second ? top.score - second.score : top.score;
  const exactYearAllowed = topEntry ? canEntryResolveExactYear(topEntry, options.observedFacts) : false;
  const exactYearConfidence =
    exactYearAllowed && top.exactYear && topDelta >= 0.12 && top.score >= 0.82
      ? Math.min(0.95, top.score - 0.06)
      : 0;
  const needsUserConfirmation =
    topDelta < 0.12 || top.score < 0.78 || (!exactYearAllowed && Boolean(top.yearRange));

  const resolvedIdentity: ResolvedIdentity = {
    brand: top.brand,
    modelFamily: top.modelFamily,
    generationCode: top.generationCode,
    exactYear: exactYearConfidence >= 0.72 ? top.exactYear : null,
    yearRange:
      exactYearConfidence >= 0.72 && top.exactYear ? [top.exactYear, top.exactYear] : top.yearRange,
    suggestedTrim: top.trim ?? null,
    suggestedTrimConfidence: top.trim ? top.trimMatchScore : 0,
    lockedTrim: top.trim && top.trimMatchScore >= 0.74 ? top.trim : null,
    lockedTrimConfidence: top.trim && top.trimMatchScore >= 0.74 ? top.trimMatchScore : 0,
    trimSource: top.trim ? "tesla_cue_library" : null,
    trimEvidence: top.trim ? top.positiveEvidence.slice(0, 6) : [],
    trimCandidates: top.trim && top.trimMatchScore >= 0.74 ? buildTrimCandidates(top, second) : [],
    trimConfidence: top.trim && top.trimMatchScore >= 0.74 ? top.trimMatchScore : 0,
    identityConfidence: top.score,
    exactYearConfidence,
    needsUserConfirmation,
    resolutionMode:
      exactYearConfidence >= 0.72
        ? "exact_year"
        : top.yearRange
          ? "year_range"
          : "generation_only",
    why: top.positiveEvidence.slice(0, 6),
  };

  return {
    candidates,
    resolvedIdentity,
  };
}

export function getTeslaCueLibrary() {
  return TESLA_CUE_LIBRARY;
}

export function getTeslaCueTuningHints(options: {
  modelFamily?: VehicleModel | null;
  feedbackCodes?: string[];
}) {
  const modelFamily = normalizeTeslaModel(options.modelFamily ?? null);
  const feedbackCodes = options.feedbackCodes ?? [];
  const hints: string[] = [];

  if (modelFamily === "model_y") {
    if (feedbackCodes.some((code) => /generation_mismatch|frontHeadlights_mismatch/.test(code))) {
      hints.push("Increase the weight of Model Y Juniper frontHeadlights and frontFascia cues so the refresh stays separate from the legacy front end.");
    }
    if (feedbackCodes.some((code) => /rearCabin_mismatch|rear_cabin_conflict/.test(code))) {
      hints.push("Strengthen Model Y rearCabin and doorPanels cues to separate refresh rear screen from pre-refresh vents.");
    }
    if (feedbackCodes.some((code) => /frontFascia_mismatch|generation_mismatch/.test(code))) {
      hints.push("Penalize Model Y refresh results that drift into Model 3 Highland-style fascia language instead of the smoother Juniper SUV front.");
    }
  }

  if (modelFamily === "model_3" && feedbackCodes.some((code) => /generation_mismatch|dashboard_mismatch/.test(code))) {
    hints.push("Strengthen Model 3 dashboard and console cues to separate Highland from pre-Highland sessions.");
  }

  if (modelFamily === "model_s") {
    if (feedbackCodes.some((code) => /generation_mismatch|glasshouse_mismatch|bodySurfacing_mismatch|models_became_model3|model_s_became_model_3/i.test(code))) {
      hints.push("Increase Model S glasshouse and long-low body-surfacing weights so Model S stays separate from Model 3 scale and fascia language.");
    }
    if (feedbackCodes.some((code) => /models_plaid_drift/i.test(code))) {
      hints.push("Add stronger trim-aware negatives so Plaid aero is not hallucinated on non-Plaid Model S outputs.");
    }
  }

  if (modelFamily === "model_x") {
    if (feedbackCodes.some((code) => /generation_mismatch|glasshouse_mismatch|modelx_became_modely|model_x_became_model_y/i.test(code))) {
      hints.push("Increase Model X greenhouse and large-glass-forward cues to keep it separate from compact Model Y proportions.");
    }
    if (feedbackCodes.some((code) => /modelx_falconwing_drift/i.test(code))) {
      hints.push("Promote Model X roofline and Falcon Wing architecture cues so the side profile does not collapse into a normal SUV.");
    }
  }

  if (modelFamily === "cybertruck" && feedbackCodes.some((code) => /generation_mismatch|cybertruck_softened_body|cybertruck_became_generic_pickup/i.test(code))) {
    hints.push("Raise Cybertruck bodySurfacing, front light-bar, and triangular glasshouse weights so it never softens into a generic rounded pickup.");
  }

  if (feedbackCodes.some((code) => /wheels_mismatch|tires_mismatch/.test(code))) {
    hints.push("Expand wheel and tire cue coverage for this Tesla family so wheel-specific identity is preserved more reliably.");
  }

  if (feedbackCodes.some((code) => /mirrorCaps_mismatch|windowTrim_mismatch/.test(code))) {
    hints.push("Promote mirrorCaps and windowTrim cues to higher-priority optional cues for this family.");
  }

  return hints.slice(0, 6);
}
