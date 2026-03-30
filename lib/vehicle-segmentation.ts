import "server-only";

import { fal } from "@fal-ai/client";
import { configureFalServer } from "@/lib/fal-server";
import { getFalRequestHeaders } from "@/lib/fal-lifecycle";
import { logToolEvent } from "@/lib/tool-observability";

const SEGMENTATION_MODEL_ID = "fal-ai/birefnet/v2";
const SEGMENTATION_TIMEOUT_MS = 45_000;

type SegmentationImageFile = {
  url?: string;
  width?: number;
  height?: number;
};

export type VehicleSegmentationArtifact = {
  provider: "fal-ai/birefnet/v2";
  model: "General Use (Dynamic)";
  operatingResolution: "2048x2048";
  refineForeground: boolean;
  generatedAt: string;
  maskUrl: string;
  maskWidth: number | null;
  maskHeight: number | null;
  foregroundUrl: string | null;
};

function withTimeout<T>(promise: Promise<T>, timeoutMs: number, message: string): Promise<T> {
  let timeoutId: ReturnType<typeof setTimeout> | null = null;

  return Promise.race([
    promise.finally(() => {
      if (timeoutId) clearTimeout(timeoutId);
    }),
    new Promise<never>((_, reject) => {
      timeoutId = setTimeout(() => reject(new Error(message)), timeoutMs);
    }),
  ]);
}

function getImageFile(result: unknown, key: "image" | "mask_image"): SegmentationImageFile | null {
  if (!result || typeof result !== "object") return null;
  const record = result as Record<string, unknown>;
  const candidate = record[key];
  if (!candidate || typeof candidate !== "object") return null;
  return candidate as SegmentationImageFile;
}

export async function segmentVehicleForeground(imageUrl: string): Promise<VehicleSegmentationArtifact> {
  configureFalServer();
  const startedAt = Date.now();
  const result = await withTimeout(
    fal.subscribe(SEGMENTATION_MODEL_ID, {
      input: {
        image_url: imageUrl,
        model: "General Use (Dynamic)",
        operating_resolution: "2048x2048",
        refine_foreground: true,
        output_mask: true,
        output_format: "png",
      },
      headers: getFalRequestHeaders({ includeMediaLifecycle: true }),
    }),
    SEGMENTATION_TIMEOUT_MS,
    "Vehicle segmentation timed out"
  );

  const data =
    result && typeof result === "object" && "data" in result
      ? ((result as { data?: unknown }).data ?? result)
      : result;
  const mask = getImageFile(data, "mask_image");
  const foreground = getImageFile(data, "image");

  if (!mask?.url) {
    throw new Error("Vehicle segmentation did not return a mask.");
  }

  logToolEvent("pixel-lock/segmentation", "segmentation_ready", {
    imageUrl,
    elapsedMs: Date.now() - startedAt,
    maskWidth: mask.width ?? null,
    maskHeight: mask.height ?? null,
    hasForeground: Boolean(foreground?.url),
  });

  return {
    provider: SEGMENTATION_MODEL_ID,
    model: "General Use (Dynamic)",
    operatingResolution: "2048x2048",
    refineForeground: true,
    generatedAt: new Date().toISOString(),
    maskUrl: mask.url,
    maskWidth: typeof mask.width === "number" ? mask.width : null,
    maskHeight: typeof mask.height === "number" ? mask.height : null,
    foregroundUrl: typeof foreground?.url === "string" ? foreground.url : null,
  };
}
