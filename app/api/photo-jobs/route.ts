import { NextResponse } from "next/server";
import { fal } from "@fal-ai/client";
import { configureFalServer } from "@/lib/fal-server";
import { photoJobsNeedAdvance } from "@/lib/photo-job-status";
import {
  cancelPhotoJobsForSet,
  enqueuePhotoJobs,
  listPhotoJobsForClient,
  listPhotoJobsForClientForClerk,
  syncPhotoJobsForSet,
  type StartPhotoJobInput,
} from "@/lib/photo-jobs";
import {
  insertPhotoSetForUser,
  schedulePhotoRetentionCleanup,
  type PhotoSetWriteInput,
} from "@/lib/photo-set-write";
import { loadToolApiWithClerkRead, loadToolApiWithJson } from "@/lib/tool-overlapped-read";
import { type InputPhotoMeta } from "@/lib/photo-analysis";
import { MODEL } from "@/lib/enhance-pipeline";
import { createToolRequestId, toolErrorResponse } from "@/lib/tool-observability";

type PhotoJobRequest = {
  action?: "enqueue" | "cancel";
  reason?: string;
  photoSetId?: string;
  createSet?: PhotoSetWriteInput;
  jobs?: Array<{
    photoIndex?: number;
    shotId?: string | null;
    originalUrl?: string;
    background?: string | null;
    lighting?: string | null;
    analysis?: unknown;
    canonicalAnalysis?: unknown;
    sceneAnchor?: unknown;
    inputMeta?: InputPhotoMeta | null;
  }>;
};

function getJobProviderModel(policy: unknown): string {
  if (!policy || typeof policy !== "object") return MODEL;
  const adaptiveRouting = (policy as { adaptiveRouting?: unknown }).adaptiveRouting;
  if (!adaptiveRouting || typeof adaptiveRouting !== "object") return MODEL;
  const model = (adaptiveRouting as { model?: unknown }).model;
  return typeof model === "string" && model.trim() ? model : MODEL;
}

function logPhotoJobsApiEvent(event: string, details: Record<string, unknown>) {
  console.info("[photo-jobs-api]", { event, ...details });
}

export async function GET(req: Request) {
  const requestId = createToolRequestId("api_photo_jobs");
  try {
    const { searchParams } = new URL(req.url);
    const photoSetId = searchParams.get("photo_set_id")?.trim();
    const reason = searchParams.get("reason")?.trim() || null;
    if (!photoSetId) {
      return NextResponse.json({ error: "photo_set_id required" }, { status: 400 });
    }

    const result = await loadToolApiWithClerkRead((clerkUserId) =>
      reason === "active_poll"
        ? listPhotoJobsForClientForClerk(clerkUserId, photoSetId)
        : Promise.resolve(null)
    );
    if (result instanceof NextResponse) return result;
    const { access, data: clerkJobs } = result;

    logPhotoJobsApiEvent("get_jobs_requested", {
      requestId,
      photoSetId,
      reason,
      userId: access.userId,
    });

    // Idle active_poll ticks only need current job rows. Full sync talks to fal
    // and rewrites photos_json — keep that for enqueue/resume and in-flight jobs.
    if (reason === "active_poll") {
      const listed = clerkJobs ?? (await listPhotoJobsForClient(photoSetId, access.userId));
      if (!photoJobsNeedAdvance(listed)) {
        logPhotoJobsApiEvent("get_jobs_idle_skip_sync", {
          requestId,
          photoSetId,
          userId: access.userId,
          totalJobs: listed.length,
        });
        return NextResponse.json({ jobs: listed, requestId });
      }
    }

    const jobs = await syncPhotoJobsForSet(photoSetId, access.userId);
    return NextResponse.json({ jobs, requestId });
  } catch (error) {
    return toolErrorResponse({
      scope: "api/photo-jobs:get",
      requestId,
      error,
      fallbackMessage: "Failed to load photo jobs",
    });
  }
}

export async function POST(req: Request) {
  const requestId = createToolRequestId("api_photo_jobs");
  try {
    const loaded = await loadToolApiWithJson<PhotoJobRequest>(req);
    if (loaded instanceof NextResponse) return loaded;
    const { access, body } = loaded;
    let photoSetId = body.photoSetId?.trim() || "";
    if (!photoSetId && body.createSet?.original_urls?.length) {
      const created = await insertPhotoSetForUser(access.userId, body.createSet);
      photoSetId = created.id;
      schedulePhotoRetentionCleanup(access.userId);
    }
    if (!photoSetId) {
      return NextResponse.json({ error: "photoSetId required" }, { status: 400 });
    }

    if (body.action === "cancel") {
      configureFalServer();
      logPhotoJobsApiEvent("cancel_requested", {
        requestId,
        photoSetId,
        reason: body.reason ?? null,
        userId: access.userId,
      });
      const existingJobs = await listPhotoJobsForClient(photoSetId, access.userId);
      await Promise.allSettled(
        existingJobs
          .filter((job) => job.request_id)
          .map((job) => fal.queue.cancel(getJobProviderModel(job.policy), { requestId: job.request_id as string }))
      );
      await cancelPhotoJobsForSet(photoSetId, access.userId);
      const jobs = await listPhotoJobsForClient(photoSetId, access.userId);
      return NextResponse.json({ jobs, requestId });
    }

    const inputs: StartPhotoJobInput[] = (body.jobs ?? []).flatMap((job) => {
      if (typeof job.photoIndex !== "number" || !job.originalUrl?.trim()) {
        return [];
      }

      return [{
        photoIndex: job.photoIndex,
        shotId: job.shotId ?? null,
        originalUrl: job.originalUrl.trim(),
        background: job.background ?? null,
        lighting: job.lighting ?? null,
        analysis: job.analysis,
        canonicalAnalysis: job.canonicalAnalysis,
        sceneAnchor: job.sceneAnchor,
        inputMeta: job.inputMeta ?? null,
      }];
    });

    if (!inputs.length) {
      return NextResponse.json({ error: "At least one job is required" }, { status: 400 });
    }

    logPhotoJobsApiEvent("enqueue_requested", {
      requestId,
      photoSetId,
      reason: body.reason ?? null,
      userId: access.userId,
      photoIndexes: inputs.map((job) => job.photoIndex),
      totalJobs: inputs.length,
    });
    const jobs = await enqueuePhotoJobs({
      photoSetId,
      userId: access.userId,
      jobs: inputs,
    });

    return NextResponse.json({ jobs, photoSetId, requestId });
  } catch (error) {
    return toolErrorResponse({
      scope: "api/photo-jobs:post",
      requestId,
      error,
      fallbackMessage: "Failed to update photo jobs",
    });
  }
}
