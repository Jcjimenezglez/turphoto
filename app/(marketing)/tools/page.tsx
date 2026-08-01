import type { Metadata } from "next";
import { BookOpen, ImageIcon, Layers, Wrench } from "lucide-react";
import { HubMarketingPage } from "@/components/marketing-seo/hub-marketing-page";
import { getAllComparePages } from "@/lib/seo/compare-pages";
import { getBatchPages } from "@/lib/seo/batch-pages";
import { getBackgroundLibraryPages } from "@/lib/seo/background-library-pages";
import { getGlossaryPages } from "@/lib/seo/glossary-pages";
import { HUB_HERO_COPY } from "@/lib/seo/problem-hero-copy";
import { getToolCategoryPages } from "@/lib/seo/tool-category-pages";
import { getToolPages } from "@/lib/seo/marketing-pages";
import { buildPageMetadata } from "@/lib/seo/page-metadata";

export const metadata: Metadata = buildPageMetadata({
  title: "Car Listing Photo Tools | Shoturo",
  description:
    "Car listing photo tools for Turo hosts and sellers: background remover, photo enhancer, batch workflows, background library, and glossary—on real uploads. Try 1 photo free; plans from $29.99.",
  path: "/tools",
  ogImage: "/og-image.png",
});

const FEATURED_COMPARE_SLUGS = [
  "shoturo-vs-autofox",
  "shoturo-vs-motorcut",
  "shoturo-vs-photoroom",
  "shoturo-vs-spyne",
];

export default function ToolsPage() {
  const pages = getToolPages();
  const comparePages = getAllComparePages().filter((page) =>
    FEATURED_COMPARE_SLUGS.includes(page.slug),
  );
  const categories = getToolCategoryPages();
  const batchPages = getBatchPages().filter((page) => page.slug !== "batch").slice(0, 6);
  const backgroundTypes = getBackgroundLibraryPages()
    .filter((page) => page.slug !== "background-library")
    .slice(0, 6);
  const glossaryTerms = getGlossaryPages().filter((page) => page.slug !== "glossary").slice(0, 6);

  return (
    <HubMarketingPage
      kicker={HUB_HERO_COPY.tools.kicker}
      title={HUB_HERO_COPY.tools.title}
      description={HUB_HERO_COPY.tools.description}
      sections={[
        {
          title: "All tools",
          description:
            "Background, enhancement, batch, and export workflows built for real vehicle uploads.",
          items: pages.map((page) => ({
            href: page.path,
            title: page.title,
            description: page.description,
            icon: <Wrench className="size-4" aria-hidden />,
          })),
        },
        {
          title: "Tool categories",
          description:
            "Browse by job type—background editing, enhancement, batch, and resize/export.",
          items: categories.map((page) => ({
            href: page.path,
            title: page.title,
            description: page.description,
            icon: <Wrench className="size-4" aria-hidden />,
          })),
        },
        {
          title: "Batch editing",
          description: "Multi-photo jobs for fleets and inventory refreshes.",
          seeAllHref: "/batch",
          seeAllLabel: "View all batch workflows →",
          items: batchPages.map((page) => ({
            href: page.path,
            title: page.title,
            description: page.description,
            icon: <Layers className="size-4" aria-hidden />,
          })),
        },
        {
          title: "Background library",
          description: "Studio, urban, beach, and minimalist scenes for listing heroes.",
          seeAllHref: "/background-library",
          seeAllLabel: "Browse full library →",
          items: backgroundTypes.map((page) => ({
            href: page.path,
            title: page.title,
            description: page.description,
            icon: <ImageIcon className="size-4" aria-hidden />,
          })),
        },
        {
          title: "Glossary",
          description: "Listing-photo terms explained for Turo hosts and online sellers.",
          seeAllHref: "/glossary",
          seeAllLabel: "View full glossary →",
          items: glossaryTerms.map((page) => ({
            href: page.path,
            title: page.title,
            description: page.description,
            icon: <BookOpen className="size-4" aria-hidden />,
          })),
        },
        {
          title: "Compare alternatives",
          description:
            "Shopping Autofox, MotorCut, PhotoRoom, or Spyne? Start with side-by-side guides tuned for Turo hosts and private sellers.",
          seeAllHref: "/compare",
          seeAllLabel: "See all comparisons →",
          items: comparePages.map((page) => ({
            href: `/compare/${page.slug}`,
            title: `Shoturo vs ${page.competitorName}`,
            description: page.metaDescription,
            icon: <Wrench className="size-4" aria-hidden />,
          })),
        },
      ]}
    />
  );
}
