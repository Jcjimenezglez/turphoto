import { NextResponse } from "next/server";
import { runAffiliateStripeSetup } from "@/lib/setup-affiliate-stripe";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function authorizeCron(req: Request): boolean {
  const secret = process.env.CRON_SECRET?.trim();
  if (!secret) return process.env.NODE_ENV !== "production";

  const authHeader = req.headers.get("authorization");
  return authHeader === `Bearer ${secret}`;
}

export async function GET(req: Request) {
  if (!authorizeCron(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const result = await runAffiliateStripeSetup();
    return NextResponse.json({
      ok: result.errors.length === 0,
      ...result,
    });
  } catch (err) {
    console.error("[cron/setup-affiliate-stripe] error", err);
    return NextResponse.json({ error: "Internal error" }, { status: 500 });
  }
}
