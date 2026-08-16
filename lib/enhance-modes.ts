import type { LocationSelectionMeta } from "@/lib/location-catalog";

// Keep literal IDs here — do not import from create-options.
// create-options → turo-enhance → enhance-modes would form a TDZ cycle at build time.
const KEEP_SAME_BACKGROUND = "keep_same";
const KEEP_SAME_LIGHTING = "keep_same";

export type EnhanceModeId = "photo-enhancer" | "image-brightener" | "car-photo-beautifier";

/** Default polish when Background is Keep same (Enhance picker hidden in UI). */
export const DEFAULT_ENHANCE_MODE: EnhanceModeId = "photo-enhancer";

export type EnhanceModeDefinition = {
  id: EnhanceModeId;
  label: string;
  description: string;
  background: string;
  lighting: string;
  enabled: boolean;
};

export const ENHANCE_MODES: EnhanceModeDefinition[] = [
  {
    id: "photo-enhancer",
    label: "Photo enhancer",
    description: "Fix flat light and dull contrast in place.",
    background: KEEP_SAME_BACKGROUND,
    lighting: KEEP_SAME_LIGHTING,
    enabled: true,
  },
  {
    id: "image-brightener",
    label: "Image brightener",
    description: "Lift dark driveway and garage shots.",
    background: KEEP_SAME_BACKGROUND,
    lighting: KEEP_SAME_LIGHTING,
    enabled: true,
  },
  {
    id: "car-photo-beautifier",
    label: "Car photo beautifier",
    description: "Polish scene, light, and clarity in one pass.",
    background: KEEP_SAME_BACKGROUND,
    lighting: KEEP_SAME_LIGHTING,
    enabled: true,
  },
];

const CLEANUP_INSTRUCTION =
  " Cleanup: remove dirt, dust, water spots, fingerprints, hanging air fresheners, and the photographer or bystanders—including their reflections in glass, windshields, and side mirrors. Do not change the car, body color, or license plates.";

export function getEnhanceModePromptInstruction(
  id: EnhanceModeId | null | undefined
): string {
  switch (id) {
    case "photo-enhancer":
      return ` Secondary polish: improve clarity, local contrast, and thumbnail punch without changing the scene or inventing new lighting direction.${CLEANUP_INSTRUCTION}`;
    case "image-brightener":
      return ` Secondary polish: lift underexposed areas and open dark shadows so the car reads clearly, without blowing highlights or changing the background.${CLEANUP_INSTRUCTION}`;
    case "car-photo-beautifier":
      return ` Secondary polish: clean presentation—subtle clarity, even exposure, and listing-ready finish while preserving the exact car and scene.${CLEANUP_INSTRUCTION}`;
    default:
      return "";
  }
}

export function getEnhanceMode(id: EnhanceModeId | null | undefined) {
  if (!id) return null;
  return ENHANCE_MODES.find((mode) => mode.id === id) ?? null;
}

export function resolveEnhanceModeFromSelection(
  background: string | null | undefined,
  lighting: string | null | undefined
): EnhanceModeId | null {
  if (background !== KEEP_SAME_BACKGROUND || !lighting) return null;
  const match = ENHANCE_MODES.find(
    (mode) => mode.enabled && mode.background === background && mode.lighting === lighting
  );
  return match?.id ?? null;
}

export function buildEnhanceKeepSameMeta(): LocationSelectionMeta {
  return {
    countrySlug: null,
    citySlug: null,
    groupSlug: null,
    tagSlugs: [],
    query: null,
    sort: null,
    usedSearch: false,
    usedFilters: false,
    usedSort: false,
    selectionSource: "manual",
  };
}
