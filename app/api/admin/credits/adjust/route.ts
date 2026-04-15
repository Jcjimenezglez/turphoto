import { NextResponse } from "next/server";
import { requireSupportAdminApi } from "@/lib/admin-access";
import { adjustUserCredits } from "@/lib/support-credits";

export async function POST(req: Request) {
  try {
    const admin = await requireSupportAdminApi();
    if (admin instanceof NextResponse) return admin;

    const body = (await req.json()) as {
      userId?: string;
      delta?: number;
      reason?: string;
    };

    const userId = body.userId?.trim();
    if (!userId) {
      return NextResponse.json(
        {
          error: "Missing userId.",
          code: "missing_user_id",
        },
        { status: 400 }
      );
    }

    const delta = Number.parseInt(String(body.delta ?? ""), 10);
    const reason = body.reason ?? "";

    const result = await adjustUserCredits({
      userId,
      delta,
      reason,
      admin,
    });

    return NextResponse.json({ ok: true, result });
  } catch (error) {
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : "Unable to adjust credits.",
        code: "credit_adjust_failed",
      },
      { status: 500 }
    );
  }
}
