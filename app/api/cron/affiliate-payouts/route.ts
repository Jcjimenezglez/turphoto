import { NextResponse } from "next/server";
import { processAffiliatePayouts } from "@/lib/affiliate-payouts";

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
    const result = await processAffiliatePayouts();
    return NextResponse.json({ ok: true, ...result });
  } catch (err) {
    console.error("[cron/affiliate-payouts] error", err);
    return NextResponse.json({ error: "Internal error" }, { status: 500 });
  }
}
