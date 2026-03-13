import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";

/** Public endpoint: fetch a photo set by id for sharing. No auth required. */
export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    if (!id || typeof id !== "string") {
      return NextResponse.json({ error: "Invalid share id" }, { status: 400 });
    }

    const supabase = createAdminClient();
    const { data: set, error } = await supabase
      .from("photo_sets")
      .select("id, title, original_urls, enhanced_urls, background_preset, photos_json, created_at")
      .eq("id", id)
      .single();

    if (error) {
      if (error.code === "PGRST116") {
        return NextResponse.json({ error: "Not found" }, { status: 404 });
      }
      console.error("Share fetch error:", error);
      return NextResponse.json({ error: "Failed to load" }, { status: 500 });
    }

    if (!set || !set.enhanced_urls?.length) {
      return NextResponse.json({ error: "No enhanced photos" }, { status: 404 });
    }

    return NextResponse.json(set);
  } catch (err) {
    console.error("Share API error:", err);
    return NextResponse.json({ error: "Internal error" }, { status: 500 });
  }
}
