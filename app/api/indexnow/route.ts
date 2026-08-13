import { NextResponse } from "next/server";
import { submitIndexNowUrls } from "@/lib/seo/indexnow";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function authorize(req: Request): boolean {
  const secret = process.env.CRON_SECRET?.trim();
  if (!secret) return process.env.NODE_ENV !== "production";
  return req.headers.get("authorization") === `Bearer ${secret}`;
}

export async function POST(request: Request) {
  if (!authorize(request)) {
    return NextResponse.json({ ok: false, message: "Unauthorized" }, { status: 401 });
  }

  const body = (await request.json().catch(() => null)) as { urls?: string[] } | null;
  const urls = body?.urls ?? [];
  const result = await submitIndexNowUrls(urls);

  if (result.status >= 400) {
    return NextResponse.json({ ok: false, ...result }, { status: result.status === 400 ? 400 : 502 });
  }

  return NextResponse.json({ ok: true, ...result });
}
