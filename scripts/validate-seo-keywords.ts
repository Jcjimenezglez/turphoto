#!/usr/bin/env tsx
/**
 * Validates SEO keyword registry consistency.
 * Run: npm run seo:validate-keywords
 * Optional: npm run seo:validate-keywords -- --check-volume
 */
import { readFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { getAllComparePages } from "@/lib/seo/compare-pages";
import {
  getUseCasePages,
  getPlatformPages,
  getToolPages,
} from "@/lib/seo/marketing-pages";
import { getBlogPages } from "@/lib/seo/blog-pages";
import { getGuidePages } from "@/lib/seo/guide-pages";
import { getPillarPages } from "@/lib/seo/pillar-pages";
import {
  getToolCategoryHubPage,
  getToolCategoryPages,
} from "@/lib/seo/tool-category-pages";
import { getBatchPages } from "@/lib/seo/batch-pages";
import {
  isDeprecatedPrimaryKeyword,
  PAGE_PRIMARY_KEYWORDS,
  SEO_KEYWORD_MAP,
} from "@/lib/seo/keyword-map";

const errors: string[] = [];

function fail(message: string) {
  errors.push(message);
}

const REQUIRED_HUBS = ["/", "/tools", "/car-background", "/sell-car-photos", "/for-dealers", "/guides"] as const;

// 0. Required hubs in registry
for (const path of REQUIRED_HUBS) {
  if (!PAGE_PRIMARY_KEYWORDS[path]) {
    fail(`Required hub ${path} missing from PAGE_PRIMARY_KEYWORDS`);
  }
}

// 1. Each PAGE_PRIMARY_KEYWORDS path has exactly one isPrimary entry in map
for (const [path, keyword] of Object.entries(PAGE_PRIMARY_KEYWORDS)) {
  const primaries = SEO_KEYWORD_MAP.filter((item) => item.targetPath === path && item.isPrimary);
  if (primaries.length !== 1) {
    fail(`Path ${path}: expected 1 isPrimary entry, found ${primaries.length}`);
  } else if (primaries[0]!.keyword.toLowerCase() !== keyword.toLowerCase()) {
    fail(
      `Path ${path}: PAGE_PRIMARY_KEYWORDS "${keyword}" != map primary "${primaries[0]!.keyword}"`
    );
  }
}

// 2. No duplicate primary keywords across paths
const seen = new Map<string, string>();
for (const [path, keyword] of Object.entries(PAGE_PRIMARY_KEYWORDS)) {
  const key = keyword.toLowerCase();
  if (seen.has(key) && seen.get(key) !== path) {
    fail(`Duplicate primary keyword "${keyword}" on ${seen.get(key)} and ${path}`);
  }
  seen.set(key, path);
}

// 3. No deprecated patterns in primaries
for (const [path, keyword] of Object.entries(PAGE_PRIMARY_KEYWORDS)) {
  if (isDeprecatedPrimaryKeyword(keyword)) {
    fail(`Path ${path}: primary "${keyword}" matches deprecated pattern`);
  }
}

// 4. Marketing pages primaryKeyword matches registry
for (const page of [...getToolPages(), ...getPlatformPages(), ...getUseCasePages()]) {
  const expected = PAGE_PRIMARY_KEYWORDS[page.path];
  if (!expected) {
    fail(`Marketing page ${page.path} missing from PAGE_PRIMARY_KEYWORDS`);
    continue;
  }
  if ((page.primaryKeyword ?? "").toLowerCase() !== expected.toLowerCase()) {
    fail(
      `Marketing page ${page.path}: primaryKeyword "${page.primaryKeyword ?? ""}" != registry "${expected}"`
    );
  }
}

// 4b. Platform hub must include facebook-marketplace (primary marketplace funnel)
if (!getPlatformPages().some((page) => page.path === "/platforms/facebook-marketplace")) {
  fail("getPlatformPages() must include /platforms/facebook-marketplace");
}

// 4c. Pillar and guide pages match registry
for (const page of [...getPillarPages(), ...getGuidePages()]) {
  const expected = PAGE_PRIMARY_KEYWORDS[page.path];
  if (!expected) {
    fail(`Pillar/guide page ${page.path} missing from PAGE_PRIMARY_KEYWORDS`);
    continue;
  }
  if ((page.primaryKeyword ?? "").toLowerCase() !== expected.toLowerCase()) {
    fail(
      `Pillar/guide ${page.path}: primaryKeyword "${page.primaryKeyword ?? ""}" != registry "${expected}"`
    );
  }
}

// 4d. Tool categories + hub match registry
for (const page of [...getToolCategoryPages(), getToolCategoryHubPage()]) {
  const expected = PAGE_PRIMARY_KEYWORDS[page.path];
  if (!expected) {
    fail(`Tool category page ${page.path} missing from PAGE_PRIMARY_KEYWORDS`);
    continue;
  }
  if ((page.primaryKeyword ?? "").toLowerCase() !== expected.toLowerCase()) {
    fail(
      `Tool category ${page.path}: primaryKeyword "${page.primaryKeyword ?? ""}" != registry "${expected}"`
    );
  }
}

// 4e. Batch hub primary matches registry
const batchHub = getBatchPages().find((page) => page.path === "/batch");
if (batchHub) {
  const expected = PAGE_PRIMARY_KEYWORDS["/batch"];
  if (expected && (batchHub.primaryKeyword ?? "").toLowerCase() !== expected.toLowerCase()) {
    fail(
      `Batch hub: primaryKeyword "${batchHub.primaryKeyword ?? ""}" != registry "${expected}"`
    );
  }
}

// Soft check: core tool metaTitles should contain the naked primary (or a known synonym)
const CORE_TOOL_PATHS = new Set([
  "/tools/white-background",
  "/tools/black-background",
  "/tools/background-remover",
  "/tools/batch-mode",
  "/tools/bulk-resize-images",
  "/tools/photo-enhancer",
  "/tools/change-background-color",
  "/tools/virtual-car-photo-studio",
  "/tools/blur-background",
  "/tools/image-brightener",
  "/tools/image-resizer",
  "/tools/edit-with-ai",
  "/tools/instant-shadows",
  "/tools/car-photo-beautifier",
]);
const TOOL_TITLE_SYNONYMS: Record<string, string[]> = {
  "photo enhancer": ["photo enhancer", "image enhancer", "professional car photos"],
  "automotive photo editing": ["photo enhancer", "automotive photo editing", "enhancer", "image enhancer"],
  "change background color": ["change background color", "background color changer", "car background changer"],
  "car background changer": ["change background color", "background color changer", "car background changer"],
  "professional car photos": ["photo enhancer", "professional car photos", "enhancer"],
  "virtual car photo studio": ["virtual studio", "virtual car photo studio"],
  "product beautifier": ["product beautifier", "car photo beautifier", "beautifier"],
  "virtual studio": ["virtual studio", "virtual car photo studio"],
  "batch photo editor": ["batch photo editor", "batch"],
  "bulk photo editor": ["batch photo editor", "batch", "bulk photo editor"],
  "bulk resize images": ["bulk resize images", "bulk resize"],
  "car on white background": ["white background", "car on white background"],
  "car on black background": ["black background", "car on black background"],
  "car photo background": ["background remover", "car photo background"],
  "car background remover": ["background remover", "car background remover"],
  "blur background": ["blur background", "blur"],
  "image brightener": ["image brightener", "brightener"],
  "resize image online": ["image resizer", "resize image online", "resize"],
  "edit car photos online": ["edit with ai", "edit car photos", "edit car photos online"],
  "car image editor": ["car image editor", "edit with ai", "edit car photos"],
  "shadow effect photo": ["instant shadows", "shadows", "shadow effect"],
  "beautify car listing photos": ["beautifier", "product beautifier", "beautify"],
};
for (const page of getToolPages()) {
  if (!CORE_TOOL_PATHS.has(page.path)) continue;
  const primary = (PAGE_PRIMARY_KEYWORDS[page.path] ?? "").toLowerCase();
  if (!primary || !page.metaTitle) continue;
  const title = page.metaTitle.toLowerCase();
  const synonyms = TOOL_TITLE_SYNONYMS[primary] ?? [primary];
  if (!synonyms.some((s) => title.includes(s))) {
    fail(
      `Tool ${page.path}: metaTitle "${page.metaTitle}" should include primary "${primary}" (or synonym)`
    );
  }
}

// 5. Blog pages
for (const page of getBlogPages()) {
  const path = `/blog/${page.slug}`;
  const expected = PAGE_PRIMARY_KEYWORDS[path];
  if (!expected) {
    fail(`Blog page ${path} missing from PAGE_PRIMARY_KEYWORDS`);
    continue;
  }
  if ((page.primaryKeyword ?? "").toLowerCase() !== expected.toLowerCase()) {
    fail(`Blog page ${path}: primaryKeyword "${page.primaryKeyword ?? ""}" != registry "${expected}"`);
  }
}

// 6. Compare P0 pages in registry
for (const slug of [
  "shoturo-vs-photoroom",
  "shoturo-vs-spyne",
  "shoturo-vs-carbg",
  "shoturo-vs-canva",
  "shoturo-vs-autofox",
  "shoturo-vs-motorcut",
  "shoturo-vs-remove-bg",
  "shoturo-vs-car-studio-ai",
]) {
  const path = `/compare/${slug}`;
  if (!PAGE_PRIMARY_KEYWORDS[path]) {
    fail(`Compare page ${path} missing from PAGE_PRIMARY_KEYWORDS`);
  }
}

void getAllComparePages;

const checkVolume = process.argv.includes("--check-volume");
const warnings: string[] = [];

function warn(message: string) {
  warnings.push(message);
}

/** Paths where 0 GKP volume is acceptable (hub, geo, GSC-validated long-tail). */
const ZERO_VOLUME_PRIMARY_ALLOWLIST = new Set([
  "/glossary",
  "/background-library",
  "/customer-stories",
  "/pricing",
  "/faq",
  "/testimonials",
  "/usa",
  "/canada",
  "/platforms/cargurus",
  "/blog/photoroom-alternative-for-car-listings",
  "/blog/edit-car-photos-for-facebook-marketplace",
  "/blog/remove-background-from-car-photo-guide",
  "/blog/best-ai-car-photo-editor-for-vehicle-listings-2026",
  "/blog/car-photo-editor-pricing-private-seller-vs-dealership",
  "/blog/shoturo-vs-spyne-private-seller-vs-dealership",
  "/blog/autofox-alternative-for-turo-hosts",
  "/blog/alternative-to-motorcut-for-car-listings",
  "/blog/spyne-and-car-studio-alternatives-for-sellers",
  "/tools/car-photo-beautifier",
  "/batch",
]);

function isZeroVolumeAllowlisted(path: string, keyword: string): boolean {
  if (ZERO_VOLUME_PRIMARY_ALLOWLIST.has(path)) return true;
  if (/\balternative\b/i.test(keyword)) return true;
  if (/\bshoturo vs\b/i.test(keyword)) return true;
  if (/\breviews?\b/i.test(keyword)) return true;
  if (/\bfaq\b/i.test(keyword)) return true;
  if (/\bpricing\b/i.test(keyword)) return true;
  if (/\bglossary\b/i.test(keyword)) return true;
  if (/\blibrary\b/i.test(keyword)) return true;
  if (/\busa\b|\bcanada\b/i.test(keyword)) return true;
  return false;
}

if (checkVolume) {
  const cachePath = join(process.cwd(), "tmp/keyword-volume-cache.json");
  if (!existsSync(cachePath)) {
    fail(`Volume cache missing at ${cachePath}. Refresh with documented KE batch export.`);
  } else {
    const cache = JSON.parse(readFileSync(cachePath, "utf8")) as Record<string, number>;
    for (const [path, keyword] of Object.entries(PAGE_PRIMARY_KEYWORDS)) {
      const vol = cache[keyword.toLowerCase()];
      if (vol === undefined) {
        warn(`Volume unknown for "${keyword}" on ${path} (not in cache)`);
        continue;
      }
      if (vol === 0 && !isZeroVolumeAllowlisted(path, keyword)) {
        fail(`Path ${path}: primary "${keyword}" has 0 GKP volume (not allowlisted)`);
      } else if (vol > 0 && vol < 20 && !isZeroVolumeAllowlisted(path, keyword)) {
        warn(`Path ${path}: primary "${keyword}" has low volume (${vol}/mo)`);
      }
    }
  }
}

if (errors.length > 0) {
  console.error("SEO keyword validation failed:\n");
  for (const error of errors) console.error(`  - ${error}`);
  process.exit(1);
}

if (warnings.length > 0) {
  console.warn("SEO keyword warnings:\n");
  for (const warning of warnings) console.warn(`  - ${warning}`);
}

console.log(
  `OK: ${Object.keys(PAGE_PRIMARY_KEYWORDS).length} primary keywords, ${SEO_KEYWORD_MAP.length} map entries`
);
