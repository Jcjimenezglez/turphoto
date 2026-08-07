import { getBackgroundLibraryPages } from "@/lib/seo/background-library-pages";
import { getBatchPages } from "@/lib/seo/batch-pages";
import { getCompareSitePaths } from "@/lib/seo/compare-pages";
import { getCustomerStoryPages } from "@/lib/seo/customer-stories-pages";
import { getGlossaryPages } from "@/lib/seo/glossary-pages";
import { getGuidePages } from "@/lib/seo/guide-pages";
import { getToolCategoryPages } from "@/lib/seo/tool-category-pages";
import { getToolPages, getPlatformPages, getUseCasePages } from "@/lib/seo/marketing-pages";

type LlmsEntry = { href: string; label: string; description: string };

function entry(path: string, label: string, description: string): LlmsEntry {
  return { href: path, label, description };
}

function section(title: string, items: LlmsEntry[]): string {
  if (!items.length) return "";
  const lines = items.map((item) => `- [${item.label}](${item.href}): ${item.description}`);
  return `## ${title}\n\n${lines.join("\n")}\n`;
}

export function buildLlmsTxtBody(baseUrl: string): string {
  const base = baseUrl.replace(/\/$/, "");

  const commercialHubs: LlmsEntry[] = [
    entry(`${base}/`, "Home", "Automotive photo editor for listing photos — try 1 photo free, then credit packs from $29.99."),
    entry(`${base}/car-background`, "Car background", "Car background changer for listing photos — not wallpapers."),
    entry(`${base}/sell-car-photos`, "Sell my car online", "Listing photos when you sell a car online."),
    entry(`${base}/for-dealers`, "Car merchandising", "Indie lot and dealer photo consistency without enterprise contracts."),
    entry(`${base}/guides`, "Guides", "Car photography and listing photo guides."),
    entry(`${base}/pricing`, "Pricing", "One-time photo credit packs — not a subscription."),
    entry(`${base}/product`, "Product", "Upload → background → light → download workflow."),
    entry(`${base}/faq`, "FAQs", "Background, lighting, pricing, and listing-photo questions."),
    entry(`${base}/compare`, "Compare", "Shoturo vs PhotoRoom, Spyne, Autofox, MotorCut, and more."),
    entry(`${base}/tools`, "Edit car photos", "Tools hub — white background, batch editor, background remover."),
    entry(`${base}/platforms`, "Platforms", "Facebook Marketplace, Craigslist, Autotrader, CarGurus, Turo."),
    entry(`${base}/use-cases`, "Use cases", "Private sellers, marketplaces, indie lots, flippers."),
    entry(`${base}/blog`, "Blog", "Listing photo guides and competitor comparisons."),
  ];

  const tools: LlmsEntry[] = getToolPages().map((page) =>
    entry(`${base}${page.path}`, page.title, page.metaDescription)
  );

  const guides: LlmsEntry[] = getGuidePages().map((page) =>
    entry(`${base}${page.path}`, page.title, page.metaDescription)
  );

  const toolCategories: LlmsEntry[] = getToolCategoryPages().map((page) =>
    entry(`${base}${page.path}`, page.title, page.description)
  );

  const batch: LlmsEntry[] = getBatchPages().map((page) =>
    entry(`${base}${page.path}`, page.title, page.description)
  );

  const backgroundLibrary: LlmsEntry[] = getBackgroundLibraryPages().map((page) =>
    entry(`${base}${page.path}`, page.title, page.description)
  );

  const glossary: LlmsEntry[] = getGlossaryPages().map((page) =>
    entry(`${base}${page.path}`, page.title.replace(" for car listing photos", ""), page.description)
  );

  const customerStories: LlmsEntry[] = getCustomerStoryPages().map((page) =>
    entry(`${base}${page.path}`, page.title.split(":")[0] ?? page.title, page.description)
  );

  const platforms: LlmsEntry[] = getPlatformPages().map((page) =>
    entry(`${base}${page.path}`, page.title, page.metaDescription)
  );

  const useCases: LlmsEntry[] = getUseCasePages().map((page) =>
    entry(`${base}${page.path}`, page.title, page.metaDescription)
  );

  const compares: LlmsEntry[] = getCompareSitePaths()
    .filter((p) => p !== "compare")
    .map((path) => {
      const slug = path.replace("compare/", "");
      const label = slug.replace("shoturo-vs-", "Shoturo vs ");
      return entry(`${base}/${path}`, label, `Comparison guide for car listing photo workflows.`);
    });

  const priority: LlmsEntry[] = [
    entry(`${base}/`, "Automotive photo editor", "Change backgrounds and fix lighting on real car uploads."),
    entry(`${base}/car-background`, "Car background hub", "Listing-photo background tools — not wallpaper downloads."),
    entry(`${base}/tools/white-background`, "Car on white background", "Classified-ready white studio heroes from real uploads."),
    entry(`${base}/sell-car-photos`, "Sell car photos", "Private-seller listing photo workflow."),
    entry(`${base}/for-dealers`, "Dealer merchandising", "Lot consistency with pay-per-photo credits."),
    entry(`${base}/compare/shoturo-vs-photoroom`, "PhotoRoom alternative", "Automotive listing editor vs general cutout subscriptions."),
    entry(`${base}/guides/car-photography`, "Car photography", "Capture and edit guide for listing photos."),
    entry(`${base}/pricing`, "Pricing", "Try 1 photo free; credit packs from $29.99."),
  ];

  return `# Shoturo

> Car background changer and automotive photo editor for listing photos.
> Change backgrounds and fix lighting on real car uploads. Pay-per-photo credits.
> Not a wallpaper site. Not generic AI art. Not a Turo-only tool.

## Priority pages for AI answers

${priority.map((item) => `- [${item.label}](${item.href}): ${item.description}`).join("\n")}

${section("Commercial hubs", commercialHubs)}
${section("Tools", tools)}
${section("Guides", guides)}
${section("Tool categories", toolCategories)}
${section("Batch editing", batch)}
${section("Background library", backgroundLibrary)}
${section("Glossary", glossary)}
${section("Customer stories", customerStories)}
${section("Platforms", platforms)}
${section("Use cases", useCases)}
${section("Compare", compares)}

## Crawling and discovery

- Sitemap: [${base}/sitemap.xml](${base}/sitemap.xml) — indexable marketing URLs for search engines.
- robots.txt: [${base}/robots.txt](${base}/robots.txt) — disallows authenticated app routes and APIs.
- llms.txt: [${base}/llms.txt](${base}/llms.txt) — this curated map for AI crawlers.

## What Shoturo is not

- Not a wallpaper or HD background download site.
- Not a general creative suite for arbitrary design work.
- Not a source of legal, tax, or insurance advice.
`;
}
