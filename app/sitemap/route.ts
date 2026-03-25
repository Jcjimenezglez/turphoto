import { NextResponse } from "next/server";
import { getCompareSitePaths } from "@/lib/seo/compare-pages";
import { getUsaSitePaths } from "@/lib/seo/usa-pseo";

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://shoturo.com";

const STATIC_PAGES: { path: string; priority: string; changefreq: string }[] = [
  { path: "", priority: "1.0", changefreq: "weekly" },
  { path: "pricing", priority: "0.9", changefreq: "weekly" },
  { path: "product", priority: "0.9", changefreq: "weekly" },
  { path: "testimonials", priority: "0.9", changefreq: "weekly" },
  { path: "faq", priority: "0.85", changefreq: "weekly" },
  { path: "privacy", priority: "0.3", changefreq: "monthly" },
  { path: "terms", priority: "0.3", changefreq: "monthly" },
  { path: "sign-in", priority: "0.5", changefreq: "monthly" },
  { path: "sign-up", priority: "0.5", changefreq: "monthly" },
];

function escapeXml(unsafe: string): string {
  return unsafe
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export async function GET() {
  const comparePaths = getCompareSitePaths();
  const comparePages = comparePaths.map((path) => ({
    path,
    priority: path === "compare" ? "0.78" : "0.75",
    changefreq: "weekly" as const,
  }));

  const pseoPaths = getUsaSitePaths();
  const pseoPages = pseoPaths.map((path) => ({
    path: path.replace(/^\//, ""),
    priority:
      path === "usa"
        ? "0.85"
        : path.startsWith("usa/") && (path.split("/").length === 2 || path.split("/").length === 3)
          ? "0.8"
          : path.startsWith("usa/") && path.split("/").length === 4
            ? "0.75"
            : "0.7",
    changefreq: "weekly" as const,
  }));
  const lastmod = new Date().toISOString().split("T")[0];
  const allPages = [...STATIC_PAGES, ...comparePages, ...pseoPages].sort((a, b) =>
    (a.path || "a").localeCompare(b.path || "a")
  );
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${allPages
  .map(
    (p) => `  <url>
    <loc>${escapeXml(`${BASE_URL}/${p.path}`)}</loc>
    <lastmod>${lastmod}</lastmod>
    <changefreq>${p.changefreq}</changefreq>
    <priority>${p.priority}</priority>
  </url>`
  )
  .join("\n")}
</urlset>`;

  return new NextResponse(xml, {
    headers: {
      "Content-Type": "application/xml",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
