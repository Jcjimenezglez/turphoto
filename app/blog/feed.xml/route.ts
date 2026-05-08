import { NextResponse } from "next/server";
import { getBlogPages } from "@/lib/seo/blog-pages";
import { normalizeSeoDate } from "@/lib/seo/freshness";

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://shoturo.com";

function escapeXml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export async function GET() {
  const pages = getBlogPages();
  const fallbackDate = new Date().toUTCString();
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>Shoturo Blog</title>
    <link>${BASE_URL}/blog</link>
    <description>Shoturo editorial guides for car listing photos.</description>
    ${pages
      .map(
        (page) => `<item>
      <title>${escapeXml(page.title)}</title>
      <link>${escapeXml(`${BASE_URL}${page.path}`)}</link>
      <guid>${escapeXml(`${BASE_URL}${page.path}`)}</guid>
      <description>${escapeXml(page.metaDescription)}</description>
      <pubDate>${escapeXml(page.lastUpdated ? new Date(normalizeSeoDate(page.lastUpdated)).toUTCString() : fallbackDate)}</pubDate>
    </item>`
      )
      .join("\n")}
  </channel>
</rss>`;

  return new NextResponse(xml, {
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
      "Cache-Control": "public, max-age=300, s-maxage=900",
    },
  });
}
