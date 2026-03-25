import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import type { ComparePageDef } from "@/lib/seo/compare-pages";
import { getAllComparePages } from "@/lib/seo/compare-pages";
import { LandingCta } from "@/components/landing-cta";
import { MarketingCtaLink } from "@/components/marketing-cta-link";
import { buttonVariants } from "@/lib/button-variants";
import { cn } from "@/lib/utils";

function JsonLd({ data }: { data: Record<string, unknown> }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  );
}

function Breadcrumbs({ competitorName }: { competitorName: string }) {
  return (
    <nav aria-label="Breadcrumb" className="mb-6 text-sm text-muted-foreground">
      <ol className="flex flex-wrap items-center gap-2">
        <li>
          <Link href="/" className="hover:text-foreground hover:underline">
            Home
          </Link>
        </li>
        <span>/</span>
        <li>
          <Link href="/compare" className="hover:text-foreground hover:underline">
            Compare
          </Link>
        </li>
        <span>/</span>
        <li className="text-foreground">vs {competitorName}</li>
      </ol>
    </nav>
  );
}

function CompareMesh({ currentSlug }: { currentSlug: string }) {
  const pages = getAllComparePages().filter((p) => p.slug !== currentSlug);
  return (
    <section className="mt-16 border-t border-border pt-12" aria-labelledby="compare-mesh-heading">
      <h2 id="compare-mesh-heading" className="text-xl font-bold text-foreground md:text-2xl">
        Compare Shoturo with other tools
      </h2>
      <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
        More side-by-side guides for car listing photos and AI image workflows.
      </p>
      <ul className="mt-8 columns-1 gap-x-10 sm:columns-2 lg:columns-3">
        {pages.map((p) => (
          <li key={p.slug} className="mb-2 break-inside-avoid">
            <Link
              href={`/compare/${p.slug}`}
              className="text-sm text-muted-foreground hover:text-foreground hover:underline"
            >
              Shoturo vs {p.competitorName}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function ComparePageTemplate({ page }: { page: ComparePageDef }) {
  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: page.faqs.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };

  return (
    <>
      <JsonLd data={faqJsonLd} />
      <div className="min-h-screen bg-background">
        <section className="w-full pt-24 pb-12 md:pt-28 md:pb-16">
          <div className="container mx-auto max-w-4xl px-4 md:px-8">
            <Link
              href="/compare"
              className={cn(
                buttonVariants({ variant: "ghost", size: "sm" }),
                "mb-8 -ml-2 gap-1 text-muted-foreground"
              )}
            >
              <ArrowLeft className="h-4 w-4" aria-hidden />
              All comparisons
            </Link>

            <Breadcrumbs competitorName={page.competitorName} />

            <p className="text-sm font-semibold uppercase tracking-widest text-muted-foreground">
              vs {page.competitorName}
            </p>
            <h1 className="mt-3 text-3xl font-bold tracking-tight text-foreground md:text-4xl">
              Shoturo vs {page.competitorName}: which is better? (2026)
            </h1>
            <p className="mt-6 text-base leading-relaxed text-muted-foreground md:text-lg">
              {page.intro}
            </p>

            <div className="mt-8 rounded-xl border border-border bg-muted/30 p-6 md:p-8">
              <p className="text-sm font-semibold text-foreground">
                <span className="text-primary">TL;DR:</span> {page.tldr}
              </p>
            </div>

            <div className="mt-10 space-y-4">
              {page.bodyParagraphs.map((para, i) => (
                <p key={i} className="text-base leading-relaxed text-muted-foreground">
                  {para}
                </p>
              ))}
            </div>

            <div className="mt-12">
              <h2 className="text-xl font-bold text-foreground md:text-2xl">Feature comparison</h2>
              <p className="mt-2 text-sm text-muted-foreground">
                High-level differences for <strong className="text-foreground">vehicle listing photos</strong>.
                Third-party products change often—verify details on the vendor&apos;s site.
              </p>
              <div className="mt-6 overflow-x-auto rounded-xl border border-border">
                <table className="w-full min-w-[640px] border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-border bg-muted/40">
                      <th scope="col" className="p-4 font-semibold text-foreground">
                        Feature
                      </th>
                      <th scope="col" className="p-4 font-semibold text-foreground">
                        Shoturo
                      </th>
                      <th scope="col" className="p-4 font-semibold text-foreground">
                        {page.competitorName}
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {page.tableRows.map((row) => (
                      <tr key={row.id} className="border-b border-border last:border-0">
                        <th
                          scope="row"
                          className="p-4 font-medium text-foreground align-top w-[28%]"
                        >
                          {row.label}
                        </th>
                        <td className="p-4 text-muted-foreground align-top">{row.shoturo}</td>
                        <td className="p-4 text-muted-foreground align-top">{row.competitor}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="mt-12 flex flex-wrap gap-4">
              <MarketingCtaLink size="lg" showArrow className="gap-2" />
              <Link href="/pricing" className={cn(buttonVariants({ variant: "outline", size: "lg" }), "gap-2")}>
                View packages
                <ArrowRight className="h-4 w-4" aria-hidden />
              </Link>
            </div>
          </div>
        </section>

        <section className="w-full border-t border-border bg-muted/20 py-14 md:py-20">
          <div className="container mx-auto max-w-4xl px-4 md:px-8">
            <h2 className="text-xl font-bold text-foreground md:text-2xl">
              Shoturo vs {page.competitorName} — FAQ
            </h2>
            <dl className="mt-8 space-y-8">
              {page.faqs.map((item) => (
                <div key={item.question}>
                  <dt className="font-semibold text-foreground">{item.question}</dt>
                  <dd className="mt-2 text-sm leading-relaxed text-muted-foreground">{item.answer}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        <section className="w-full py-14 md:py-20">
          <div className="container mx-auto max-w-4xl px-4 md:px-8">
            <CompareMesh currentSlug={page.slug} />
          </div>
        </section>

        <LandingCta />
      </div>
    </>
  );
}
