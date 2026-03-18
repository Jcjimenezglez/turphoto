import { NextResponse } from "next/server";
import { fal } from "@fal-ai/client";
import {
  GENERIC_INPUT_ERROR,
  MODEL,
  getEnhanceJobStatus,
  getGenericEnhanceError,
  submitEnhanceJob,
} from "@/lib/enhance-pipeline";
import { configureFalServer } from "@/lib/fal-server";
import { type InputPhotoMeta } from "@/lib/photo-analysis";
import { requireToolApiAccess } from "@/lib/tool-access";

export const maxDuration = 60;

export async function POST(req: Request) {
  try {
    const access = await requireToolApiAccess();
    if (access instanceof NextResponse) return access;

    if (!process.env.FAL_KEY) {
      return NextResponse.json(
        { error: "FAL_KEY not set. Add it in your environment." },
        { status: 500 }
      );
    }
    configureFalServer();

    const {
      action,
      imageUrl,
      background,
      lighting,
      analysis,
      canonicalAnalysis,
      sceneAnchor,
      inputMeta,
      requestId,
      requestIds,
    } = (await req.json()) as {
      action?: "submit" | "status" | "cancel";
      imageUrl: string;
      background?: string;
      lighting?: string;
      analysis?: unknown;
      canonicalAnalysis?: unknown;
      sceneAnchor?: unknown;
      inputMeta?: InputPhotoMeta;
      requestId?: string;
      requestIds?: string[];
    };

    if (action === "cancel") {
      const ids = Array.isArray(requestIds) ? requestIds : requestId ? [requestId] : [];
      await Promise.allSettled(
        ids.map((id) => fal.queue.cancel(MODEL, { requestId: id }))
      );
      return NextResponse.json({ cancelled: ids.length });
    }

    if (action === "status") {
      if (!requestId) {
        return NextResponse.json({ error: "requestId required" }, { status: 400 });
      }

      try {
        const result = await getEnhanceJobStatus({
          requestId,
          userId: access.userId,
        });
        return NextResponse.json(result);
      } catch (error) {
        const message = error instanceof Error ? error.message : "Failed to deduct photo balance";
        const statusCode = message.includes("No photos remaining") ? 402 : 409;
        return NextResponse.json({ error: message, requestId }, { status: statusCode });
      }
    }

    if (!imageUrl) {
      return NextResponse.json({ error: GENERIC_INPUT_ERROR }, { status: 400 });
    }

    if (!access.canGenerate) {
      return NextResponse.json(
        { error: "No photos remaining. Add more to continue." },
        { status: 402 }
      );
    }

    const result = await submitEnhanceJob({
      imageUrl,
      background,
      lighting,
      analysis,
      canonicalAnalysis,
      sceneAnchor,
      inputMeta,
      userId: access.userId,
    });
    return NextResponse.json(result);
  } catch (err) {
    console.error("Enhance error:", err);
    return NextResponse.json({ error: getGenericEnhanceError(err) }, { status: 500 });
  }
}
