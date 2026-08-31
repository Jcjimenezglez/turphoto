import { MARKETING_SOLUTIONS } from "@/lib/marketing-solutions";
import { getDefaultMarketingSteps } from "@/lib/seo/marketing-pages";
import type { MarketingSeoPage, SeoExample, SeoFact } from "@/lib/seo/marketing-pages";
import { getHubExamples } from "@/lib/seo/page-visuals";

const HUB_ROOTS = new Set([
  "/batch",
  "/background-library",
  "/glossary",
  "/tools",
  "/blog",
  "/customer-stories",
  "/compare",
]);

function resolveHubPath(path: string): string | undefined {
  const segment = `/${path.split("/").filter(Boolean)[0] ?? ""}`;
  return HUB_ROOTS.has(segment) ? segment : undefined;
}

const FALLBACK_EXAMPLE: SeoExample = {
  title: "Listing-ready presentation",
  description:
    "Same real vehicle, cleaner background and lighting for search thumbnails.",
  beforeImage: "/seo-proof/cybertruck-before.webp",
  afterImage: "/seo-proof/cybertruck-after.webp",
  alt: "Tesla Cybertruck, same camera angle: original lot photo before, cleaner listing scene after",
};

export const DEFAULT_SOLUTION_FACTS: SeoFact[] = [
  {
    label: "Starts with",
    value: "$29.99 pack",
    detail: "Buy a one-time credit pack to edit listing photos. There is no free trial.",
  },
  {
    label: "Plans from",
    value: "$29.99",
    detail: "Pay-as-you-go photo credits—no long-term merchandising contract.",
  },
  {
    label: "Built for",
    value: "Real car uploads",
    detail: "Turo hosts, private sellers, and marketplace posters—not synthetic vehicles.",
  },
  {
    label: "Typical turnaround",
    value: "Same day",
    detail: "Refresh heroes and gallery angles without scheduling another shoot.",
  },
];

export function resolveMarketingSolution(page: MarketingSeoPage) {
  return MARKETING_SOLUTIONS.find((solution) => solution.href === page.path);
}

export function resolveSolutionExamples(page: MarketingSeoPage): SeoExample[] {
  if (page.examples.length > 0) return page.examples;
  const solution = resolveMarketingSolution(page);
  if (solution) {
    return [
      {
        title: solution.label,
        description: solution.body,
        afterImage: solution.image,
        alt: solution.imageAlt,
      },
    ];
  }
  const hubPath = resolveHubPath(page.path);
  const hub = hubPath ? getHubExamples(hubPath) : undefined;
  if (hub?.length) return hub;
  return [FALLBACK_EXAMPLE];
}

export function resolveSolutionHeroImages(page: MarketingSeoPage): string[] {
  const listingHero = page.hostProfile?.listingImages?.map((image) => image.src) ?? [];
  if (listingHero.length > 0) return listingHero.slice(0, 4);

  const fromExamples = resolveSolutionExamples(page)
    .flatMap((example) => [example.afterImage, example.beforeImage])
    .filter((src): src is string => Boolean(src));
  const solution = resolveMarketingSolution(page);
  const fromSolution = solution ? [solution.image] : [];
  const combined = [...fromExamples, ...fromSolution];
  const unique = [...new Set(combined)];
  if (unique.length >= 3) return unique.slice(0, 4);
  const fallbacks = [
    "/locations/miami-beach-improved.webp",
    "/locations/wynwood-improved.webp",
    "/locations/classic-street-improved.webp",
  ];
  return [...unique, ...fallbacks].slice(0, 4);
}

export function resolveSolutionPainPoints(
  page: MarketingSeoPage
): { title: string; body: string }[] {
  const highlights = page.highlightItems.filter(Boolean).slice(0, 3);
  if (highlights.length >= 2) {
    return highlights.map((title, index) => ({
      title,
      body: page.overviewBody[index] ?? page.overviewBody[0] ?? page.description,
    }));
  }
  return page.overviewBody.slice(0, 3).map((body, index) => ({
    title:
      index === 0
        ? "The first image decides everything"
        : index === 1
          ? "Real photos, not studio budgets"
          : "List faster without cutting corners",
    body,
  }));
}

export function resolveSolutionOutcomeBlocks(
  page: MarketingSeoPage
): { title: string; body: string }[] {
  if (page.outcomeBlocks?.length) return page.outcomeBlocks;
  const highlights = page.highlightItems.filter(Boolean);
  if (highlights.length >= 2) {
    return highlights.slice(0, 4).map((title, index) => ({
      title,
      body:
        page.overviewBody[index + 1] ??
        page.overviewBody[0] ??
        page.description,
    }));
  }
  return page.overviewBody.slice(0, 4).map((body, index) => ({
    title:
      index === 0
        ? page.overviewTitle
        : `Why ${page.kicker.toLowerCase()} listings need better photos`,
    body,
  }));
}

export function resolveSolutionSteps(page: MarketingSeoPage) {
  if (page.stepItems !== undefined) return page.stepItems.slice(0, 4);
  return getDefaultMarketingSteps().slice(0, 4);
}

export function resolveSolutionFacts(page: MarketingSeoPage): SeoFact[] {
  if (page.facts?.length) return page.facts;
  return DEFAULT_SOLUTION_FACTS;
}

export function resolveSolutionGalleryImages(page: MarketingSeoPage): string[] {
  const images = resolveSolutionExamples(page)
    .flatMap((example) => example.afterImage ?? example.beforeImage ?? [])
    .filter(Boolean);
  const hero = resolveSolutionHeroImages(page);
  return [...new Set([...images, ...hero])].slice(0, 9);
}
