import fs from "node:fs/promises";
import path from "node:path";
import { getSiteUrl } from "@/lib/site-url";
import { getBlogPages } from "@/lib/seo/blog-pages";
import { getAllComparePages } from "@/lib/seo/compare-pages";
import {
  getLocationSeoCountryPages,
  getLocationSeoCityPages,
} from "@/lib/seo/location-pages";
import {
  getPlatformPages,
  getToolPages,
  getUseCasePages,
} from "@/lib/seo/marketing-pages";

type AeoRecord = {
  path: string;
  inLlmsTxt: boolean;
  hasStructuredData: boolean;
  hasDateModified: boolean;
  hasVisibleLastUpdated: boolean;
  hasFaq: boolean;
  score: number;
  missing: string[];
};

const LLMS_PATH = path.join(process.cwd(), "app/llms.txt/route.ts");
const PILLAR_PATHS = [
  "/",
  "/product",
  "/pricing",
  "/platforms/turo",
  "/platforms/cars-com",
  "/tools/background-changer",
  "/tools/car-photo-background-removal",
  "/compare/shoturo-vs-photoroom",
  "/compare/shoturo-vs-remove-bg",
  "/faq",
  "/blog",
  "/usa",
  "/canada",
];

function pageRecord(
  pagePath: string,
  structuredData: Record<string, unknown>[] | undefined,
  faqCount: number,
  lastUpdated?: string
): Omit<AeoRecord, "inLlmsTxt" | "score" | "missing"> {
  const serialized = JSON.stringify(structuredData ?? []);
  return {
    path: pagePath,
    hasStructuredData: (structuredData?.length ?? 0) > 0,
    hasDateModified: serialized.includes("dateModified"),
    hasVisibleLastUpdated: Boolean(lastUpdated),
    hasFaq: faqCount >= 2,
  };
}

async function buildRecords(): Promise<AeoRecord[]> {
  const llmsSource = await fs.readFile(LLMS_PATH, "utf8");
  const records: Omit<AeoRecord, "inLlmsTxt" | "score" | "missing">[] = [];

  for (const page of getToolPages()) {
    records.push(
      pageRecord(page.path, page.structuredData, page.faqItems.length, page.lastUpdated)
    );
  }
  for (const page of getPlatformPages()) {
    records.push(
      pageRecord(page.path, page.structuredData, page.faqItems.length, page.lastUpdated)
    );
  }
  for (const page of getUseCasePages()) {
    records.push(
      pageRecord(page.path, page.structuredData, page.faqItems.length, page.lastUpdated)
    );
  }
  for (const page of getBlogPages()) {
    records.push(
      pageRecord(page.path, page.structuredData, page.faqItems.length, page.lastUpdated)
    );
  }
  for (const page of getAllComparePages()) {
    records.push(pageRecord(`/compare/${page.slug}`, undefined, page.faqs.length, page.lastUpdated));
  }
  for (const page of getLocationSeoCountryPages()) {
    records.push(
      pageRecord(page.href, page.structuredData, page.faqItems.length, page.lastUpdated)
    );
  }
  for (const country of ["usa", "canada"] as const) {
    for (const page of getLocationSeoCityPages(country).slice(0, 20)) {
      records.push(
        pageRecord(page.href, page.structuredData, page.faqItems.length, page.lastUpdated)
      );
    }
  }

  return records.map((record) => {
    const inLlmsTxt = llmsSource.includes(record.path) || PILLAR_PATHS.includes(record.path);
    const missing = [
      ...(inLlmsTxt ? [] : ["llmsTxt"]),
      ...(record.hasStructuredData ? [] : ["structuredData"]),
      ...(record.hasDateModified ? [] : ["dateModified"]),
      ...(record.hasVisibleLastUpdated ? [] : ["lastUpdated"]),
      ...(record.hasFaq ? [] : ["faq"]),
    ];
    const score =
      (inLlmsTxt ? 25 : 0) +
      (record.hasStructuredData ? 25 : 0) +
      (record.hasDateModified ? 20 : 0) +
      (record.hasVisibleLastUpdated ? 15 : 0) +
      (record.hasFaq ? 15 : 0);

    return {
      ...record,
      inLlmsTxt,
      missing,
      score,
    };
  });
}

async function main() {
  const siteUrl = getSiteUrl();
  const records = await buildRecords();
  records.sort((a, b) => a.score - b.score || a.path.localeCompare(b.path));

  const outDir = path.join(process.cwd(), "tmp");
  await fs.mkdir(outDir, { recursive: true });
  await fs.writeFile(path.join(outDir, "aeo-audit.json"), JSON.stringify(records, null, 2));

  const csv = [
    "score,path,inLlmsTxt,hasStructuredData,hasDateModified,hasVisibleLastUpdated,hasFaq,missing",
    ...records.map((row) =>
      [
        row.score,
        row.path,
        row.inLlmsTxt,
        row.hasStructuredData,
        row.hasDateModified,
        row.hasVisibleLastUpdated,
        row.hasFaq,
        JSON.stringify(row.missing),
      ].join(",")
    ),
  ].join("\n");
  await fs.writeFile(path.join(outDir, "aeo-audit.csv"), csv);

  const low = records.filter((row) => row.score < 80).length;
  console.log(`AEO audit for ${siteUrl}: ${records.length} pages, ${low} below score 80`);
  console.log(`Wrote tmp/aeo-audit.csv`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
