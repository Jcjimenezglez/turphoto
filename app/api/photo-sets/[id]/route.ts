import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { listPhotoJobsForSet, syncPhotoJobsForSet } from "@/lib/photo-jobs";
import { requireToolApiAccess } from "@/lib/tool-access";

function isMissingPhotosJsonColumn(error: { message?: string; details?: string } | null) {
  const message = `${error?.message ?? ""} ${error?.details ?? ""}`.toLowerCase();
  return message.includes("photos_json");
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

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const access = await requireToolApiAccess();
    if (access instanceof NextResponse) return access;

    const { id } = await params;
    const supabase = createAdminClient();

    await syncPhotoJobsForSet(id, access.userId);

    const { data: set, error } = await supabase
      .from("photo_sets")
      .select("id, title, original_urls, enhanced_urls, background_preset, photos_json, status, created_at")
      .eq("id", id)
      .eq("user_id", access.userId)
      .single();

    if (error || !set) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    const jobs = await listPhotoJobsForSet(id, access.userId);

    return NextResponse.json({ set, jobs });
  } catch (err) {
    console.error("GET photo-sets error:", err);
    return NextResponse.json({ error: "Internal error" }, { status: 500 });
  }
}

export async function PATCH(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const access = await requireToolApiAccess();
    if (access instanceof NextResponse) return access;

    const { id } = await params;
    const body = (await _req.json()) as {
      title?: string;
      original_urls?: string[];
      enhanced_urls?: string[];
      background_preset?: string;
      photos_json?: unknown[];
      status?: string;
    };

    const supabase = createAdminClient();

    const updates: Record<string, unknown> = {};
    if (body.title !== undefined) updates.title = body.title;
    if (body.original_urls !== undefined) updates.original_urls = body.original_urls;
    if (body.enhanced_urls !== undefined) updates.enhanced_urls = body.enhanced_urls;
    if (body.background_preset !== undefined)
      updates.background_preset = body.background_preset;
    if (body.photos_json !== undefined) updates.photos_json = body.photos_json;
    if (body.status !== undefined) updates.status = body.status;

    if (Object.keys(updates).length === 0) {
      return NextResponse.json({ error: "Nothing to update" }, { status: 400 });
    }

    let data: Record<string, unknown> | null = null;
    let error: { message?: string; details?: string } | null = null;

    for (let attempt = 0; attempt < 3; attempt += 1) {
      ({ data, error } = await supabase
        .from("photo_sets")
        .update(updates)
        .eq("id", id)
          .eq("user_id", access.userId)
        .select()
        .single());
      if (!error) break;
      if (error && isMissingPhotosJsonColumn(error) && "photos_json" in updates) {
        const legacyUpdates = { ...updates };
        delete legacyUpdates.photos_json;
        ({ data, error } = await supabase
          .from("photo_sets")
          .update(legacyUpdates)
          .eq("id", id)
          .eq("user_id", access.userId)
          .select()
          .single());
        if (!error) break;
      }
      if (!isTransientSupabaseEdgeError(error) || attempt === 2) break;
      await sleep(300 * (attempt + 1));
    }

    if (error) {
      console.error("Photo set update error:", error);
      return NextResponse.json({ error: "Failed to update" }, { status: 500 });
    }
    if (!data) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    return NextResponse.json({ set: data });
  } catch (err) {
    console.error("PATCH photo-sets error:", err);
    return NextResponse.json({ error: "Internal error" }, { status: 500 });
  }
}
