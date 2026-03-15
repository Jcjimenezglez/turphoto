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
        logs: false,
      });
      const queueStatus = getQueueStatus(status);

      if (queueStatus !== "COMPLETED") {
        return NextResponse.json({
          requestId,
          status: queueStatus,
        });
      }

      const supabase = createAdminClient();

      const { data: existingCharge } = await supabase
        .from("enhance_charges")
        .select("id")
        .eq("request_id", requestId)
        .maybeSingle();

      if (!existingCharge) {
        const { error: insertError } = await supabase
          .from("enhance_charges")
          .insert({ user_id: access.userId, request_id: requestId });

        if (!insertError) {
          const { data: user } = await supabase
            .from("users")
            .select("credits")
            .eq("id", access.userId)
            .single();

          if (user) {
            const currentCredits = user.credits ?? 0;
            if (currentCredits <= 0) {
              return NextResponse.json(
                { error: "No photos remaining. Add more to continue.", requestId },
                { status: 402 }
              );
            }
            const { error: updateError } = await supabase
              .from("users")
              .update({ credits: currentCredits - 1 })
              .eq("id", access.userId);
            if (updateError) {
              console.error("Credit deduction failed:", updateError);
              return NextResponse.json(
                { error: "Failed to deduct photo balance", requestId },
                { status: 500 }
              );
            }
          }
        }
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
