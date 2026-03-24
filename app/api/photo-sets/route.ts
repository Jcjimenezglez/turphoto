import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { cleanupExpiredUserPhotoAssets } from "@/lib/supabase-photo-retention";
import { requireToolApiAccess } from "@/lib/tool-access";
import { createToolRequestId, logToolEvent, toolErrorResponse } from "@/lib/tool-observability";

function getEnhancedCount(set: {
  enhanced_urls?: unknown;
  photos_json?: unknown;
}) {
  /** List endpoint omits photos_json to save egress; count from enhanced_urls only. */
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

function getSetOriginalSignature(set: {
  original_urls?: unknown;
  photos_json?: unknown;
}) {
  if (Array.isArray(set.original_urls) && set.original_urls.length > 0) {
    return set.original_urls
      .filter((url): url is string => typeof url === "string" && url.trim().length > 0)
      .join("||");
  }

  if (Array.isArray(set.photos_json) && set.photos_json.length > 0) {
    return set.photos_json
      .flatMap((entry) => {
        if (!entry || typeof entry !== "object") return [];
        const originalUrl = (entry as { original_url?: unknown }).original_url;
        return typeof originalUrl === "string" && originalUrl.trim().length > 0 ? [originalUrl] : [];
      })
      .join("||");
  }

  return "";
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
    const signature = getSetOriginalSignature(set);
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

function isTransientSupabaseEdgeError(error: { message?: string; details?: string } | null) {
  const message = `${error?.message ?? ""} ${error?.details ?? ""}`.toLowerCase();
  return (
    message.includes("520") ||
    message.includes("522") ||
    message.includes("524") ||
    message.includes("web server is returning an unknown error") ||
    message.includes("cloudflare")
  );
}

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

const HISTORY_RETENTION_DAYS = 7;

export async function GET(req: Request) {
  const requestId = createToolRequestId("api_photo_sets");
  try {
    const access = await requireToolApiAccess();
    if (access instanceof NextResponse) return access;
    const supabase = createAdminClient();

    const { searchParams } = new URL(req.url);
    const days = parseInt(searchParams.get("days") ?? String(HISTORY_RETENTION_DAYS), 10);
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - Math.min(Math.max(days, 1), 30));
    logToolEvent("api/photo-sets:get", "request_started", {
      requestId,
      userId: access.userId,
      days,
    });

    let data: Record<string, unknown>[] | null = null;
    let error: { message?: string; details?: string } | null = null;

    const listSelectWithSummary =
      "id, title, original_urls, enhanced_urls, background_preset, background_country_slug, background_city_slug, background_group_slug, background_selection_source, background_selection_context, status, created_at, list_thumb_enhanced_url, enhanced_count, last_activity_at, photos_json";
    const listSelectNoSummary =
      "id, title, original_urls, enhanced_urls, background_preset, background_country_slug, background_city_slug, background_group_slug, background_selection_source, background_selection_context, status, created_at, photos_json";

    ({ data, error } = await supabase
      .from("photo_sets")
      .select(listSelectWithSummary)
      .eq("user_id", access.userId)
      .gte("created_at", cutoff.toISOString())
      .order("created_at", { ascending: false })
      .limit(50));

    if (error && isMissingListSummaryColumn(error)) {
      ({ data, error } = await supabase
        .from("photo_sets")
        .select(listSelectNoSummary)
        .eq("user_id", access.userId)
        .gte("created_at", cutoff.toISOString())
        .order("created_at", { ascending: false })
        .limit(50));
    }

    if (error && isMissingLocationContextColumn(error)) {
      ({ data, error } = await supabase
        .from("photo_sets")
        .select("id, title, original_urls, enhanced_urls, background_preset, status, created_at, list_thumb_enhanced_url, enhanced_count, last_activity_at, photos_json")
        .eq("user_id", access.userId)
        .gte("created_at", cutoff.toISOString())
        .order("created_at", { ascending: false })
        .limit(50));
      if (error && isMissingListSummaryColumn(error)) {
        ({ data, error } = await supabase
          .from("photo_sets")
          .select("id, title, original_urls, enhanced_urls, background_preset, status, created_at, photos_json")
          .eq("user_id", access.userId)
          .gte("created_at", cutoff.toISOString())
          .order("created_at", { ascending: false })
          .limit(50));
      }
    }

    if (error) {
      console.error("Photo sets fetch error:", error);
      return NextResponse.json({ error: "Failed to load sessions" }, { status: 500 });
    }

    const raw = (data ?? []) as Array<{
      id?: string;
      enhanced_urls?: string[] | null;
      status?: string | null;
    }>;
    const sets = dedupeSetsById(
      dedupeSetsByOriginals(raw.filter((set) => getEnhancedCount(set) > 0))
    );
    return NextResponse.json({ sets, requestId });
  } catch (err) {
    return toolErrorResponse({
      scope: "api/photo-sets:get",
      requestId,
      error: err,
      fallbackMessage: "Internal error",
    });
  }
}

export async function POST(req: Request) {
  const requestId = createToolRequestId("api_photo_sets");
  try {
    const access = await requireToolApiAccess();
    if (access instanceof NextResponse) return access;

    const body = (await req.json()) as {
      title?: string;
      original_urls: string[];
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
    if (!body.original_urls?.length) {
      return NextResponse.json(
        { error: "original_urls required", code: "input_missing_original_urls", source: "upload", requestId },
        { status: 400 }
      );
    }

    const supabase = createAdminClient();
    logToolEvent("api/photo-sets:post", "request_started", {
      requestId,
      userId: access.userId,
      originalCount: body.original_urls.length,
      status: body.status ?? "draft",
    });

    const trimmedEnhanced = (body.enhanced_urls ?? []).map((u) =>
      typeof u === "string" ? u.trim() : ""
    );
    const listThumb = trimmedEnhanced.find((u) => u.length > 0) ?? null;
    const listEnhancedCount = trimmedEnhanced.filter((u) => u.length > 0).length;
    const listActivityAt = new Date().toISOString();

    let insertPayload: Record<string, unknown> = {
      user_id: access.userId,
      title: body.title || "Untitled set",
      original_urls: body.original_urls,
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

    let data: Record<string, unknown> | null = null;
    let error: { message?: string; details?: string } | null = null;

    for (let attempt = 0; attempt < 3; attempt += 1) {
      ({ data, error } = await supabase
        .from("photo_sets")
        .insert(insertPayload)
        .select()
        .single());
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
        ({ data, error } = await supabase
          .from("photo_sets")
          .insert(insertPayload)
          .select()
          .single());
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
        ({ data, error } = await supabase
          .from("photo_sets")
          .insert(insertPayload)
          .select()
          .single());
        if (!error) break;
      }
      if (error && isMissingPhotosJsonColumn(error)) {
        const { photos_json, ...legacyInsert } = insertPayload;
        void photos_json;
        insertPayload = legacyInsert;
        ({ data, error } = await supabase
          .from("photo_sets")
          .insert(insertPayload)
          .select()
          .single());
        if (!error) break;
      }
      if (!isTransientSupabaseEdgeError(error) || attempt === 2) break;
      await sleep(300 * (attempt + 1));
    }

    if (error) {
      console.error("Photo set insert error:", error);
      return NextResponse.json({ error: "Failed to create session" }, { status: 500 });
    }

    try {
      await cleanupExpiredUserPhotoAssets(access.userId);
    } catch (cleanupError) {
      console.error("Photo retention cleanup error:", cleanupError);
    }

    return NextResponse.json({ set: data, requestId });
  } catch (err) {
    return toolErrorResponse({
      scope: "api/photo-sets:post",
      requestId,
      error: err,
      fallbackMessage: "Internal error",
    });
  }
}
