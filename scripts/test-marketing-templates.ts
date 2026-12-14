#!/usr/bin/env tsx
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";
import { MARKETING_ROUTE_TEMPLATES } from "../lib/seo/marketing-route-templates";

const MARKETING_ROOT = join(process.cwd(), "app/(marketing)");

function walkPageFiles(dir: string): string[] {
  const out: string[] = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walkPageFiles(path));
    else if (entry.name === "page.tsx") out.push(path);
  }
  return out;
}

function routeKeyFromPageFile(file: string): string {
  const rel = relative(MARKETING_ROOT, file).replaceAll("\\", "/");
  if (rel === "page.tsx") return "";
  return rel.replace(/\/page\.tsx$/, "");
}

const pages = walkPageFiles(MARKETING_ROOT);
const keys = pages.map(routeKeyFromPageFile).sort();
const mapped = new Set(Object.keys(MARKETING_ROUTE_TEMPLATES));

const missingFromMap = keys.filter((key) => !mapped.has(key));
const extraInMap = [...mapped].filter((key) => !keys.includes(key));

assert.deepEqual(
  missingFromMap,
  [],
  `Add these marketing routes to MARKETING_ROUTE_TEMPLATES: ${missingFromMap.join(", ")}`
);
assert.deepEqual(
  extraInMap,
  [],
  `Remove stale MARKETING_ROUTE_TEMPLATES keys (no page.tsx): ${extraInMap.join(", ")}`
);

for (const file of pages) {
  const key = routeKeyFromPageFile(file);
  const expected =
    MARKETING_ROUTE_TEMPLATES[key as keyof typeof MARKETING_ROUTE_TEMPLATES];
  const source = readFileSync(file, "utf8");
  if (expected === null) {
    for (const template of [
      "ToolMarketingPage",
      "SolutionMarketingPage",
      "ArticleMarketingPage",
      "HubMarketingPage",
      "CompareMarketingPage",
      "LocationSeoPageTemplate",
    ]) {
      assert.equal(
        source.includes(template),
        false,
        `${key || "/"} is marked custom but imports ${template}`
      );
    }
    continue;
  }
  assert.equal(
    source.includes(expected),
    true,
    `${key} must import ${expected}`
  );
}

console.log(`ok: ${pages.length} marketing pages match MARKETING_ROUTE_TEMPLATES`);
