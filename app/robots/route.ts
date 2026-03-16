import { NextResponse } from "next/server";

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://shoturo.com";

export async function GET() {
  const robots = `User-agent: *
Allow: /
Disallow: /dashboard
Disallow: /create
Disallow: /settings

Sitemap: ${BASE_URL}/sitemap.xml
`;

  return new NextResponse(robots, {
    headers: {
      "Content-Type": "text/plain",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
