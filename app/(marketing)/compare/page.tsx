import type { Metadata } from "next";
import Link from "next/link";
import { Swords } from "lucide-react";
import { getAllComparePages } from "@/lib/seo/compare-pages";
import { MarketingCtaLink } from "@/components/marketing-cta-link";

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://shoturo.com";

export const metadata: Metadata = {
  title: "Compare Shoturo vs Listing Photo Tools | Shoturo",
  description:
    "Compare Shoturo with PhotoRoom, Canva, Spyne, and other tools for vehicle listing photos, Turo, and marketplace workflows.",
  alternates: {
    canonical: `${BASE_URL}/compare`,
  },
  openGraph: {
    title: "Compare Shoturo vs Listing Photo Tools | Shoturo",
    description:
      "Compare Shoturo with PhotoRoom, Canva, Spyne, and other tools for vehicle listing photos and Turo workflows.",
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
            Compare Shoturo against other AI tools
          </h1>
          <p className="mt-6 max-w-2xl text-base leading-relaxed text-muted-foreground md:text-lg">
            Shoturo is built for <strong className="text-foreground">real car photos</strong>:
            cleaner backgrounds, better lighting, and publish-ready listing images.
            These guides show how that differs from broader AI tools.
          </p>
          <div className="mt-8">
            <MarketingCtaLink emphasis="hero" />
          </div>

          <h2 className="mt-16 text-lg font-semibold text-foreground md:text-xl">
            Shoturo vs…
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            {pages.length} comparisons. Third-party products change frequently, so
            use each guide as orientation and confirm details on the vendor&apos;s site.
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
    </div>
  );
}
