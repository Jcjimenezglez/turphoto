import "server-only";

import { fal } from "@fal-ai/client";
import sharp from "sharp";
import { configureFalServer } from "@/lib/fal-server";

const PIXELCUT_MODEL = "pixelcut/background-removal";

function getBaseUrl(): string {
  const url = process.env.NEXT_PUBLIC_SITE_URL ?? process.env.VERCEL_URL;
  if (url) {
    return url.startsWith("http") ? url : `https://${url}`;
  }
  return "https://shoturo.com";
}

/**
 * Composites the user's car (with background removed) onto the exact reference background image.
 * No AI generation - uses pixelcut for bg removal and sharp for compositing.
 */
export async function runReferenceBackgroundComposite(params: {
  imageUrl: string;
  backgroundImagePath: string;
}): Promise<string> {
  configureFalServer();

  const baseUrl = getBaseUrl();
  const { backgroundImagePath } = params;
  const backgroundUrl = backgroundImagePath.startsWith("http")
    ? backgroundImagePath
    : `${baseUrl}${backgroundImagePath.startsWith("/") ? "" : "/"}${backgroundImagePath}`;

  // 1. Resolve and upload user image to fal if needed
  const falImageUrl = /^https?:\/\//i.test(params.imageUrl)
    ? params.imageUrl
    : await (async () => {
        const res = await fetch(params.imageUrl, {
          headers: { "User-Agent": "Shoturo/1.0" },
          signal: AbortSignal.timeout(15000),
        });
        if (!res.ok) throw new Error(`Could not fetch image: ${res.status}`);
        const blob = await res.blob();
        return fal.storage.upload(blob);
      })();

  // 2. Remove background (car with transparency)
  const removalResult = await fal.subscribe(PIXELCUT_MODEL, {
    input: {
      image_url: falImageUrl,
      output_format: "rgba" as const,
    },
  });

  const carImageUrl = (removalResult.data as { image?: { url?: string } })?.image?.url;
  if (!carImageUrl) {
    throw new Error("Background removal did not return an image.");
  }

  // 3. Fetch both images
  const [carRes, bgRes] = await Promise.all([
    fetch(carImageUrl, { signal: AbortSignal.timeout(15000) }),
    fetch(backgroundUrl, { signal: AbortSignal.timeout(15000) }),
  ]);
  if (!carRes.ok) throw new Error("Could not fetch car image from removal.");
  if (!bgRes.ok) throw new Error(`Could not fetch background: ${bgRes.status}`);

  const carBuffer = Buffer.from(await carRes.arrayBuffer());
  const bgBuffer = Buffer.from(await bgRes.arrayBuffer());

  // 4. Get dimensions
  const carMeta = await sharp(carBuffer).metadata();
  const carWidth = carMeta.width ?? 1920;
  const carHeight = carMeta.height ?? 1280;

  // 5. Composite: resize background to match car, overlay car on top (centered)
  const composited = await sharp(bgBuffer)
    .resize(carWidth, carHeight, { fit: "cover" })
    .composite([
      {
        input: carBuffer,
        left: 0,
        top: 0,
      },
    ])
    .jpeg({ quality: 92 })
    .toBuffer();

  // 6. Upload result to fal storage
  const resultUrl = await fal.storage.upload(
    new Blob([new Uint8Array(composited)], { type: "image/jpeg" })
  );
  return resultUrl;
}
