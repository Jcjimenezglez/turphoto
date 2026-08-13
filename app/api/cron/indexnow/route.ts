import { NextResponse } from "next/server";
import { submitSitemapToIndexNow } from "@/lib/seo/indexnow";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function authorizeCron(req: Request): boolean {
  const secret = process.env.CRON_SECRET?.trim();
  if (!secret) return process.env.NODE_ENV !== "production";
  return req.headers.get("authorization") === `Bearer ${secret}`;
}

export async function GET(req: Request) {
  if (!authorizeCron(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const result = await submitSitemapToIndexNow();
    const ok = result.status < 400 && result.submitted > 0;
    return NextResponse.json({ ok, ...result }, { status: ok ? 200 : 502 });
  } catch (err) {
    console.error("[cron/indexnow] error", err);
    return NextResponse.json({ error: "Internal error" }, { status: 500 });
  }
}
