import type { VehicleModel } from "@/lib/photo-analysis";

export type TeslaTrimId =
  | "model_3_base"
  | "model_3_premium"
  | "model_3_performance"
  | "model_y_base"
  | "model_y_premium"
  | "model_y_performance"
  | "model_s_base"
  | "model_s_plaid"
  | "model_x_base"
  | "model_x_plaid"
  | "cybertruck_dual_motor"
  | "cybertruck_premium"
  | "cybertruck_cyberbeast";

export type TeslaTrimReferenceEntry = {
  trimId: TeslaTrimId;
  modelFamily: VehicleModel;
  generationCode: string;
  displayLabel: string;
  shortTrimLabel: string;
  comparisonLabel: string;
  marketingFolder: string;
  aliases: string[];
  referenceImagePaths: string[];
  promptLock: string;
  qaGuidance: string;
};

const TESLA_TRIM_REFERENCE_LIBRARY: readonly TeslaTrimReferenceEntry[] = [
  {
    trimId: "model_3_base",
    modelFamily: "model_3",
    generationCode: "model_3_highland",
    displayLabel: "Model 3 Base",
    shortTrimLabel: "Base",
    comparisonLabel: "Model 3 Base",
    marketingFolder: "Model 3/Rear-Wheel Drive",
    aliases: ["model 3 base", "rear-wheel drive", "rear wheel drive", "rwd"],
    referenceImagePaths: [
      "Tesla/Model 3/Rear-Wheel Drive/compositor.jpeg",
      "Tesla/Model 3/Rear-Wheel Drive/compositor (1).jpeg",
    ],
    promptLock:
      "Keep the exact Model 3 Base trim identity from the upload. Do not upgrade it into Premium or Performance-specific exterior cues unless they are clearly visible.",
    qaGuidance:
      "If this Model 3 Base gains Premium-only or Performance-only exterior hardware, wheel language, or badges that were not visible in the upload, treat that as trim drift.",
  },
  {
    trimId: "model_3_premium",
    modelFamily: "model_3",
    generationCode: "model_3_highland",
    displayLabel: "Model 3 Premium",
    shortTrimLabel: "Premium",
    comparisonLabel: "Model 3 Premium",
    marketingFolder: "Model 3/Premium Rear-Wheel Drive & All-Wheel Drive",
    aliases: ["model 3 premium", "premium rear-wheel drive", "premium all-wheel drive", "premium awd"],
    referenceImagePaths: [
      "Tesla/Model 3/Premium Rear-Wheel Drive & All-Wheel Drive/compositor.jpeg",
      "Tesla/Model 3/Premium Rear-Wheel Drive & All-Wheel Drive/compositor (1).jpeg",
    ],
    promptLock:
      "Keep the exact Model 3 Premium trim identity from the upload. Do not downgrade it to Base or upgrade it to Performance-specific cues unless the source clearly proves that.",
    qaGuidance:
      "If this Model 3 Premium loses its visible premium trim cues or drifts into Performance-only hardware not present in the upload, treat that as trim drift.",
  },
  {
    trimId: "model_3_performance",
    modelFamily: "model_3",
    generationCode: "model_3_highland",
    displayLabel: "Model 3 Performance",
    shortTrimLabel: "Performance",
    comparisonLabel: "Model 3 Performance",
    marketingFolder: "Model 3/Performance All-Wheel Drive",
    aliases: ["model 3 performance", "performance awd", "performance all-wheel drive"],
    referenceImagePaths: [
      "Tesla/Model 3/Performance All-Wheel Drive/compositor.jpeg",
      "Tesla/Model 3/Performance All-Wheel Drive/compositor (1).jpeg",
    ],
    promptLock:
      "Keep the exact Model 3 Performance trim identity from the upload. Preserve any visible performance-specific exterior cues and do not soften it into Base or Premium trim language.",
    qaGuidance:
      "If this Model 3 Performance loses clearly visible performance-specific cues, or if a non-Performance upload gains them, treat that as trim drift.",
  },
  {
    trimId: "model_y_base",
    modelFamily: "model_y",
    generationCode: "model_y_juniper",
    displayLabel: "Model Y Base RWD",
    shortTrimLabel: "Base RWD",
    comparisonLabel: "Model Y Base RWD",
    marketingFolder: "Model Y/Rear-Wheel Drive & All-Wheel Drive",
    aliases: [
      "model y base",
      "model y base rwd",
      "model y base awd",
      "model y awd",
      "model y all wheel drive",
      "model y all-wheel drive",
      "model y rwd",
      "model y rear wheel drive",
      "model y rear-wheel drive",
      "model y standard range",
      "base rwd",
      "base awd",
      "base all wheel drive",
      "base all-wheel drive",
      "base rear wheel drive",
      "base rear-wheel drive",
      "all wheel drive base",
      "all-wheel drive base",
      "rear wheel drive base",
      "rear-wheel drive base",
      "juniper base rwd",
      "juniper base awd",
      "juniper awd",
      "juniper all wheel drive",
      "juniper all-wheel drive",
      "juniper rear wheel drive",
      "juniper rear-wheel drive",
      "rear-wheel drive",
      "rwd",
      "18 aperture",
      "18 aperture wheels",
      "19 crossflow",
      "19 crossflow wheels",
    ],
    referenceImagePaths: [
      "Tesla/Model Y/Rear-Wheel Drive & All-Wheel Drive/compositor.jpeg",
      "Tesla/Model Y/Rear-Wheel Drive & All-Wheel Drive/compositor (1).jpeg",
    ],
    promptLock:
      "Keep the exact Model Y Base RWD trim identity from the upload. Do not upgrade it into Premium or Performance-specific exterior cues unless the source clearly proves that. Juniper Model Y Base RWD: preserve the refreshed split-lamp front architecture with the slim upper light treatment and the main lamps lower in the fascia. The upper front light treatment can read more segmented, dimmer, or less continuously illuminated than Premium; do not force a fully continuous premium-style upper light bar if the Base RWD upload does not show that behavior. Preserve the exact outer-eye signature from the upload, including the two slim parallel lateral lines / layered light-detail at the outer side of the eye when visible; do not collapse them into one generic blade or a simplified single-line lamp. Preserve the exact Base RWD front fascia volume, hood-to-bumper intersection, center nose shape, bumper crown, and lower intake opening width/height from the upload. The Base RWD Juniper front end should stay clean and debadged on the front hood/nose area; do not add a Tesla logo, emblem, or hood badge if it is not visible in the source. Keep the simpler Base wheel and trim language; do not borrow Premium aero-cover behavior or Performance-specific fascia cues. Do not regress to legacy upper headlamp pods, pre-refresh Model Y front-end shapes, or a generic rounded Tesla nose.",
    qaGuidance:
      "If this Model Y Base RWD gains Premium-only or Performance-only trim cues that were not visible in the upload, especially a premium-style continuous upper light bar, Premium wheel language, a more Premium/Performance-like front bumper, a missing double-line outer-eye signature, or an added front Tesla logo/badge on the clean hood/nose area, treat that as trim drift.",
  },
  {
    trimId: "model_y_premium",
    modelFamily: "model_y",
    generationCode: "model_y_juniper",
    displayLabel: "Model Y Premium",
    shortTrimLabel: "Premium",
    comparisonLabel: "Model Y Premium",
    marketingFolder: "Model Y/Premium Rear-Wheel Drive & All-Wheel Drive",
    aliases: [
      "model y premium",
      "model y premium rwd",
      "model y premium awd",
      "model y premium all wheel drive",
      "model y premium all-wheel drive",
      "premium rwd",
      "premium rear-wheel drive",
      "premium all wheel drive",
      "premium all-wheel drive",
      "premium awd",
      "20 helix",
      "20 helix 2.0",
      "20 helix 2.0 wheels",
      "aero cover",
      "aero covers",
      "black aero covers",
      "aero_disc",
    ],
    referenceImagePaths: [
      "Tesla/Model Y/Premium Rear-Wheel Drive & All-Wheel Drive/compositor.jpeg",
      "Tesla/Model Y/Premium Rear-Wheel Drive & All-Wheel Drive/compositor (1).jpeg",
    ],
    promptLock:
      "Keep the exact Model Y Premium trim identity from the upload. Do not downgrade it to Base or upgrade it to Performance-specific cues unless the source clearly proves that. Juniper Model Y Premium: preserve a continuous upper front light bar / slim upper DRL band when visible, with main projectors lower in the fascia (split-lamp Juniper layout). Do not regress to legacy upper headlamp pods or pre-refresh Model Y headlight shapes.",
    qaGuidance:
      "If this Model Y Premium loses visible premium trim cues or gains Performance-specific cues that were not visible in the upload, treat that as trim drift.",
  },
  {
    trimId: "model_y_performance",
    modelFamily: "model_y",
    generationCode: "model_y_juniper",
    displayLabel: "Model Y Performance",
    shortTrimLabel: "Performance",
    comparisonLabel: "Model Y Performance",
    marketingFolder: "Model Y/Performance All-Wheel Drive",
    aliases: [
      "model y performance",
      "model y performance awd",
      "performance awd",
      "performance all wheel drive",
      "performance all-wheel drive",
      "21 arachnid",
      "21 arachnid 2.0",
      "21 arachnid 2.0 wheels",
    ],
    referenceImagePaths: [
      "Tesla/Model Y/Performance All-Wheel Drive/compositor.jpeg",
      "Tesla/Model Y/Performance All-Wheel Drive/compositor (1).jpeg",
    ],
    promptLock:
      "Keep the exact Model Y Performance trim identity from the upload. Preserve any visible performance-specific exterior cues and do not soften it into Base or Premium trim language. Juniper Model Y Performance: keep Performance-specific front bumper volume, splitter, and fascia surfacing distinct from Premium/Base; still use the Juniper split lower-main-lamp layout—never swap in legacy pods. Do not borrow Premium-only or Base-only front sheet metal when the upload is Performance.",
    qaGuidance:
      "If this Model Y Performance loses clearly visible performance-specific cues, or if a non-Performance upload gains them, treat that as trim drift.",
  },
  {
    trimId: "model_s_base",
    modelFamily: "model_s",
    generationCode: "model_s_refresh",
    displayLabel: "Model S Base",
    shortTrimLabel: "Base",
    comparisonLabel: "Model S Base",
    marketingFolder: "Model S/All-Wheel Drive",
    aliases: ["model s base", "all-wheel drive", "awd"],
    referenceImagePaths: [
      "Tesla/Model S/All-Wheel Drive/compositor.jpeg",
      "Tesla/Model S/All-Wheel Drive/compositor (1).jpeg",
    ],
    promptLock:
      "Keep the exact Model S Base trim identity from the upload. Do not invent Plaid-only aero, badging, or hardware unless they are clearly visible.",
    qaGuidance:
      "If this Model S Base gains Plaid-specific cues that were not visible in the upload, treat that as trim drift.",
  },
  {
    trimId: "model_s_plaid",
    modelFamily: "model_s",
    generationCode: "model_s_refresh",
    displayLabel: "Model S Plaid",
    shortTrimLabel: "Plaid",
    comparisonLabel: "Model S Plaid",
    marketingFolder: "Model S/Plaid",
    aliases: ["model s plaid", "plaid"],
    referenceImagePaths: [
      "Tesla/Model S/Plaid/compositor.jpeg",
      "Tesla/Model S/Plaid/compositor (1).jpeg",
    ],
    promptLock:
      "Keep the exact Model S Plaid trim identity from the upload. Preserve any clearly visible Plaid-specific exterior cues and do not simplify it into the Base trim.",
    qaGuidance:
      "If this Model S Plaid loses clearly visible Plaid cues, or if a non-Plaid Model S gains them, treat that as trim drift.",
  },
  {
    trimId: "model_x_base",
    modelFamily: "model_x",
    generationCode: "model_x_refresh",
    displayLabel: "Model X Base",
    shortTrimLabel: "Base",
    comparisonLabel: "Model X Base",
    marketingFolder: "Model X/All-Wheel Drive",
    aliases: ["model x base", "all-wheel drive", "awd"],
    referenceImagePaths: [
      "Tesla/Model X/All-Wheel Drive/compositor.jpeg",
      "Tesla/Model X/All-Wheel Drive/compositor (1).jpeg",
    ],
    promptLock:
      "Keep the exact Model X Base trim identity from the upload. Do not invent Plaid-only cues unless they are clearly visible in the source.",
    qaGuidance:
      "If this Model X Base gains Plaid-specific cues that were not visible in the upload, treat that as trim drift.",
  },
  {
    trimId: "model_x_plaid",
    modelFamily: "model_x",
    generationCode: "model_x_refresh",
    displayLabel: "Model X Plaid",
    shortTrimLabel: "Plaid",
    comparisonLabel: "Model X Plaid",
    marketingFolder: "Model X/Plaid",
    aliases: ["model x plaid", "plaid"],
    referenceImagePaths: [
      "Tesla/Model X/Plaid/compositor.jpeg",
      "Tesla/Model X/Plaid/compositor (1).jpeg",
    ],
    promptLock:
      "Keep the exact Model X Plaid trim identity from the upload. Preserve any clearly visible Plaid-specific exterior cues and do not simplify it into the Base trim.",
    qaGuidance:
      "If this Model X Plaid loses clearly visible Plaid cues, or if a non-Plaid Model X gains them, treat that as trim drift.",
  },
  {
    trimId: "cybertruck_dual_motor",
    modelFamily: "cybertruck",
    generationCode: "cybertruck_current",
    displayLabel: "Cybertruck Dual Motor",
    shortTrimLabel: "Dual Motor",
    comparisonLabel: "Cybertruck Dual Motor",
    marketingFolder: "Cybertruck/Dual Motor All-Wheel Drive",
    aliases: ["cybertruck dual motor", "dual motor", "dual motor awd", "dual motor all-wheel drive"],
    referenceImagePaths: [
      "Tesla/Cybertruck/Dual Motor All-Wheel Drive/compositor.jpeg",
      "Tesla/Cybertruck/Dual Motor All-Wheel Drive/compositor (1).jpeg",
    ],
    promptLock:
      "Keep the exact Cybertruck Dual Motor trim identity from the upload. Do not upgrade it into Premium or Cyberbeast-specific cues unless the source clearly proves that.",
    qaGuidance:
      "If this Cybertruck Dual Motor gains Premium-only or Cyberbeast-only cues that were not visible in the upload, treat that as trim drift.",
  },
  {
    trimId: "cybertruck_premium",
    modelFamily: "cybertruck",
    generationCode: "cybertruck_current",
    displayLabel: "Cybertruck Premium",
    shortTrimLabel: "Premium",
    comparisonLabel: "Cybertruck Premium",
    marketingFolder: "Cybertruck/Premium All-Wheel Drive",
    aliases: ["cybertruck premium", "premium awd", "premium all-wheel drive"],
    referenceImagePaths: [
      "Tesla/Cybertruck/Premium All-Wheel Drive/compositor.jpeg",
      "Tesla/Cybertruck/Premium All-Wheel Drive/compositor (1).jpeg",
    ],
    promptLock:
      "Keep the exact Cybertruck Premium trim identity from the upload. Do not downgrade it to Dual Motor or upgrade it to Cyberbeast-specific cues unless the source clearly proves that.",
    qaGuidance:
      "If this Cybertruck Premium loses its visible premium trim cues or gains Cyberbeast-specific cues that were not visible in the upload, treat that as trim drift.",
  },
  {
    trimId: "cybertruck_cyberbeast",
    modelFamily: "cybertruck",
    generationCode: "cybertruck_current",
    displayLabel: "Cybertruck Cyberbeast",
    shortTrimLabel: "Cyberbeast",
    comparisonLabel: "Cybertruck Cyberbeast",
    marketingFolder: "Cybertruck/Cyberbeast",
    aliases: ["cybertruck cyberbeast", "cyberbeast"],
    referenceImagePaths: [
      "Tesla/Cybertruck/Cyberbeast/compositor.jpeg",
      "Tesla/Cybertruck/Cyberbeast/compositor (1).jpeg",
    ],
    promptLock:
      "Keep the exact Cybertruck Cyberbeast trim identity from the upload. Preserve any clearly visible Cyberbeast-specific cues and do not soften it into Dual Motor or Premium trim language.",
    qaGuidance:
      "If this Cybertruck Cyberbeast loses clearly visible Cyberbeast cues, or if a non-Cyberbeast Cybertruck gains them, treat that as trim drift.",
  },
] as const;

const TRIM_BY_ID = new Map(TESLA_TRIM_REFERENCE_LIBRARY.map((entry) => [entry.trimId, entry]));

function normalizeText(value: string | null | undefined) {
  return value?.trim().toLowerCase().replace(/[\s-]+/g, " ") ?? "";
}

export function getTeslaTrimReferenceLibrary() {
  return TESLA_TRIM_REFERENCE_LIBRARY;
}

export function getTeslaTrimReferenceEntry(trimId: string | null | undefined) {
  if (!trimId) return null;
  return TRIM_BY_ID.get(trimId as TeslaTrimId) ?? null;
}

export function getTeslaTrimEntriesForGeneration(options: {
  modelFamily?: VehicleModel | null;
  generationCode?: string | null;
}) {
  const modelFamily = options.modelFamily ?? null;
  const generationCode = options.generationCode ?? null;
  return TESLA_TRIM_REFERENCE_LIBRARY.filter(
    (entry) =>
      (!modelFamily || entry.modelFamily === modelFamily) &&
      (!generationCode || entry.generationCode === generationCode)
  );
}

export function formatTeslaTrimDisplayLabel(trimId: string | null | undefined) {
  return getTeslaTrimReferenceEntry(trimId)?.displayLabel ?? null;
}

export function getTeslaTrimPromptLock(trimId: string | null | undefined) {
  return getTeslaTrimReferenceEntry(trimId)?.promptLock ?? "";
}

export function getTeslaTrimQaGuidance(trimId: string | null | undefined) {
  return getTeslaTrimReferenceEntry(trimId)?.qaGuidance ?? "";
}

export function normalizeTeslaTrimId(value: string | null | undefined) {
  const normalized = normalizeText(value);
  if (!normalized) return null;
  const direct = getTeslaTrimReferenceEntry(normalized);
  if (direct) return direct.trimId;
  for (const entry of TESLA_TRIM_REFERENCE_LIBRARY) {
    if (entry.aliases.some((alias) => normalizeText(alias) === normalized)) {
      return entry.trimId;
    }
  }
  return null;
}

export function buildTeslaTrimSignalText(options: {
  wheelSpec?: string | null;
  accessorySummary?: string | null;
  materialProfile?: string | null;
  customFeatureLabels?: string[];
  observedFactValues?: Array<string | null | undefined>;
}) {
  return [
    options.wheelSpec,
    options.accessorySummary,
    options.materialProfile,
    ...(options.customFeatureLabels ?? []),
    ...(options.observedFactValues ?? []),
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();
}

export function scoreTeslaTrimFromSignals(options: {
  trimId: TeslaTrimId;
  signalText: string;
}) {
  const entry = getTeslaTrimReferenceEntry(options.trimId);
  if (!entry) return 0;
  const signalText = normalizeText(options.signalText);
  if (!signalText) return 0;
  let score = 0;
  for (const alias of entry.aliases) {
    const normalizedAlias = normalizeText(alias);
    if (!normalizedAlias) continue;
    if (signalText.includes(normalizedAlias)) {
      score = Math.max(
        score,
        normalizedAlias.includes("plaid") || normalizedAlias.includes("performance") || normalizedAlias.includes("cyberbeast")
          ? 0.94
          : /aero_cover|aero_disc|aero_covers|black_aero_covers/i.test(normalizedAlias)
            ? 0.66
            : /helix|aperture|crossflow|arachnid|nova|photon|warp|velarium|machina|cyber wheels/i.test(
                  normalizedAlias
                )
              ? 0.76
              : 0.82
      );
    }
  }
  return score;
}
