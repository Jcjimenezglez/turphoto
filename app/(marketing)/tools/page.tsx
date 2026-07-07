import type { Metadata } from "next";
import Link from "next/link";
import { Wrench } from "lucide-react";
import { MarketingCtaLink } from "@/components/marketing-cta-link";
import { HUB_HERO_COPY } from "@/lib/seo/problem-hero-copy";
import { getAllComparePages } from "@/lib/seo/compare-pages";
import { getToolPages } from "@/lib/seo/marketing-pages";
import { buildPageMetadata } from "@/lib/seo/page-metadata";

export const metadata: Metadata = buildPageMetadata({
  title: "Car Listing Photo Tools | Shoturo",
  description:
    "Car listing photo tools for Turo hosts: background removal, background changer, photo enhancer, and virtual studio workflows on pay-as-you-go credits.",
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
    <div className="mx-auto w-full max-w-6xl px-4 py-12 md:px-8 md:py-20">
      <div className="mx-auto max-w-3xl text-center">
        <p className="text-sm font-semibold uppercase tracking-widest text-muted-foreground">
          {HUB_HERO_COPY.tools.kicker}
        </p>
        <h1 className="mt-3 text-3xl font-bold tracking-tight text-foreground md:text-5xl">
          {HUB_HERO_COPY.tools.title}
        </h1>
        <p className="mt-4 text-muted-foreground md:text-lg">
          {HUB_HERO_COPY.tools.description}
        </p>
        <div className="mt-8 flex justify-center">
          <MarketingCtaLink emphasis="hero" />
        </div>
      </div>
      <ul className="mt-12 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {pages.map((page) => (
          <li key={page.slug}>
            <Link
              href={page.path}
              className="block rounded-xl border border-border bg-card p-5 transition-transform hover:-translate-y-0.5"
            >
              <div className="flex items-start gap-3">
                <div className="rounded-full bg-primary/10 p-2 text-primary">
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

      <section className="mt-16 border-t border-border pt-12">
        <h2 className="text-2xl font-bold text-foreground md:text-3xl">Compare alternatives</h2>
        <p className="mt-3 max-w-2xl text-sm text-muted-foreground md:text-base">
          Shopping Autofox, MotorCut, PhotoRoom, or Spyne? Start with side-by-side guides tuned for
          Turo hosts and private sellers.
        </p>
        <ul className="mt-8 grid gap-4 md:grid-cols-2">
          {comparePages.map((page) => (
            <li key={page.slug}>
              <Link
                href={`/compare/${page.slug}`}
                className="block rounded-xl border border-border bg-card p-5 hover:bg-muted/30"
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
