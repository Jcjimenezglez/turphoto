import { NextResponse } from "next/server";
import { getBackgroundLibrarySitePaths } from "@/lib/seo/background-library-pages";
import { getBatchSitePaths } from "@/lib/seo/batch-pages";
import { getCompareSitePaths } from "@/lib/seo/compare-pages";
import { getCustomerStorySitePaths } from "@/lib/seo/customer-stories-pages";
import { getGlossarySitePaths } from "@/lib/seo/glossary-pages";
import { getBlogSitePaths } from "@/lib/seo/blog-pages";
import { getLocationSeoSitePaths } from "@/lib/seo/location-pages";
import { MARKETING_SEO_LAST_UPDATED, getAllMarketingSeoPaths } from "@/lib/seo/marketing-pages";
import { getPricingGuideSitePaths } from "@/lib/seo/pricing-pages";
import { normalizeSeoDate } from "@/lib/seo/freshness";
import { buildSitemapPathToLastmod } from "@/lib/seo/sitemap-lastmod";
import { getToolCategorySitePaths } from "@/lib/seo/tool-category-pages";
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
  { path: "glossary", priority: "0.82", changefreq: "weekly" },
  { path: "background-library", priority: "0.82", changefreq: "weekly" },
  { path: "batch", priority: "0.8", changefreq: "weekly" },
  { path: "customer-stories", priority: "0.78", changefreq: "weekly" },
  { path: "platforms", priority: "0.85", changefreq: "weekly" },
  { path: "use-cases", priority: "0.85", changefreq: "weekly" },
  { path: "privacy", priority: "0.3", changefreq: "monthly" },
  { path: "terms", priority: "0.3", changefreq: "monthly" },
  { path: "affiliates", priority: "0.45", changefreq: "monthly" },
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

function mapPaths(
  paths: string[],
  priorityFor: (path: string) => string
): { path: string; priority: string; changefreq: "weekly" }[] {
  return paths.map((path) => ({
    path: path.replace(/^\//, ""),
    priority: priorityFor(path),
    changefreq: "weekly" as const,
  }));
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

  const glossaryPages = mapPaths(getGlossarySitePaths(), (p) => (p === "/glossary" ? "0.8" : "0.72"));
  const bgLibPages = mapPaths(getBackgroundLibrarySitePaths(), (p) =>
    p === "/background-library" ? "0.8" : "0.74"
  );
  const batchPages = mapPaths(getBatchSitePaths(), (p) => (p === "/batch" ? "0.78" : "0.7"));
  const storyPages = mapPaths(getCustomerStorySitePaths(), (p) =>
    p === "/customer-stories" ? "0.76" : "0.68"
  );
  const toolCategoryPages = mapPaths(getToolCategorySitePaths(), () => "0.74");

  const locationPaths = getLocationSeoSitePaths();
  const locationPages = locationPaths.map((path) => {
    const normalized = path.replace(/^\//, "");
    return {
      path: normalized,
      priority: normalized === "usa" || normalized === "canada" ? "0.78" : "0.76",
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
    ...glossaryPages,
    ...bgLibPages,
    ...batchPages,
    ...storyPages,
    ...toolCategoryPages,
    ...locationPages,
    ...vehiclePages,
  ]).sort((a, b) => (a.path || "a").localeCompare(b.path || "a"));

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${allPages
  .map(
    (p) => `  <url>
    <loc>${escapeXml(`${BASE_URL}/${p.path}`)}</loc>
    <lastmod>${escapeXml(pathToLastmod.get(p.path) ?? fallbackLastmod)}</lastmod>
    <changefreq>${p.changefreq}</changefreq>
    <priority>${p.priority}</priority>
  </url>`
  )
  .join("\n")}
</urlset>`;

  return new NextResponse(xml, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, max-age=120, s-maxage=600, stale-while-revalidate=86400",
    },
  });
}
