import "server-only";

import { fal } from "@fal-ai/client";
import { buildCarLockMask } from "@/lib/car-lock-mask";
import type { CarLockMaskResult } from "@/lib/enhance-models";
import type { EnhancePixelSize } from "@/lib/enhance-image-size";
import { configureFalServer } from "@/lib/fal-server";
import { getFalMediaLifecycle, getFalRequestHeaders } from "@/lib/fal-lifecycle";
import { BACKGROUND_REMOVE_MODEL, extractBackgroundRemoveImageUrl } from "@/lib/background-removal";

/**
 * Whole budget for the Bria cutout, the mask build and the mask upload. Bria normally takes about
 * 3 s. The photo job's 4 minute deadline starts before this runs, so a slow cutout is bounded
 * here and then the job falls back to the old model instead of eating the deadline.
 */
export const CAR_LOCK_MASK_BUDGET_MS = 25_000;
const POLL_INTERVAL_MS = 500;

class BudgetExceededError extends Error {}

function sleep(ms: number) {
  return new Promise<void>((resolve) => setTimeout(resolve, ms));
}

async function removeBackground(imageUrl: string, signal: AbortSignal): Promise<string> {
  const job = await fal.queue.submit(BACKGROUND_REMOVE_MODEL, {
    input: { image_url: imageUrl },
    headers: getFalRequestHeaders({ includeMediaLifecycle: true }),
    abortSignal: signal,
  });
  const requestId = job.request_id;
  try {
    for (;;) {
      if (signal.aborted) throw new BudgetExceededError("Bria cutout timed out");
      const status = await fal.queue.status(BACKGROUND_REMOVE_MODEL, { requestId, abortSignal: signal });
      if (status.status === "COMPLETED") {
        const result = await fal.queue.result(BACKGROUND_REMOVE_MODEL, { requestId, abortSignal: signal });
        const url = extractBackgroundRemoveImageUrl(result.data);
        if (!url) throw new Error("Bria returned no image");
        return url;
      }
      await sleep(POLL_INTERVAL_MS);
    }
  } catch (error) {
    if (signal.aborted) {
      await fal.queue.cancel(BACKGROUND_REMOVE_MODEL, { requestId }).catch(() => undefined);
      throw new BudgetExceededError("Bria cutout timed out");
    }
    throw error;
  }
}

/**
 * Cut the car out of the working image with Bria and upload the lock mask for Nano Banana 3.
 * Never throws: every failure comes back as `{ kind: "failed" }` so the caller can fall back.
 */
export async function requestCarLockMask(params: {
  imageUrl: string;
  size: EnhancePixelSize;
}): Promise<CarLockMaskResult> {
  const startedAt = Date.now();
  const signal = AbortSignal.timeout(CAR_LOCK_MASK_BUDGET_MS);
  try {
    configureFalServer();
    const cutoutUrl = await removeBackground(params.imageUrl, signal);
    const cutoutResponse = await fetch(cutoutUrl, { headers: { "User-Agent": "Shoturo/1.0" }, signal });
    if (!cutoutResponse.ok) throw new Error(`Could not fetch cutout: ${cutoutResponse.status}`);
    const built = await buildCarLockMask(Buffer.from(await cutoutResponse.arrayBuffer()), params.size);
    if (built.kind === "failed") {
      console.warn("[enhance-submit]", { event: "car_lock_mask_rejected", reason: built.reason });
      return { kind: "failed", reason: built.reason };
    }
    const url = await fal.storage.upload(new Blob([new Uint8Array(built.png)], { type: "image/png" }), {
      lifecycle: getFalMediaLifecycle(),
    });
    console.info("[enhance-submit]", {
      event: "car_lock_mask_ready",
      ms: Date.now() - startedAt,
      carCoverage: Math.round(built.carCoverage * 1000) / 1000,
    });
    return { kind: "ready", url };
  } catch (error) {
    const timedOut = error instanceof BudgetExceededError || signal.aborted;
    console.warn("[enhance-submit]", {
      event: "car_lock_mask_failed",
      timedOut,
      ms: Date.now() - startedAt,
      error: error instanceof Error ? error.message : String(error),
    });
    return { kind: "failed", reason: timedOut ? "bria_timeout" : "bria_error" };
  }
}
