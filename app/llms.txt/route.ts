import { NextResponse } from "next/server";
import { buildLlmsTxtBody } from "@/lib/seo/llms-txt";
import { getSiteUrl } from "@/lib/site-url";

export async function GET() {
  const body = buildLlmsTxtBody(getSiteUrl());

  return new NextResponse(body, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=300, s-maxage=900",
    },
  });
}
