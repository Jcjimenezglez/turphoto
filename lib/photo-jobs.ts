import "server-only";

import { createAdminClient } from "@/lib/supabase/admin";
import {
  generateAndRankEnhanceCandidates,
  getEnhanceJobStatus,
  getGenericEnhanceError,
  submitEnhanceJob,
  validateEnhancedPhoto,
  type SubmittedEnhanceRouting,
} from "@/lib/enhance-pipeline";
import {
  getLearningFeedbackSummary,
  normalizePhotoAnalysis,
  normalizePhotoQa,
  type InputPhotoMeta,
} from "@/lib/photo-analysis";
import { buildRetryInstructions, getFinalQaBlockReason } from "@/lib/output-qa";
import {
  isRetryClassWorthAnotherAttempt,
  type AdaptiveEnhanceModelId,
  type RetryDriftClass,
} from "@/lib/generation-routing";
import { getTeslaCueTuningHints } from "@/lib/tesla-cue-library";
import {
  buildSessionDisagreementLog,
  buildTeslaFailureCorpusEntry,
} from "@/lib/tesla-failure-corpus";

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

function mergeJobPolicy(existing: unknown, patch: Partial<Record<string, unknown>>) {
  return {
    ...(isPlainObject(existing) ? existing : {}),
    ...patch,
  };
}

async function getPhotoSet(photoSetId: string, userId: string) {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("photo_sets")
    .select("id, original_urls, enhanced_urls, photos_json, status")
    .eq("id", photoSetId)
    .eq("user_id", userId)
    .maybeSingle();

  if (error) {
    throw new Error(error.message || "Failed to load photo set");
  }
  if (!data) {
    throw new Error("Photo set not found");
  }

  return data as PhotoSetRow;
}

export async function listPhotoJobsForSet(photoSetId: string, userId: string) {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("photo_jobs")
    .select("*")
    .eq("photo_set_id", photoSetId)
    .eq("user_id", userId)
    .order("photo_index", { ascending: true });

  if (error) {
    throw new Error(error.message || "Failed to load photo jobs");
  }

  return (data ?? []) as PhotoJobRow[];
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

async function syncPhotoSetFromJobs(photoSetId: string, userId: string) {
  const supabase = createAdminClient();
  const [set, jobs] = await Promise.all([
    getPhotoSet(photoSetId, userId),
    listPhotoJobsForSet(photoSetId, userId),
  ]);

  const existingEntries = Array.isArray(set.photos_json) ? set.photos_json : [];
  const nextEntries = set.original_urls.map((originalUrl, index) => {
    const existingEntry = isPlainObject(existingEntries[index]) ? { ...existingEntries[index] } : {};
    const job = jobs.find((item) => item.photo_index === index);
    if (!job) {
      return {
        original_url: originalUrl,
        ...existingEntry,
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

  const { error } = await supabase
    .from("photo_sets")
    .update({
      photos_json: nextEntries,
      enhanced_urls: nextEnhancedUrls,
      status: nextStatus,
    })
    .eq("id", photoSetId)
    .eq("user_id", userId);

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
    const runtimePolicy = getJobRuntimePolicy(job.policy);
    const submitted = await submitEnhanceJob({
      imageUrl: job.original_url,
      background: job.background ?? undefined,
      lighting: job.lighting ?? undefined,
      analysis: job.analysis,
      canonicalAnalysis: job.canonical_analysis,
      sceneAnchor: job.scene_anchor,
      inputMeta: job.input_meta ?? undefined,
      retryMode: runtimePolicy.retryMode ?? false,
      retryInstructions: runtimePolicy.retryInstructions ?? [],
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
      const enhancedUrl = status.url;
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
      const routedCandidateCount = runtimePolicy.adaptiveRouting?.candidateCount ?? 1;
      const extraCandidates =
        routedCandidateCount > 1
          ? await generateAndRankEnhanceCandidates({
              imageUrl: job.original_url,
              analysis: job.analysis,
              canonicalAnalysis: job.canonical_analysis,
              sceneAnchor: job.scene_anchor,
              background: job.background ?? undefined,
              lighting: job.lighting ?? undefined,
              inputMeta: job.input_meta ?? undefined,
              retryMode: runtimePolicy.retryMode ?? false,
              retryInstructions: runtimePolicy.retryInstructions ?? [],
              model:
                (runtimePolicy.adaptiveRouting?.model as AdaptiveEnhanceModelId | undefined) ??
                "fal-ai/nano-banana-2/edit",
              candidateCount: Math.max(0, routedCandidateCount - 1),
            })
          : [];
      const rankedCandidates = [
        {
          url: enhancedUrl,
          promptVariantId: "queued_primary",
          validation: primaryValidation,
        },
        ...extraCandidates,
      ].sort((a, b) => b.validation.ranking.total - a.validation.ranking.total);
      const bestCandidate = rankedCandidates[0];
      const bestValidation = bestCandidate.validation;
      const canRetry =
        !bestValidation.accepted &&
        isRetryClassWorthAnotherAttempt(bestValidation.retryClass) &&
        (job.attempt_count ?? 0) < (runtimePolicy.adaptiveRouting?.retryBudget ?? 1);

      if (canRetry) {
        await updatePhotoJob(job.id, {
          provider_status: null,
          status: "queued",
          request_id: null,
          enhanced_url: null,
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
          started_at: null,
          completed_at: null,
          updated_at: now,
          policy: mergeJobPolicy(job.policy, {
            retryMode: true,
            retryClass: bestValidation.retryClass,
            retryInstructions: bestValidation.retryInstructions,
            lastCandidateDiagnostics: rankedCandidates.map((candidate) => ({
              promptVariantId: candidate.promptVariantId,
              accepted: candidate.validation.accepted,
              retryClass: candidate.validation.retryClass,
              rankScore: candidate.validation.ranking.total,
            })),
          }),
        });
        logPhotoJobEvent("advance_requeued_after_qa", {
          jobId: job.id,
          photoSetId: job.photo_set_id,
          userId: job.user_id,
          photoIndex: job.photo_index,
          requestId: job.request_id,
          retryClass: bestValidation.retryClass,
          rankScore: bestValidation.ranking.total,
        });
        return;
      }

      await updatePhotoJob(job.id, {
        provider_status: "COMPLETED",
        status: bestValidation.accepted ? "done" : "failed",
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
        error: bestValidation.accepted ? null : bestValidation.error,
        completed_at: now,
        updated_at: now,
        policy: mergeJobPolicy(job.policy, {
          retryMode: false,
          retryClass: bestValidation.retryClass,
          retryInstructions: bestValidation.retryInstructions,
        }),
      });
      logPhotoJobEvent(bestValidation.accepted ? "advance_done" : "advance_done_with_qa_warning", {
        jobId: job.id,
        photoSetId: job.photo_set_id,
        userId: job.user_id,
        photoIndex: job.photo_index,
        requestId: job.request_id,
        betterThanInput: bestValidation.betterThanInput,
        error: bestValidation.accepted ? null : bestValidation.error,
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
    logPhotoJobEvent("advance_failed", {
      jobId: job.id,
      photoSetId: job.photo_set_id,
      userId: job.user_id,
      photoIndex: job.photo_index,
      requestId: job.request_id,
      error: error instanceof Error ? error.message : String(error),
    });
    await updatePhotoJob(job.id, {
      status: "failed",
      error: error instanceof Error ? error.message : "Failed to advance this edit.",
      completed_at: now,
      updated_at: now,
    });
  }
}

export async function syncPhotoJobsForSet(photoSetId: string, userId: string) {
  let jobs = await listPhotoJobsForSet(photoSetId, userId);
  logPhotoJobEvent("sync_started", {
    photoSetId,
    userId,
    totalJobs: jobs.length,
    activeJobs: jobs.filter((job) => ACTIVE_JOB_STATUSES.has(job.status)).length,
    queuedJobs: jobs.filter((job) => job.status === "queued").length,
  });

  for (const job of jobs) {
    if (ACTIVE_JOB_STATUSES.has(job.status)) {
      await advanceJob(job);
    }
  }

  jobs = await listPhotoJobsForSet(photoSetId, userId);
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
      jobs = await listPhotoJobsForSet(photoSetId, userId);
    }
  }

  await syncPhotoSetFromJobs(photoSetId, userId);
  logPhotoJobEvent("sync_completed", {
    photoSetId,
    userId,
    totalJobs: jobs.length,
    doneJobs: jobs.filter((job) => job.status === "done").length,
    failedJobs: jobs.filter((job) => job.status === "failed").length,
    queuedJobs: jobs.filter((job) => job.status === "queued").length,
    activeJobs: jobs.filter((job) => ACTIVE_JOB_STATUSES.has(job.status)).length,
  });
  return jobs;
}

export async function enqueuePhotoJobs(params: {
  photoSetId: string;
  userId: string;
  jobs: StartPhotoJobInput[];
}) {
  const supabase = createAdminClient();
  const now = new Date().toISOString();
  const payload = params.jobs.map((job) => ({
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

  const { error } = await supabase
    .from("photo_jobs")
    .upsert(payload, { onConflict: "photo_set_id,photo_index" });

  if (error) {
    throw new Error(error.message || "Failed to enqueue photo jobs");
  }

  logPhotoJobEvent("enqueue_requested", {
    photoSetId: params.photoSetId,
    userId: params.userId,
    photoIndexes: params.jobs.map((job) => job.photoIndex),
    totalJobs: params.jobs.length,
  });

  return syncPhotoJobsForSet(params.photoSetId, params.userId);
}

export async function cancelPhotoJobsForSet(photoSetId: string, userId: string) {
  const supabase = createAdminClient();
  const jobs = await listPhotoJobsForSet(photoSetId, userId);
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
