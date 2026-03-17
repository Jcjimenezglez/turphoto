import {
  type CueLibraryEntry,
  type IdentityCandidate,
  type ObservedFacts,
  type PartObservation,
  type ResolvedIdentity,
  type VehicleModel,
  normalizeTeslaModel,
} from "@/lib/photo-analysis";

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
        ],
        negativeCues: ["frontHeadlightShape:slim_sharp", "rearScreenPresent:true"],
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
    hardNegatives: ["model_y_refresh"],
    generationLocks: ["frontHeadlights", "frontFascia", "rearCabin", "doorPanels"],
  },
  {
    brand: "tesla",
    modelFamily: "model_y",
    generationCode: "model_y_refresh",
    yearRange: [2025, 2026],
    trim: null,
    parts: {
      frontHeadlights: {
        requiredCues: ["frontHeadlightShape:slim_sharp"],
        optionalCues: [
          "frontFasciaContour:refresh_smooth_minimal",
          "glasshouseShape:model_y_like",
        ],
        negativeCues: ["frontHeadlightShape:wide_soft"],
        photoWeights: { front: 1, front_three_quarter: 0.95, side: 0.35 },
      },
      frontFascia: {
        requiredCues: [],
        optionalCues: ["frontFasciaContour:refresh_smooth_minimal"],
        negativeCues: ["frontFasciaContour:pre_refresh_sculpted"],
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
        ],
        negativeCues: ["frontHeadlightShape:slim_sharp", "dashboardLayout:highland"],
        photoWeights: { front: 1, front_three_quarter: 0.95, dashboard: 0.7 },
      },
      dashboard: {
        requiredCues: [],
        optionalCues: ["dashboardLayout:pre_highland", "consoleGeneration:pre_highland"],
        negativeCues: ["dashboardLayout:highland", "consoleGeneration:highland"],
        photoWeights: { dashboard: 1, interior: 0.85 },
      },
    },
    hardNegatives: ["model_3_highland"],
    generationLocks: ["frontHeadlights", "dashboard", "centerConsole"],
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
        ],
        negativeCues: ["frontHeadlightShape:wide_soft", "dashboardLayout:pre_highland"],
        photoWeights: { front: 1, front_three_quarter: 0.95, dashboard: 0.7 },
      },
      dashboard: {
        requiredCues: [],
        optionalCues: ["dashboardLayout:highland", "consoleGeneration:highland"],
        negativeCues: ["dashboardLayout:pre_highland", "consoleGeneration:pre_highland"],
        photoWeights: { dashboard: 1, interior: 0.85 },
      },
    },
    hardNegatives: ["model_3_pre_highland"],
    generationLocks: ["frontHeadlights", "dashboard", "centerConsole"],
  },
  {
    brand: "tesla",
    modelFamily: "cybertruck",
    generationCode: "cybertruck_current",
    yearRange: [2024, 2026],
    trim: null,
    parts: {
      bodySurfacing: {
        requiredCues: ["bodySurfacingProfile:angular_exoskeleton"],
        optionalCues: ["glasshouseShape:cybertruck_triangular"],
        negativeCues: [],
        photoWeights: { front: 0.9, side: 1, rear_three_quarter: 0.95 },
      },
    },
    hardNegatives: [],
    generationLocks: ["bodySurfacing", "glasshouse", "wheels"],
  },
  {
    brand: "tesla",
    modelFamily: "model_s",
    generationCode: "model_s_refresh",
    yearRange: [2021, 2026],
    trim: null,
    parts: {
      dashboard: {
        requiredCues: [],
        optionalCues: ["dashboardLayout:model_s_refresh"],
        negativeCues: [],
        photoWeights: { dashboard: 1, interior: 0.9 },
      },
    },
    hardNegatives: [],
    generationLocks: ["frontHeadlights", "dashboard", "wheels"],
  },
  {
    brand: "tesla",
    modelFamily: "model_x",
    generationCode: "model_x_refresh",
    yearRange: [2021, 2026],
    trim: null,
    parts: {
      dashboard: {
        requiredCues: [],
        optionalCues: ["dashboardLayout:model_x_refresh"],
        negativeCues: [],
        photoWeights: { dashboard: 1, interior: 0.9 },
      },
    },
    hardNegatives: [],
    generationLocks: ["frontHeadlights", "dashboard", "wheels"],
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

  if (entry.modelFamily === "model_y" && entry.generationCode === "model_y_refresh") {
    const sharpHeadlights = hasCueMatch(observedFacts, "frontHeadlightShape:slim_sharp");
    const refreshFascia = hasCueMatch(observedFacts, "frontFasciaContour:refresh_smooth_minimal");
    const rearScreen = hasCueMatch(observedFacts, "rearScreenPresent:true");
    const refreshDoorPanels = hasCueMatch(observedFacts, "doorPanelGeneration:refresh");
    const wideHeadlights = hasCueMatch(observedFacts, "frontHeadlightShape:wide_soft");
    const rearVentsOnly = hasCueMatch(observedFacts, "rearVentsOnly:true");
    const preRefreshDoorPanels = hasCueMatch(observedFacts, "doorPanelGeneration:pre_refresh");

    if (sharpHeadlights && refreshFascia) {
      positive += 0.55;
      evidence.push("model_y_refresh_front_combo");
    }
    if (rearScreen && refreshDoorPanels) {
      positive += 0.65;
      evidence.push("model_y_refresh_rear_cabin_combo");
    }
    if (sharpHeadlights && rearScreen) {
      positive += 0.45;
      evidence.push("model_y_refresh_cross_exterior_interior_combo");
    }
    if (sharpHeadlights) {
      positive += 0.18;
      evidence.push("model_y_refresh_sharp_headlights");
    }
    if (refreshFascia) {
      positive += 0.16;
      evidence.push("model_y_refresh_fascia");
    }
    if (rearScreen) {
      positive += 0.24;
      evidence.push("model_y_refresh_rear_screen");
    }
    if (refreshDoorPanels) {
      positive += 0.18;
      evidence.push("model_y_refresh_door_panels");
    }
    if (rearVentsOnly) {
      negative += 0.4;
    }
    if (wideHeadlights) {
      negative += 0.28;
    }
    if (preRefreshDoorPanels) {
      negative += 0.28;
    }
  }

  if (entry.modelFamily === "model_y" && entry.generationCode === "model_y_pre_refresh") {
    const wideHeadlights = hasCueMatch(observedFacts, "frontHeadlightShape:wide_soft");
    const preRefreshFascia = hasCueMatch(observedFacts, "frontFasciaContour:pre_refresh_sculpted");
    const rearVentsOnly = hasCueMatch(observedFacts, "rearVentsOnly:true");
    const preRefreshDoorPanels = hasCueMatch(observedFacts, "doorPanelGeneration:pre_refresh");
    const sharpHeadlights = hasCueMatch(observedFacts, "frontHeadlightShape:slim_sharp");
    const rearScreen = hasCueMatch(observedFacts, "rearScreenPresent:true");
    const refreshDoorPanels = hasCueMatch(observedFacts, "doorPanelGeneration:refresh");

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
    if (refreshDoorPanels) {
      negative += 0.28;
    }
  }

  if (entry.modelFamily === "model_3" && entry.generationCode === "model_3_highland") {
    const sharpHeadlights = hasCueMatch(observedFacts, "frontHeadlightShape:slim_sharp");
    const highlandDash = hasCueMatch(observedFacts, "dashboardLayout:highland");
    const highlandConsole = hasCueMatch(observedFacts, "consoleGeneration:highland");
    const wideHeadlights = hasCueMatch(observedFacts, "frontHeadlightShape:wide_soft");
    const preDash = hasCueMatch(observedFacts, "dashboardLayout:pre_highland");
    const preConsole = hasCueMatch(observedFacts, "consoleGeneration:pre_highland");
    if (sharpHeadlights && (highlandDash || highlandConsole)) {
      positive += 0.55;
      evidence.push("model_3_highland_combo");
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
  }

  if (entry.modelFamily === "model_3" && entry.generationCode === "model_3_pre_highland") {
    const wideHeadlights = hasCueMatch(observedFacts, "frontHeadlightShape:wide_soft");
    const preDash = hasCueMatch(observedFacts, "dashboardLayout:pre_highland");
    const preConsole = hasCueMatch(observedFacts, "consoleGeneration:pre_highland");
    const sharpHeadlights = hasCueMatch(observedFacts, "frontHeadlightShape:slim_sharp");
    const highlandDash = hasCueMatch(observedFacts, "dashboardLayout:highland");
    const highlandConsole = hasCueMatch(observedFacts, "consoleGeneration:highland");
    if (wideHeadlights && (preDash || preConsole)) {
      positive += 0.45;
      evidence.push("model_3_pre_highland_combo");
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
  }

  return { positive, negative, evidence };
}

function canVisuallyResolveExactYear(entry: CueLibraryEntry) {
  const [startYear, endYear] = entry.yearRange;
  if (startYear === endYear) return true;

  // For now, treat multi-year generations as visually ambiguous unless we later
  // add year-specific cues that can truly separate them.
  return false;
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

  const rawScore = positiveScore - negativeScore;
  const normalizedScore = Math.max(0, Math.min(0.99, 0.45 + rawScore / 4));

  return {
    brand: entry.brand,
    modelFamily: entry.modelFamily,
    generationCode: entry.generationCode,
    exactYear:
      yearHint && yearHint >= entry.yearRange[0] && yearHint <= entry.yearRange[1] ? yearHint : null,
    yearRange: entry.yearRange,
    trim: entry.trim,
    score: normalizedScore,
    positiveEvidence,
    negativeEvidence,
  };
}

export function scoreTeslaIdentityFromObservedFacts(options: {
  observedFacts: ObservedFacts | null | undefined;
  modelHint?: VehicleModel | null;
  yearHint?: number | null;
}) {
  const modelHint = normalizeTeslaModel(options.modelHint ?? null);
  const candidates = TESLA_CUE_LIBRARY
    .filter((entry) => modelHint === "unknown" || entry.modelFamily === modelHint)
    .map((entry) =>
      buildCandidateFromEntry(entry, options.observedFacts, modelHint, options.yearHint ?? null)
    )
    .sort((a, b) => b.score - a.score);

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
  const exactYearAllowed = topEntry ? canVisuallyResolveExactYear(topEntry) : false;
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
    yearRange: top.yearRange,
    trimCandidates: top.trim ? [top.trim] : [],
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
      hints.push("Increase the weight of Model Y frontHeadlights and frontFascia cues when refresh vs pre-refresh is ambiguous.");
    }
    if (feedbackCodes.some((code) => /rearCabin_mismatch|rear_cabin_conflict/.test(code))) {
      hints.push("Strengthen Model Y rearCabin and doorPanels cues to separate refresh rear screen from pre-refresh vents.");
    }
  }

  if (modelFamily === "model_3" && feedbackCodes.some((code) => /generation_mismatch|dashboard_mismatch/.test(code))) {
    hints.push("Strengthen Model 3 dashboard and console cues to separate Highland from pre-Highland sessions.");
  }

  if (feedbackCodes.some((code) => /wheels_mismatch|tires_mismatch/.test(code))) {
    hints.push("Expand wheel and tire cue coverage for this Tesla family so wheel-specific identity is preserved more reliably.");
  }

  if (feedbackCodes.some((code) => /mirrorCaps_mismatch|windowTrim_mismatch/.test(code))) {
    hints.push("Promote mirrorCaps and windowTrim cues to higher-priority optional cues for this family.");
  }

  return hints.slice(0, 6);
}
