import { NextResponse } from "next/server";
import { getCompareSitePaths } from "@/lib/seo/compare-pages";
import { getBlogSitePaths } from "@/lib/seo/blog-pages";
import { getLocationSeoSitePaths } from "@/lib/seo/location-pages";
import { MARKETING_SEO_LAST_UPDATED, getAllMarketingSeoPaths } from "@/lib/seo/marketing-pages";
import { getPricingGuideSitePaths } from "@/lib/seo/pricing-pages";
import { normalizeSeoDate } from "@/lib/seo/freshness";
import { buildSitemapPathToLastmod } from "@/lib/seo/sitemap-lastmod";
import { getVehicleSitePaths } from "@/lib/seo/vehicle-pages";

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://shoturo.com";

/** Marketing URLs indexed in Search Console (tooling and APIs excluded via robots.txt). */
const STATIC_PAGES: { path: string; priority: string; changefreq: string }[] = [
  { path: "", priority: "1.0", changefreq: "weekly" },
  { path: "pricing", priority: "0.9", changefreq: "weekly" },
  { path: "product", priority: "0.9", changefreq: "weekly" },
  { path: "testimonials", priority: "0.9", changefreq: "weekly" },
  { path: "faq", priority: "0.85", changefreq: "weekly" },
  { path: "tools", priority: "0.85", changefreq: "weekly" },
  { path: "platforms", priority: "0.85", changefreq: "weekly" },
  { path: "use-cases", priority: "0.85", changefreq: "weekly" },
  { path: "privacy", priority: "0.3", changefreq: "monthly" },
  { path: "terms", priority: "0.3", changefreq: "monthly" },
  { path: "referral-program", priority: "0.45", changefreq: "monthly" },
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

function dedupeByPath(pages: { path: string; priority: string; changefreq: string }[]) {
  const seen = new Set<string>();
  return pages.filter((p) => {
    const key = p.path || "";
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

export async function GET() {
  const comparePaths = getCompareSitePaths();
  const comparePages = comparePaths.map((path) => ({
    path,
    priority: path === "compare" ? "0.82" : "0.76",
    changefreq: "weekly" as const,
  }));

  const marketingPaths = getAllMarketingSeoPaths();
  const marketingPages = marketingPaths.map((path) => {
    const normalized = path.replace(/^\//, "");
    return {
      path: normalized,
      priority:
        normalized === "blog" || normalized === "tools" || normalized === "platforms" || normalized === "use-cases"
          ? "0.8"
          : normalized.startsWith("tools/") || normalized.startsWith("platforms/") || normalized.startsWith("use-cases/")
            ? "0.78"
            : "0.7",
      changefreq: "weekly" as const,
    };
  });

  const editorialPaths = [...getBlogSitePaths(), ...getPricingGuideSitePaths()];
  const editorialPages = editorialPaths.map((path) => ({
    path: path.replace(/^\//, ""),
    priority: "0.76" as const,
    changefreq: "weekly" as const,
  }));

  const locationPaths = getLocationSeoSitePaths();
  const locationPages = locationPaths.map((path) => {
    const normalized = path.replace(/^\//, "");
    return {
      path: normalized,
      priority:
        normalized === "usa" || normalized === "canada"
          ? "0.78"
          : normalized.startsWith("lighting/")
            ? "0.74"
            : normalized.split("/").length <= 2
              ? "0.76"
              : "0.68",
      changefreq: "weekly" as const,
    };
  });

  const vehiclePaths = getVehicleSitePaths();
  const vehiclePages = vehiclePaths.map((path) => ({
    path: path.replace(/^\//, ""),
    priority: path === "/cars" ? "0.75" : "0.67",
    changefreq: "weekly" as const,
  }));

  const pathToLastmod = buildSitemapPathToLastmod();
  const fallbackLastmod = normalizeSeoDate(MARKETING_SEO_LAST_UPDATED);

  const allPages = dedupeByPath([
    ...STATIC_PAGES,
    ...comparePages,
    ...marketingPages,
    ...editorialPages,
    ...locationPages,
    ...vehiclePages,
  ]).sort((a, b) =>
    (a.path || "a").localeCompare(b.path || "a")
  );
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${allPages
  .map(
    (p) => `  <url>
    <loc>${escapeXml(`${BASE_URL}/${p.path}`)}</loc>
    <lastmod>${escapeXml(pathToLastmod.get(p.path) ?? fallbackLastmod)}</lastmod>
    <changefreq>${p.changefreq}</changefreq>
    <priority>${p.priority}</priority>
    <image:image>
      <image:loc>${escapeXml(`${BASE_URL}/locations/miami-beach-improved.webp`)}</image:loc>
    </image:image>
  </url>`
  )
  .join("\n")}
</urlset>`;

  return new NextResponse(xml, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      /** Short CDN cache so Search Console / crawlers see fresh URLs after deploys. */
      "Cache-Control": "public, max-age=120, s-maxage=600, stale-while-revalidate=86400",
    },
  });
}
