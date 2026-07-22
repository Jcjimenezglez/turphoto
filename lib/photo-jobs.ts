import "server-only";

import { createAdminClient } from "@/lib/supabase/admin";
import {
  getEnhanceJobStatus,
  getGenericEnhanceError,
  isTerminalQueueStatus,
  isTransientProviderError,
  submitEnhanceJob,
  validateEnhancedPhoto,
  type SubmittedEnhanceRouting,
} from "@/lib/enhance-pipeline";
import { compositeInteriorCabinFromOriginal } from "@/lib/interior-glass-composite";
import { shouldCompositeInteriorGlassCabin } from "@/lib/interior-glass-mask";
import {
  getExteriorDetailShotType,
  getLearningFeedbackSummary,
  normalizePhotoAnalysis,
  normalizePhotoQa,
  type InputPhotoMeta,
} from "@/lib/photo-analysis";
import { buildRetryInstructions, getFinalQaBlockReason } from "@/lib/output-qa";
import {
  type AdaptiveEnhanceModelId,
  type RetryDriftClass,
} from "@/lib/generation-routing";
import { getTeslaCueTuningHints } from "@/lib/tesla-cue-library";
import {
  buildSessionDisagreementLog,
  buildTeslaFailureCorpusEntry,
} from "@/lib/tesla-failure-corpus";
import { normalizeOriginalUrlKey } from "@/lib/photo-set-dedupe";

export type PhotoJobStatus =
  | "queued"
  | "submitting"
  | "provider_pending"
  | "result_pending"
  | "done"
  | "failed"
  | "cancelled";

type PhotoJobRow = {
  id: string;
  photo_set_id: string;
  user_id: string;
  photo_index: number;
  shot_id: string | null;
  original_url: string;
  enhanced_url: string | null;
  background: string | null;
  lighting: string | null;
  analysis: unknown;
  canonical_analysis: unknown;
  scene_anchor: unknown;
  input_meta: InputPhotoMeta | null;
  input_quality: unknown;
  output_quality: unknown;
  policy: unknown;
  qa: unknown;
  better_than_input: boolean | null;
  request_id: string | null;
  provider_status: string | null;
  status: PhotoJobStatus;
  error: string | null;
  attempt_count: number;
  created_at: string;
  updated_at: string;
  started_at: string | null;
  completed_at: string | null;
};

/** All columns — used for worker/sync (advanceJob, merge). Explicit list avoids surprises vs select("*"). */
const PHOTO_JOB_SELECT_FULL =
  "id, photo_set_id, user_id, photo_index, shot_id, original_url, enhanced_url, background, lighting, analysis, canonical_analysis, scene_anchor, input_meta, input_quality, output_quality, policy, qa, better_than_input, request_id, provider_status, status, error, attempt_count, created_at, updated_at, started_at, completed_at";

/**
 * Subset for JSON to browser — omits large/heavy fields not needed by applyPersistedJobsToPhotos.
 * Saves egress on every GET /api/photo-jobs and photo-sets/[id].
 */
const PHOTO_JOB_SELECT_CLIENT =
  "photo_index, original_url, status, request_id, provider_status, enhanced_url, error, qa, input_quality, output_quality, policy, better_than_input, created_at, updated_at, started_at";

export type PhotoJobClientRow = Pick<
  PhotoJobRow,
  | "photo_index"
  | "original_url"
  | "status"
  | "request_id"
  | "provider_status"
  | "enhanced_url"
  | "error"
  | "qa"
  | "input_quality"
  | "output_quality"
  | "policy"
  | "better_than_input"
  | "created_at"
  | "updated_at"
  | "started_at"
>;

type PhotoSetRow = {
  id: string;
  original_urls: string[];
  enhanced_urls: string[] | null;
  photos_json: Array<Record<string, unknown>> | null;
  status: string | null;
};

export type StartPhotoJobInput = {
  photoIndex: number;
  shotId?: string | null;
  originalUrl: string;
  background?: string | null;
  lighting?: string | null;
  analysis?: unknown;
  canonicalAnalysis?: unknown;
  sceneAnchor?: unknown;
  inputMeta?: InputPhotoMeta | null;
};

const ACTIVE_JOB_STATUSES = new Set<PhotoJobStatus>([
  "submitting",
  "provider_pending",
  "result_pending",
]);

function logPhotoJobEvent(event: string, details: Record<string, unknown>) {
  console.info("[photo-jobs]", { event, ...details });
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function isMissingListSummaryColumn(error: { message?: string; details?: string } | null) {
  const message = `${error?.message ?? ""} ${error?.details ?? ""}`.toLowerCase();
  return (
    message.includes("list_thumb_enhanced_url") ||
    message.includes("enhanced_count") ||
    message.includes("last_activity_at")
  );
}

type JobRuntimePolicy = {
  adaptiveRouting?: SubmittedEnhanceRouting;
  retryMode?: boolean;
  retryClass?: RetryDriftClass | null;
  retryInstructions?: string[];
};

function getJobRuntimePolicy(value: unknown): JobRuntimePolicy {
  if (!isPlainObject(value)) return {};
  const adaptiveRouting = isPlainObject(value.adaptiveRouting)
    ? (value.adaptiveRouting as unknown as SubmittedEnhanceRouting)
    : undefined;
  const retryInstructions = Array.isArray(value.retryInstructions)
    ? value.retryInstructions.filter((item): item is string => typeof item === "string")
    : [];
  return {
    adaptiveRouting,
    retryMode: value.retryMode === true,
    retryClass: typeof value.retryClass === "string" ? (value.retryClass as RetryDriftClass) : null,
    retryInstructions,
  };
}

function getErrorMessage(error: unknown) {
  return error instanceof Error ? error.message : String(error);
}

function shouldHideRejectedOutput(analysis: ReturnType<typeof normalizePhotoAnalysis>, retryClass: RetryDriftClass | null) {
  if (!analysis)
    return (
      retryClass === "crop_drift" ||
      retryClass === "wheel_drift" ||
      retryClass === "interior_layout_drift" ||
      retryClass === "interior_scene_contract_drift"
    );
  const compositionLockedInput =
    Boolean(getExteriorDetailShotType(analysis)) ||
    analysis.photoType === "dashboard" ||
    analysis.cropState === "tight_crop" ||
    analysis.cropState === "partial_cutoff" ||
    analysis.cropState === "occluded";
  if (compositionLockedInput) return true;
  return (
    retryClass === "crop_drift" ||
    retryClass === "wheel_drift" ||
    retryClass === "interior_layout_drift" ||
    retryClass === "interior_scene_contract_drift"
  );
}

function isTransientJobSyncError(error: unknown) {
  const message = getErrorMessage(error).toLowerCase();
  return (
    isTransientProviderError(error) ||
    message.includes("fetch failed") ||
    message.includes("network") ||
    message.includes("socket") ||
    message.includes("dns")
  );
}

function canRecoverJobAfterTransientFailure(job: PhotoJobRow) {
  const providerStatus = (job.provider_status ?? "").trim();
  if (job.status !== "failed" || !job.request_id || !providerStatus) {
    return false;
  }
  if (providerStatus === "COMPLETED" || isTerminalQueueStatus(providerStatus)) {
    return false;
  }
  return isTransientJobSyncError(job.error ?? "");
}

function mergeJobPolicy(existing: unknown, patch: Partial<Record<string, unknown>>) {
  return {
    ...(isPlainObject(existing) ? existing : {}),
    ...patch,
  };
}

function jobRecencyMs(job: PhotoJobRow): number {
  const raw = job.completed_at ?? job.updated_at ?? job.started_at ?? job.created_at ?? "";
  const t = Date.parse(raw);
  return Number.isFinite(t) ? t : 0;
}

/**
 * Resolves the job row for a slot. Ignores stale rows where `photo_index` matches but
 * `original_url` belongs to a replaced upload — those caused wrong enhanced images
 * (e.g. "next session" output on the previous original).
 */
function pickJobForPhotoSlot(
  jobs: PhotoJobRow[],
  photoIndex: number,
  slotOriginalUrl: string
): PhotoJobRow | undefined {
  const normalizedSlot = normalizeOriginalUrlKey(slotOriginalUrl);
  const atIndex = jobs.filter((j) => j.photo_index === photoIndex);
  if (!atIndex.length) return undefined;

  const matching = atIndex.filter((j) => {
    const ju = (j.original_url ?? "").trim();
    return !ju || normalizeOriginalUrlKey(ju) === normalizedSlot;
  });

  if (!matching.length) return undefined;

  return matching.reduce((best, cur) => (jobRecencyMs(cur) >= jobRecencyMs(best) ? cur : best));
}

/** Small row for sync — avoids loading `photos_json` when merge can use jobs only. */
async function getPhotoSetMeta(photoSetId: string, userId: string) {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("photo_sets")
    .select("id, original_urls, enhanced_urls, status")
    .eq("id", photoSetId)
    .eq("user_id", userId)
    .maybeSingle();

  if (error) {
    throw new Error(error.message || "Failed to load photo set");
  }
  if (!data) {
    throw new Error("Photo set not found");
  }

  return data as Pick<PhotoSetRow, "id" | "original_urls" | "enhanced_urls" | "status">;
}

/** Loads only `photos_json` when slots need prior client state or jobs are still in-flight. */
async function getPhotoSetPhotosJsonOnly(photoSetId: string, userId: string) {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("photo_sets")
    .select("photos_json")
    .eq("id", photoSetId)
    .eq("user_id", userId)
    .maybeSingle();

  if (error) {
    throw new Error(error.message || "Failed to load photo set photos_json");
  }
  const raw = data?.photos_json;
  return Array.isArray(raw) ? raw : [];
}

async function listPhotoJobsWithSelect(photoSetId: string, userId: string, select: string) {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("photo_jobs")
    .select(select)
    .eq("photo_set_id", photoSetId)
    .eq("user_id", userId)
    .order("photo_index", { ascending: true });

  if (error) {
    throw new Error(error.message || "Failed to load photo jobs");
  }

  return data ?? [];
}

async function listPhotoJobsFull(photoSetId: string, userId: string): Promise<PhotoJobRow[]> {
  const rows = await listPhotoJobsWithSelect(photoSetId, userId, PHOTO_JOB_SELECT_FULL);
  return rows as unknown as PhotoJobRow[];
}

/** Slim rows for API responses to the browser (lower egress). */
export async function listPhotoJobsForClient(photoSetId: string, userId: string): Promise<PhotoJobClientRow[]> {
  const rows = await listPhotoJobsWithSelect(photoSetId, userId, PHOTO_JOB_SELECT_CLIENT);
  return rows as unknown as PhotoJobClientRow[];
}

async function updatePhotoJob(jobId: string, patch: Partial<PhotoJobRow>) {
  const supabase = createAdminClient();
  const { error } = await supabase.from("photo_jobs").update(patch).eq("id", jobId);
  if (error) {
    throw new Error(error.message || "Failed to update photo job");
  }
}

async function claimQueuedJob(jobId: string) {
  const supabase = createAdminClient();
  const now = new Date().toISOString();
  const { data, error } = await supabase
    .from("photo_jobs")
    .update({
      status: "submitting",
      error: null,
      updated_at: now,
    })
    .eq("id", jobId)
    .eq("status", "queued")
    .select("id")
    .maybeSingle();

  if (error) {
    throw new Error(error.message || "Failed to claim queued photo job");
  }

  return Boolean(data);
}

async function syncPhotoSetFromJobs(photoSetId: string, userId: string, preloadedJobs?: PhotoJobRow[]) {
  const supabase = createAdminClient();
  const jobs =
    preloadedJobs !== undefined ? preloadedJobs : await listPhotoJobsFull(photoSetId, userId);
  const meta = await getPhotoSetMeta(photoSetId, userId);

  const originalUrls = meta.original_urls ?? [];
  const jobIndexHas = new Set(
    originalUrls
      .map((url, index) => (pickJobForPhotoSlot(jobs, index, url) ? index : null))
      .filter((v): v is number => v !== null)
  );
  const hasPipelineActivity = jobs.some(
    (job) => ACTIVE_JOB_STATUSES.has(job.status) || job.status === "queued"
  );
  const anySlotWithoutJob = originalUrls.some((_, index) => !jobIndexHas.has(index));

  const existingEntries: Array<Record<string, unknown>> =
    hasPipelineActivity || anySlotWithoutJob
      ? (await getPhotoSetPhotosJsonOnly(photoSetId, userId)) as Array<Record<string, unknown>>
      : [];

  const set: PhotoSetRow = { ...meta, original_urls: originalUrls, photos_json: existingEntries };
  const nextEntries = set.original_urls.map((originalUrl, index) => {
    const existingEntry = isPlainObject(existingEntries[index]) ? { ...existingEntries[index] } : {};
    const job = pickJobForPhotoSlot(jobs, index, originalUrl);
    if (!job) {
      const prevUrl =
        typeof existingEntry.original_url === "string" ? existingEntry.original_url.trim() : "";
      const sameOriginal =
        !prevUrl || normalizeOriginalUrlKey(prevUrl) === normalizeOriginalUrlKey(originalUrl);
      if (sameOriginal) {
        return {
          original_url: originalUrl,
          ...existingEntry,
        };
      }
      const cleared = { ...existingEntry };
      delete cleared.enhanced_url;
      delete cleared.qa;
      delete cleared.output_quality;
      delete cleared.fal_request_id;
      delete cleared.fal_status;
      delete cleared.error;
      delete cleared.better_than_input;
      delete cleared.policy;
      delete cleared.feedback_summary;
      delete cleared.cue_tuning_hints;
      delete cleared.retry_instructions;
      delete cleared.failure_corpus_entry;
      delete cleared.adaptive_routing;
      delete cleared.retry_class;
      cleared.status = "queued";
      return {
        original_url: originalUrl,
        ...cleared,
      };
    }

    const nextEntry: Record<string, unknown> = {
      ...existingEntry,
      original_url: job.original_url || originalUrl,
      shot_id: job.shot_id ?? existingEntry.shot_id ?? null,
      analysis: job.analysis ?? existingEntry.analysis ?? null,
      input_quality: job.input_quality ?? existingEntry.input_quality ?? null,
      output_quality: job.output_quality ?? existingEntry.output_quality ?? null,
      policy: job.policy ?? existingEntry.policy ?? null,
      qa: job.qa ?? existingEntry.qa ?? null,
      better_than_input:
        typeof job.better_than_input === "boolean"
          ? job.better_than_input
          : existingEntry.better_than_input ?? null,
      fal_request_id: job.request_id,
      fal_status: job.provider_status ?? existingEntry.fal_status ?? null,
      error: job.error,
      adaptive_routing:
        getJobRuntimePolicy(job.policy).adaptiveRouting ?? existingEntry.adaptive_routing ?? null,
      retry_class: getJobRuntimePolicy(job.policy).retryClass ?? existingEntry.retry_class ?? null,
      status:
        job.status === "done"
          ? "done"
          : job.status === "failed" || job.status === "cancelled"
            ? "error"
            : "processing",
      ...(function () {
        const normalizedAnalysis = job.analysis ? normalizePhotoAnalysis(job.analysis) : null;
        const normalizedQa = job.qa ? normalizePhotoQa(job.qa) : null;
        const feedbackSummary = getLearningFeedbackSummary({
          analysis: normalizedAnalysis,
          qa: normalizedQa,
        });
        const cueTuningHints = getTeslaCueTuningHints({
          modelFamily: normalizedAnalysis?.model,
          feedbackCodes: feedbackSummary.topCodes,
        });
        const finalQaBlockReason =
          normalizedAnalysis && normalizedQa
            ? getFinalQaBlockReason({
                qa: normalizedQa,
                analysis: normalizedAnalysis,
              })
            : null;
        const retryInstructions =
          normalizedAnalysis && normalizedQa
            ? buildRetryInstructions({
                analysis: normalizedAnalysis,
                qa: normalizedQa,
                finalQaBlockReason,
              })
            : Array.isArray(existingEntry.retry_instructions)
              ? existingEntry.retry_instructions.filter(
                  (item): item is string => typeof item === "string"
                )
              : [];
        const failureCorpusEntry =
          normalizedQa || job.error || job.status === "failed" || job.status === "done"
            ? buildTeslaFailureCorpusEntry({
                analysis: normalizedAnalysis,
                qa: normalizedQa,
                originalUrl: job.original_url,
                enhancedUrl: job.enhanced_url,
                shotId: job.shot_id,
                background: job.background,
                lighting: job.lighting,
                retryInstructions,
                cueTuningHints,
                finalQaBlockReason,
                error: job.error,
                outcome:
                  job.status === "done" && !job.error && normalizedQa?.decision === "pass"
                    ? "accepted"
                    : job.status === "failed"
                      ? "job_failed"
                      : "qa_failed",
              })
            : null;
        return {
          feedback_summary: feedbackSummary,
          cue_tuning_hints: cueTuningHints,
          retry_instructions: retryInstructions,
          failure_corpus_entry: failureCorpusEntry,
        };
      })(),
    };

    if (job.enhanced_url) {
      nextEntry.enhanced_url = job.enhanced_url;
    }

    if (job.background || job.lighting) {
      nextEntry.inputs = {
        ...(isPlainObject(existingEntry.inputs) ? existingEntry.inputs : {}),
        ...(job.background ? { background: job.background } : {}),
        ...(job.lighting ? { lighting: job.lighting } : {}),
      };
    }

    nextEntry.set_context = {
      ...(isPlainObject(existingEntry.set_context) ? existingEntry.set_context : {}),
      canonical_feedback: getLearningFeedbackSummary({
        analysis: job.canonical_analysis ? normalizePhotoAnalysis(job.canonical_analysis) : null,
        qa: null,
      }),
      session_disagreement_logs: buildSessionDisagreementLog(
        job.canonical_analysis ? normalizePhotoAnalysis(job.canonical_analysis) : null
      ),
    };

    return nextEntry;
  });

  const nextEnhancedUrls = nextEntries.map((entry) => {
    const enhancedUrl = entry.enhanced_url;
    return typeof enhancedUrl === "string" ? enhancedUrl : "";
  });

  const hasActive = jobs.some((job) => ACTIVE_JOB_STATUSES.has(job.status) || job.status === "queued");
  const hasFailure = jobs.some((job) => job.status === "failed");
  const hasEnhanced = nextEntries.some((entry) => typeof entry.enhanced_url === "string" && entry.enhanced_url);

  const nextStatus = hasActive ? "processing" : hasEnhanced ? "done" : hasFailure ? "error" : "draft";
  const currentEnhancedUrls = Array.isArray(set.enhanced_urls)
    ? set.enhanced_urls.map((value) => (typeof value === "string" ? value : ""))
    : [];
  const photosJsonChanged = JSON.stringify(existingEntries) !== JSON.stringify(nextEntries);
  const enhancedUrlsChanged = JSON.stringify(currentEnhancedUrls) !== JSON.stringify(nextEnhancedUrls);
  const statusChanged = set.status !== nextStatus;

  if (!photosJsonChanged && !enhancedUrlsChanged && !statusChanged) {
    return;
  }

  const trimmedEnhanced = nextEnhancedUrls.map((u) => (typeof u === "string" ? u.trim() : ""));
  const firstThumb = trimmedEnhanced.find((u) => u.length > 0) ?? null;
  const enhancedCount = trimmedEnhanced.filter((u) => u.length > 0).length;

  const fullUpdate = {
    photos_json: nextEntries,
    enhanced_urls: nextEnhancedUrls,
    status: nextStatus,
    list_thumb_enhanced_url: firstThumb,
    enhanced_count: enhancedCount,
    last_activity_at: new Date().toISOString(),
  };

  let { error } = await supabase.from("photo_sets").update(fullUpdate).eq("id", photoSetId).eq("user_id", userId);

  if (error && isMissingListSummaryColumn(error)) {
    const {
      list_thumb_enhanced_url: _t,
      enhanced_count: _c,
      last_activity_at: _l,
      ...legacyUpdate
    } = fullUpdate;
    void _t;
    void _c;
    void _l;
    ({ error } = await supabase.from("photo_sets").update(legacyUpdate).eq("id", photoSetId).eq("user_id", userId));
  }

  if (error) {
    throw new Error(error.message || "Failed to sync photo set jobs");
  }
}

async function submitQueuedJob(job: PhotoJobRow) {
  const now = new Date().toISOString();
  logPhotoJobEvent("submit_started", {
    jobId: job.id,
    photoSetId: job.photo_set_id,
    userId: job.user_id,
    photoIndex: job.photo_index,
    attemptCount: job.attempt_count,
    background: job.background,
    lighting: job.lighting,
  });
  const claimed = await claimQueuedJob(job.id);
  if (!claimed) {
    logPhotoJobEvent("submit_skipped_already_claimed", {
      jobId: job.id,
      photoSetId: job.photo_set_id,
      userId: job.user_id,
      photoIndex: job.photo_index,
    });
    return;
  }

  try {
    const submitted = await submitEnhanceJob({
      imageUrl: job.original_url,
      background: job.background ?? undefined,
      lighting: job.lighting ?? undefined,
      analysis: job.analysis,
      canonicalAnalysis: job.canonical_analysis,
      sceneAnchor: job.scene_anchor,
      inputMeta: job.input_meta ?? undefined,
      userId: job.user_id,
    });

    await updatePhotoJob(job.id, {
      request_id: submitted.requestId,
      provider_status: submitted.status,
      input_quality: submitted.inputQuality,
      policy: submitted.policy,
      status: "provider_pending",
      attempt_count: (job.attempt_count ?? 0) + 1,
      started_at: now,
      updated_at: now,
      error: null,
    });
    logPhotoJobEvent("submit_succeeded", {
      jobId: job.id,
      photoSetId: job.photo_set_id,
      userId: job.user_id,
      photoIndex: job.photo_index,
      requestId: submitted.requestId,
      providerStatus: submitted.status,
    });
  } catch (error) {
    logPhotoJobEvent("submit_failed", {
      jobId: job.id,
      photoSetId: job.photo_set_id,
      userId: job.user_id,
      photoIndex: job.photo_index,
      error: error instanceof Error ? error.message : String(error),
    });
    await updatePhotoJob(job.id, {
      status: "failed",
      error: getGenericEnhanceError(error),
      updated_at: now,
      completed_at: now,
    });
  }
}

async function advanceJob(job: PhotoJobRow) {
  const now = new Date().toISOString();
  const runtimePolicy = getJobRuntimePolicy(job.policy);
  if (!job.request_id) {
    if (job.status === "submitting") {
      logPhotoJobEvent("advance_waiting_for_request_id", {
        jobId: job.id,
        photoSetId: job.photo_set_id,
        userId: job.user_id,
        photoIndex: job.photo_index,
      });
      return;
    }
    logPhotoJobEvent("advance_missing_request_id", {
      jobId: job.id,
      photoSetId: job.photo_set_id,
      userId: job.user_id,
      photoIndex: job.photo_index,
    });
    await updatePhotoJob(job.id, {
      status: "failed",
      error: "We couldn't process this photo right now. Please try again.",
      updated_at: now,
      completed_at: now,
    });
    return;
  }

  try {
    const status = await getEnhanceJobStatus({
      requestId: job.request_id,
      userId: job.user_id,
      model: runtimePolicy.adaptiveRouting?.model as AdaptiveEnhanceModelId | undefined,
    });

    if (status.status === "COMPLETED") {
      let enhancedUrl = status.url;
      if (!enhancedUrl) {
        logPhotoJobEvent("advance_completed_without_image", {
          jobId: job.id,
          photoSetId: job.photo_set_id,
          userId: job.user_id,
          photoIndex: job.photo_index,
          requestId: job.request_id,
        });
        await updatePhotoJob(job.id, {
          provider_status: "COMPLETED",
          status: "failed",
          error: "The provider finished but did not return an image.",
          completed_at: now,
          updated_at: now,
        });
        return;
      }

      const normalizedAnalysisForComposite = normalizePhotoAnalysis(job.analysis);
      if (shouldCompositeInteriorGlassCabin(normalizedAnalysisForComposite)) {
        try {
          enhancedUrl = await compositeInteriorCabinFromOriginal({
            originalUrl: job.original_url,
            enhancedUrl,
            analysis: normalizedAnalysisForComposite,
          });
          logPhotoJobEvent("interior_glass_cabin_composited", {
            jobId: job.id,
            photoSetId: job.photo_set_id,
            userId: job.user_id,
            photoIndex: job.photo_index,
            requestId: job.request_id,
          });
        } catch (compositeError) {
          logPhotoJobEvent("interior_glass_cabin_composite_failed", {
            jobId: job.id,
            photoSetId: job.photo_set_id,
            userId: job.user_id,
            photoIndex: job.photo_index,
            requestId: job.request_id,
            error:
              compositeError instanceof Error ? compositeError.message : String(compositeError),
          });
          // Keep provider output if composite fails — better a drifted cabin than a failed job.
        }
      }

      const primaryValidation = await validateEnhancedPhoto({
        originalUrl: job.original_url,
        enhancedUrl,
        analysis: job.analysis,
        canonicalAnalysis: job.canonical_analysis,
        sceneAnchor: job.scene_anchor,
        background: job.background ?? undefined,
        lighting: job.lighting ?? undefined,
        inputMeta: job.input_meta ?? undefined,
      });
      const rankedCandidates = [
        {
          url: enhancedUrl,
          promptVariantId: "queued_primary",
          validation: primaryValidation,
        },
      ].sort((a, b) => b.validation.ranking.total - a.validation.ranking.total);
      const bestCandidate = rankedCandidates[0];
      const bestValidation = bestCandidate.validation;
      const normalizedAnalysis = normalizedAnalysisForComposite;
      const nextPolicy = mergeJobPolicy(job.policy, {
        retryMode: false,
        retryClass: bestValidation.retryClass,
        retryInstructions: bestValidation.retryInstructions,
        qaRejectedOutput: !bestValidation.accepted,
        qaRejectedReason: !bestValidation.accepted ? bestValidation.error : null,
      });

      if (!bestValidation.accepted) {
        const hideRejectedOutput = shouldHideRejectedOutput(normalizedAnalysis, bestValidation.retryClass);
        if (hideRejectedOutput) {
          await updatePhotoJob(job.id, {
            provider_status: "COMPLETED",
            status: "failed",
            enhanced_url: null,
            qa: bestValidation.qa,
            output_quality: {
              ...bestValidation.outputQuality,
              ranking: bestValidation.ranking,
              qaRejected: true,
              qaRejectedReason: bestValidation.error,
              candidateDiagnostics: rankedCandidates.map((candidate) => ({
                promptVariantId: candidate.promptVariantId,
                accepted: candidate.validation.accepted,
                retryClass: candidate.validation.retryClass,
                rankScore: candidate.validation.ranking.total,
                subscores: candidate.validation.ranking.subscores,
                betterThanInput: candidate.validation.betterThanInput,
              })),
            },
            better_than_input: bestValidation.betterThanInput,
            error: bestValidation.error,
            completed_at: now,
            updated_at: now,
            policy: nextPolicy,
          });
          logPhotoJobEvent("advance_failed_qa_rejected_output", {
            jobId: job.id,
            photoSetId: job.photo_set_id,
            userId: job.user_id,
            photoIndex: job.photo_index,
            requestId: job.request_id,
            error: bestValidation.error,
            feedbackCodes: bestValidation.feedbackSummary.topCodes,
            retryClass: bestValidation.retryClass,
            rankScore: bestValidation.ranking.total,
            selectedPromptVariant: bestCandidate.promptVariantId,
          });
          return;
        }
        await updatePhotoJob(job.id, {
          provider_status: "COMPLETED",
          status: "done",
          enhanced_url: bestCandidate.url,
          qa: bestValidation.qa,
          output_quality: {
            ...bestValidation.outputQuality,
            ranking: bestValidation.ranking,
            qaRejected: true,
            qaRejectedReason: bestValidation.error,
            candidateDiagnostics: rankedCandidates.map((candidate) => ({
              promptVariantId: candidate.promptVariantId,
              accepted: candidate.validation.accepted,
              retryClass: candidate.validation.retryClass,
              rankScore: candidate.validation.ranking.total,
              subscores: candidate.validation.ranking.subscores,
              betterThanInput: candidate.validation.betterThanInput,
            })),
          },
          better_than_input: bestValidation.betterThanInput,
          error: null,
          completed_at: now,
          updated_at: now,
          policy: nextPolicy,
        });
        logPhotoJobEvent("advance_done_with_hidden_qa_warning", {
          jobId: job.id,
          photoSetId: job.photo_set_id,
          userId: job.user_id,
          photoIndex: job.photo_index,
          requestId: job.request_id,
          error: bestValidation.error,
          feedbackCodes: bestValidation.feedbackSummary.topCodes,
          retryClass: bestValidation.retryClass,
          rankScore: bestValidation.ranking.total,
          selectedPromptVariant: bestCandidate.promptVariantId,
        });
        return;
      }

      await updatePhotoJob(job.id, {
        provider_status: "COMPLETED",
        status: "done",
        enhanced_url: bestCandidate.url,
        qa: bestValidation.qa,
        output_quality: {
          ...bestValidation.outputQuality,
          ranking: bestValidation.ranking,
          candidateDiagnostics: rankedCandidates.map((candidate) => ({
            promptVariantId: candidate.promptVariantId,
            accepted: candidate.validation.accepted,
            retryClass: candidate.validation.retryClass,
            rankScore: candidate.validation.ranking.total,
            subscores: candidate.validation.ranking.subscores,
            betterThanInput: candidate.validation.betterThanInput,
          })),
        },
        better_than_input: bestValidation.betterThanInput,
        error: null,
        completed_at: now,
        updated_at: now,
        policy: nextPolicy,
      });
      logPhotoJobEvent("advance_done", {
        jobId: job.id,
        photoSetId: job.photo_set_id,
        userId: job.user_id,
        photoIndex: job.photo_index,
        requestId: job.request_id,
        betterThanInput: bestValidation.betterThanInput,
        error: null,
        feedbackCodes: bestValidation.feedbackSummary.topCodes,
        retryClass: bestValidation.retryClass,
        rankScore: bestValidation.ranking.total,
        selectedPromptVariant: bestCandidate.promptVariantId,
      });
      return;
    }

    if (status.status === "FAILED" || status.status === "CANCELLED") {
      logPhotoJobEvent("advance_terminal_provider_status", {
        jobId: job.id,
        photoSetId: job.photo_set_id,
        userId: job.user_id,
        photoIndex: job.photo_index,
        requestId: job.request_id,
        providerStatus: status.status,
        error: status.error,
      });
      await updatePhotoJob(job.id, {
        provider_status: status.status,
        status: status.status === "CANCELLED" ? "cancelled" : "failed",
        error: status.error,
        completed_at: now,
        updated_at: now,
      });
      return;
    }

    await updatePhotoJob(job.id, {
      provider_status: status.status,
      status: status.status === "RESULT_PENDING" ? "result_pending" : "provider_pending",
      updated_at: now,
    });
    logPhotoJobEvent("advance_pending", {
      jobId: job.id,
      photoSetId: job.photo_set_id,
      userId: job.user_id,
      photoIndex: job.photo_index,
      requestId: job.request_id,
      providerStatus: status.status,
    });
  } catch (error) {
    const errorMessage = getErrorMessage(error);
    if (isTransientJobSyncError(error)) {
      logPhotoJobEvent("advance_transient_error", {
        jobId: job.id,
        photoSetId: job.photo_set_id,
        userId: job.user_id,
        photoIndex: job.photo_index,
        requestId: job.request_id,
        providerStatus: job.provider_status,
        error: errorMessage,
      });
      return;
    }
    logPhotoJobEvent("advance_failed", {
      jobId: job.id,
      photoSetId: job.photo_set_id,
      userId: job.user_id,
      photoIndex: job.photo_index,
      requestId: job.request_id,
      error: errorMessage,
    });
    await updatePhotoJob(job.id, {
      status: "failed",
      error: errorMessage || "Failed to advance this edit.",
      completed_at: now,
      updated_at: now,
    });
  }
}

export async function syncPhotoJobsForSet(photoSetId: string, userId: string) {
  let jobs = await listPhotoJobsFull(photoSetId, userId);
  logPhotoJobEvent("sync_started", {
    photoSetId,
    userId,
    totalJobs: jobs.length,
    activeJobs: jobs.filter((job) => ACTIVE_JOB_STATUSES.has(job.status)).length,
    queuedJobs: jobs.filter((job) => job.status === "queued").length,
  });

  const recoverableJobs = jobs.filter(canRecoverJobAfterTransientFailure);
  if (recoverableJobs.length > 0) {
    const recoveredAt = new Date().toISOString();
    for (const job of recoverableJobs) {
      const nextStatus: PhotoJobStatus =
        job.provider_status === "RESULT_PENDING" ? "result_pending" : "provider_pending";
      await updatePhotoJob(job.id, {
        status: nextStatus,
        error: null,
        completed_at: null,
        updated_at: recoveredAt,
      });
      logPhotoJobEvent("sync_recovered_transient_failure", {
        photoSetId,
        userId,
        jobId: job.id,
        photoIndex: job.photo_index,
        requestId: job.request_id,
        providerStatus: job.provider_status,
        previousError: job.error,
        recoveredStatus: nextStatus,
      });
    }
    jobs = await listPhotoJobsFull(photoSetId, userId);
  }

  for (const job of jobs) {
    if (ACTIVE_JOB_STATUSES.has(job.status)) {
      await advanceJob(job);
    }
  }

  jobs = await listPhotoJobsFull(photoSetId, userId);
  const hasActive = jobs.some((job) => ACTIVE_JOB_STATUSES.has(job.status));
  if (!hasActive) {
    const nextQueued = jobs.find((job) => job.status === "queued");
    if (nextQueued) {
      logPhotoJobEvent("sync_promoting_queued_job", {
        photoSetId,
        userId,
        jobId: nextQueued.id,
        photoIndex: nextQueued.photo_index,
      });
      await submitQueuedJob(nextQueued);
      jobs = await listPhotoJobsFull(photoSetId, userId);
    }
  }

  await syncPhotoSetFromJobs(photoSetId, userId, jobs);
  logPhotoJobEvent("sync_completed", {
    photoSetId,
    userId,
    totalJobs: jobs.length,
    doneJobs: jobs.filter((job) => job.status === "done").length,
    failedJobs: jobs.filter((job) => job.status === "failed").length,
    queuedJobs: jobs.filter((job) => job.status === "queued").length,
    activeJobs: jobs.filter((job) => ACTIVE_JOB_STATUSES.has(job.status)).length,
  });
  return listPhotoJobsForClient(photoSetId, userId);
}

export async function enqueuePhotoJobs(params: {
  photoSetId: string;
  userId: string;
  jobs: StartPhotoJobInput[];
}) {
  const supabase = createAdminClient();
  const now = new Date().toISOString();
  const existingJobs = await listPhotoJobsFull(params.photoSetId, params.userId);
  const activeJobByPhotoIndex = new Map<number, PhotoJobRow>();
  for (const job of existingJobs) {
    if (job.status === "queued" || ACTIVE_JOB_STATUSES.has(job.status)) {
      activeJobByPhotoIndex.set(job.photo_index, job);
    }
  }

  const skippedPhotoIndexes: number[] = [];
  const payload = params.jobs
    .filter((job) => {
      const existingJob = activeJobByPhotoIndex.get(job.photoIndex);
      if (!existingJob) {
        return true;
      }

      const sameOriginal =
        normalizeOriginalUrlKey(existingJob.original_url) === normalizeOriginalUrlKey(job.originalUrl);
      if (!sameOriginal) {
        return true;
      }

      skippedPhotoIndexes.push(job.photoIndex);
      return false;
    })
    .map((job) => ({
    photo_set_id: params.photoSetId,
    user_id: params.userId,
    photo_index: job.photoIndex,
    shot_id: job.shotId ?? null,
    original_url: job.originalUrl,
    background: job.background ?? null,
    lighting: job.lighting ?? null,
    analysis: job.analysis ?? null,
    canonical_analysis: job.canonicalAnalysis ?? null,
    scene_anchor: job.sceneAnchor ?? null,
    input_meta: job.inputMeta ?? null,
    enhanced_url: null,
    input_quality: null,
    output_quality: null,
    policy: null,
    qa: null,
    better_than_input: null,
    request_id: null,
    provider_status: null,
    status: "queued",
    error: null,
    attempt_count: 0,
    started_at: null,
    completed_at: null,
    updated_at: now,
  }));

  if (payload.length > 0) {
    const { error } = await supabase
      .from("photo_jobs")
      .upsert(payload, { onConflict: "photo_set_id,photo_index" });

    if (error) {
      throw new Error(error.message || "Failed to enqueue photo jobs");
    }
  }

  logPhotoJobEvent("enqueue_requested", {
    photoSetId: params.photoSetId,
    userId: params.userId,
    photoIndexes: params.jobs.map((job) => job.photoIndex),
    existingActivePhotoIndexes: Array.from(activeJobByPhotoIndex.keys()),
    skippedPhotoIndexes,
    enqueuedPhotoIndexes: payload.map((job) => job.photo_index),
    totalJobs: params.jobs.length,
    freshEnqueueCount: payload.length,
  });

  return syncPhotoJobsForSet(params.photoSetId, params.userId);
}

export async function cancelPhotoJobsForSet(photoSetId: string, userId: string) {
  const supabase = createAdminClient();
  const jobs = await listPhotoJobsFull(photoSetId, userId);
  const activeRequestIds = jobs
    .filter((job) => (ACTIVE_JOB_STATUSES.has(job.status) || job.status === "queued") && job.request_id)
    .map((job) => job.request_id as string);

  const now = new Date().toISOString();
  if (activeRequestIds.length > 0) {
    const { error } = await supabase
      .from("photo_jobs")
      .update({
        status: "cancelled",
        error: "Stopped by user.",
        completed_at: now,
        updated_at: now,
      })
      .eq("photo_set_id", photoSetId)
      .eq("user_id", userId)
      .in("request_id", activeRequestIds);

    if (error) {
      throw new Error(error.message || "Failed to cancel active jobs");
    }
  }

  const { error } = await supabase
    .from("photo_jobs")
    .update({
      status: "cancelled",
      error: "Stopped by user.",
      completed_at: now,
      updated_at: now,
    })
    .eq("photo_set_id", photoSetId)
    .eq("user_id", userId)
    .eq("status", "queued");

  if (error) {
    throw new Error(error.message || "Failed to cancel queued jobs");
  }

  await syncPhotoSetFromJobs(photoSetId, userId);
  logPhotoJobEvent("cancel_completed", {
    photoSetId,
    userId,
    cancelledRequestIds: activeRequestIds.length,
    queuedJobs: jobs.filter((job) => job.status === "queued").length,
  });
}
