import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";

/**
 * Publish video to TikTok.
 * Requires: TikTok for Developers app, OAuth flow.
 * Structure ready for implementation.
 */
export async function POST(req: Request) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { videoId } = await req.json();
    if (!videoId) {
      return NextResponse.json({ error: "Missing videoId" }, { status: 400 });
    }

    const supabase = createAdminClient();
    const { data: user } = await supabase
      .from("users")
      .select("id")
      .eq("clerk_user_id", userId)
      .single();

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const { data: connection } = await supabase
      .from("user_connections")
      .select("access_token, refresh_token")
      .eq("user_id", user.id)
      .eq("platform", "tiktok")
      .single();

    if (!connection) {
      return NextResponse.json(
        { error: "TikTok not connected. Go to Settings." },
        { status: 400 }
      );
    }

    // TODO: Call TikTok Content Posting API
    // https://developers.tiktok.com/doc/content-posting-api-overview

    return NextResponse.json({
      success: false,
      message: "TikTok publish not yet implemented. Connect OAuth in Settings.",
    });
  } catch (err) {
    console.error("TikTok publish error:", err);
    return NextResponse.json({ error: "Internal error" }, { status: 500 });
  }
}
