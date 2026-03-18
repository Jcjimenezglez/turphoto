import "server-only";

import { fal } from "@fal-ai/client";
import { configureFalServer } from "@/lib/fal-server";
import type { PhotoAnalysis } from "@/lib/photo-analysis";

const REFERENCE_BACKGROUND_MODEL = "fal-ai/flux-2-flex/edit";
const REFERENCE_IMAGE_SIZE = { width: 3840, height: 2560 } as const;

function getBaseUrl(): string {
  const url = process.env.NEXT_PUBLIC_SITE_URL ?? process.env.VERCEL_URL;
  if (url) {
    return url.startsWith("http") ? url : `https://${url}`;
  }
  return "https://shoturo.com";
}

async function resolveFalImageUrl(imageUrl: string): Promise<string> {
  if (/^https?:\/\//i.test(imageUrl)) return imageUrl;
  const res = await fetch(imageUrl, {
    headers: { "User-Agent": "Shoturo/1.0" },
    signal: AbortSignal.timeout(15000),
  });
  if (!res.ok) throw new Error(`Could not fetch image: ${res.status}`);
  const blob = await res.blob();
  return fal.storage.upload(blob);
}

function buildReferenceBackgroundPrompt(analysis?: PhotoAnalysis | null) {
  const vehicleLabel = analysis?.carLabel || analysis?.modelLabel || analysis?.model || "vehicle";
  const materialInstruction = analysis?.materialProfile
    ? `Preserve the real vehicle material exactly: ${analysis.materialProfile}. Do not turn it into plastic, matte clay, soft CGI, or an incorrect painted finish.`
    : "Preserve the real vehicle material exactly. Do not turn it into plastic, matte clay, soft CGI, or an incorrect painted finish.";
  const viewInstruction =
    analysis?.viewAngle && analysis.viewAngle !== "unknown"
      ? `Keep the same camera view angle as the source photo: ${analysis.viewAngle.replaceAll("_", " ")}.`
      : "";
  const shotInstruction =
    analysis?.shotType && analysis.shotType !== "unknown"
      ? `Keep the same framing intent as the source shot: ${analysis.shotType.replaceAll("_", " ")}.`
      : "";
  const facingInstruction =
    analysis?.facingDirection && analysis.facingDirection !== "unknown"
      ? `Keep the vehicle facing ${analysis.facingDirection} in frame.`
      : "";

  return [
    "Create one realistic automotive photo using both reference images.",
    "The first image is the exact vehicle to preserve.",
    "The second image is the exact background scene to match.",
    "Use the second image as the same scene plate: keep the same horizon line, shoreline shape, water reflections, skyline placement, island shape, palm placement, sky, cloud structure, and overall framing as closely as possible.",
    "Integrate the vehicle naturally into that scene so it looks photographed there in one shot.",
    "This must not look like a cutout, pasted composite, floating car, or collage.",
    "Match perspective, contact shadows, reflections, scale, sharpness, and atmospheric depth to the background scene.",
    "The camera viewpoint must be from a standing photographer with a normal eye-level automotive framing, not from a drone, rooftop, crane, security camera, or aerial top-down angle.",
    "The vehicle must sit naturally on the ground plane with believable tire contact patches and a grounded contact shadow consistent with the sun direction in the background.",
    "Keep the exact same vehicle from the first image with unchanged body shape, trim, lights, wheels, logos, stance, materials, panel states, and facing direction.",
    `Preserve the exact ${vehicleLabel} from the source image.`,
    materialInstruction,
    viewInstruction,
    shotInstruction,
    facingInstruction,
    "Keep metallic, stainless, gloss, matte, glass, and tire materials physically plausible and true to the original vehicle.",
    "Do not warp the body, soften edges, simplify panel lines, change wheel design, or create fake reflections or muddy shadows.",
    "Do not invent new background elements or change the background composition.",
  ].join(" ");
}

export async function runReferenceBackgroundGeneration(params: {
  imageUrl: string;
  backgroundImagePath: string;
  analysis?: PhotoAnalysis | null;
}): Promise<string> {
  configureFalServer();

  const baseUrl = getBaseUrl();
  const { backgroundImagePath } = params;
  const backgroundUrl = backgroundImagePath.startsWith("http")
    ? backgroundImagePath
    : `${baseUrl}${backgroundImagePath.startsWith("/") ? "" : "/"}${backgroundImagePath}`;

  const falImageUrl = await resolveFalImageUrl(params.imageUrl);
  const result = await fal.subscribe(REFERENCE_BACKGROUND_MODEL, {
    input: {
      prompt: buildReferenceBackgroundPrompt(params.analysis),
      image_urls: [falImageUrl, backgroundUrl],
      image_size: REFERENCE_IMAGE_SIZE,
      output_format: "jpeg" as const,
      guidance_scale: 4.5,
      num_inference_steps: 32,
    },
  });

  const imageUrl = (result.data as { images?: Array<{ url?: string }> })?.images?.[0]?.url;
  if (!imageUrl) {
    throw new Error("Reference background generation did not return an image.");
  }
  return imageUrl;
}
