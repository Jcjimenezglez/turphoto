import fs from "node:fs/promises";
import path from "node:path";
import { getSiteUrl } from "@/lib/site-url";
import { DEFAULT_OG_IMAGE } from "@/lib/seo/page-metadata";
import { getBlogPages } from "@/lib/seo/blog-pages";
import { getAllComparePages } from "@/lib/seo/compare-pages";
import {
  getLocationSeoCityPages,
  getLocationSeoCountryPages,
  getLocationSeoLightingPages,
  getLocationSeoNeighborhoodPage,
  getLocationSeoSpotPage,
} from "@/lib/seo/location-pages";
import { getPublicNeighborhoodPages, getPublicSpotPages } from "@/lib/locations/public-pages";
import {
  getAllUseCasePages,
  getPlatformPages,
  getToolPages,
  type MarketingSeoPage,
} from "@/lib/seo/marketing-pages";
import { getPricingGuidePages } from "@/lib/seo/pricing-pages";

type AuditRecord = {
  url: string;
  category: string;
  score: number;
  wordCount: number;
  uniqueShareRatio: number;
  uniqueImageCount: number;
  hasLastUpdated: boolean;
  hasFaq: boolean;
  hasStructuredData: boolean;
  hasInternalLinks: boolean;
  hasOgImage: boolean;
  missingFields: string[];
  duplicateOf: string[];
  clicks90d?: number;
  impressions90d?: number;
  /** Higher = more urgent to fix (GSC volume × gaps ÷ quality score). */
  priorityScore: number;
  suggestedActions: string[];
};

type AuditDoc = {
  url: string;
  category: string;
  text: string;
  images: string[];
  ogImage?: string;
  hasLastUpdated: boolean;
  faqCount: number;
  structuredDataCount: number;
  internalLinkCount: number;
};

const TMP_DIR = path.join(process.cwd(), "tmp");
const GSC_CSV_PATH = process.argv[2];

function tokenize(input: string) {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9\s-]+/g, " ")
    .split(/\s+/)
    .filter((token) => token.length > 2);
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function collectMarketingDoc(category: string, page: MarketingSeoPage): AuditDoc {
  const text = [
    page.title,
    page.description,
    ...page.overviewBody,
    ...page.highlightItems,
    ...page.examples.map((example) => `${example.title} ${example.description}`),
    ...page.faqItems.flatMap((item) => [item.question, item.answer]),
    ...page.internalLinks.flatMap((link) => [link.label, link.description ?? ""]),
    ...(page.facts ?? []).flatMap((fact) => [fact.label, fact.value, fact.detail ?? ""]),
  ].join(" ");

  const images = [
    ...page.examples.flatMap((example) => [example.beforeImage, example.afterImage]),
    ...(page.stepItems ?? []).flatMap((step) => [step.image, step.imageMobile]),
  ].filter((value): value is string => Boolean(value));

  return {
    url: page.path,
    category,
    text,
    images,
    ogImage: page.ogImage,
    hasLastUpdated: Boolean(page.lastUpdated),
    faqCount: page.faqItems.length,
    structuredDataCount: page.structuredData?.length ?? 0,
    internalLinkCount: page.internalLinks.length + (page.resourceLinks?.length ?? 0),
  };
}

function collectDocs(): AuditDoc[] {
  const docs: AuditDoc[] = [];

  for (const page of getToolPages()) docs.push(collectMarketingDoc("tool", page));
  for (const page of getPlatformPages()) docs.push(collectMarketingDoc("platform", page));
  for (const page of getAllUseCasePages()) docs.push(collectMarketingDoc("use-case", page));
  for (const page of getBlogPages()) docs.push(collectMarketingDoc("blog", page));
  for (const page of getPricingGuidePages()) docs.push(collectMarketingDoc("pricing-guide", page));

  for (const page of getAllComparePages()) {
    docs.push({
      url: `/compare/${page.slug}`,
      category: "compare",
      text: [
        page.competitorName,
        page.intro,
        page.tldr,
        ...page.bodyParagraphs,
        ...page.tableRows.flatMap((row) => [row.label, row.shoturo, row.competitor]),
        ...page.faqs.flatMap((item) => [item.question, item.answer]),
        page.shoturoBestFor,
        page.competitorBestFor,
        ...page.verifyBeforeBuying,
      ].join(" "),
      images: [page.heroImage],
      ogImage: page.heroImage,
      hasLastUpdated: Boolean(page.lastUpdated),
      faqCount: page.faqs.length,
      structuredDataCount: 1,
      internalLinkCount: page.sourceLinks.length,
    });
  }

  for (const page of getLocationSeoCountryPages()) {
    docs.push({
      url: page.href,
      category: "location-country",
      text: [
        page.title,
        page.heroDescription,
        ...page.overviewBody,
        ...page.highlightItems,
        ...page.examples.map((example) => `${example.title} ${example.description}`),
        ...page.faqItems.flatMap((item) => [item.question, item.answer]),
        ...(page.facts ?? []).flatMap((fact) => [fact.label, fact.value, fact.detail ?? ""]),
      ].join(" "),
      images: page.examples.flatMap((example) => [example.afterImage]).filter((value): value is string => Boolean(value)),
      ogImage: page.ogImage,
      hasLastUpdated: Boolean(page.lastUpdated),
      faqCount: page.faqItems.length,
      structuredDataCount: page.structuredData.length,
      internalLinkCount: page.internalLinks.length + page.resourceLinks.length,
    });
  }

  for (const countrySlug of ["usa", "canada"]) {
    for (const page of getLocationSeoCityPages(countrySlug)) {
      docs.push({
        url: page.href,
        category: "location-city",
        text: [
          page.title,
          page.heroDescription,
          ...page.overviewBody,
          ...page.highlightItems,
          ...page.examples.map((example) => `${example.title} ${example.description}`),
          ...page.faqItems.flatMap((item) => [item.question, item.answer]),
          ...(page.facts ?? []).flatMap((fact) => [fact.label, fact.value, fact.detail ?? ""]),
        ].join(" "),
        images: page.examples.flatMap((example) => [example.afterImage]).filter((value): value is string => Boolean(value)),
        hasLastUpdated: Boolean(page.lastUpdated),
        faqCount: page.faqItems.length,
        structuredDataCount: page.structuredData.length,
        internalLinkCount: page.internalLinks.length + page.resourceLinks.length,
      });
    }
  }

  for (const page of getPublicNeighborhoodPages()) {
    const resolved = getLocationSeoNeighborhoodPage(page.countrySlug, page.citySlug, page.slug);
    if (!resolved) continue;
    docs.push({
      url: resolved.href,
      category: "location-neighborhood",
      text: [
        resolved.title,
        resolved.heroDescription,
        ...resolved.overviewBody,
        ...resolved.highlightItems,
        ...resolved.examples.map((example) => `${example.title} ${example.description}`),
        ...resolved.faqItems.flatMap((item) => [item.question, item.answer]),
        ...(resolved.facts ?? []).flatMap((fact) => [fact.label, fact.value, fact.detail ?? ""]),
      ].join(" "),
      images: resolved.examples
        .flatMap((example) => [example.beforeImage, example.afterImage])
        .filter((value): value is string => Boolean(value)),
      ogImage: resolved.ogImage,
      hasLastUpdated: Boolean(resolved.lastUpdated),
      faqCount: resolved.faqItems.length,
      structuredDataCount: resolved.structuredData.length,
      internalLinkCount: resolved.internalLinks.length + resolved.resourceLinks.length,
    });
  }

  for (const page of getPublicSpotPages()) {
    const resolved = getLocationSeoSpotPage(
      page.countrySlug,
      page.citySlug,
      page.neighborhoodSlug ?? "",
      page.slug
    );
    if (!resolved) continue;
    docs.push({
      url: resolved.href,
      category: "location-spot",
      text: [
        resolved.title,
        resolved.heroDescription,
        ...resolved.overviewBody,
        ...resolved.highlightItems,
        ...resolved.examples.map((example) => `${example.title} ${example.description}`),
        ...resolved.faqItems.flatMap((item) => [item.question, item.answer]),
        ...(resolved.facts ?? []).flatMap((fact) => [fact.label, fact.value, fact.detail ?? ""]),
      ].join(" "),
      images: resolved.examples
        .flatMap((example) => [example.beforeImage, example.afterImage])
        .filter((value): value is string => Boolean(value)),
      ogImage: resolved.ogImage,
      hasLastUpdated: Boolean(resolved.lastUpdated),
      faqCount: resolved.faqItems.length,
      structuredDataCount: resolved.structuredData.length,
      internalLinkCount: resolved.internalLinks.length + resolved.resourceLinks.length,
    });
  }

  for (const page of getLocationSeoLightingPages("usa")) {
    docs.push({
      url: page.href,
      category: "lighting",
      text: [
        page.title,
        page.heroDescription,
        ...page.overviewBody,
        ...page.highlightItems,
        ...page.examples.map((example) => `${example.title} ${example.description}`),
        ...page.faqItems.flatMap((item) => [item.question, item.answer]),
        ...(page.facts ?? []).flatMap((fact) => [fact.label, fact.value, fact.detail ?? ""]),
      ].join(" "),
      images: page.examples.flatMap((example) => [example.afterImage]).filter((value): value is string => Boolean(value)),
      ogImage: page.examples[0]?.afterImage,
      hasLastUpdated: Boolean(page.lastUpdated),
      faqCount: page.faqItems.length,
      structuredDataCount: page.structuredData.length,
      internalLinkCount: page.internalLinks.length + page.resourceLinks.length,
    });
  }

  return docs;
}

function gscUrlToPathname(rawUrl: string, siteUrl: string): string {
  const trimmed = rawUrl.trim().replace(/^"+|"+$/g, "");
  try {
    const u = new URL(trimmed);
    return u.pathname || "/";
  } catch {
    if (trimmed.startsWith(siteUrl)) {
      const rest = trimmed.slice(siteUrl.length);
      return rest.startsWith("/") ? rest : `/${rest}`;
    }
    return trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
  }
}

function parseGscCsv(raw: string, siteUrl: string) {
  const [header, ...rows] = raw.trim().split(/\r?\n/);
  if (!header) return new Map<string, { clicks90d?: number; impressions90d?: number }>();
  const columns = header.split(",").map((column) => column.trim().toLowerCase());
  const urlIndex = columns.findIndex((column) => column === "url" || column === "page");
  const clicksIndex = columns.findIndex((column) => column.startsWith("click"));
  const impressionsIndex = columns.findIndex((column) => column.startsWith("impression"));
  const map = new Map<string, { clicks90d?: number; impressions90d?: number }>();

  for (const row of rows) {
    const cells = row.split(",");
    const url = cells[urlIndex]?.trim();
    if (!url) continue;
    const metrics = {
      clicks90d: clicksIndex >= 0 ? Number(cells[clicksIndex] ?? 0) : undefined,
      impressions90d: impressionsIndex >= 0 ? Number(cells[impressionsIndex] ?? 0) : undefined,
    };
    map.set(url, metrics);
    const pathname = gscUrlToPathname(url, siteUrl);
    map.set(pathname, metrics);
    map.set(`${siteUrl}${pathname}`, metrics);
  }

  return map;
}

function buildSuggestedActions(missingFields: string[], duplicateOf: string[]): string[] {
  const actions: string[] = [];
  for (const field of missingFields) {
    if (field === "lastUpdated") actions.push("Set or bump lastUpdated in the lib/seo source for this URL so sitemap lastmod reflects edits.");
    if (field === "faq") actions.push("Add 2+ FAQ items aligned to GSC queries (question-style H2s + 40–60 word answers).");
    if (field === "structuredData") actions.push("Add page-level JSON-LD (FAQ, Article, or SoftwareApplication) via the page template or page.structuredData.");
    if (field === "internalLinks") actions.push("Add internal links to pillar pages (see lib/seo/keyword-map.ts).");
    if (field === "uniqueImage") actions.push("Add at least one example image not reused across sibling pages in the same category.");
    if (field === "textDifferentiation") actions.push("Rewrite overview/FAQ to reduce overlap with sibling URLs; add entity-specific examples.");
    if (field === "ogImage") actions.push("Set a page-specific ogImage (or ensure examples[0].afterImage is unique) via lib/seo/page-metadata helpers.");
  }
  if (duplicateOf.length) {
    actions.push(`Differentiate content vs near-duplicates: ${duplicateOf.join(", ")}`);
  }
  return actions;
}

async function buildAudit() {
  const siteUrl = getSiteUrl();
  const docs = collectDocs();
  const gscData =
    GSC_CSV_PATH
      ? parseGscCsv(await fs.readFile(path.resolve(process.cwd(), GSC_CSV_PATH), "utf8"), siteUrl)
      : new Map<string, { clicks90d?: number; impressions90d?: number }>();

  const docsByCategory = new Map<string, AuditDoc[]>();
  for (const doc of docs) {
    const list = docsByCategory.get(doc.category) ?? [];
    list.push(doc);
    docsByCategory.set(doc.category, list);
  }

  const results: AuditRecord[] = [];

  for (const doc of docs) {
    const siblings = docsByCategory.get(doc.category) ?? [];
    const tokenList = tokenize(doc.text);
    const tokenSet = new Set(tokenList);
    const docFrequency = new Map<string, number>();

    for (const sibling of siblings) {
      const siblingTokens = new Set(tokenize(sibling.text));
      for (const token of siblingTokens) {
        docFrequency.set(token, (docFrequency.get(token) ?? 0) + 1);
      }
    }

    const uniqueTokens = Array.from(tokenSet).filter(
      (token) => (docFrequency.get(token) ?? 0) / Math.max(siblings.length, 1) < 0.8
    );
    const imageFrequency = new Map<string, number>();
    for (const sibling of siblings) {
      for (const image of new Set(sibling.images)) {
        imageFrequency.set(image, (imageFrequency.get(image) ?? 0) + 1);
      }
    }

    const uniqueImages = Array.from(new Set(doc.images)).filter((image) => (imageFrequency.get(image) ?? 0) === 1);
    const duplicateOf = siblings
      .filter((sibling) => sibling.url !== doc.url)
      .map((sibling) => {
        const siblingTokens = new Set(tokenize(sibling.text));
        const overlap = Array.from(tokenSet).filter((token) => siblingTokens.has(token)).length;
        const similarity = overlap / Math.max(tokenSet.size, 1);
        return { url: sibling.url, similarity };
      })
      .filter((entry) => entry.similarity > 0.82)
      .sort((a, b) => b.similarity - a.similarity)
      .slice(0, 3)
      .map((entry) => entry.url);

    const uniqueShareRatio = Number((uniqueTokens.length / Math.max(tokenSet.size, 1)).toFixed(3));
    const wordCount = tokenList.length;
    const score =
      clamp(wordCount / 18, 0, 20) +
      clamp(uniqueShareRatio * 35, 0, 25) +
      clamp(uniqueImages.length * 8, 0, 15) +
      (doc.hasLastUpdated ? 10 : 0) +
      (doc.faqCount >= 2 ? 10 : 0) +
      (doc.structuredDataCount > 0 ? 10 : 0) +
      (doc.internalLinkCount > 0 ? 10 : 0);

    const hasOgImage = Boolean(doc.ogImage && doc.ogImage !== DEFAULT_OG_IMAGE);
    const missingFields = [
      ...(doc.hasLastUpdated ? [] : ["lastUpdated"]),
      ...(doc.faqCount >= 2 ? [] : ["faq"]),
      ...(doc.structuredDataCount > 0 ? [] : ["structuredData"]),
      ...(doc.internalLinkCount > 0 ? [] : ["internalLinks"]),
      ...(uniqueImages.length > 0 ? [] : ["uniqueImage"]),
      ...(uniqueShareRatio >= 0.28 ? [] : ["textDifferentiation"]),
      ...(hasOgImage ? [] : ["ogImage"]),
    ];

    const gsc =
      gscData.get(`${siteUrl}${doc.url}`) ??
      gscData.get(doc.url) ??
      gscData.get(`https://shoturo.com${doc.url}`);

    const impressions = gsc?.impressions90d ?? 0;
    const clicks = gsc?.clicks90d ?? 0;
    const gapWeight = Math.max(missingFields.length, 1);
    const priorityScore = Number(
      ((impressions * gapWeight) / Math.max(score, 0.5) + clicks * 20).toFixed(2)
    );
    const suggestedActions = buildSuggestedActions(missingFields, duplicateOf);

    results.push({
      url: doc.url,
      category: doc.category,
      score: Number(score.toFixed(1)),
      wordCount,
      uniqueShareRatio,
      uniqueImageCount: uniqueImages.length,
      hasLastUpdated: doc.hasLastUpdated,
      hasFaq: doc.faqCount >= 2,
      hasStructuredData: doc.structuredDataCount > 0,
      hasInternalLinks: doc.internalLinkCount > 0,
      hasOgImage,
      missingFields,
      duplicateOf,
      clicks90d: gsc?.clicks90d,
      impressions90d: gsc?.impressions90d,
      priorityScore,
      suggestedActions,
    });
  }

  results.sort((a, b) => a.score - b.score || a.url.localeCompare(b.url));

  await fs.mkdir(TMP_DIR, { recursive: true });
  await fs.writeFile(path.join(TMP_DIR, "seo-audit.json"), JSON.stringify(results, null, 2));

  const csv = [
    [
      "url",
      "category",
      "score",
      "wordCount",
      "uniqueShareRatio",
      "uniqueImageCount",
      "hasLastUpdated",
      "hasFaq",
      "hasStructuredData",
      "hasInternalLinks",
      "hasOgImage",
      "clicks90d",
      "impressions90d",
      "missingFields",
      "duplicateOf",
    ].join(","),
    ...results.map((row) =>
      [
        row.url,
        row.category,
        row.score,
        row.wordCount,
        row.uniqueShareRatio,
        row.uniqueImageCount,
        row.hasLastUpdated,
        row.hasFaq,
        row.hasStructuredData,
        row.hasInternalLinks,
        row.hasOgImage,
        row.clicks90d ?? "",
        row.impressions90d ?? "",
        JSON.stringify(row.missingFields),
        JSON.stringify(row.duplicateOf),
      ].join(",")
    ),
  ].join("\n");

  await fs.writeFile(path.join(TMP_DIR, "seo-audit.csv"), csv);

  const priorityCsv = [
    ["priorityScore", "url", "category", "score", "impressions90d", "clicks90d", "missingFields", "suggestedActions"].join(
      ","
    ),
    ...[...results]
      .sort(
        (a, b) =>
          b.priorityScore - a.priorityScore || (b.impressions90d ?? 0) - (a.impressions90d ?? 0)
      )
      .map((row) =>
        [
          row.priorityScore,
          row.url,
          row.category,
          row.score,
          row.impressions90d ?? "",
          row.clicks90d ?? "",
          JSON.stringify(row.missingFields),
          JSON.stringify(row.suggestedActions),
        ].join(",")
      ),
  ].join("\n");
  await fs.writeFile(path.join(TMP_DIR, "seo-audit-priority.csv"), priorityCsv);

  console.log(`Audited ${results.length} SEO URLs`);
  console.log(`Lowest score: ${results[0]?.score ?? "n/a"}`);
  console.log(`Highest score: ${results.at(-1)?.score ?? "n/a"}`);
  console.log(`Wrote ${path.join(TMP_DIR, "seo-audit-priority.csv")} (sort by opportunity)`);
}

buildAudit().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
