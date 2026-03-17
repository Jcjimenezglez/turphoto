import sharp from "sharp";

async function fetchImageBuffer(imageUrl: string) {
  const res = await fetch(imageUrl, {
    headers: { "User-Agent": "Shoturo/1.0" },
    signal: AbortSignal.timeout(15000),
  });
  if (!res.ok) throw new Error(`Could not fetch image: ${res.status}`);
  return Buffer.from(await res.arrayBuffer());
}

export async function imageUrlToJpegDataUrl(imageUrl: string): Promise<string> {
  const buffer = await fetchImageBuffer(imageUrl);
  const jpeg = await sharp(buffer)
    .rotate()
    .jpeg({ quality: 90 })
    .toBuffer();
  return `data:image/jpeg;base64,${jpeg.toString("base64")}`;
}

function rgbToHsl(r: number, g: number, b: number) {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const lightness = (max + min) / 2;
  if (max === min) {
    return { saturation: 0, lightness };
  }
  const delta = max - min;
  const saturation =
    lightness > 0.5 ? delta / (2 - max - min) : delta / (max + min);
  return { saturation, lightness };
}

function toHex(value: number) {
  return Math.max(0, Math.min(255, Math.round(value))).toString(16).padStart(2, "0");
}

export async function sampleVehicleBodyColorHex(imageUrl: string): Promise<string | null> {
  try {
    const buffer = await fetchImageBuffer(imageUrl);
    const image = sharp(buffer).rotate();
    const metadata = await image.metadata();
    const width = Math.max(32, Math.min(metadata.width ?? 96, 96));
    const height = Math.max(24, Math.min(metadata.height ?? 64, 64));
    const centerCropWidth = Math.max(24, Math.round(width * 0.72));
    const centerCropHeight = Math.max(18, Math.round(height * 0.72));
    const left = Math.max(0, Math.floor((width - centerCropWidth) / 2));
    const top = Math.max(0, Math.floor((height - centerCropHeight) / 2));
    const { data, info } = await image
      .resize(width, height, { fit: "cover", position: "centre" })
      .extract({
        left,
        top,
        width: Math.min(centerCropWidth, width - left),
        height: Math.min(centerCropHeight, height - top),
      })
      .ensureAlpha()
      .raw()
      .toBuffer({ resolveWithObject: true });

    const bins = new Map<string, { weight: number; r: number; g: number; b: number }>();
    for (let y = 0; y < info.height; y += 1) {
      for (let x = 0; x < info.width; x += 1) {
        const index = (y * info.width + x) * info.channels;
        const r = data[index] ?? 0;
        const g = data[index + 1] ?? 0;
        const b = data[index + 2] ?? 0;
        const alpha = data[index + 3] ?? 255;
        if (alpha < 180) continue;
        const { saturation, lightness } = rgbToHsl(r, g, b);
        if (lightness < 0.06 || lightness > 0.96) continue;
        if (saturation < 0.06 && lightness > 0.82) continue;

        const distanceX = Math.abs(x / Math.max(1, info.width - 1) - 0.5);
        const distanceY = Math.abs(y / Math.max(1, info.height - 1) - 0.5);
        const centerWeight = 1.25 - Math.min(0.75, distanceX + distanceY);
        const vividWeight = saturation >= 0.12 ? 1 + saturation * 2.2 : 0.45;
        const weight = centerWeight * vividWeight;
        const key = `${Math.round(r / 16)}-${Math.round(g / 16)}-${Math.round(b / 16)}`;
        const current = bins.get(key) ?? { weight: 0, r: 0, g: 0, b: 0 };
        bins.set(key, {
          weight: current.weight + weight,
          r: current.r + r * weight,
          g: current.g + g * weight,
          b: current.b + b * weight,
        });
      }
    }

    const best = [...bins.values()].sort((a, b) => b.weight - a.weight)[0];
    if (!best || best.weight <= 0) return null;

    const red = best.r / best.weight;
    const green = best.g / best.weight;
    const blue = best.b / best.weight;
    return `#${toHex(red)}${toHex(green)}${toHex(blue)}`.toUpperCase();
  } catch {
    return null;
  }
}
