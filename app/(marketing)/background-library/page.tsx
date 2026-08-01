import type { Metadata } from "next";
import Link from "next/link";
import { ImageIcon, MapPin } from "lucide-react";
import { HubMarketingPage } from "@/components/marketing-seo/hub-marketing-page";
import {
  BACKGROUND_LIBRARY_HUB_PAGE,
  getBackgroundLibraryPages,
} from "@/lib/seo/background-library-pages";
import { getIndexableCityPaths } from "@/lib/seo/city-index-policy";
import { MARKETING_SHELL_WIDE } from "@/lib/marketing-section";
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
    <HubMarketingPage
      kicker="Background library"
      title={BACKGROUND_LIBRARY_HUB_PAGE.title}
      description={BACKGROUND_LIBRARY_HUB_PAGE.description}
      items={pages.map((page) => ({
        href: page.path,
        title: page.title,
        description: page.description,
        icon: <ImageIcon className="size-4" aria-hidden />,
      }))}
    >
      <section className="w-full border-t border-black/[0.06] py-16 md:py-20">
        <div className={MARKETING_SHELL_WIDE}>
          <h2 className="text-[1.75rem] font-medium tracking-tight text-foreground md:text-[2.125rem]">
            City listing photo guides
          </h2>
          <p className="mt-3 max-w-2xl text-sm text-muted-foreground md:text-base">
            Top Turo and marketplace markets with local background inspiration for listing heroes.
          </p>
          <div className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {cityPaths.map((href) => (
              <Link
                key={href}
                href={href}
                className="group flex h-full flex-col rounded-2xl border border-black/[0.08] bg-card p-5 transition-colors hover:border-foreground/20"
              >
                <div className="flex items-start gap-3">
                  <div className="rounded-xl bg-[#F6F5F2] p-2 text-muted-foreground">
                    <MapPin className="size-4" aria-hidden />
                  </div>
                  <div>
                    <h3 className="font-semibold text-foreground group-hover:underline">
                      {formatCityLabel(href)}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                      {formatCityDescription(href)}
                    </p>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </HubMarketingPage>
  );
}
