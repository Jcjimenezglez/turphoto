import { after, NextResponse } from "next/server";
import { cleanupExpiredUserPhotoAssets } from "@/lib/supabase-photo-retention";
import { requireToolApiAccess } from "@/lib/tool-access";
import { createToolRequestId, logToolEvent, toolErrorResponse } from "@/lib/tool-observability";
import {
  listHistoryPhotoSets,
  listHistoryPhotoSetsForClerk,
  HISTORY_LIST_RETENTION_DAYS,
} from "@/lib/history-photo-sets";
import { loadToolApiWithClerkRead } from "@/lib/tool-overlapped-read";
import { createAdminClient } from "@/lib/supabase/admin";
import { isTransientSupabaseEdgeError, sleepMs } from "@/lib/public-api-error";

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

export async function GET(req: Request) {
  const requestId = createToolRequestId("api_photo_sets");
  try {
    const { searchParams } = new URL(req.url);
    const days = parseInt(searchParams.get("days") ?? String(HISTORY_LIST_RETENTION_DAYS), 10);
    const result = await loadToolApiWithClerkRead((clerkUserId) =>
      listHistoryPhotoSetsForClerk(clerkUserId, days)
    );
    if (result instanceof NextResponse) return result;
    const { access, data: clerkSets } = result;
    logToolEvent("api/photo-sets:get", "request_started", {
      requestId,
      userId: access.userId,
      days,
    });

    const sets = clerkSets ?? (await listHistoryPhotoSets(access.userId, days));
    return NextResponse.json({ sets, requestId });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Internal error";
    if (/took too long/i.test(message)) {
      return NextResponse.json(
        {
          error: message,
          code: "supabase_timeout",
          source: "supabase",
          requestId,
        },
        { status: 503 }
      );
    }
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
      await sleepMs(300 * (attempt + 1));
    }

    if (error) {
      console.error("Photo set insert error:", error);
      return NextResponse.json({ error: "Failed to create session" }, { status: 500 });
    }

    try {
      after(() => {
        void cleanupExpiredUserPhotoAssets(access.userId).catch((cleanupError) => {
          console.error("Photo retention cleanup error:", cleanupError);
        });
      });
    } catch {
      void cleanupExpiredUserPhotoAssets(access.userId).catch((cleanupError) => {
        console.error("Photo retention cleanup error:", cleanupError);
      });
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
