import "server-only";

import { fal } from "@fal-ai/client";
import { configureFalServer } from "@/lib/fal-server";
import { getFalRequestHeaders } from "@/lib/fal-lifecycle";

export const BACKGROUND_REMOVE_MODEL = "fal-ai/bria/background/remove";

const PROVIDER_SUBMIT_TIMEOUT_MS = 45_000;

function withTimeout<T>(promise: Promise<T>, ms: number, message: string): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(message)), ms);
    promise.then(
      (value) => {
        clearTimeout(timer);
        resolve(value);
      },
      (error) => {
        clearTimeout(timer);
        reject(error);
      }
    );
  });
}

function getRequestId(job: { request_id?: string; requestId?: string } | null | undefined) {
  return job?.request_id ?? job?.requestId ?? null;
}

function getQueueStatus(status: { status?: string } | null | undefined) {
  return (status?.status ?? "IN_QUEUE").toUpperCase();
}

export async function submitBackgroundRemoveJob(params: { imageUrl: string }) {
  configureFalServer();
  const job = await withTimeout(
    fal.queue.submit(BACKGROUND_REMOVE_MODEL, {
      input: {
        image_url: params.imageUrl,
      },
      headers: getFalRequestHeaders({ includeMediaLifecycle: true }),
    }),
    PROVIDER_SUBMIT_TIMEOUT_MS,
    "Background removal submit timed out"
  );
  const requestId = getRequestId(job as { request_id?: string; requestId?: string });
  if (!requestId) {
    throw new Error("Background removal did not return a request id.");
  }
  return {
    requestId,
    status: getQueueStatus(job as { status?: string }),
    model: BACKGROUND_REMOVE_MODEL,
  };
}

export function extractBackgroundRemoveImageUrl(resultData: unknown): string | null {
  if (!resultData || typeof resultData !== "object") return null;
  const data = resultData as {
    image?: { url?: string };
    images?: Array<{ url?: string }>;
  };
  return data.image?.url ?? data.images?.[0]?.url ?? null;
}
