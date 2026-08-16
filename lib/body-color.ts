function clamp01(value: number) {
  return Math.max(0, Math.min(1, value));
}

export function hexToRgb(hex: string | null | undefined): { r: number; g: number; b: number } | null {
  const normalized = hex?.trim().replace(/^#/, "").toUpperCase();
  if (!normalized || !/^[0-9A-F]{6}$/.test(normalized)) return null;
  return {
    r: Number.parseInt(normalized.slice(0, 2), 16),
    g: Number.parseInt(normalized.slice(2, 4), 16),
    b: Number.parseInt(normalized.slice(4, 6), 16),
  };
}

export function rgbToHslChannels(r: number, g: number, b: number) {
  const red = r / 255;
  const green = g / 255;
  const blue = b / 255;
  const max = Math.max(red, green, blue);
  const min = Math.min(red, green, blue);
  const lightness = (max + min) / 2;
  if (max === min) return { saturation: 0, lightness };
  const delta = max - min;
  const saturation = lightness > 0.5 ? delta / (2 - max - min) : delta / (max + min);
  return { saturation: clamp01(saturation), lightness: clamp01(lightness) };
}

function normalizeColorToken(value: string | null | undefined) {
  return value?.trim().toLowerCase() ?? "";
}

const SILVER_LIKE = /\b(silver|grey|gray|gunmetal|steel|graphite|charcoal)\b/;
const WHITE_LIKE = /\b(white|pearl white|pearl|ivory|cream)\b/;
const BLACK_LIKE = /\b(black|obsidian|midnight)\b/;

/**
 * Vision often calls pearl-white / multi-coat white "silver" because of sky
 * reflections. Use a sampled body hex to correct the UI label.
 */
export function refineDetectedBodyColor(
  detectedColor: string | null | undefined,
  paintReferenceHex: string | null | undefined
): string | null {
  const detected = normalizeColorToken(detectedColor);
  const rgb = hexToRgb(paintReferenceHex);
  if (!rgb) return detectedColor?.trim() || null;

  const { saturation, lightness } = rgbToHslChannels(rgb.r, rgb.g, rgb.b);

  if (lightness >= 0.76 && saturation <= 0.36) {
    if (!detected || SILVER_LIKE.test(detected) || WHITE_LIKE.test(detected)) {
      return "pearl white";
    }
  }

  if (lightness >= 0.45 && lightness < 0.72 && saturation <= 0.16) {
    if (WHITE_LIKE.test(detected)) return "silver";
  }

  if (lightness <= 0.18 && saturation <= 0.2) {
    if (!detected || SILVER_LIKE.test(detected) || BLACK_LIKE.test(detected)) {
      return "black";
    }
  }

  return detectedColor?.trim() || null;
}
