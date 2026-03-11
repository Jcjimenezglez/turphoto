import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { getOrCreateUser } from "@/lib/supabase/user";
import { createAdminClient } from "@/lib/supabase/admin";

function isMissingPhotosJsonColumn(error: { message?: string; details?: string } | null) {
  const message = `${error?.message ?? ""} ${error?.details ?? ""}`.toLowerCase();
  return message.includes("photos_json");
}

export async function PATCH(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { userId } = await auth();
    if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { id } = await params;
    const body = (await _req.json()) as {
      title?: string;
      original_urls?: string[];
      enhanced_urls?: string[];
      background_preset?: string;
      photos_json?: unknown[];
      status?: string;
    };

    const user = await getOrCreateUser(userId);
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

    let { data, error } = await supabase
      .from("photo_sets")
      .update(updates)
      .eq("id", id)
      .eq("user_id", user.id)
      .select()
      .single();

    if (error && isMissingPhotosJsonColumn(error) && "photos_json" in updates) {
      const { photos_json: _photosJson, ...legacyUpdates } = updates;
      ({ data, error } = await supabase
        .from("photo_sets")
        .update(legacyUpdates)
        .eq("id", id)
        .eq("user_id", user.id)
        .select()
        .single());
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
