import { NextResponse } from "next/server";
import { fal } from "@fal-ai/client";
import {
  GENERIC_INPUT_ERROR,
  getEnhanceJobStatus,
  getGenericEnhanceError,
  submitEnhanceJob,
} from "@/lib/enhance-pipeline";
import { GPT_IMAGE_2_5_MODEL, GPT_IMAGE_2_6_MODEL } from "@/lib/enhance-models";
import { configureFalServer } from "@/lib/fal-server";
import { type InputPhotoMeta } from "@/lib/photo-analysis";
import { classifyToolFailure, createToolRequestId, logToolEvent, toolErrorResponse } from "@/lib/tool-observability";
import { loadToolApiWithJson } from "@/lib/tool-overlapped-read";

export const maxDuration = 60;

export async function POST(req: Request) {
  const traceId = createToolRequestId("api_enhance");
  try {
    const loaded = await loadToolApiWithJson<{
      action?: "submit" | "status" | "cancel";
      imageUrl: string;
      background?: string;
      backgroundImageUrl?: string;
      lighting?: string;
      analysis?: unknown;
      canonicalAnalysis?: unknown;
      sceneAnchor?: unknown;
      inputMeta?: InputPhotoMeta;
      providerRequestId?: string;
      requestIds?: string[];
    }>(req);
    if (loaded instanceof NextResponse) return loaded;
    const { access, body } = loaded;
    const {
      action,
      imageUrl,
      background,
      backgroundImageUrl,
      lighting,
      analysis,
      canonicalAnalysis,
      sceneAnchor,
      inputMeta,
      providerRequestId,
      requestIds,
    } = body;

    if (!process.env.FAL_KEY) {
      return NextResponse.json(
        { error: "FAL_KEY not set. Add it in your environment.", code: "fal_missing_key", source: "fal", requestId: traceId },
        { status: 500 }
      );
    }
    configureFalServer();

    logToolEvent("api/enhance", "request_started", {
      requestId: traceId,
      userId: access.userId,
      action: action ?? "submit",
      background: background ?? null,
      lighting: lighting ?? null,
    });

    if (action === "cancel") {
      const ids = Array.isArray(requestIds) ? requestIds : providerRequestId ? [providerRequestId] : [];
      await Promise.allSettled(
        // The legacy cancel call does not say which model took the job, and a job can sit on either one.
        ids.flatMap((id) =>
          [GPT_IMAGE_2_6_MODEL, GPT_IMAGE_2_5_MODEL].map((model) => fal.queue.cancel(model, { requestId: id }))
        )
      );
      return NextResponse.json({ cancelled: ids.length, traceId });
    }

    if (action === "status") {
      if (!providerRequestId) {
        return NextResponse.json(
          { error: "requestId required", code: "input_missing_request_id", source: "unknown", requestId: traceId },
          { status: 400 }
        );
      }

      try {
        const result = await getEnhanceJobStatus({
          requestId: providerRequestId,
          userId: access.userId,
          clerkUserId: access.clerkUserId,
          request: req,
        });
        return NextResponse.json({ ...result, traceId });
      } catch (error) {
        const message = error instanceof Error ? error.message : "Failed to deduct photo balance";
        const statusCode = message.includes("No photos remaining") ? 402 : 409;
        const classified = classifyToolFailure(message);
        return NextResponse.json(
          { error: message, code: classified.code, source: classified.source, requestId: traceId, providerRequestId },
          { status: statusCode }
        );
      }
    }

    if (!imageUrl) {
      return NextResponse.json(
        { error: GENERIC_INPUT_ERROR, code: "input_missing_image_url", source: "upload", requestId: traceId },
        { status: 400 }
      );
    }

    if (!access.canGenerate) {
      return NextResponse.json(
        { error: "No photos remaining. Add more to continue.", code: "billing_no_photos_remaining", source: "billing", requestId: traceId },
        { status: 402 }
      );
    }

    const result = await submitEnhanceJob({
      imageUrl,
      background,
      backgroundImageUrl,
      lighting,
      analysis,
      canonicalAnalysis,
      sceneAnchor,
      inputMeta,
      userId: access.userId,
    });
    logToolEvent("api/enhance", "submit_succeeded", {
      requestId: traceId,
      userId: access.userId,
      providerRequestId: result.requestId,
      providerStatus: result.status,
    });
    return NextResponse.json({ ...result, traceId });
  } catch (err) {
    return toolErrorResponse({
      scope: "api/enhance",
      requestId: traceId,
      error: getGenericEnhanceError(err),
      fallbackMessage: "Enhance failed",
    });
  }
}
