import "server-only";

import { createAdminClient } from "@/lib/supabase/admin";
import { deleteRemovedPhotoObjects } from "@/lib/supabase-photo-retention";

function isMissingPhotosJsonColumn(error: { message?: string; details?: string } | null) {
  const message = `${error?.message ?? ""} ${error?.details ?? ""}`.toLowerCase();
  return message.includes("photos_json");
}

function isMissingListSummaryColumn(error: { message?: string; details?: string } | null) {
  const message = `${error?.message ?? ""} ${error?.details ?? ""}`.toLowerCase();
  return (
    message.includes("list_thumb_enhanced_url") ||
    message.includes("enhanced_count") ||
    message.includes("last_activity_at")
  );
}

function asStringArray(value: unknown) {
  if (!Array.isArray(value)) return [];
  return value.map((item) => (typeof item === "string" ? item : ""));
}

/**
 * Remove one History photo from a set. History remains otherwise intact.
 * Garage copies are not touched.
 */
export async function removeHistoryPhoto(options: {
  userId: string;
  setId: string;
  photoIndex: number;
}) {
  const { userId, setId, photoIndex } = options;
  if (!Number.isInteger(photoIndex) || photoIndex < 0) {
    throw new Error("Photo not found");
  }

  const supabase = createAdminClient();
  const { data: set, error } = await supabase
    .from("photo_sets")
    .select("id, original_urls, enhanced_urls, photos_json")
    .eq("id", setId)
    .eq("user_id", userId)
    .maybeSingle();

  if (error) throw new Error(error.message || "Failed to load photo");
  if (!set) throw new Error("Photo not found");

  const originalUrls = asStringArray(set.original_urls);
  const enhancedUrls = asStringArray(set.enhanced_urls);
  const photosJson = Array.isArray(set.photos_json) ? [...set.photos_json] : [];
  const length = Math.max(originalUrls.length, enhancedUrls.length, photosJson.length);
  if (photoIndex >= length) {
    throw new Error("Photo not found");
  }

  const removedOriginal = originalUrls[photoIndex] ?? "";
  originalUrls.splice(photoIndex, 1);
  if (photoIndex < enhancedUrls.length) enhancedUrls.splice(photoIndex, 1);
  if (photoIndex < photosJson.length) photosJson.splice(photoIndex, 1);

  const trimmedEnhanced = enhancedUrls.map((url) => url.trim());
  const updates: Record<string, unknown> = {
    original_urls: originalUrls,
    enhanced_urls: enhancedUrls,
    photos_json: photosJson,
    list_thumb_enhanced_url: trimmedEnhanced.find((url) => url.length > 0) ?? null,
    enhanced_count: trimmedEnhanced.filter((url) => url.length > 0).length,
    last_activity_at: new Date().toISOString(),
  };

  let pending = { ...updates };
  let updateError: { message?: string; details?: string } | null = null;
  for (let attempt = 0; attempt < 3; attempt += 1) {
    const result = await supabase
      .from("photo_sets")
      .update(pending)
      .eq("id", setId)
      .eq("user_id", userId);
    updateError = result.error;
    if (!updateError) break;
    if (isMissingListSummaryColumn(updateError)) {
      const {
        list_thumb_enhanced_url: _lt,
        enhanced_count: _ec,
        last_activity_at: _la,
        ...rest
      } = pending;
      void _lt;
      void _ec;
      void _la;
      pending = rest;
      continue;
    }
    if (isMissingPhotosJsonColumn(updateError) && "photos_json" in pending) {
      delete pending.photos_json;
      continue;
    }
    break;
  }
  if (updateError) throw new Error(updateError.message || "Failed to delete photo");

  const { data: jobs } = await supabase
    .from("photo_jobs")
    .select("id, photo_index")
    .eq("photo_set_id", setId)
    .eq("user_id", userId);

  const toDelete = (jobs ?? []).filter((job) => job.photo_index === photoIndex).map((job) => job.id);
  if (toDelete.length) {
    await supabase.from("photo_jobs").delete().in("id", toDelete);
  }

  const toShift = (jobs ?? []).filter((job) => job.photo_index > photoIndex);
  for (const job of toShift) {
    await supabase
      .from("photo_jobs")
      .update({ photo_index: job.photo_index - 1 })
      .eq("id", job.id)
      .eq("user_id", userId);
  }

  if (removedOriginal.trim()) {
    try {
      await deleteRemovedPhotoObjects([removedOriginal], originalUrls);
    } catch (cleanupError) {
      console.error("History photo cleanup error:", cleanupError);
    }
  }

  return { ok: true as const, setId, photoIndex };
}
