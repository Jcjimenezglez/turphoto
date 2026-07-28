import type { Metadata } from "next";
import { MARKETING_SHELL } from "@/lib/marketing-section";
import Link from "next/link";
import { Wrench } from "lucide-react";
import { MarketingCtaLink } from "@/components/marketing-cta-link";
import { MarketingInteriorHero } from "@/components/marketing-interior-hero";
import { HUB_HERO_COPY } from "@/lib/seo/problem-hero-copy";
import { getAllComparePages } from "@/lib/seo/compare-pages";
import { getToolPages } from "@/lib/seo/marketing-pages";
import { buildPageMetadata } from "@/lib/seo/page-metadata";

export const metadata: Metadata = buildPageMetadata({
  title: "Car Listing Photo Tools | Shoturo",
  description:
    "Car listing photo tools for Turo hosts and sellers: background remover, background changer, photo enhancer, and virtual studio on real uploads. Try 1 photo free; plans from $29.99.",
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

  return (
    <div className={`${MARKETING_SHELL} pt-24 pb-12 md:pt-28 md:pb-20`}>
      <MarketingInteriorHero
        variant="inline"
        kicker={HUB_HERO_COPY.tools.kicker}
        title={HUB_HERO_COPY.tools.title}
        description={HUB_HERO_COPY.tools.description}
        actions={<MarketingCtaLink emphasis="home" />}
      />
      <ul className="mt-12 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {pages.map((page) => (
          <li key={page.slug}>
            <Link
              href={page.path}
              className="block rounded-xl border border-black/[0.08] bg-card p-5 transition-colors hover:border-foreground/20"
            >
              <div className="flex items-start gap-3">
                <div className="rounded-md bg-muted p-2 text-muted-foreground">
                  <Wrench className="h-4 w-4" />
                </div>
                <div>
                  <h2 className="font-semibold text-foreground">{page.title}</h2>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    {page.description}
                  </p>
                </div>
              </div>
            </Link>
          </li>
        ))}
      </ul>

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
