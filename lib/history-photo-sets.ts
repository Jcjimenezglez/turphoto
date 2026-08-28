import "server-only";

import { isMissingClerkToolRpc } from "@/lib/garage";
import { createAdminClient } from "@/lib/supabase/admin";
import { getPhotoSetOriginalSignatureFromRow } from "@/lib/photo-set-dedupe";
import { isTransientSupabaseEdgeError, sleepMs } from "@/lib/public-api-error";

export const HISTORY_LIST_RETENTION_DAYS = 7;

export type HistoryListSet = {
  id: string;
  title: string | null;
  enhanced_urls: string[] | null;
  created_at: string;
};

function getEnhancedCount(set: {
  enhanced_urls?: unknown;
  photos_json?: unknown;
  enhanced_count?: unknown;
  list_thumb_enhanced_url?: unknown;
}) {
  if (typeof set.enhanced_count === "number" && set.enhanced_count > 0) {
    return set.enhanced_count;
  }
  if (Array.isArray(set.photos_json)) {
    const fromJson = set.photos_json.filter((entry) => {
      if (!entry || typeof entry !== "object") return false;
      const enhancedUrl = (entry as { enhanced_url?: unknown }).enhanced_url;
      return typeof enhancedUrl === "string" && enhancedUrl.trim().length > 0;
    }).length;
    if (fromJson > 0) return fromJson;
  }
  if (typeof set.list_thumb_enhanced_url === "string" && set.list_thumb_enhanced_url.trim()) {
    return 1;
  }
  if (!Array.isArray(set.enhanced_urls)) return 0;
  return set.enhanced_urls.filter((url) => typeof url === "string" && url.trim().length > 0).length;
}

function dedupeSetsById<T extends { id?: unknown }>(sets: T[]) {
  const seen = new Set<string>();
  return sets.filter((set) => {
    const id = typeof set.id === "string" ? set.id : "";
    if (!id || seen.has(id)) return false;
    seen.add(id);
    return true;
  });
}

function dedupeSetsByOriginals<
  T extends {
    id?: unknown;
    created_at?: unknown;
    original_urls?: unknown;
    photos_json?: unknown;
  },
>(sets: T[]) {
  const byOriginals = new Map<string, T>();
  for (const set of sets) {
    const signature = getPhotoSetOriginalSignatureFromRow(set);
    if (!signature) {
      const fallbackId = typeof set.id === "string" ? `id:${set.id}` : "";
      if (fallbackId && !byOriginals.has(fallbackId)) byOriginals.set(fallbackId, set);
      continue;
    }

    const existing = byOriginals.get(signature);
    const createdAt = typeof set.created_at === "string" ? Date.parse(set.created_at) : 0;
    const existingCreatedAt =
      existing && typeof existing.created_at === "string" ? Date.parse(existing.created_at) : 0;
    if (!existing || createdAt >= existingCreatedAt) {
      byOriginals.set(signature, set);
    }
  }

  return [...byOriginals.values()];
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

export function toHistoryListSets(
  raw: Array<{
    id?: string;
    title?: string | null;
    original_urls?: string[] | null;
    enhanced_urls?: string[] | null;
    list_thumb_enhanced_url?: string | null;
    enhanced_count?: number | null;
    created_at?: string;
  }>
): HistoryListSet[] {
  return dedupeSetsById(dedupeSetsByOriginals(raw.filter((set) => getEnhancedCount(set) > 0))).map(
    (set) => ({
      id: set.id as string,
      title: set.title ?? null,
      enhanced_urls: set.enhanced_urls ?? null,
      created_at: set.created_at ?? "",
    })
  );
}

export function historyListPayloadBytes(sets: HistoryListSet[]) {
  return new TextEncoder().encode(JSON.stringify({ sets })).length;
}

export async function listHistoryPhotoSets(
  userId: string,
  days = HISTORY_LIST_RETENTION_DAYS
): Promise<HistoryListSet[]> {
  const supabase = createAdminClient();
  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() - Math.min(Math.max(days, 1), 30));

  let data: Record<string, unknown>[] | null = null;
  let error: { message?: string; details?: string } | null = null;

  const listSelectWithSummary =
    "id, title, original_urls, enhanced_urls, created_at, list_thumb_enhanced_url, enhanced_count";
  const listSelectNoSummary = "id, title, original_urls, enhanced_urls, created_at";

  for (let attempt = 0; attempt < 3; attempt += 1) {
    ({ data, error } = await supabase
      .from("photo_sets")
      .select(listSelectWithSummary)
      .eq("user_id", userId)
      .gte("created_at", cutoff.toISOString())
      .order("created_at", { ascending: false })
      .limit(50));
    if (!error || !isTransientSupabaseEdgeError(error) || attempt === 2) break;
    await sleepMs(300 * (attempt + 1));
  }

  if (error && isMissingListSummaryColumn(error)) {
    ({ data, error } = await supabase
      .from("photo_sets")
      .select(listSelectNoSummary)
      .eq("user_id", userId)
      .gte("created_at", cutoff.toISOString())
      .order("created_at", { ascending: false })
      .limit(50));
  }

  if (error && isMissingLocationContextColumn(error)) {
    ({ data, error } = await supabase
      .from("photo_sets")
      .select("id, title, original_urls, enhanced_urls, created_at, list_thumb_enhanced_url, enhanced_count")
      .eq("user_id", userId)
      .gte("created_at", cutoff.toISOString())
      .order("created_at", { ascending: false })
      .limit(50));
    if (error && isMissingListSummaryColumn(error)) {
      ({ data, error } = await supabase
        .from("photo_sets")
        .select("id, title, original_urls, enhanced_urls, created_at")
        .eq("user_id", userId)
        .gte("created_at", cutoff.toISOString())
        .order("created_at", { ascending: false })
        .limit(50));
    }
  }

  if (error && isTransientSupabaseEdgeError(error)) {
    throw new Error("Your database took too long to respond. Try again in a moment.");
  }
  if (error) {
    console.error("Photo sets fetch error:", error);
    throw new Error("Failed to load sessions");
  }

  return toHistoryListSets(
    (data ?? []) as Array<{
      id?: string;
      title?: string | null;
      original_urls?: string[] | null;
      enhanced_urls?: string[] | null;
      list_thumb_enhanced_url?: string | null;
      enhanced_count?: number | null;
      created_at?: string;
    }>
  );
}

export async function listHistoryPhotoSetsForClerk(
  clerkUserId: string,
  days = HISTORY_LIST_RETENTION_DAYS
): Promise<HistoryListSet[] | null> {
  const supabase = createAdminClient();
  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() - Math.min(Math.max(days, 1), 30));
  let lastError: { message?: string; details?: string; code?: string } | null = null;
  for (let attempt = 0; attempt < 3; attempt += 1) {
    const result = await supabase.rpc("list_history_photo_sets_for_clerk_user", {
      p_clerk_user_id: clerkUserId,
      p_cutoff: cutoff.toISOString(),
    });
    if (!result.error) {
      return toHistoryListSets(
        (result.data ?? []) as Array<{
          id?: string;
          title?: string | null;
          original_urls?: string[] | null;
          enhanced_urls?: string[] | null;
          list_thumb_enhanced_url?: string | null;
          enhanced_count?: number | null;
          created_at?: string;
        }>
      );
    }
    lastError = result.error;
    if (isMissingClerkToolRpc(result.error)) return null;
    if (!isTransientSupabaseEdgeError(result.error) || attempt === 2) break;
    await sleepMs(300 * (attempt + 1));
  }
  throw new Error(lastError?.message || "Failed to load sessions");
}
