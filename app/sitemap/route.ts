import { NextResponse } from "next/server";

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://shoturo.com";

const PAGES = [
  { path: "", priority: "1.0", changefreq: "weekly" },
  { path: "pricing", priority: "0.9", changefreq: "weekly" },
  { path: "product", priority: "0.9", changefreq: "weekly" },
  { path: "testimonials", priority: "0.9", changefreq: "weekly" },
  { path: "privacy", priority: "0.3", changefreq: "monthly" },
  { path: "terms", priority: "0.3", changefreq: "monthly" },
  { path: "sign-in", priority: "0.5", changefreq: "monthly" },
  { path: "sign-up", priority: "0.5", changefreq: "monthly" },
];

export async function GET() {
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${PAGES.map(
  (p) => `  <url>
    <loc>${BASE_URL}/${p.path}</loc>
    <lastmod>${new Date().toISOString().split("T")[0]}</lastmod>
    <changefreq>${p.changefreq}</changefreq>
    <priority>${p.priority}</priority>
  </url>`
).join("\n")}
</urlset>`;

  return new NextResponse(xml, {
    headers: {
      "Content-Type": "application/xml",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
