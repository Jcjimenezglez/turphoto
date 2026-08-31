import { KEEP_BACKGROUND_ID } from "@/lib/create-options";

export const STUDIO_LOCATION_ID = "studio";
export const STUDIO_BLACK_LOCATION_ID = "studio_black";
export const TRANSPARENT_BACKGROUND_ID = "transparent";
export const COLOR_BACKGROUND_PREFIX = "color:";

/** Solid studio colors shown in the Background picker and /studio starters. */
export const STUDIO_COLOR_SWATCHES = [
  { hex: "#FFFFFF", label: "White" },
  { hex: "#F5F5F5", label: "Light gray" },
  { hex: "#E5E5E5", label: "Gray" },
  { hex: "#1A1A1A", label: "Near black" },
  { hex: "#0B1F3A", label: "Navy" },
  { hex: "#1F4E3D", label: "Forest" },
  { hex: "#6B2D5C", label: "Plum" },
  { hex: "#C4A574", label: "Sand" },
] as const;

/** Color chips in the Studio picker (white/black use dedicated studio locations). */
export const STUDIO_PICKER_COLOR_SWATCHES = STUDIO_COLOR_SWATCHES.filter(
  (swatch) => swatch.hex !== "#FFFFFF" && swatch.hex !== "#1A1A1A"
);

export type BackgroundCategory = "keep" | "studio" | "locations";

export function isColorBackgroundId(id: string | null | undefined): id is `color:${string}` {
  return typeof id === "string" && id.startsWith(COLOR_BACKGROUND_PREFIX);
}

export function parseColorBackgroundHex(id: string | null | undefined): string | null {
  if (!isColorBackgroundId(id)) return null;
  const hex = id.slice(COLOR_BACKGROUND_PREFIX.length).trim();
  return /^#[0-9A-Fa-f]{6}$/.test(hex) ? hex.toUpperCase() : null;
}

export function getStudioColorLabel(id: string | null | undefined): string | null {
  const hex = parseColorBackgroundHex(id);
  if (!hex) return null;
  return STUDIO_COLOR_SWATCHES.find((swatch) => swatch.hex.toUpperCase() === hex)?.label ?? null;
}

export function buildColorBackgroundId(hex: string): string {
  const normalized = hex.startsWith("#") ? hex.toUpperCase() : `#${hex.toUpperCase()}`;
  return `${COLOR_BACKGROUND_PREFIX}${normalized}`;
}

export function isStudioBackgroundId(id: string | null | undefined): boolean {
  return id === STUDIO_LOCATION_ID || id === STUDIO_BLACK_LOCATION_ID;
}

export function isTransparentBackgroundId(id: string | null | undefined): boolean {
  return id === TRANSPARENT_BACKGROUND_ID;
}

export function resolveBackgroundCategory(selected: string | null | undefined): BackgroundCategory {
  if (!selected) return "locations";
  if (selected === KEEP_BACKGROUND_ID || isTransparentBackgroundId(selected)) return "keep";
  if (isStudioBackgroundId(selected) || isColorBackgroundId(selected)) return "studio";
  return "locations";
}

export function getColorBackgroundPrompt(hex: string): string {
  return `Professional seamless solid ${hex} studio background, clean automotive product shot, even lighting, no gradients except subtle floor contact shadow.`;
}

export function getStudioBlackPrompt(): string {
  return "Professional studio pure black seamless background, premium high-contrast automotive product shot, soft rim light, natural ground contact shadow.";
}

/** Lighting applies to generative edits. Transparent PNG is cutout-only (no relight). */
export function backgroundRequiresLighting(background: string | null | undefined): boolean {
  if (!background) return false;
  if (isTransparentBackgroundId(background)) return false;
  return true;
}

export function isEditSelectionComplete(
  background: string | null | undefined,
  lighting: string | null | undefined
): boolean {
  if (!background) return false;
  if (!backgroundRequiresLighting(background)) return true;
  return Boolean(lighting);
}

export function getEditSelectionIncompleteReason(
  background: string | null | undefined,
  lighting: string | null | undefined
): string | null {
  if (!background) return "Pick a background to continue";
  if (backgroundRequiresLighting(background) && !lighting) return "Pick lighting to continue";
  return null;
}
