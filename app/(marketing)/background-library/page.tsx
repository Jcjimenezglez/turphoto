import type { Metadata } from "next";
import Link from "next/link";
import { ImageIcon, MapPin } from "lucide-react";
import { MarketingCtaLink } from "@/components/marketing-cta-link";
import { MarketingInteriorHero } from "@/components/marketing-interior-hero";
import { MARKETING_SHELL } from "@/lib/marketing-section";
import {
  BACKGROUND_LIBRARY_HUB_PAGE,
  getBackgroundLibraryPages,
} from "@/lib/seo/background-library-pages";
import { getIndexableCityPaths } from "@/lib/seo/city-index-policy";
import { buildPageMetadata } from "@/lib/seo/page-metadata";

export const metadata: Metadata = buildPageMetadata({
  title: BACKGROUND_LIBRARY_HUB_PAGE.metaTitle,
  description: BACKGROUND_LIBRARY_HUB_PAGE.metaDescription,
  path: BACKGROUND_LIBRARY_HUB_PAGE.path,
  ogImage: BACKGROUND_LIBRARY_HUB_PAGE.ogImage,
  indexable: BACKGROUND_LIBRARY_HUB_PAGE.indexable,
});

function formatCityLabel(href: string): string {
  const parts = href.split("/").filter(Boolean);
  const city = parts[1] ?? "city";
  return `${city.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase())} listing photos`;
}

function formatCityDescription(href: string): string {
  const country = href.startsWith("/canada") ? "Canada" : "USA";
  return `${country} market—local background inspiration for Turo and marketplace listings.`;
}

export default function BackgroundLibraryHubPage() {
  const pages = getBackgroundLibraryPages().filter(
    (page) => page.slug !== "background-library",
  );
  const cityPaths = getIndexableCityPaths();

  return (
    <div className={`${MARKETING_SHELL} pt-24 pb-12 md:pt-28 md:pb-20`}>
      <MarketingInteriorHero
        variant="inline"
        kicker="Background library"
        title={BACKGROUND_LIBRARY_HUB_PAGE.title}
        description={BACKGROUND_LIBRARY_HUB_PAGE.description}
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
                  <ImageIcon className="h-4 w-4" />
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
          City listing photo guides
        </h2>
        <p className="mt-3 max-w-2xl text-sm text-muted-foreground md:text-base">
          Top Turo and marketplace markets with local background inspiration for listing heroes.
        </p>
        <ul className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {cityPaths.map((href) => (
            <li key={href}>
              <Link
                href={href}
                className="block rounded-xl border border-black/[0.08] bg-card p-5 transition-colors hover:border-foreground/20"
              >
                <div className="flex items-start gap-3">
                  <div className="rounded-md bg-muted p-2 text-muted-foreground">
                    <MapPin className="h-4 w-4" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-foreground">{formatCityLabel(href)}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                      {formatCityDescription(href)}
                    </p>
                  </div>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
