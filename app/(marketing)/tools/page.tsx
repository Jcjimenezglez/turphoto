import type { Metadata } from "next";
import { MARKETING_SHELL } from "@/lib/marketing-section";
import Link from "next/link";
import { BookOpen, ImageIcon, Layers, Wrench } from "lucide-react";
import { MarketingCtaLink } from "@/components/marketing-cta-link";
import { MarketingInteriorHero } from "@/components/marketing-interior-hero";
import { HUB_HERO_COPY } from "@/lib/seo/problem-hero-copy";
import { getAllComparePages } from "@/lib/seo/compare-pages";
import { getBatchPages } from "@/lib/seo/batch-pages";
import { getBackgroundLibraryPages } from "@/lib/seo/background-library-pages";
import { getGlossaryPages } from "@/lib/seo/glossary-pages";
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

function HubCardGrid({
  pages,
  icon: Icon,
}: {
  pages: { path: string; title: string; description: string }[];
  icon: typeof Wrench;
}) {
  return (
    <ul className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
      {pages.map((page) => (
        <li key={page.path}>
          <Link
            href={page.path}
            className="block rounded-xl border border-black/[0.08] bg-card p-5 transition-colors hover:border-foreground/20"
          >
            <div className="flex items-start gap-3">
              <div className="rounded-md bg-muted p-2 text-muted-foreground">
                <Icon className="h-4 w-4" />
              </div>
              <div>
                <h3 className="font-semibold text-foreground">{page.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {page.description}
                </p>
              </div>
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}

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
    <div className={`${MARKETING_SHELL} pt-24 pb-12 md:pt-28 md:pb-20`}>
      <MarketingInteriorHero
        variant="inline"
        kicker={HUB_HERO_COPY.tools.kicker}
        title={HUB_HERO_COPY.tools.title}
        description={HUB_HERO_COPY.tools.description}
        actions={<MarketingCtaLink emphasis="home" />}
      />

      <section className="mt-12">
        <h2 className="text-[1.75rem] font-medium tracking-tight text-foreground md:text-[2.125rem]">
          All tools
        </h2>
        <p className="mt-3 max-w-2xl text-sm text-muted-foreground md:text-base">
          Background, enhancement, batch, and export workflows built for real vehicle uploads.
        </p>
        <HubCardGrid pages={pages} icon={Wrench} />
      </section>

      <section className="mt-16 border-t border-black/[0.06] pt-12">
        <h2 className="text-[1.75rem] font-medium tracking-tight text-foreground md:text-[2.125rem]">
          Tool categories
        </h2>
        <p className="mt-3 max-w-2xl text-sm text-muted-foreground md:text-base">
          Browse by job type—background editing, enhancement, batch, and resize/export.
        </p>
        <HubCardGrid pages={categories} icon={Wrench} />
      </section>

      <section className="mt-16 border-t border-black/[0.06] pt-12">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-[1.75rem] font-medium tracking-tight text-foreground md:text-[2.125rem]">
              Batch editing
            </h2>
            <p className="mt-3 max-w-2xl text-sm text-muted-foreground md:text-base">
              Multi-photo jobs for fleets and inventory refreshes.
            </p>
          </div>
          <Link
            href="/batch"
            className="text-sm font-medium text-foreground underline-offset-4 hover:underline"
          >
            View all batch workflows →
          </Link>
        </div>
        <HubCardGrid pages={batchPages} icon={Layers} />
      </section>

      <section className="mt-16 border-t border-black/[0.06] pt-12">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-[1.75rem] font-medium tracking-tight text-foreground md:text-[2.125rem]">
              Background library
            </h2>
            <p className="mt-3 max-w-2xl text-sm text-muted-foreground md:text-base">
              Studio, urban, beach, and minimalist scenes for listing heroes.
            </p>
          </div>
          <Link
            href="/background-library"
            className="text-sm font-medium text-foreground underline-offset-4 hover:underline"
          >
            Browse full library →
          </Link>
        </div>
        <HubCardGrid pages={backgroundTypes} icon={ImageIcon} />
      </section>

      <section className="mt-16 border-t border-black/[0.06] pt-12">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-[1.75rem] font-medium tracking-tight text-foreground md:text-[2.125rem]">
              Glossary
            </h2>
            <p className="mt-3 max-w-2xl text-sm text-muted-foreground md:text-base">
              Listing-photo terms explained for Turo hosts and online sellers.
            </p>
          </div>
          <Link
            href="/glossary"
            className="text-sm font-medium text-foreground underline-offset-4 hover:underline"
          >
            View full glossary →
          </Link>
        </div>
        <HubCardGrid pages={glossaryTerms} icon={BookOpen} />
      </section>

      <section className="mt-16 border-t border-black/[0.06] pt-12">
        <h2 className="text-[1.75rem] font-medium tracking-tight text-foreground md:text-[2.125rem]">
          Compare alternatives
        </h2>
        <p className="mt-3 max-w-2xl text-sm text-muted-foreground md:text-base">
          Shopping Autofox, MotorCut, PhotoRoom, or Spyne? Start with side-by-side guides tuned for
          Turo hosts and private sellers.
        </p>
        <ul className="mt-8 grid gap-4 md:grid-cols-2">
          {comparePages.map((page) => (
            <li key={page.slug}>
              <Link
                href={`/compare/${page.slug}`}
                className="block rounded-xl border border-black/[0.08] bg-card p-5 transition-colors hover:border-foreground/20"
              >
                <h3 className="font-semibold text-foreground">Shoturo vs {page.competitorName}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {page.metaDescription}
                </p>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
