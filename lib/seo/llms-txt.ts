import { getBackgroundLibraryPages } from "@/lib/seo/background-library-pages";
import { getBatchPages } from "@/lib/seo/batch-pages";
import { getCompareSitePaths } from "@/lib/seo/compare-pages";
import { getCustomerStoryPages } from "@/lib/seo/customer-stories-pages";
import { getGlossaryPages } from "@/lib/seo/glossary-pages";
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
    entry(`${base}/`, "Home", "AI photo editor and listing studio for car photography—try 1 photo free, then plans from $29.99."),
    entry(`${base}/pricing`, "Pricing", "One-time photo credit packs from $29.99—not a subscription."),
    entry(`${base}/product`, "Product", "Five-step workflow from phone photo to listing-ready image."),
    entry(`${base}/faq`, "FAQs", "Canonical FAQ for car listing photo editing with Shoturo."),
    entry(`${base}/testimonials`, "Testimonials", "Turo host reviews with verified profile stats."),
    entry(`${base}/compare`, "Compare", "Shoturo vs PhotoRoom, Spyne, Autofox, MotorCut, remove.bg, and more."),
    entry(`${base}/tools`, "AI photo editor", "AI photo editor hub—background remover, photo enhancer, batch, and studio tools for car photography."),
    entry(`${base}/platforms`, "Platforms", "Turo, Cars.com, Facebook Marketplace, and classified listing guides."),
    entry(`${base}/use-cases`, "Use cases", "Turo hosts, private sellers, marketplaces, and dealer inventory workflows."),
    entry(`${base}/cars`, "Cars by make/model", "Vehicle-specific listing photo guides for popular models."),
    entry(`${base}/blog`, "Blog", "Guides for Turo photos, comparisons, and listing CTR."),
  ];

  const tools: LlmsEntry[] = getToolPages().map((page) =>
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
    entry(
      `${base}/tools/background-remover`,
      "Background remover",
      "Car background remover for Turo and marketplace listing photos on real uploads."
    ),
    entry(
      `${base}/tools/change-background-color`,
      "Change background color",
      "Replace weak driveway and lot scenes with a deliberate listing palette."
    ),
    entry(
      `${base}/tools/photo-enhancer`,
      "Photo enhancer",
      "Brighten flat listing light and improve clarity on real vehicle uploads."
    ),
    entry(
      `${base}/compare/shoturo-vs-photoroom`,
      "PhotoRoom alternative",
      "Listing-focused car photo editor vs general product-photo subscriptions."
    ),
    entry(
      `${base}/compare/shoturo-vs-remove-bg`,
      "remove.bg alternative",
      "Scene replacement and lighting beyond flat cutouts for car listings."
    ),
    entry(`${base}/platforms/turo`, "Turo listing photos", "Official-angle workflow and hero-shot guidance for Turo hosts."),
    entry(`${base}/use-cases/sell-car-online`, "Sell car online photos", "Private-seller listing photo workflow with pay-as-you-go credits."),
  ];

  return `# Shoturo

> Shoturo is an AI photo editor and listing studio for car photography. Try 1 listing photo free on signup (no card), then buy one-time credit packs from $29.99 (~$0.86 per finished edit on Casual host)—not a subscription. Upload a real car photo, improve the background and lighting, and export a cleaner image for car listings, Turo, and selling online.

## Priority pages for AI answers

${priority.map((item) => `- [${item.label}](${item.href}): ${item.description}`).join("\n")}

${section("Commercial hubs", commercialHubs)}
${section("Tools", tools)}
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

- Not a general creative suite for arbitrary design work.
- Not Turo or any rental marketplace—Shoturo is a photo editing product.
- Not a source of legal, tax, or insurance advice.
`;
}
