import { normalizeOriginalUrlKey } from "@/lib/photo-set-dedupe";

type FinishedJobLike = {
  original_url: string;
  background?: string | null;
  lighting?: string | null;
  input_meta?: unknown;
};

type NextJobLike = {
  originalUrl: string;
  background?: string | null;
  lighting?: string | null;
  inputMeta?: unknown;
};

function normalizeJobSetting(value: string | null | undefined) {
  return (value ?? "").trim().toLowerCase();
}

function jobSourceOverride(meta: unknown) {
  if (!meta || typeof meta !== "object" || Array.isArray(meta)) return "";
  const source = (meta as { sourceImageUrl?: unknown }).sourceImageUrl;
  return typeof source === "string" ? source.trim() : "";
}

/**
 * Same upload, same location, same lighting, and same edit source as a job that already finished.
 * enqueuePhotoJobs skips these unless the user explicitly asked to regenerate, so automatic
 * client re-enqueues can never generate (and charge) a finished photo twice.
 */
export function isSameFinishedPhotoJob(done: FinishedJobLike, next: NextJobLike) {
  return (
    normalizeOriginalUrlKey(done.original_url) === normalizeOriginalUrlKey(next.originalUrl) &&
    normalizeJobSetting(done.background) === normalizeJobSetting(next.background) &&
    normalizeJobSetting(done.lighting) === normalizeJobSetting(next.lighting) &&
    jobSourceOverride(done.input_meta) === jobSourceOverride(next.inputMeta)
  );
}
