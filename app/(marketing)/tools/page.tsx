import type { Metadata } from "next";
import { HubMarketingPage } from "@/components/marketing-seo/hub-marketing-page";
import { MARKETING_NAV_ICONS } from "@/components/marketing-nav-icons";
import { getAllComparePages } from "@/lib/seo/compare-pages";
import { getBatchPages } from "@/lib/seo/batch-pages";
import { getBackgroundLibraryPages } from "@/lib/seo/background-library-pages";
import { getGlossaryPages } from "@/lib/seo/glossary-pages";
import { HUB_HERO_COPY } from "@/lib/seo/problem-hero-copy";
import { getToolCategoryPages } from "@/lib/seo/tool-category-pages";
import { getToolPages } from "@/lib/seo/marketing-pages";
import { getMarketingNavIconForHref } from "@/lib/seo/marketing-link-icons";
import { buildPageMetadata } from "@/lib/seo/page-metadata";

function hubNavIcon(href: string) {
  const Icon = MARKETING_NAV_ICONS[getMarketingNavIconForHref(href)];
  return <Icon className="size-4" aria-hidden />;
}

export const metadata: Metadata = buildPageMetadata({
  title: "AI Photo Editor - Car Photo Editing Tools | Shoturo",
  description:
    "Enhance your photos with our AI photo editor. Background remover, photo enhancer, lighting fixes, and batch tools for car photography on real uploads. Try 1 photo free; plans from $29.99.",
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

  const backgroundCategory = categories.find((c) => c.slug === "background-editing");
  const enhanceCategory = categories.find((c) => c.slug === "photo-enhancement");
  const batchCategory = categories.find((c) => c.slug === "batch-editing");
  const resizeCategory = categories.find((c) => c.slug === "resize-export");

  return (
    <HubMarketingPage
      kicker={HUB_HERO_COPY.tools.kicker}
      title={HUB_HERO_COPY.tools.title}
      description={HUB_HERO_COPY.tools.description}
      sections={[
        {
          title: "AI background editing",
          description:
            backgroundCategory?.description ??
            "Remove, replace, blur, and customize backgrounds on real vehicle uploads.",
          seeAllHref: "/tools/category/background-editing",
          seeAllLabel: "All background editing tools →",
          items: pages
            .filter((page) =>
              [
                "background-remover",
                "change-background-color",
                "white-background",
                "black-background",
                "blur-background",
                "transparent-background",
                "add-background",
                "customize-background",
              ].includes(page.slug),
            )
            .map((page) => ({
              href: page.path,
              title: page.overviewTitle ?? page.title,
              description: page.description,
              icon: hubNavIcon(page.path),
            })),
        },
        {
          title: "AI photo enhancement",
          description:
            enhanceCategory?.description ??
            "Brighten flat light, beautify presentation, and edit with AI on real uploads.",
          seeAllHref: "/tools/category/photo-enhancement",
          seeAllLabel: "All photo enhancement tools →",
          items: pages
            .filter((page) =>
              [
                "photo-enhancer",
                "image-brightener",
                "car-photo-beautifier",
                "instant-shadows",
                "edit-with-ai",
                "virtual-car-photo-studio",
              ].includes(page.slug),
            )
            .map((page) => ({
              href: page.path,
              title: page.overviewTitle ?? page.title,
              description: page.description,
              icon: hubNavIcon(page.path),
            })),
        },
        {
          title: "Batch & export",
          description:
            batchCategory?.description ??
            "Edit multiple listing photos and export platform-ready sizes.",
          seeAllHref: "/tools/category/batch-editing",
          seeAllLabel: "Batch editing tools →",
          items: [
            ...pages
              .filter((page) =>
                ["batch-mode", "bulk-resize-images", "image-resizer"].includes(page.slug),
              )
              .map((page) => ({
                href: page.path,
                title: page.overviewTitle ?? page.title,
                description: page.description,
                icon: hubNavIcon(page.path),
              })),
            ...(resizeCategory
              ? [
                  {
                    href: resizeCategory.path,
                    title: "Resize & export",
                    description: resizeCategory.description,
                    icon: hubNavIcon(resizeCategory.path),
                  },
                ]
              : []),
          ],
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
            icon: hubNavIcon(page.path),
          })),
        },
        {
          title: "Batch workflows",
          description: "Multi-photo jobs for fleets and inventory refreshes.",
          seeAllHref: "/batch",
          seeAllLabel: "View all batch workflows →",
          items: batchPages.map((page) => ({
            href: page.path,
            title: page.title,
            description: page.description,
            icon: hubNavIcon(page.path),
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
            icon: hubNavIcon(page.path),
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
            icon: hubNavIcon(`/compare/${page.slug}`),
          })),
        },
      ]}
    />
  );
}
