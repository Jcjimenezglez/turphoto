import type { Metadata } from "next";
import Link from "next/link";
import { Store } from "lucide-react";
import { MarketingCtaLink } from "@/components/marketing-cta-link";
import { HUB_HERO_COPY } from "@/lib/seo/problem-hero-copy";
import { getPlatformPages } from "@/lib/seo/marketing-pages";

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://shoturo.com";

export const metadata: Metadata = {
  title: "Car Listing Platform Photo Guides | Shoturo",
  description:
    "Platform guides for car listing photos: Turo, Facebook Marketplace, eBay, CarGurus, Autotrader, Craigslist, and more.",
  alternates: {
    canonical: `${BASE_URL}/platforms`,
  },
};

export default function PlatformsPage() {
  const pages = getPlatformPages();

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-12 md:px-8 md:py-20">
      <div className="mx-auto max-w-3xl text-center">
        <p className="text-sm font-semibold uppercase tracking-widest text-muted-foreground">
          {HUB_HERO_COPY.platforms.kicker}
        </p>
        <h1 className="mt-3 text-3xl font-bold tracking-tight text-foreground md:text-5xl">
          {HUB_HERO_COPY.platforms.title}
        </h1>
        <p className="mt-4 text-muted-foreground md:text-lg">
          {HUB_HERO_COPY.platforms.description}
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
                  <Store className="h-4 w-4" />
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
    </div>
  );
}
