export type TeslaPaintFinish = "solid" | "metallic" | "tricoat_metallic";

export type TeslaPaintFamily =
  | "red"
  | "white"
  | "blue"
  | "brown"
  | "black"
  | "gray"
  | "green"
  | "silver";

export type TeslaPaintCodeEntry = {
  paintCode: string;
  displayName: string;
  finish: TeslaPaintFinish;
  family: TeslaPaintFamily;
  referenceHex: string;
  aliases: string[];
  supportedModels?: string[];
  exactShadeSensitive: boolean;
  darkTone: boolean;
};

export type TeslaPaintMatch = {
  paintCode: string;
  displayName: string;
  finish: TeslaPaintFinish;
  family: TeslaPaintFamily;
  referenceHex: string;
  exactShadeSensitive: boolean;
  darkTone: boolean;
  confidence: number;
  matchSource: "paint_code" | "alias" | "hex" | "alias_and_hex";
  matchedAlias: string | null;
};

const GENERIC_ALIASES = new Set([
  "red",
  "white",
  "blue",
  "brown",
  "black",
  "gray",
  "grey",
  "green",
  "silver",
]);

export const TESLA_PAINT_CODES: readonly TeslaPaintCodeEntry[] = [
  {
    paintCode: "PN01",
    displayName: "Stealth Gray",
    finish: "metallic",
    family: "gray",
    referenceHex: "#5F6368",
    aliases: ["stealth gray", "stealth grey", "dark gray", "dark grey", "charcoal gray", "charcoal grey"],
    supportedModels: ["model_s", "model_3", "model_x", "model_y"],
    exactShadeSensitive: true,
    darkTone: true,
  },
  {
    paintCode: "PMNG",
    displayName: "Midnight Silver Metallic",
    finish: "metallic",
    family: "gray",
    referenceHex: "#6A6C70",
    aliases: ["midnight silver metallic", "midnight silver", "steel gray", "steel grey", "gray metallic"],
    supportedModels: ["model_s", "model_x"],
    exactShadeSensitive: true,
    darkTone: true,
  },
  {
    paintCode: "PMTG",
    displayName: "Gray",
    finish: "metallic",
    family: "gray",
    referenceHex: "#7A7C80",
    aliases: ["gray", "grey"],
    supportedModels: ["model_s"],
    exactShadeSensitive: true,
    darkTone: false,
  },
  {
    paintCode: "PMSS",
    displayName: "Silver",
    finish: "metallic",
    family: "silver",
    referenceHex: "#B4B5B8",
    aliases: ["silver", "metallic silver"],
    supportedModels: ["model_s", "model_x"],
    exactShadeSensitive: true,
    darkTone: false,
  },
  {
    paintCode: "PN02",
    displayName: "Lunar Silver",
    finish: "metallic",
    family: "silver",
    referenceHex: "#B3B1AC",
    aliases: ["lunar silver", "warm silver"],
    supportedModels: ["model_s", "model_x"],
    exactShadeSensitive: true,
    darkTone: false,
  },
  {
    paintCode: "PPSW",
    displayName: "Pearl White Multi-Coat",
    finish: "tricoat_metallic",
    family: "white",
    referenceHex: "#ECECEE",
    aliases: ["pearl white multi-coat", "pearl white multicoat", "pearl white", "multi-coat white", "multicoat white"],
    supportedModels: ["model_s", "model_3", "model_x", "model_y"],
    exactShadeSensitive: true,
    darkTone: false,
  },
  {
    paintCode: "PBCW",
    displayName: "Base White",
    finish: "solid",
    family: "white",
    referenceHex: "#F4F4F1",
    aliases: ["base white", "solid white", "white"],
    supportedModels: ["model_s", "model_x"],
    exactShadeSensitive: false,
    darkTone: false,
  },
  {
    paintCode: "PBSB",
    displayName: "Solid Black",
    finish: "solid",
    family: "black",
    referenceHex: "#141518",
    aliases: ["solid black", "base black", "black"],
    supportedModels: ["model_s", "model_3", "model_x"],
    exactShadeSensitive: false,
    darkTone: true,
  },
  {
    paintCode: "PX02",
    displayName: "Diamond Black",
    finish: "metallic",
    family: "black",
    referenceHex: "#24272B",
    aliases: ["diamond black", "metallic black"],
    supportedModels: ["model_s", "model_3", "model_x", "model_y"],
    exactShadeSensitive: true,
    darkTone: true,
  },
  {
    paintCode: "PMBL",
    displayName: "Obsidian Black",
    finish: "metallic",
    family: "black",
    referenceHex: "#1C1D20",
    aliases: ["obsidian black"],
    supportedModels: ["model_s", "model_x"],
    exactShadeSensitive: true,
    darkTone: true,
  },
  {
    paintCode: "PPSB",
    displayName: "Deep Blue Metallic",
    finish: "metallic",
    family: "blue",
    referenceHex: "#1D3E67",
    aliases: ["deep blue metallic", "deep blue", "ocean blue", "blue metallic", "blue"],
    supportedModels: ["model_s", "model_3", "model_x"],
    exactShadeSensitive: true,
    darkTone: true,
  },
  {
    paintCode: "PMMB",
    displayName: "Blue",
    finish: "metallic",
    family: "blue",
    referenceHex: "#3E5B78",
    aliases: ["blue 2012 2015", "legacy blue"],
    supportedModels: ["model_s"],
    exactShadeSensitive: true,
    darkTone: false,
  },
  {
    paintCode: "PR01",
    displayName: "Ultra Red",
    finish: "tricoat_metallic",
    family: "red",
    referenceHex: "#A61E23",
    aliases: ["ultra red"],
    supportedModels: ["model_s", "model_3", "model_x", "model_y"],
    exactShadeSensitive: true,
    darkTone: false,
  },
  {
    paintCode: "PPMR",
    displayName: "Red Multicoat",
    finish: "tricoat_metallic",
    family: "red",
    referenceHex: "#A31F25",
    aliases: ["red multicoat", "red multi-coat", "base red"],
    supportedModels: ["model_s", "model_x"],
    exactShadeSensitive: true,
    darkTone: false,
  },
  {
    paintCode: "PPSR",
    displayName: "Signature Red",
    finish: "tricoat_metallic",
    family: "red",
    referenceHex: "#8F2329",
    aliases: ["signature red"],
    supportedModels: ["model_s", "model_x"],
    exactShadeSensitive: true,
    darkTone: false,
  },
  {
    paintCode: "PMAB",
    displayName: "Brown",
    finish: "metallic",
    family: "brown",
    referenceHex: "#5C493B",
    aliases: ["brown", "metallic brown"],
    supportedModels: ["model_s"],
    exactShadeSensitive: true,
    darkTone: true,
  },
  {
    paintCode: "PMSG",
    displayName: "Green",
    finish: "metallic",
    family: "green",
    referenceHex: "#5B6758",
    aliases: ["green", "metallic green"],
    supportedModels: ["model_s"],
    exactShadeSensitive: true,
    darkTone: false,
  },
  {
    paintCode: "PB00",
    displayName: "Frost Blue Metallic",
    finish: "metallic",
    family: "blue",
    referenceHex: "#86AABD",
    aliases: ["frost blue metallic", "frost blue"],
    supportedModels: ["model_s", "model_x"],
    exactShadeSensitive: true,
    darkTone: false,
  },
  {
    paintCode: "PPTI",
    displayName: "Titanium Silver",
    finish: "metallic",
    family: "silver",
    referenceHex: "#A1A09A",
    aliases: ["titanium silver"],
    supportedModels: ["model_s", "model_x"],
    exactShadeSensitive: true,
    darkTone: false,
  },
  {
    paintCode: "PN00",
    displayName: "Quicksilver",
    finish: "tricoat_metallic",
    family: "silver",
    referenceHex: "#B2B3B7",
    aliases: ["quicksilver", "quick silver"],
    supportedModels: ["model_3", "model_y"],
    exactShadeSensitive: true,
    darkTone: false,
  },
  {
    paintCode: "PB01",
    displayName: "Glacier Blue",
    finish: "metallic",
    family: "blue",
    referenceHex: "#89A9BF",
    aliases: ["glacier blue"],
    supportedModels: ["model_y"],
    exactShadeSensitive: true,
    darkTone: false,
  },
  {
    paintCode: "PB02",
    displayName: "Marine Blue",
    finish: "metallic",
    family: "blue",
    referenceHex: "#31557D",
    aliases: ["marine blue"],
    supportedModels: ["model_y"],
    exactShadeSensitive: true,
    darkTone: true,
  },
  {
    paintCode: "NUE-286E",
    displayName: "Shield Black",
    finish: "solid",
    family: "black",
    referenceHex: "#1A1A1C",
    aliases: ["shield black"],
    supportedModels: ["cybertruck"],
    exactShadeSensitive: false,
    darkTone: true,
  },
] as const;

function normalizeText(value: string | null | undefined) {
  return value?.trim().toLowerCase().replace(/[_-]+/g, " ").replace(/\s+/g, " ") ?? "";
}

function normalizePaintCode(value: string | null | undefined) {
  return value?.trim().toUpperCase().replace(/[^A-Z0-9]/g, "") ?? "";
}

const KNOWN_PAINT_CODE_NORMALIZED = new Set(TESLA_PAINT_CODES.map((entry) => normalizePaintCode(entry.paintCode)));

function normalizeHex(value: string | null | undefined) {
  if (!value) return null;
  const trimmed = value.trim().toUpperCase();
  const expanded = trimmed.startsWith("#") ? trimmed.slice(1) : trimmed;
  if (!/^[0-9A-F]{6}$/.test(expanded)) return null;
  return `#${expanded}`;
}

function parseHex(value: string | null | undefined) {
  const normalized = normalizeHex(value);
  if (!normalized) return null;
  return {
    r: Number.parseInt(normalized.slice(1, 3), 16),
    g: Number.parseInt(normalized.slice(3, 5), 16),
    b: Number.parseInt(normalized.slice(5, 7), 16),
  };
}

function hexDistance(a: string | null | undefined, b: string | null | undefined) {
  const left = parseHex(a);
  const right = parseHex(b);
  if (!left || !right) return null;
  return Math.sqrt(
    (left.r - right.r) ** 2 +
      (left.g - right.g) ** 2 +
      (left.b - right.b) ** 2
  );
}

function extractCandidatePaintCodes(value: string | null | undefined) {
  return Array.from(
    new Set(
      (value?.toUpperCase().match(/\b[A-Z0-9-]{4,10}\b/g) ?? [])
        .map((token) => token.trim())
        .filter((token) => KNOWN_PAINT_CODE_NORMALIZED.has(normalizePaintCode(token)))
    )
  );
}

function getFamilyHints(normalizedColor: string) {
  const hints = new Set<TeslaPaintFamily>();
  if (/gray|grey|charcoal|graphite|gunmetal/.test(normalizedColor)) hints.add("gray");
  if (/silver/.test(normalizedColor)) hints.add("silver");
  if (/black/.test(normalizedColor)) hints.add("black");
  if (/white|pearl/.test(normalizedColor)) hints.add("white");
  if (/red|burgundy|crimson/.test(normalizedColor)) hints.add("red");
  if (/blue|navy/.test(normalizedColor)) hints.add("blue");
  if (/green|olive/.test(normalizedColor)) hints.add("green");
  if (/brown|bronze|copper|champagne|tan/.test(normalizedColor)) hints.add("brown");
  return hints;
}

function getAliasScore(entry: TeslaPaintCodeEntry, normalizedColor: string) {
  let bestScore = 0;
  let bestAlias: string | null = null;
  for (const alias of entry.aliases) {
    const normalizedAlias = normalizeText(alias);
    if (!normalizedAlias) continue;
    const exact = normalizedColor === normalizedAlias;
    const contains = normalizedColor.includes(normalizedAlias);
    if (!exact && !contains) continue;
    const genericPenalty = GENERIC_ALIASES.has(normalizedAlias) ? 0.24 : 0;
    const baseScore = exact ? 0.92 : 0.72;
    const score = Math.max(0, baseScore - genericPenalty);
    if (score > bestScore) {
      bestScore = score;
      bestAlias = alias;
    }
  }
  return { score: bestScore, alias: bestAlias };
}

function toMatch(
  entry: TeslaPaintCodeEntry,
  confidence: number,
  matchSource: TeslaPaintMatch["matchSource"],
  matchedAlias: string | null
): TeslaPaintMatch {
  return {
    paintCode: entry.paintCode,
    displayName: entry.displayName,
    finish: entry.finish,
    family: entry.family,
    referenceHex: entry.referenceHex,
    exactShadeSensitive: entry.exactShadeSensitive,
    darkTone: entry.darkTone,
    confidence: Math.min(0.99, Math.max(0, confidence)),
    matchSource,
    matchedAlias,
  };
}

function chooseBestHexMatch(entries: readonly TeslaPaintCodeEntry[], paintReferenceHex: string | null) {
  if (!paintReferenceHex) return null;
  let bestEntry: TeslaPaintCodeEntry | null = null;
  let bestDistance = Number.POSITIVE_INFINITY;
  for (const entry of entries) {
    const distance = hexDistance(paintReferenceHex, entry.referenceHex);
    if (distance === null) continue;
    if (distance < bestDistance) {
      bestDistance = distance;
      bestEntry = entry;
    }
  }
  if (!bestEntry || !Number.isFinite(bestDistance)) return null;
  const confidence = Math.max(0.4, 1 - bestDistance / 170);
  return { entry: bestEntry, confidence };
}

function normalizeModel(value: string | null | undefined) {
  return value?.trim().toLowerCase().replace(/\s+/g, "_") ?? "unknown";
}

function getCandidatePaintPool(model: string | null | undefined) {
  const normalizedModel = normalizeModel(model);
  const modelSpecific = TESLA_PAINT_CODES.filter(
    (entry) => !entry.supportedModels || entry.supportedModels.includes(normalizedModel)
  );
  return modelSpecific.length > 0 ? modelSpecific : TESLA_PAINT_CODES;
}

export function formatTeslaPaintLabel(
  paint: Pick<TeslaPaintMatch, "displayName" | "paintCode"> | null | undefined,
  options?: { includeCode?: boolean }
) {
  if (!paint) return null;
  return options?.includeCode === false
    ? paint.displayName
    : `${paint.displayName} (${paint.paintCode})`;
}

export function resolveTeslaPaint(options: {
  colorText?: string | null;
  paintCodeText?: string | null;
  paintReferenceHex?: string | null;
  yearGuess?: number | null;
  model?: string | null;
}) {
  const candidatePool = getCandidatePaintPool(options.model);
  const normalizedColor = normalizeText(options.colorText);
  const paintReferenceHex = normalizeHex(options.paintReferenceHex);
  const explicitCodes = [
    ...extractCandidatePaintCodes(options.paintCodeText),
    ...extractCandidatePaintCodes(options.colorText),
  ];

  for (const code of explicitCodes) {
    const entry = candidatePool.find((candidate) => normalizePaintCode(candidate.paintCode) === normalizePaintCode(code));
    if (entry) return toMatch(entry, 0.99, "paint_code", code);
  }

  const familyHints = getFamilyHints(normalizedColor);
  const aliasCandidates = candidatePool.map((entry) => {
    const aliasMatch = getAliasScore(entry, normalizedColor);
    const hexDelta = paintReferenceHex ? hexDistance(paintReferenceHex, entry.referenceHex) : null;
    const hexConfidence = hexDelta === null ? 0 : Math.max(0.3, 1 - hexDelta / 170);
    const confidence =
      aliasMatch.score > 0
        ? aliasMatch.score * 0.68 + hexConfidence * 0.32
        : 0;
    return {
      entry,
      alias: aliasMatch.alias,
      aliasScore: aliasMatch.score,
      confidence,
      familyHintMatch: familyHints.size === 0 || familyHints.has(entry.family),
    };
  })
    .filter((candidate) => candidate.aliasScore > 0)
    .sort((left, right) => right.confidence - left.confidence);

  const bestAliasCandidate = aliasCandidates[0] ?? null;
  if (bestAliasCandidate && bestAliasCandidate.confidence >= 0.55) {
    return toMatch(
      bestAliasCandidate.entry,
      bestAliasCandidate.confidence,
      paintReferenceHex ? "alias_and_hex" : "alias",
      bestAliasCandidate.alias
    );
  }

  if (!paintReferenceHex) return null;

  const hexPool =
    familyHints.size > 0
      ? candidatePool.filter((entry) => familyHints.has(entry.family))
      : candidatePool;
  const bestHex = chooseBestHexMatch(hexPool, paintReferenceHex);
  if (!bestHex) return null;

  let confidence = bestHex.confidence;
  if (familyHints.has(bestHex.entry.family)) confidence += 0.08;
  if (bestHex.entry.family === "gray" && options.yearGuess && options.yearGuess >= 2023) confidence += 0.04;
  if (confidence < 0.52) return null;
  return toMatch(bestHex.entry, confidence, "hex", null);
}

export function getTeslaPaintRiskFlags(paint: TeslaPaintMatch | null | undefined) {
  if (!paint) return [];
  const flags = ["tesla_paint_locked", `tesla_paint_code_${paint.paintCode.toLowerCase()}`];
  if (paint.exactShadeSensitive) flags.push("color_sensitive", "preserve_exact_shade");
  if (paint.family === "gray") flags.push("tesla_gray_family");
  if (paint.family === "gray" && paint.darkTone) flags.push("tesla_dark_gray_sensitive");
  if (paint.darkTone) flags.push("tesla_dark_tone");
  return flags;
}
