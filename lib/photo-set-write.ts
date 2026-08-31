import "server-only";

import { after } from "next/server";
import { isPhotoSetId } from "@/lib/photo-set-resume";
import { createAdminClient } from "@/lib/supabase/admin";
import { isTransientSupabaseEdgeError, sleepMs } from "@/lib/public-api-error";
import { cleanupExpiredUserPhotoAssets } from "@/lib/supabase-photo-retention";

export type PhotoSetWriteInput = {
  id?: string;
  title?: string;
  original_urls?: string[];
  enhanced_urls?: string[];
  background_preset?: string;
  background_country_slug?: string | null;
  background_city_slug?: string | null;
  background_group_slug?: string | null;
  background_selection_source?: string | null;
  background_selection_context?: unknown;
  photos_json?: unknown[];
  status?: string;
};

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

export async function insertPhotoSetForUser(
  userId: string,
  body: PhotoSetWriteInput
): Promise<{ id: string }> {
  const supabase = createAdminClient();
  const trimmedEnhanced = (body.enhanced_urls ?? []).map((url) =>
    typeof url === "string" ? url.trim() : ""
  );
  const listThumb = trimmedEnhanced.find((url) => url.length > 0) ?? null;
  const listEnhancedCount = trimmedEnhanced.filter((url) => url.length > 0).length;
  const listActivityAt = new Date().toISOString();

  let insertPayload: Record<string, unknown> = {
    user_id: userId,
    title: body.title || "Untitled",
    original_urls: body.original_urls ?? [],
    enhanced_urls: body.enhanced_urls ?? [],
    background_preset: body.background_preset ?? null,
    background_country_slug: body.background_country_slug ?? null,
    background_city_slug: body.background_city_slug ?? null,
    background_group_slug: body.background_group_slug ?? null,
    background_selection_source: body.background_selection_source ?? null,
    background_selection_context: body.background_selection_context ?? {},
    photos_json: body.photos_json ?? [],
    status: body.status ?? "draft",
    list_thumb_enhanced_url: listThumb,
    enhanced_count: listEnhancedCount,
    last_activity_at: listActivityAt,
  };
  if (isPhotoSetId(body.id)) {
    insertPayload.id = body.id.trim();
  }

  let data: { id?: string } | null = null;
  let error: { message?: string; details?: string } | null = null;

  for (let attempt = 0; attempt < 3; attempt += 1) {
    ({ data, error } = await supabase.from("photo_sets").insert(insertPayload).select("id").single());
    if (!error) break;
    if (error && isMissingLocationContextColumn(error)) {
      const {
        background_country_slug,
        background_city_slug,
        background_group_slug,
        background_selection_source,
        background_selection_context,
        ...legacyLocationInsert
      } = insertPayload;
      void background_country_slug;
      void background_city_slug;
      void background_group_slug;
      void background_selection_source;
      void background_selection_context;
      insertPayload = legacyLocationInsert;
      ({ data, error } = await supabase.from("photo_sets").insert(insertPayload).select("id").single());
      if (!error) break;
    }
    if (error && isMissingListSummaryColumn(error)) {
      const {
        list_thumb_enhanced_url: _lt,
        enhanced_count: _ec,
        last_activity_at: _la,
        ...noSummary
      } = insertPayload;
      void _lt;
      void _ec;
      void _la;
      insertPayload = noSummary;
      ({ data, error } = await supabase.from("photo_sets").insert(insertPayload).select("id").single());
      if (!error) break;
    }
    if (error && isMissingPhotosJsonColumn(error)) {
      const { photos_json, ...legacyInsert } = insertPayload;
      void photos_json;
      insertPayload = legacyInsert;
      ({ data, error } = await supabase.from("photo_sets").insert(insertPayload).select("id").single());
      if (!error) break;
    }
    if (!isTransientSupabaseEdgeError(error) || attempt === 2) break;
    await sleepMs(300 * (attempt + 1));
  }

  if (error || !data?.id) {
    const message = `${error?.message ?? ""} ${error?.details ?? ""}`.toLowerCase();
    if (isPhotoSetId(body.id) && (message.includes("duplicate") || message.includes("unique"))) {
      return { id: body.id.trim() };
    }
    console.error("Photo set insert error:", error);
    throw new Error("Failed to create session");
  }

  return { id: data.id };
}

export function schedulePhotoRetentionCleanup(userId: string) {
  try {
    after(() => {
      void cleanupExpiredUserPhotoAssets(userId).catch((cleanupError) => {
        console.error("Photo retention cleanup error:", cleanupError);
      });
    });
  } catch {
    void cleanupExpiredUserPhotoAssets(userId).catch((cleanupError) => {
      console.error("Photo retention cleanup error:", cleanupError);
    });
  }
}
