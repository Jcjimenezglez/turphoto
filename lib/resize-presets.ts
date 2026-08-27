export type ResizePresetId = "original" | "turo" | "marketplace" | "square" | "instagram";

export type ResizePreset = {
  id: ResizePresetId;
  label: string;
  description: string;
  width: number | null;
  height: number | null;
  fit: "cover" | "contain" | "inside";
};

export const RESIZE_PRESETS: ResizePreset[] = [
  {
    id: "original",
    label: "Original size",
    description: "Keep the enhanced resolution.",
    width: null,
    height: null,
    fit: "inside",
  },
  {
    id: "turo",
    label: "Turo (5000×3354)",
    description: "Cover-crop to 5000×3354 listing hero size.",
    width: 5000,
    height: 3354,
    fit: "cover",
  },
  {
    id: "marketplace",
    label: "Marketplace (1600×1200)",
    description: "Common classified listing size.",
    width: 1600,
    height: 1200,
    fit: "cover",
  },
  {
    id: "square",
    label: "Square (1080×1080)",
    description: "Social feed square crop.",
    width: 1080,
    height: 1080,
    fit: "cover",
  },
  {
    id: "instagram",
    label: "Portrait (1080×1350)",
    description: "Instagram portrait crop.",
    width: 1080,
    height: 1350,
    fit: "cover",
  },
];

export function getResizePreset(id: ResizePresetId | string | null | undefined) {
  return RESIZE_PRESETS.find((preset) => preset.id === id) ?? RESIZE_PRESETS[0]!;
}

/** Home start tiles — listing canvas sizes, not car-angle presets. */
export const HOME_CANVAS_PRESET_IDS = ["turo", "marketplace", "square", "instagram"] as const;

export type HomeCanvasPresetId = (typeof HOME_CANVAS_PRESET_IDS)[number];

export const PRIMARY_HOME_CANVAS_PRESET_IDS: HomeCanvasPresetId[] = ["turo", "marketplace"];

export function isHomeCanvasPresetId(id: string | null | undefined): id is HomeCanvasPresetId {
  return HOME_CANVAS_PRESET_IDS.some((presetId) => presetId === id);
}

export function parseHomeCanvasPresetId(value: string | null | undefined): HomeCanvasPresetId | null {
  if (!value) return null;
  const normalized = value.trim().toLowerCase();
  return isHomeCanvasPresetId(normalized) ? normalized : null;
}

export function getHomeCanvasPresets() {
  return HOME_CANVAS_PRESET_IDS.map((id) => getResizePreset(id));
}

export function getHomeCanvasTileLabel(preset: ResizePreset) {
  if (preset.id === "turo") return "Turo";
  if (preset.id === "marketplace") return "Marketplace";
  if (preset.id === "square") return "Square";
  if (preset.id === "instagram") return "Instagram";
  return preset.label;
}

export function formatResizePresetDimensions(preset: ResizePreset) {
  if (!preset.width || !preset.height) return null;
  return `${preset.width}×${preset.height}`;
}
