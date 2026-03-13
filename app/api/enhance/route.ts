import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { fal } from "@fal-ai/client";
import { buildEnhancePrompt } from "@/lib/turo-enhance";
import { getTeslaEditPolicy } from "@/lib/brand-policies";
import {
  deriveInputQualityAssessment,
  mergePhotoWithCanonicalAnalysis,
  normalizePhotoAnalysis,
  normalizeSceneAnchor,
  type InputPhotoMeta,
} from "@/lib/photo-analysis";
 
const MODEL = "fal-ai/nano-banana-2/edit";
const PREVIEW_RESOLUTION = "4K";

// The route now only submits jobs and polls their status/result.
export const maxDuration = 60;

function getRequestId(value: unknown) {
  if (!value || typeof value !== "object") return null;
  const record = value as Record<string, unknown>;
  const requestId = record.requestId ?? record.request_id;
  return typeof requestId === "string" && requestId.trim() ? requestId : null;
}

function getQueueStatus(value: unknown) {
  if (!value || typeof value !== "object") return "IN_QUEUE";
  const record = value as Record<string, unknown>;
  const status = record.status;
  return typeof status === "string" && status.trim() ? status : "IN_QUEUE";
}

/** Upload image to fal storage so fal.ai can reliably access it. Skip if already a fal.media URL. */
async function resolveFalImageUrl(imageUrl: string): Promise<string> {
  if (imageUrl.includes("fal.media")) return imageUrl;
  const res = await fetch(imageUrl, {
    headers: { "User-Agent": "TurPhoto/1.0" },
    signal: AbortSignal.timeout(15000),
  });
  if (!res.ok) throw new Error(`Could not fetch image: ${res.status}`);
  const blob = await res.blob();
  const file = new File([blob], "car.jpg", { type: blob.type || "image/jpeg" });
  return await fal.storage.upload(file);
}

export async function POST(req: Request) {
  try {
    const { userId } = await auth();
    if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    if (!process.env.FAL_KEY) {
      return NextResponse.json(
        { error: "FAL_KEY not set. Add it in your environment." },
        { status: 500 }
      );
    }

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

      const status = await fal.queue.status(MODEL, {
        requestId,
        logs: false,
      });
      const queueStatus = getQueueStatus(status);

      if (queueStatus !== "COMPLETED") {
        return NextResponse.json({
          requestId,
          status: queueStatus,
        });
      }

      const result = await fal.queue.result(MODEL, { requestId });
      const images = (result.data as { images?: { url: string }[] })?.images;
      const url = images?.[0]?.url;
      if (!url) {
        return NextResponse.json({ error: "No image generated", requestId }, { status: 500 });
      }

      return NextResponse.json({
        requestId,
        status: "COMPLETED",
        url,
      });
    }

    if (!imageUrl) {
      return NextResponse.json({ error: "imageUrl required" }, { status: 400 });
    }

    const parsedAnalysis = analysis ? normalizePhotoAnalysis(analysis) : null;
    const parsedCanonicalAnalysis = canonicalAnalysis ? normalizePhotoAnalysis(canonicalAnalysis) : null;
    const mergedAnalysis = mergePhotoWithCanonicalAnalysis(parsedAnalysis, parsedCanonicalAnalysis);
    const parsedSceneAnchor = normalizeSceneAnchor(sceneAnchor);
    const editBackground = background ?? "miami_beach";
    const editLighting = lighting ?? "sunset";
    const policy = getTeslaEditPolicy(mergedAnalysis);
    const inputQuality = deriveInputQualityAssessment(mergedAnalysis, inputMeta);
    const falImageUrl = await resolveFalImageUrl(imageUrl);
    const prompt = buildEnhancePrompt({
      background: editBackground,
      lighting: editLighting,
      analysis: mergedAnalysis,
      sceneAnchor: parsedSceneAnchor,
      retryMode: false,
    });
    const job = await fal.queue.submit(MODEL, {
      input: {
        image_urls: [falImageUrl],
        prompt,
        resolution: PREVIEW_RESOLUTION,
        aspect_ratio: "3:2",
      },
    });
    const queuedRequestId = getRequestId(job);
    if (!queuedRequestId) {
      return NextResponse.json({ error: "Fal job did not return a request ID" }, { status: 500 });
    }

    return NextResponse.json({
      requestId: queuedRequestId,
      status: getQueueStatus(job),
      policy,
      inputQuality,
      previewResolution: PREVIEW_RESOLUTION,
    });
  } catch (err) {
    console.error("Enhance error:", err);

    let message = "Failed to enhance image";
    if (err instanceof Error) {
      message = err.message;
      // User-friendly messages for common fal errors
      if (message.includes("401") || message.includes("Unauthorized"))
        message = "FAL_KEY invalid or missing. Check your fal.ai API key.";
      if (message.includes("402") || message.includes("payment"))
        message = "fal.ai quota or payment issue. Check your fal.ai account.";
      if (message.includes("fetch") || message.includes("ENOTFOUND") || message.includes("ECONNREFUSED"))
        message = "Could not reach fal.ai. Check your connection.";
      if (message.includes("image") && message.toLowerCase().includes("url"))
        message = "fal.ai could not fetch the image. Try a different photo.";
      if (message.toLowerCase().includes("downstream service error"))
        message = "fal.ai provider error while generating the image. Wait a moment and retry this photo.";
      if (message.toLowerCase().includes("internal server error"))
        message = "The generation provider returned an internal error. Retry this photo.";
    }

    return NextResponse.json({ error: message }, { status: 500 });
  }
}
