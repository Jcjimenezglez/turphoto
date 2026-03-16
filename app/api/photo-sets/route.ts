import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { requireToolApiAccess } from "@/lib/tool-access";

function getEnhancedCount(set: {
  enhanced_urls?: unknown;
  photos_json?: unknown;
}) {
  if (Array.isArray(set.photos_json)) {
    const photoJsonCount = set.photos_json.filter((entry) => {
      if (!entry || typeof entry !== "object") return false;
      const enhancedUrl = (entry as { enhanced_url?: unknown }).enhanced_url;
      return typeof enhancedUrl === "string" && enhancedUrl.trim().length > 0;
    }).length;
    if (photoJsonCount > 0) return photoJsonCount;
  }

  if (!Array.isArray(set.enhanced_urls)) return 0;
  return set.enhanced_urls.filter((url) => typeof url === "string" && url.trim().length > 0).length;
}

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

const HISTORY_RETENTION_DAYS = 7;

export async function GET(req: Request) {
  try {
    const access = await requireToolApiAccess();
    if (access instanceof NextResponse) return access;
    const supabase = createAdminClient();

    const { searchParams } = new URL(req.url);
    const days = parseInt(searchParams.get("days") ?? String(HISTORY_RETENTION_DAYS), 10);
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - Math.min(Math.max(days, 1), 30));

    let data: Record<string, unknown>[] | null = null;
    let error: { message?: string; details?: string } | null = null;

    ({ data, error } = await supabase
      .from("photo_sets")
      .select("id, title, original_urls, enhanced_urls, background_preset, photos_json, status, created_at")
      .eq("user_id", access.userId)
      .gte("created_at", cutoff.toISOString())
      .order("created_at", { ascending: false })
      .limit(50));

    if (error && isMissingPhotosJsonColumn(error)) {
      ({ data, error } = await supabase
        .from("photo_sets")
        .select("id, title, original_urls, enhanced_urls, background_preset, status, created_at")
        .eq("user_id", access.userId)
        .gte("created_at", cutoff.toISOString())
        .order("created_at", { ascending: false })
        .limit(50));
    }

    if (error) {
      console.error("Photo sets fetch error:", error);
      return NextResponse.json({ error: "Failed to load sessions" }, { status: 500 });
    }

    const raw = (data ?? []) as Array<{
      enhanced_urls?: string[] | null;
      photos_json?: unknown[] | null;
      status?: string | null;
    }>;
    const sets = raw.filter((set) => getEnhancedCount(set) > 0 || set.status === "processing" || set.status === "error");
    return NextResponse.json({ sets });
  } catch (err) {
    console.error("GET photo-sets error:", err);
    return NextResponse.json({ error: "Internal error" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const access = await requireToolApiAccess();
    if (access instanceof NextResponse) return access;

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

    const supabase = createAdminClient();

    const insertWithPhotosJson = {
      user_id: access.userId,
      title: body.title || "Untitled set",
      original_urls: body.original_urls,
      enhanced_urls: body.enhanced_urls ?? [],
      background_preset: body.background_preset ?? null,
      photos_json: body.photos_json ?? [],
      status: body.status ?? "draft",
    };

    let data: Record<string, unknown> | null = null;
    let error: { message?: string; details?: string } | null = null;

    for (let attempt = 0; attempt < 3; attempt += 1) {
      ({ data, error } = await supabase
        .from("photo_sets")
        .insert(insertWithPhotosJson)
        .select()
        .single());
      if (!error) break;
      if (isMissingPhotosJsonColumn(error)) {
        const { photos_json, ...legacyInsert } = insertWithPhotosJson;
        void photos_json;
        ({ data, error } = await supabase
          .from("photo_sets")
          .insert(legacyInsert)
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

    return NextResponse.json({ set: data });
  } catch (err) {
    console.error("POST photo-sets error:", err);
    return NextResponse.json({ error: "Internal error" }, { status: 500 });
  }
}
