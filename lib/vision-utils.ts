import { readFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { getTeslaTrimReferenceEntry } from "@/lib/tesla-model-reference-library";
import { getTeslaTrimManifestImagePaths } from "@/lib/tesla-reference-manifest";

export async function fetchImageBuffer(imageUrl: string) {
  const res = await fetch(imageUrl, {
    headers: { "User-Agent": "Shoturo/1.0" },
    signal: AbortSignal.timeout(15000),
  });
  if (!res.ok) throw new Error(`Could not fetch image: ${res.status}`);
  return Buffer.from(await res.arrayBuffer());
}

export async function imageUrlToJpegDataUrl(imageUrl: string): Promise<string> {
  const buffer = await fetchImageBuffer(imageUrl);
  return bufferToJpegDataUrl(buffer);
}

export async function bufferToJpegDataUrl(buffer: Buffer): Promise<string> {
  const jpeg = await sharp(buffer)
    .rotate()
    .jpeg({ quality: 90 })
    .toBuffer();
  return `data:image/jpeg;base64,${jpeg.toString("base64")}`;
}

type FrontIdentityCropOptions = {
  facingDirection?: string | null;
  viewAngle?: string | null;
};

type IdentityDetailCropType =
  | "wheel"
  | "front_light"
  | "rear_light"
  | "badge"
  | "screen"
  | "mirror"
  | "trim"
  | "rear_corner"
  | "charge_port"
  | "fender_marker"
  | "rear_badge_trunk";

type IdentityDetailCropOptions = FrontIdentityCropOptions & {
  detailType: IdentityDetailCropType;
  shotType?: string | null;
  photoType?: string | null;
};

function getFrontIdentityCropRegion(width: number, height: number, options?: FrontIdentityCropOptions) {
  const safeWidth = Math.max(1, width);
  const safeHeight = Math.max(1, height);
  const cropWidth = Math.max(64, Math.min(safeWidth, Math.round(safeWidth * 0.58)));
  const cropHeight = Math.max(64, Math.min(safeHeight, Math.round(safeHeight * 0.54)));
  const viewAngle = options?.viewAngle ?? "unknown";
  const facingDirection = options?.facingDirection ?? "unknown";
  const centerTop = Math.max(0, Math.round(safeHeight * 0.16));
  let left = Math.round((safeWidth - cropWidth) / 2);

  if (viewAngle === "front_three_quarter" || viewAngle === "side") {
    if (facingDirection === "right") {
      left = Math.max(0, Math.round(safeWidth * 0.3));
    } else if (facingDirection === "left") {
      left = Math.max(0, Math.round(safeWidth * 0.12));
    }
  }

  left = Math.max(0, Math.min(left, safeWidth - cropWidth));
  const top = Math.max(0, Math.min(centerTop, safeHeight - cropHeight));
  return { left, top, width: cropWidth, height: cropHeight };
}

function getFrontFasciaTopologyCropRegion(width: number, height: number, options?: FrontIdentityCropOptions) {
  const safeWidth = Math.max(1, width);
  const safeHeight = Math.max(1, height);
  const cropWidth = Math.max(96, Math.min(safeWidth, Math.round(safeWidth * 0.72)));
  const cropHeight = Math.max(96, Math.min(safeHeight, Math.round(safeHeight * 0.42)));
  const viewAngle = options?.viewAngle ?? "unknown";
  const facingDirection = options?.facingDirection ?? "unknown";
  let left = Math.round((safeWidth - cropWidth) / 2);
  let top = Math.max(0, Math.round(safeHeight * 0.22));

  if (viewAngle === "front_three_quarter" || viewAngle === "side") {
    if (facingDirection === "right") {
      left = Math.max(0, Math.round(safeWidth * 0.18));
    } else if (facingDirection === "left") {
      left = Math.max(0, Math.round(safeWidth * 0.1));
    }
  }

  left = Math.max(0, Math.min(left, safeWidth - cropWidth));
  top = Math.max(0, Math.min(top, safeHeight - cropHeight));
  return { left, top, width: cropWidth, height: cropHeight };
}

function getExteriorIdentityDetailCropRegion(
  width: number,
  height: number,
  options: IdentityDetailCropOptions
) {
  const safeWidth = Math.max(1, width);
  const safeHeight = Math.max(1, height);
  const viewAngle = options.viewAngle ?? "unknown";
  const facingDirection = options.facingDirection ?? "unknown";
  const shotType = options.shotType ?? "unknown";
  const isWheel = options.detailType === "wheel";
  const isBadge = options.detailType === "badge";
  const isRearLight = options.detailType === "rear_light";
  const isScreen = options.detailType === "screen";
  const isMirror = options.detailType === "mirror";
  const isTrim = options.detailType === "trim";
  const isRearCorner = options.detailType === "rear_corner";
  const isChargePort = options.detailType === "charge_port";
  const isFenderMarker = options.detailType === "fender_marker";
  const isRearBadgeTrunk = options.detailType === "rear_badge_trunk";
  const cropWidth = Math.max(
    isScreen
      ? 96
      : isWheel
      ? 96
      : isBadge
      ? 80
      : isMirror
      ? 84
      : isTrim
      ? 92
      : isChargePort
      ? 80
      : isFenderMarker
      ? 78
      : isRearBadgeTrunk
      ? 88
      : isRearCorner
      ? 96
      : 96,
    Math.min(
      safeWidth,
      Math.round(
        safeWidth *
          (isScreen
            ? 0.42
            : isWheel
            ? 0.46
            : isBadge
            ? 0.42
            : isMirror
            ? 0.28
            : isTrim
            ? 0.32
            : isChargePort
            ? 0.22
            : isFenderMarker
            ? 0.2
            : isRearBadgeTrunk
            ? 0.26
            : isRearCorner
            ? 0.34
            : 0.4)
      )
    )
  );
  const cropHeight = Math.max(
    isScreen
      ? 84
      : isWheel
      ? 96
      : isBadge
      ? 64
      : isMirror
      ? 84
      : isTrim
      ? 72
      : isChargePort
      ? 80
      : isFenderMarker
      ? 76
      : isRearBadgeTrunk
      ? 72
      : isRearCorner
      ? 92
      : 96,
    Math.min(
      safeHeight,
      Math.round(
        safeHeight *
          (isScreen
            ? 0.32
            : isWheel
            ? 0.46
            : isBadge
            ? 0.3
            : isMirror
            ? 0.32
            : isTrim
            ? 0.24
            : isChargePort
            ? 0.26
            : isFenderMarker
            ? 0.24
            : isRearBadgeTrunk
            ? 0.2
            : isRearCorner
            ? 0.34
            : 0.38)
      )
    )
  );
  let left = Math.round((safeWidth - cropWidth) / 2);
  let top = Math.max(
    0,
    Math.round(
      safeHeight *
        (isScreen
          ? 0.16
          : isWheel
          ? 0.4
          : isBadge
          ? 0.24
          : isMirror
          ? 0.18
          : isTrim
          ? 0.34
          : isChargePort
          ? 0.26
          : isFenderMarker
          ? 0.24
          : isRearBadgeTrunk
          ? 0.18
          : isRearCorner
          ? 0.28
          : 0.18)
    )
  );

  if (isScreen) {
    left = Math.max(0, Math.round((safeWidth - cropWidth) / 2));
    top = Math.max(
      0,
      Math.round(
        safeHeight *
          (shotType === "dashboard_closeup" ? 0.14 : viewAngle === "interior" ? 0.18 : 0.16)
      )
    );
  } else if (isWheel) {
    top = Math.max(0, Math.round(safeHeight * 0.4));
    if (
      viewAngle === "front_three_quarter" ||
      viewAngle === "side" ||
      shotType === "front_3_4" ||
      shotType === "driver_side" ||
      shotType === "passenger_side" ||
      shotType === "wheel_closeup"
    ) {
      if (facingDirection === "right") {
        left = Math.max(0, Math.round(safeWidth * 0.34));
      } else if (facingDirection === "left") {
        left = Math.max(0, Math.round(safeWidth * 0.08));
      }
    } else if (viewAngle === "rear_three_quarter" || shotType === "rear_3_4") {
      if (facingDirection === "right") {
        left = Math.max(0, Math.round(safeWidth * 0.08));
      } else if (facingDirection === "left") {
        left = Math.max(0, Math.round(safeWidth * 0.34));
      }
    } else if (viewAngle === "front" || viewAngle === "rear") {
      left = Math.max(0, Math.round((safeWidth - cropWidth) / 2));
    }
  } else if (isMirror) {
    top = Math.max(0, Math.round(safeHeight * 0.18));
    if (viewAngle === "front_three_quarter" || viewAngle === "side") {
      if (facingDirection === "right") {
        left = Math.max(0, Math.round(safeWidth * 0.44));
      } else if (facingDirection === "left") {
        left = Math.max(0, Math.round(safeWidth * 0.18));
      }
    } else if (viewAngle === "rear_three_quarter") {
      if (facingDirection === "right") {
        left = Math.max(0, Math.round(safeWidth * 0.22));
      } else if (facingDirection === "left") {
        left = Math.max(0, Math.round(safeWidth * 0.4));
      }
    }
  } else if (isTrim) {
    top = Math.max(0, Math.round(safeHeight * 0.34));
    if (
      viewAngle === "front_three_quarter" ||
      viewAngle === "rear_three_quarter" ||
      viewAngle === "side" ||
      shotType === "driver_side" ||
      shotType === "passenger_side"
    ) {
      if (facingDirection === "right") {
        left = Math.max(0, Math.round(safeWidth * 0.34));
      } else if (facingDirection === "left") {
        left = Math.max(0, Math.round(safeWidth * 0.22));
      }
    }
  } else if (isRearCorner) {
    top = Math.max(0, Math.round(safeHeight * 0.24));
    if (viewAngle === "rear_three_quarter" || viewAngle === "side" || shotType === "rear_3_4") {
      if (facingDirection === "right") {
        left = Math.max(0, Math.round(safeWidth * 0.06));
      } else if (facingDirection === "left") {
        left = Math.max(0, Math.round(safeWidth * 0.38));
      }
    } else if (viewAngle === "rear") {
      left = Math.max(0, Math.round((safeWidth - cropWidth) / 2));
    }
  } else if (isChargePort) {
    top = Math.max(0, Math.round(safeHeight * 0.22));
    if (viewAngle === "rear_three_quarter" || viewAngle === "side" || shotType === "rear_3_4") {
      if (facingDirection === "right") {
        left = Math.max(0, Math.round(safeWidth * 0.18));
      } else if (facingDirection === "left") {
        left = Math.max(0, Math.round(safeWidth * 0.58));
      }
    } else if (viewAngle === "rear") {
      left = Math.max(0, Math.round(safeWidth * 0.18));
    }
  } else if (isFenderMarker) {
    top = Math.max(0, Math.round(safeHeight * 0.26));
    if (viewAngle === "front_three_quarter" || viewAngle === "side" || shotType === "front_3_4") {
      if (facingDirection === "right") {
        left = Math.max(0, Math.round(safeWidth * 0.48));
      } else if (facingDirection === "left") {
        left = Math.max(0, Math.round(safeWidth * 0.12));
      }
    } else if (viewAngle === "front") {
      left = Math.max(0, Math.round(safeWidth * 0.18));
    }
  } else if (isRearBadgeTrunk) {
    top = Math.max(0, Math.round(safeHeight * 0.18));
    if (viewAngle === "rear") {
      left = Math.max(0, Math.round((safeWidth - cropWidth) / 2));
    } else if (viewAngle === "rear_three_quarter" || shotType === "rear_3_4") {
      if (facingDirection === "right") {
        left = Math.max(0, Math.round(safeWidth * 0.28));
      } else if (facingDirection === "left") {
        left = Math.max(0, Math.round(safeWidth * 0.2));
      }
    }
  } else if (!isBadge && !isRearLight) {
    if (viewAngle === "front_three_quarter" || viewAngle === "side") {
      if (facingDirection === "right") {
        left = Math.max(0, Math.round(safeWidth * 0.42));
      } else if (facingDirection === "left") {
        left = Math.max(0, Math.round(safeWidth * 0.08));
      }
    } else if (viewAngle === "front") {
      left = Math.max(0, Math.round((safeWidth - cropWidth) / 2));
    }
  } else if (isRearLight) {
    top = Math.max(0, Math.round(safeHeight * 0.2));
    if (viewAngle === "rear_three_quarter" || viewAngle === "side") {
      if (facingDirection === "right") {
        left = Math.max(0, Math.round(safeWidth * 0.08));
      } else if (facingDirection === "left") {
        left = Math.max(0, Math.round(safeWidth * 0.42));
      }
    } else if (viewAngle === "rear") {
      left = Math.max(0, Math.round((safeWidth - cropWidth) / 2));
    }
  } else {
    if (viewAngle === "front_three_quarter") {
      if (facingDirection === "right") {
        left = Math.max(0, Math.round(safeWidth * 0.32));
      } else if (facingDirection === "left") {
        left = Math.max(0, Math.round(safeWidth * 0.16));
      }
    } else if (viewAngle === "rear_three_quarter") {
      if (facingDirection === "right") {
        left = Math.max(0, Math.round(safeWidth * 0.16));
      } else if (facingDirection === "left") {
        left = Math.max(0, Math.round(safeWidth * 0.32));
      }
    }
  }

  left = Math.max(0, Math.min(left, safeWidth - cropWidth));
  top = Math.max(0, Math.min(top, safeHeight - cropHeight));
  return { left, top, width: cropWidth, height: cropHeight };
}

export async function bufferToFrontIdentityCropDataUrl(
  buffer: Buffer,
  options?: FrontIdentityCropOptions
): Promise<string> {
  const image = sharp(buffer).rotate();
  const metadata = await image.metadata();
  const crop = getFrontIdentityCropRegion(metadata.width ?? 512, metadata.height ?? 512, options);
  const jpeg = await image
    .extract(crop)
    .jpeg({ quality: 92 })
    .toBuffer();
  return `data:image/jpeg;base64,${jpeg.toString("base64")}`;
}

export async function imageUrlToFrontIdentityCropDataUrl(
  imageUrl: string,
  options?: FrontIdentityCropOptions
): Promise<string> {
  const buffer = await fetchImageBuffer(imageUrl);
  return bufferToFrontIdentityCropDataUrl(buffer, options);
}

export async function bufferToFrontFasciaTopologyCropDataUrl(
  buffer: Buffer,
  options?: FrontIdentityCropOptions
): Promise<string> {
  const image = sharp(buffer).rotate();
  const metadata = await image.metadata();
  const crop = getFrontFasciaTopologyCropRegion(metadata.width ?? 512, metadata.height ?? 512, options);
  const jpeg = await image
    .extract(crop)
    .jpeg({ quality: 92 })
    .toBuffer();
  return `data:image/jpeg;base64,${jpeg.toString("base64")}`;
}

export async function imageUrlToFrontFasciaTopologyCropDataUrl(
  imageUrl: string,
  options?: FrontIdentityCropOptions
): Promise<string> {
  const buffer = await fetchImageBuffer(imageUrl);
  return bufferToFrontFasciaTopologyCropDataUrl(buffer, options);
}

export async function bufferToExteriorIdentityDetailCropDataUrl(
  buffer: Buffer,
  options: IdentityDetailCropOptions
): Promise<string> {
  const image = sharp(buffer).rotate();
  const metadata = await image.metadata();
  const crop = getExteriorIdentityDetailCropRegion(
    metadata.width ?? 512,
    metadata.height ?? 512,
    options
  );
  const jpeg = await image
    .extract(crop)
    .jpeg({ quality: 92 })
    .toBuffer();
  return `data:image/jpeg;base64,${jpeg.toString("base64")}`;
}

export async function imageUrlToExteriorIdentityDetailCropDataUrl(
  imageUrl: string,
  options: IdentityDetailCropOptions
): Promise<string> {
  const buffer = await fetchImageBuffer(imageUrl);
  return bufferToExteriorIdentityDetailCropDataUrl(buffer, options);
}

async function localImagePathToJpegDataUrl(relativePath: string) {
  const absolutePath = path.join(process.cwd(), relativePath);
  const buffer = await readFile(absolutePath);
  return bufferToJpegDataUrl(buffer);
}

async function localImagePathToFrontIdentityCropDataUrl(relativePath: string, options?: FrontIdentityCropOptions) {
  const absolutePath = path.join(process.cwd(), relativePath);
  const buffer = await readFile(absolutePath);
  return bufferToFrontIdentityCropDataUrl(buffer, options);
}

async function localImagePathToFrontFasciaTopologyCropDataUrl(
  relativePath: string,
  options?: FrontIdentityCropOptions
) {
  const absolutePath = path.join(process.cwd(), relativePath);
  const buffer = await readFile(absolutePath);
  return bufferToFrontFasciaTopologyCropDataUrl(buffer, options);
}

async function localImagePathToExteriorIdentityDetailCropDataUrl(
  relativePath: string,
  options: IdentityDetailCropOptions
) {
  const absolutePath = path.join(process.cwd(), relativePath);
  const buffer = await readFile(absolutePath);
  return bufferToExteriorIdentityDetailCropDataUrl(buffer, options);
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

export async function sampleVehicleBodyColorHexFromBuffer(buffer: Buffer): Promise<string | null> {
  try {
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
        // Keep near-white body paint (pearl / multi-coat). Only drop hot speculars.
        if (lightness < 0.06 || lightness > 0.97) continue;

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

export async function sampleVehicleBodyColorHex(imageUrl: string): Promise<string | null> {
  try {
    const buffer = await fetchImageBuffer(imageUrl);
    return await sampleVehicleBodyColorHexFromBuffer(buffer);
  } catch {
    return null;
  }
}

export async function getTeslaTrimReferenceDataUrls(
  trimId: string | null | undefined,
  options?: {
    limit?: number;
    viewAngle?: string | null;
    preferFrontLightingAnchors?: boolean;
    preferFrontGeometryAnchors?: boolean;
    preferredColorHint?: "light" | "dark" | null;
    preferredColorways?: string[] | null;
  }
) {
  const entry = getTeslaTrimReferenceEntry(trimId);
  if (!entry) return [];
  const manifestPaths = await getTeslaTrimManifestImagePaths({
    trimId,
    viewAngle: options?.viewAngle,
    limit: options?.limit ?? 2,
    preferFrontLightingAnchors: options?.preferFrontLightingAnchors,
    preferFrontGeometryAnchors: options?.preferFrontGeometryAnchors,
    preferredColorHint: options?.preferredColorHint,
    preferredColorways: options?.preferredColorways,
  });
  const fallbackLimit = Math.max(1, Math.min(options?.limit ?? 2, entry.referenceImagePaths.length));
  const selectedPaths = manifestPaths.length > 0 ? manifestPaths : entry.referenceImagePaths.slice(0, fallbackLimit);
  const urls = await Promise.allSettled(selectedPaths.map((imagePath) => localImagePathToJpegDataUrl(imagePath)));
  return urls
    .map((result) => (result.status === "fulfilled" ? result.value : null))
    .filter((value): value is string => Boolean(value));
}

export async function getTeslaTrimFrontIdentityCropDataUrls(
  trimId: string | null | undefined,
  options?: {
    limit?: number;
    viewAngle?: string | null;
    preferredColorHint?: "light" | "dark" | null;
    preferredColorways?: string[] | null;
  }
) {
  const entry = getTeslaTrimReferenceEntry(trimId);
  if (!entry) return [];
  const manifestPaths = await getTeslaTrimManifestImagePaths({
    trimId,
    viewAngle: options?.viewAngle,
    limit: options?.limit ?? 2,
    preferFrontGeometryAnchors: true,
    preferredColorHint: options?.preferredColorHint,
    preferredColorways: options?.preferredColorways,
  });
  const fallbackLimit = Math.max(1, Math.min(options?.limit ?? 2, entry.referenceImagePaths.length));
  const selectedPaths = manifestPaths.length > 0 ? manifestPaths : entry.referenceImagePaths.slice(0, fallbackLimit);
  const urls = await Promise.allSettled(
    selectedPaths.map((imagePath) =>
      localImagePathToFrontIdentityCropDataUrl(imagePath, {
        viewAngle: options?.viewAngle,
      })
    )
  );
  return urls
    .map((result) => (result.status === "fulfilled" ? result.value : null))
    .filter((value): value is string => Boolean(value));
}

export async function getTeslaTrimFrontFasciaTopologyCropDataUrls(
  trimId: string | null | undefined,
  options?: {
    limit?: number;
    viewAngle?: string | null;
    preferredColorHint?: "light" | "dark" | null;
    preferredColorways?: string[] | null;
  }
) {
  const entry = getTeslaTrimReferenceEntry(trimId);
  if (!entry) return [];
  const manifestPaths = await getTeslaTrimManifestImagePaths({
    trimId,
    viewAngle: options?.viewAngle,
    limit: options?.limit ?? 2,
    preferFrontGeometryAnchors: true,
    preferredColorHint: options?.preferredColorHint,
    preferredColorways: options?.preferredColorways,
  });
  const fallbackLimit = Math.max(1, Math.min(options?.limit ?? 2, entry.referenceImagePaths.length));
  const selectedPaths = manifestPaths.length > 0 ? manifestPaths : entry.referenceImagePaths.slice(0, fallbackLimit);
  const urls = await Promise.allSettled(
    selectedPaths.map((imagePath) =>
      localImagePathToFrontFasciaTopologyCropDataUrl(imagePath, {
        viewAngle: options?.viewAngle,
      })
    )
  );
  return urls
    .map((result) => (result.status === "fulfilled" ? result.value : null))
    .filter((value): value is string => Boolean(value));
}

export async function getTeslaTrimExteriorIdentityDetailCropDataUrls(
  trimId: string | null | undefined,
  options: {
    detailType: IdentityDetailCropType;
    limit?: number;
    viewAngle?: string | null;
    shotType?: string | null;
    photoType?: string | null;
    preferredColorHint?: "light" | "dark" | null;
    preferredColorways?: string[] | null;
  }
) {
  const entry = getTeslaTrimReferenceEntry(trimId);
  if (!entry) return [];
  const manifestPaths = await getTeslaTrimManifestImagePaths({
    trimId,
    viewAngle: options.viewAngle,
    limit: options.limit ?? 2,
    preferFrontGeometryAnchors: options.detailType === "front_light",
    preferredColorHint: options.preferredColorHint,
    preferredColorways: options.preferredColorways,
  });
  const fallbackLimit = Math.max(1, Math.min(options.limit ?? 2, entry.referenceImagePaths.length));
  const selectedPaths = manifestPaths.length > 0 ? manifestPaths : entry.referenceImagePaths.slice(0, fallbackLimit);
  const urls = await Promise.allSettled(
    selectedPaths.map((imagePath) =>
      localImagePathToExteriorIdentityDetailCropDataUrl(imagePath, {
        detailType: options.detailType,
        viewAngle: options.viewAngle,
        shotType: options.shotType,
        photoType: options.photoType,
      })
    )
  );
  return urls
    .map((result) => (result.status === "fulfilled" ? result.value : null))
    .filter((value): value is string => Boolean(value));
}
