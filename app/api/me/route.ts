import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { getOrCreateUser } from "@/lib/supabase/user";
import { createAdminClient } from "@/lib/supabase/admin";

export async function GET() {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ user: null, subscription: null });
    }

    const user = await getOrCreateUser(userId);
    const supabase = createAdminClient();

    const { data: sub } = await supabase
      .from("subscriptions")
      .select("status, current_period_end")
      .eq("user_id", user.id)
      .single();

    return NextResponse.json({
      user: { id: user.id },
      subscription: sub
        ? {
            status: sub.status,
            currentPeriodEnd: sub.current_period_end,
          }
        : null,
    });
  } catch (err) {
    console.error("Me API error:", err);
    return NextResponse.json({ error: "Internal error" }, { status: 500 });
  }
}
