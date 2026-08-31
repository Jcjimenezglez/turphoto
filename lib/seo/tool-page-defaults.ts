import { getDefaultProgrammaticSteps } from "@/lib/seo/programmatic-marketing-page";
import type { MarketingSeoPage, SeoExample, SeoFact } from "@/lib/seo/marketing-pages";
import { getHubExamples, getToolExamples } from "@/lib/seo/page-visuals";

const FALLBACK_EXAMPLE: SeoExample = {
  title: "Listing-ready presentation",
  description:
    "Same real vehicle, cleaner background and lighting for search thumbnails.",
  beforeImage: "/seo-proof/cybertruck-before.webp",
  afterImage: "/seo-proof/cybertruck-after.webp",
  alt: "Tesla Cybertruck, same camera angle: original lot photo before, cleaner listing scene after",
};

export const DEFAULT_TOOL_FACTS: SeoFact[] = [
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

export function resolveToolExamples(page: MarketingSeoPage): SeoExample[] {
  if (page.examples.length > 0) return page.examples;
  const assigned = getToolExamples(page.slug);
  if (assigned?.length) return assigned;
  const hub = getHubExamples("/tools");
  if (hub?.length) return hub;
  return [FALLBACK_EXAMPLE];
}

export function resolveToolOutcomeBlocks(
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
        ? "Make your first impression count"
        : `Why ${page.kicker.toLowerCase()} matters for listings`,
    body,
  }));
}

export function resolveToolSteps(page: MarketingSeoPage) {
  if (page.stepItems?.length) return page.stepItems.slice(0, 3);
  return getDefaultProgrammaticSteps().slice(0, 3);
}

export function resolveToolFacts(page: MarketingSeoPage): SeoFact[] {
  if (page.facts?.length) return page.facts;
  return DEFAULT_TOOL_FACTS;
}
