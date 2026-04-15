import { NextResponse } from "next/server";
import { requireSupportAdminApi } from "@/lib/admin-access";
import { replayCheckoutClaim } from "@/lib/support-credits";

export async function POST(req: Request) {
  try {
    const admin = await requireSupportAdminApi();
    if (admin instanceof NextResponse) return admin;

    const body = (await req.json()) as { sessionId?: string };
    const sessionId = body.sessionId?.trim();

    if (!sessionId) {
      return NextResponse.json(
        {
          error: "Missing sessionId.",
          code: "missing_session_id",
        },
        { status: 400 }
      );
    }

    const result = await replayCheckoutClaim(sessionId);
    return NextResponse.json({ ok: true, result });
  } catch (error) {
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : "Unable to replay claim.",
        code: "replay_claim_failed",
      },
      { status: 500 }
    );
  }
}
