import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { listPhotoJobsForClient, syncPhotoJobsForSet } from "@/lib/photo-jobs";
import { deleteRemovedPhotoObjects } from "@/lib/supabase-photo-retention";
import { removeHistoryPhoto } from "@/lib/history-photo-delete";
import { requireToolApiAccess } from "@/lib/tool-access";
import { createToolRequestId, logToolEvent, toolErrorResponse } from "@/lib/tool-observability";
import { isTransientSupabaseEdgeError, sleepMs } from "@/lib/public-api-error";

function isMissingPhotosJsonColumn(error: { message?: string; details?: string } | null) {
  const message = `${error?.message ?? ""} ${error?.details ?? ""}`.toLowerCase();
  return message.includes("photos_json");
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

function isMissingListSummaryColumn(error: { message?: string; details?: string } | null) {
  const message = `${error?.message ?? ""} ${error?.details ?? ""}`.toLowerCase();
  return (
    message.includes("list_thumb_enhanced_url") ||
    message.includes("enhanced_count") ||
    message.includes("last_activity_at")
  );
}

const LEGACY_LOCATION_CONTEXT_KEYS = [
  "background_country_slug",
  "background_city_slug",
  "background_group_slug",
  "background_selection_source",
  "background_selection_context",
] as const;

const LEGACY_LIST_SUMMARY_KEYS = [
  "list_thumb_enhanced_url",
  "enhanced_count",
  "last_activity_at",
] as const;

function deleteKeys(
  target: Record<string, unknown>,
  keys: readonly string[]
) {
  let changed = false;
  for (const key of keys) {
    if (key in target) {
      delete target[key];
      changed = true;
    }
  }
  return changed;
}

function downgradePhotoSetPatchToLegacySchema(target: Record<string, unknown>) {
  return (
    deleteKeys(target, LEGACY_LOCATION_CONTEXT_KEYS) ||
    deleteKeys(target, LEGACY_LIST_SUMMARY_KEYS)
  );
}

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const requestId = createToolRequestId("api_photo_set");
  try {
    const access = await requireToolApiAccess();
    if (access instanceof NextResponse) return access;

    const { id } = await params;
    const supabase = createAdminClient();
    logToolEvent("api/photo-sets/[id]:get", "request_started", {
      requestId,
      userId: access.userId,
      photoSetId: id,
    });

    try {
      await syncPhotoJobsForSet(id, access.userId);
    } catch (syncErr) {
      const message = syncErr instanceof Error ? syncErr.message : "";
      if (!isTransientSupabaseEdgeError({ message })) throw syncErr;
      logToolEvent("api/photo-sets/[id]:get", "sync_skipped_transient", {
        requestId,
        photoSetId: id,
      });
    }

    let set: Record<string, unknown> | null = null;
    let error: { message?: string; details?: string } | null = null;
    for (let attempt = 0; attempt < 3; attempt += 1) {
      const result = await supabase
        .from("photo_sets")
        .select("id, title, original_urls, enhanced_urls, background_preset, background_country_slug, background_city_slug, background_group_slug, background_selection_source, background_selection_context, photos_json, status, created_at")
        .eq("id", id)
        .eq("user_id", access.userId)
        .single();
      set = (result.data ?? null) as Record<string, unknown> | null;
      error = result.error;
      if (!error) break;
      if (error && isMissingLocationContextColumn(error)) {
        const { data: legacySet, error: legacyError } = await supabase
          .from("photo_sets")
          .select("id, title, original_urls, enhanced_urls, background_preset, photos_json, status, created_at")
          .eq("id", id)
          .eq("user_id", access.userId)
          .single();

        if (!legacyError && legacySet) {
          const jobs = await listPhotoJobsForClient(id, access.userId);
          return NextResponse.json({ set: legacySet, jobs, requestId });
        }
        error = legacyError;
      }
      if (!isTransientSupabaseEdgeError(error) || attempt === 2) break;
      await sleepMs(300 * (attempt + 1));
    }

    if (error && isTransientSupabaseEdgeError(error)) {
      return NextResponse.json(
        {
          error: "Your database took too long to respond. Try again in a moment.",
          code: "supabase_timeout",
          source: "supabase",
          requestId,
        },
        { status: 503 }
      );
    }

    if (error || !set) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    const jobs = await listPhotoJobsForClient(id, access.userId);

    return NextResponse.json({ set, jobs, requestId });
  } catch (err) {
    return toolErrorResponse({
      scope: "api/photo-sets/[id]:get",
      requestId,
      error: err,
      fallbackMessage: "Internal error",
    });
  }
}

export async function PATCH(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const requestId = createToolRequestId("api_photo_set");
  try {
    const access = await requireToolApiAccess();
    if (access instanceof NextResponse) return access;

    const { id } = await params;
    const body = (await _req.json()) as {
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

    const supabase = createAdminClient();
    logToolEvent("api/photo-sets/[id]:patch", "request_started", {
      requestId,
      userId: access.userId,
      photoSetId: id,
    });
    const currentOriginalUrls =
      body.original_urls !== undefined
        ? (((
            await supabase
              .from("photo_sets")
              .select("original_urls")
              .eq("id", id)
              .eq("user_id", access.userId)
              .single()
          ).data as { original_urls?: string[] } | null)?.original_urls ?? [])
        : [];

    const updates: Record<string, unknown> = {};
    if (body.title !== undefined) updates.title = body.title;
    if (body.original_urls !== undefined) updates.original_urls = body.original_urls;
    if (body.enhanced_urls !== undefined) updates.enhanced_urls = body.enhanced_urls;
    if (body.background_preset !== undefined)
      updates.background_preset = body.background_preset;
    if (body.background_country_slug !== undefined) updates.background_country_slug = body.background_country_slug;
    if (body.background_city_slug !== undefined) updates.background_city_slug = body.background_city_slug;
    if (body.background_group_slug !== undefined) updates.background_group_slug = body.background_group_slug;
    if (body.background_selection_source !== undefined)
      updates.background_selection_source = body.background_selection_source;
    if (body.background_selection_context !== undefined)
      updates.background_selection_context = body.background_selection_context;
    if (body.photos_json !== undefined) updates.photos_json = body.photos_json;
    if (body.status !== undefined) updates.status = body.status;

    if (body.enhanced_urls !== undefined) {
      const trimmed = body.enhanced_urls.map((u) => (typeof u === "string" ? u.trim() : ""));
      updates.list_thumb_enhanced_url = trimmed.find((u) => u.length > 0) ?? null;
      updates.enhanced_count = trimmed.filter((u) => u.length > 0).length;
    }

    if (Object.keys(updates).length > 0) {
      updates.last_activity_at = new Date().toISOString();
    }

    if (Object.keys(updates).length === 0) {
      return NextResponse.json(
        { error: "Nothing to update", code: "input_empty_patch", source: "unknown", requestId },
        { status: 400 }
      );
    }

    let data: Record<string, unknown> | null = null;
    let error: { message?: string; details?: string } | null = null;
    const pendingUpdates = { ...updates };

    for (let attempt = 0; attempt < 3; attempt += 1) {
      ({ data, error } = await supabase
        .from("photo_sets")
        .update(pendingUpdates)
        .eq("id", id)
        .eq("user_id", access.userId)
        .select()
        .single());
      if (!error) break;
      if (error && isMissingLocationContextColumn(error)) {
        delete pendingUpdates.background_country_slug;
        delete pendingUpdates.background_city_slug;
        delete pendingUpdates.background_group_slug;
        delete pendingUpdates.background_selection_source;
        delete pendingUpdates.background_selection_context;
        ({ data, error } = await supabase
          .from("photo_sets")
          .update(pendingUpdates)
          .eq("id", id)
          .eq("user_id", access.userId)
          .select()
          .single());
        if (!error) break;
      }
      if (error && isMissingListSummaryColumn(error)) {
        delete pendingUpdates.list_thumb_enhanced_url;
        delete pendingUpdates.enhanced_count;
        delete pendingUpdates.last_activity_at;
        ({ data, error } = await supabase
          .from("photo_sets")
          .update(pendingUpdates)
          .eq("id", id)
          .eq("user_id", access.userId)
          .select()
          .single());
        if (!error) break;
      }
      if (error && downgradePhotoSetPatchToLegacySchema(pendingUpdates)) {
        ({ data, error } = await supabase
          .from("photo_sets")
          .update(pendingUpdates)
          .eq("id", id)
          .eq("user_id", access.userId)
          .select()
          .single());
        if (!error) break;
      }
      if (error && isMissingPhotosJsonColumn(error) && "photos_json" in pendingUpdates) {
        delete pendingUpdates.photos_json;
        ({ data, error } = await supabase
          .from("photo_sets")
          .update(pendingUpdates)
          .eq("id", id)
          .eq("user_id", access.userId)
          .select()
          .single());
        if (!error) break;
      }
      if (!isTransientSupabaseEdgeError(error) || attempt === 2) break;
      await sleepMs(300 * (attempt + 1));
    }

    if (error) {
      console.error("Photo set update error:", {
        requestId,
        photoSetId: id,
        updateKeys: Object.keys(pendingUpdates),
        error,
      });
      return NextResponse.json({ error: "Failed to update" }, { status: 500 });
    }
    if (!data) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    if (body.original_urls !== undefined) {
      try {
        await deleteRemovedPhotoObjects(currentOriginalUrls, body.original_urls);
      } catch (cleanupError) {
        console.error("Photo replacement cleanup error:", cleanupError);
      }
    }

    return NextResponse.json({ set: data, requestId });
  } catch (err) {
    return toolErrorResponse({
      scope: "api/photo-sets/[id]:patch",
      requestId,
      error: err,
      fallbackMessage: "Internal error",
    });
  }
}

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const requestId = createToolRequestId("api_photo_set_delete_photo");
  try {
    const access = await requireToolApiAccess();
    if (access instanceof NextResponse) return access;

    const { id } = await params;
    const { searchParams } = new URL(req.url);
    const photoIndex = Number(searchParams.get("index"));
    if (!Number.isInteger(photoIndex) || photoIndex < 0) {
      return NextResponse.json(
        { error: "Photo index required", requestId },
        { status: 400 }
      );
    }

    logToolEvent("api/photo-sets/[id]:delete-photo", "request_started", {
      requestId,
      userId: access.userId,
      photoSetId: id,
      photoIndex,
    });

    await removeHistoryPhoto({
      userId: access.userId,
      setId: id,
      photoIndex,
    });

    return NextResponse.json({ ok: true, requestId });
  } catch (err) {
    const message = err instanceof Error ? err.message : "";
    if (/not found/i.test(message)) {
      return NextResponse.json({ error: "Photo not found", requestId }, { status: 404 });
    }
    return toolErrorResponse({
      scope: "api/photo-sets/[id]:delete-photo",
      requestId,
      error: err,
      fallbackMessage: "Failed to delete photo",
    });
  }
}
