import { NextResponse } from "next/server";
import { fal } from "@fal-ai/client";
import { buildEnhancePrompt, normalizeLightingPresetId } from "@/lib/turo-enhance";
import { getTeslaEditPolicy } from "@/lib/brand-policies";
import {
  deriveInputQualityAssessment,
  mergePhotoWithCanonicalAnalysis,
  normalizePhotoAnalysis,
  normalizeSceneAnchor,
  type InputPhotoMeta,
} from "@/lib/photo-analysis";
import { requireToolApiAccess } from "@/lib/tool-access";
import { createAdminClient } from "@/lib/supabase/admin";
 
const MODEL = "fal-ai/nano-banana-2/edit";
const PREVIEW_RESOLUTION = "4K";

const GENERIC_GENERATION_ERROR =
  "We couldn't process this photo right now. Please try again.";
const GENERIC_INPUT_ERROR =
  "We couldn't process this photo. Try a different image or try again.";
const RESULT_PENDING_STATUS = "RESULT_PENDING";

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

function getProviderErrorMessage(value: unknown) {
  if (!value || typeof value !== "object") return null;
  const record = value as Record<string, unknown>;
  const directError = record.error;
  if (typeof directError === "string" && directError.trim()) {
    return directError.trim();
  }
  if (directError && typeof directError === "object") {
    const nestedError = (directError as Record<string, unknown>).message;
    if (typeof nestedError === "string" && nestedError.trim()) {
      return nestedError.trim();
    }
  }
  const logs = record.logs;
  if (Array.isArray(logs)) {
    for (let index = logs.length - 1; index >= 0; index -= 1) {
      const item = logs[index];
      if (!item || typeof item !== "object") continue;
      const message = (item as Record<string, unknown>).message;
      if (typeof message === "string" && message.trim()) {
        return message.trim();
      }
    }
  }
  return null;
}

function isTerminalQueueStatus(status: string) {
  return status === "FAILED" || status === "CANCELLED";
}

function isTransientProviderError(error: unknown) {
  const message = error instanceof Error ? error.message.toLowerCase() : String(error).toLowerCase();
  return (
    message.includes("downstream service unavailable") ||
    message.includes("service unavailable") ||
    message.includes("temporar") ||
    message.includes("timed out") ||
    message.includes("timeout") ||
    message.includes("fetch failed") ||
    message.includes("try again") ||
    message.includes("rate limit")
  );
}

async function chargeCompletedEnhance(params: {
  userId: string;
  requestId: string;
}) {
  const supabase = createAdminClient();

  const { data: existingCharge, error: existingChargeError } = await supabase
    .from("enhance_charges")
    .select("id")
    .eq("request_id", params.requestId)
    .maybeSingle();

  if (existingChargeError) {
    throw new Error(existingChargeError.message || "Failed to load enhance charge");
  }

  if (existingCharge) {
    return;
  }

  const { data: user, error: userError } = await supabase
    .from("users")
    .select("credits")
    .eq("id", params.userId)
    .single();

  if (userError || !user) {
    throw new Error(userError?.message || "Failed to load user credits");
  }

  const currentCredits = user.credits ?? 0;
  if (currentCredits <= 0) {
    throw new Error("No photos remaining. Add more to continue.");
  }

  const { error: insertError } = await supabase
    .from("enhance_charges")
    .insert({ user_id: params.userId, request_id: params.requestId });

  if (insertError) {
    if (insertError.code === "23505") {
      return;
    }
    throw new Error(insertError.message || "Failed to record enhance charge");
  }

  const { data: updatedUser, error: updateError } = await supabase
    .from("users")
    .update({ credits: currentCredits - 1 })
    .eq("id", params.userId)
    .eq("credits", currentCredits)
    .select("id")
    .maybeSingle();

  if (updateError || !updatedUser) {
    await supabase.from("enhance_charges").delete().eq("request_id", params.requestId);
    throw new Error("Your photo balance changed while this image was finishing. Please try again.");
  }
}

/** Upload image to fal storage so fal.ai can reliably access it. Skip if already a fal.media URL. */
async function resolveFalImageUrl(imageUrl: string): Promise<string> {
  if (imageUrl.includes("fal.media")) return imageUrl;
  const res = await fetch(imageUrl, {
    headers: { "User-Agent": "Shoturo/1.0" },
    signal: AbortSignal.timeout(15000),
  });
  if (!res.ok) throw new Error(`Could not fetch image: ${res.status}`);
  const blob = await res.blob();
  const file = new File([blob], "car.jpg", { type: blob.type || "image/jpeg" });
  return await fal.storage.upload(file);
}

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
        logs: true,
      });
      const queueStatus = getQueueStatus(status);

      if (isTerminalQueueStatus(queueStatus)) {
        const providerMessage = getProviderErrorMessage(status) ?? GENERIC_GENERATION_ERROR;
        console.error("Enhance provider terminal status:", {
          requestId,
          queueStatus,
          providerMessage,
        });
        return NextResponse.json({
          requestId,
          status: queueStatus,
          error: providerMessage,
        });
      }

      if (queueStatus !== "COMPLETED") {
        return NextResponse.json({
          requestId,
          status: queueStatus,
        });
      }

      let result;
      try {
        result = await fal.queue.result(MODEL, { requestId });
      } catch (error) {
        if (isTransientProviderError(error)) {
          console.warn("Enhance result temporarily unavailable:", {
            requestId,
            error: error instanceof Error ? error.message : error,
          });
          return NextResponse.json({
            requestId,
            status: RESULT_PENDING_STATUS,
          });
        }

        const providerMessage =
          error instanceof Error && error.message.trim()
            ? error.message
            : GENERIC_GENERATION_ERROR;
        console.error("Enhance result failed:", {
          requestId,
          error: providerMessage,
        });
        return NextResponse.json({
          requestId,
          status: "FAILED",
          error: providerMessage,
        });
      }

      const images = (result.data as { images?: { url: string }[] })?.images;
      const url = images?.[0]?.url;
      if (!url) {
        console.error("Enhance completed without image:", { requestId });
        return NextResponse.json({
          requestId,
          status: "FAILED",
          error: "The provider finished but did not return an image.",
        });
      }

      try {
        await chargeCompletedEnhance({
          userId: access.userId,
          requestId,
        });
      } catch (error) {
        const message = error instanceof Error ? error.message : "Failed to deduct photo balance";
        const statusCode = message.includes("No photos remaining") ? 402 : 409;
        console.error("Enhance credit charge failed:", {
          requestId,
          userId: access.userId,
          error: message,
        });
        return NextResponse.json({ error: message, requestId }, { status: statusCode });
      }

      return NextResponse.json({
        requestId,
        status: "COMPLETED",
        url,
      });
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

    const parsedAnalysis = analysis ? normalizePhotoAnalysis(analysis) : null;
    const parsedCanonicalAnalysis = canonicalAnalysis ? normalizePhotoAnalysis(canonicalAnalysis) : null;
    const mergedAnalysis = mergePhotoWithCanonicalAnalysis(parsedAnalysis, parsedCanonicalAnalysis);
    const parsedSceneAnchor = normalizeSceneAnchor(sceneAnchor);
    const editBackground = background ?? "miami_beach";
    const editLighting = normalizeLightingPresetId(lighting ?? "sunset");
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
      console.error("Enhance error: missing request ID from provider");
      return NextResponse.json({ error: GENERIC_GENERATION_ERROR }, { status: 500 });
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

    let message = GENERIC_GENERATION_ERROR;
    if (err instanceof Error) {
      const rawMessage = err.message.toLowerCase();
      if (
        rawMessage.includes("image") ||
        rawMessage.includes("url") ||
        rawMessage.includes("unprocessable entity") ||
        rawMessage.includes("error validating the input")
      ) {
        message = GENERIC_INPUT_ERROR;
      }
    }

    return NextResponse.json({ error: message }, { status: 500 });
  }
}
