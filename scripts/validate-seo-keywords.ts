#!/usr/bin/env tsx
/**
 * Validates SEO keyword registry consistency.
 * Run: npm run seo:validate-keywords
 */
import { getAllComparePages } from "@/lib/seo/compare-pages";
import {
  getAllUseCasePages,
  getPlatformPages,
  getToolPages,
} from "@/lib/seo/marketing-pages";
import { getBlogPages } from "@/lib/seo/blog-pages";
import {
  isDeprecatedPrimaryKeyword,
  PAGE_PRIMARY_KEYWORDS,
  SEO_KEYWORD_MAP,
} from "@/lib/seo/keyword-map";

const errors: string[] = [];

function fail(message: string) {
  errors.push(message);
}

// 1. Each PAGE_PRIMARY_KEYWORDS path has exactly one isPrimary P0 entry in map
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
const primaryKeywords = Object.values(PAGE_PRIMARY_KEYWORDS);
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
for (const page of [...getToolPages(), ...getPlatformPages(), ...getAllUseCasePages()]) {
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
]) {
  const path = `/compare/${slug}`;
  if (!PAGE_PRIMARY_KEYWORDS[path]) {
    fail(`Compare page ${path} missing from PAGE_PRIMARY_KEYWORDS`);
  }
}

if (errors.length > 0) {
  console.error("SEO keyword validation failed:\n");
  for (const error of errors) console.error(`  - ${error}`);
  process.exit(1);
}

console.log(
  `OK: ${Object.keys(PAGE_PRIMARY_KEYWORDS).length} primary keywords, ${SEO_KEYWORD_MAP.length} map entries`
);
