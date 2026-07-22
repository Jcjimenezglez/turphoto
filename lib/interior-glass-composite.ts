import { fal } from "@fal-ai/client";
import { configureFalServer } from "@/lib/fal-server";
import { getFalMediaLifecycle } from "@/lib/fal-lifecycle";
import { blendInteriorCabinBuffers } from "@/lib/interior-glass-blend";
import { shouldCompositeInteriorGlassCabin } from "@/lib/interior-glass-mask";
import type { PhotoAnalysis } from "@/lib/photo-analysis";

/**
 * After fal through-glass edit, paste original cabin pixels back where the mask said "preserve".
 * gpt-image-2 treats masks as soft guides and often redesigns dash/screens; this restores identity.
 */

async function fetchImageBuffer(url: string): Promise<Buffer> {
  const res = await fetch(url, {
    headers: { "User-Agent": "Shoturo/1.0" },
    signal: AbortSignal.timeout(25000),
  });
  if (!res.ok) throw new Error(`Could not fetch image for cabin composite: ${res.status}`);
  return Buffer.from(await res.arrayBuffer());
}

/**
 * Blend enhanced (glass) with original (cabin) using the glass mask alpha, then upload.
 */
export async function compositeInteriorCabinFromOriginal(options: {
  originalUrl: string;
  enhancedUrl: string;
  analysis?: PhotoAnalysis | null;
  featherPx?: number;
}): Promise<string> {
  if (!shouldCompositeInteriorGlassCabin(options.analysis)) {
    return options.enhancedUrl;
  }

  const [originalBuf, enhancedBuf] = await Promise.all([
    fetchImageBuffer(options.originalUrl),
    fetchImageBuffer(options.enhancedUrl),
  ]);

  const png = await blendInteriorCabinBuffers({
    originalBuf,
    enhancedBuf,
    analysis: options.analysis,
    featherPx: options.featherPx,
  });

  configureFalServer();
  return fal.storage.upload(new Blob([new Uint8Array(png)], { type: "image/png" }), {
    lifecycle: getFalMediaLifecycle(),
  });
}
