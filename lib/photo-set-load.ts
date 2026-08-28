import "server-only";

import { isMissingClerkToolRpc } from "@/lib/garage";
import {
  listPhotoJobsForClient,
  listPhotoJobsForClientForClerk,
  type PhotoJobClientRow,
} from "@/lib/photo-jobs";
import { isTransientSupabaseEdgeError, sleepMs } from "@/lib/public-api-error";
import { createAdminClient } from "@/lib/supabase/admin";

const PHOTO_SET_SELECT =
  "id, title, original_urls, enhanced_urls, background_preset, background_country_slug, background_city_slug, background_group_slug, background_selection_source, background_selection_context, photos_json, status, created_at";
const PHOTO_SET_SELECT_LEGACY =
  "id, title, original_urls, enhanced_urls, background_preset, photos_json, status, created_at";

export type LoadedPhotoSet = {
  set: Record<string, unknown>;
  jobs: PhotoJobClientRow[];
};

export type LoadPhotoSetResult =
  | { ok: true; set: Record<string, unknown>; jobs: PhotoJobClientRow[] }
  | { ok: false; status: 404 | 503; error: string; code?: string };

function isMissingLocationContextColumn(error: { message?: string; details?: string } | null) {
  const message = `${error?.message ?? ""} ${error?.details ?? ""}`.toLowerCase();
  return (
    message.includes("background_country_slug") ||
    message.includes("background_city_slug") ||
    message.includes("background_group_slug") ||
    message.includes("background_selection_source") ||
    message.includes("background_selection_context")
  );
}

export async function loadPhotoSetWithJobs(
  userId: string,
  photoSetId: string
): Promise<LoadPhotoSetResult> {
  const supabase = createAdminClient();
  const jobsPromise = listPhotoJobsForClient(photoSetId, userId);

  let set: Record<string, unknown> | null = null;
  let error: { message?: string; details?: string } | null = null;
  for (let attempt = 0; attempt < 3; attempt += 1) {
    const result = await supabase
      .from("photo_sets")
      .select(PHOTO_SET_SELECT)
      .eq("id", photoSetId)
      .eq("user_id", userId)
      .single();
    set = (result.data ?? null) as Record<string, unknown> | null;
    error = result.error;
    if (!error) break;
    if (error && isMissingLocationContextColumn(error)) {
      const { data: legacySet, error: legacyError } = await supabase
        .from("photo_sets")
        .select(PHOTO_SET_SELECT_LEGACY)
        .eq("id", photoSetId)
        .eq("user_id", userId)
        .single();

      if (!legacyError && legacySet) {
        const jobs = await jobsPromise;
        return { ok: true, set: legacySet as Record<string, unknown>, jobs };
      }
      error = legacyError;
    }
    if (!isTransientSupabaseEdgeError(error) || attempt === 2) break;
    await sleepMs(300 * (attempt + 1));
  }

  if (error && isTransientSupabaseEdgeError(error)) {
    return {
      ok: false,
      status: 503,
      error: "Your database took too long to respond. Try again in a moment.",
      code: "supabase_timeout",
    };
  }

  if (error || !set) {
    return { ok: false, status: 404, error: "Not found" };
  }

  const jobs = await jobsPromise;
  return { ok: true, set, jobs };
}

export async function loadPhotoSetWithJobsForClerk(
  clerkUserId: string,
  photoSetId: string
): Promise<LoadPhotoSetResult | null> {
  const supabase = createAdminClient();
  const [setResult, jobs] = await Promise.all([
    supabase.rpc("load_photo_set_for_clerk_user", {
      p_clerk_user_id: clerkUserId,
      p_photo_set_id: photoSetId,
    }),
    listPhotoJobsForClientForClerk(clerkUserId, photoSetId),
  ]);

  if (isMissingClerkToolRpc(setResult.error) || jobs === null) {
    return null;
  }
  if (setResult.error && isTransientSupabaseEdgeError(setResult.error)) {
    return {
      ok: false,
      status: 503,
      error: "Your database took too long to respond. Try again in a moment.",
      code: "supabase_timeout",
    };
  }
  if (setResult.error) {
    return { ok: false, status: 404, error: "Not found" };
  }

  const rows = (setResult.data ?? []) as Record<string, unknown>[];
  const set = rows[0] ?? null;
  if (!set) return { ok: false, status: 404, error: "Not found" };
  return {
    ok: true,
    set,
    jobs,
  };
}
