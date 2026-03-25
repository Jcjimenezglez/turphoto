import type { Metadata } from "next";
import Link from "next/link";
import { Swords } from "lucide-react";
import { getAllComparePages } from "@/lib/seo/compare-pages";
import { LandingCta } from "@/components/landing-cta";
import { MarketingCtaLink } from "@/components/marketing-cta-link";

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://shoturo.com";

export const metadata: Metadata = {
  title: "Compare Shoturo vs AI image tools for car photos | Shoturo",
  description:
    "Side-by-side guides: Shoturo vs ChatGPT, Midjourney, Canva, and more—for Turo listings, resale, and dealership vehicle photos.",
  alternates: {
    canonical: `${BASE_URL}/compare`,
  },
  openGraph: {
    title: "Compare Shoturo vs AI image tools for car photos | Shoturo",
    description:
      "See how Shoturo stacks up for vehicle listing photos against popular AI generators and editors.",
    url: `${BASE_URL}/compare`,
    type: "website",
  },
};

export default function CompareHubPage() {
  const pages = getAllComparePages();

  return (
    <div className="min-h-screen bg-background">
      <section className="w-full pt-24 pb-16 md:pt-28 md:pb-20">
        <div className="container mx-auto max-w-6xl px-4 md:px-8">
          <nav aria-label="Breadcrumb" className="mb-6 text-sm text-muted-foreground">
            <ol className="flex flex-wrap items-center gap-2">
              <li>
                <Link href="/" className="hover:text-foreground hover:underline">
                  Home
                </Link>
              </li>
              <span>/</span>
              <li className="text-foreground">Compare</li>
            </ol>
          </nav>

          <h1 className="text-3xl font-bold tracking-tight text-foreground md:text-4xl">
            Compare Shoturo with other AI image tools
          </h1>
          <p className="mt-6 max-w-2xl text-base leading-relaxed text-muted-foreground md:text-lg">
            Shoturo is built for <strong className="text-foreground">real car listing photos</strong>—background
            replacement, lighting, and batch-friendly workflows for Turo, private sales, and inventory. These
            guides compare that focus to general AI image generators, chat tools, design apps, and developer
            platforms.
          </p>
          <div className="mt-8">
            <MarketingCtaLink size="lg" />
          </div>

          <h2 className="mt-16 text-lg font-semibold text-foreground md:text-xl">
            Shoturo vs…
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            {pages.length} comparisons. Third-party products change frequently; use each guide as orientation, then
            confirm details on the vendor&apos;s site.
          </p>

          <ul className="mt-10 grid gap-2 sm:grid-cols-2 lg:grid-cols-3" role="list">
            {pages.map((p) => (
              <li key={p.slug}>
                <Link
                  href={`/compare/${p.slug}`}
                  className="flex items-center gap-2 rounded-lg border border-transparent px-2 py-2 text-sm text-muted-foreground transition-colors hover:border-border hover:bg-muted/40 hover:text-foreground"
                >
                  <Swords className="h-4 w-4 shrink-0 text-primary" aria-hidden />
                  <span>vs {p.competitorName}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <LandingCta />
    </div>
  );
}
