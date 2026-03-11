import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { getOrCreateUser } from "@/lib/supabase/user";
import { createAdminClient } from "@/lib/supabase/admin";

function isMissingPhotosJsonColumn(error: { message?: string; details?: string } | null) {
  const message = `${error?.message ?? ""} ${error?.details ?? ""}`.toLowerCase();
  return message.includes("photos_json");
}

export async function GET() {
  try {
    const { userId } = await auth();
    if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const user = await getOrCreateUser(userId);
    const supabase = createAdminClient();

    let data: Record<string, unknown>[] | null = null;
    let error: { message?: string; details?: string } | null = null;

    ({ data, error } = await supabase
      .from("photo_sets")
      .select("id, title, original_urls, enhanced_urls, background_preset, photos_json, status, created_at")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(50));

    if (error && isMissingPhotosJsonColumn(error)) {
      ({ data, error } = await supabase
        .from("photo_sets")
        .select("id, title, original_urls, enhanced_urls, background_preset, status, created_at")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })
        .limit(50));
    }

    if (error) {
      console.error("Photo sets fetch error:", error);
      return NextResponse.json({ error: "Failed to load sessions" }, { status: 500 });
    }

    return NextResponse.json({ sets: data ?? [] });
  } catch (err) {
    console.error("GET photo-sets error:", err);
    return NextResponse.json({ error: "Internal error" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const { userId } = await auth();
    if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const body = (await req.json()) as {
      title?: string;
      original_urls: string[];
      enhanced_urls?: string[];
      background_preset?: string;
      photos_json?: unknown[];
      status?: string;
    };
    if (!body.original_urls?.length) {
      return NextResponse.json({ error: "original_urls required" }, { status: 400 });
    }

    const user = await getOrCreateUser(userId);
    const supabase = createAdminClient();

    const insertWithPhotosJson = {
      user_id: user.id,
      title: body.title || "Untitled set",
      original_urls: body.original_urls,
      enhanced_urls: body.enhanced_urls ?? [],
      background_preset: body.background_preset ?? null,
      photos_json: body.photos_json ?? [],
      status: body.status ?? "draft",
    };

    let { data, error } = await supabase
      .from("photo_sets")
      .insert(insertWithPhotosJson)
      .select()
      .single();

    if (error && isMissingPhotosJsonColumn(error)) {
      const { photos_json: _photosJson, ...legacyInsert } = insertWithPhotosJson;
      ({ data, error } = await supabase
        .from("photo_sets")
        .insert(legacyInsert)
        .select()
        .single());
    }

    if (error) {
      console.error("Photo set insert error:", error);
      return NextResponse.json({ error: "Failed to create session" }, { status: 500 });
    }

    return NextResponse.json({ set: data });
  } catch (err) {
    console.error("POST photo-sets error:", err);
    return NextResponse.json({ error: "Internal error" }, { status: 500 });
  }
}
