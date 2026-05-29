import type { Metadata } from "next";
import Link from "next/link";
import { Wrench } from "lucide-react";
import { MarketingCtaLink } from "@/components/marketing-cta-link";
import { HUB_HERO_COPY } from "@/lib/seo/problem-hero-copy";
import { getToolPages } from "@/lib/seo/marketing-pages";

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://shoturo.com";

export const metadata: Metadata = {
  title: "Car Listing Photo Tools | Shoturo",
  description:
    "Car listing photo tools: background remover, background changer, photo enhancer, and remove-background workflows for Turo and marketplaces.",
  alternates: {
    canonical: `${BASE_URL}/tools`,
  },
};

export default function ToolsPage() {
  const pages = getToolPages();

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
    </div>
  );
}
