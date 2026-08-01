import Image from "next/image";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { JsonLd } from "@/components/json-ld";
import { RelatedLinksBlock } from "@/components/marketing-seo/related-links-block";
import type { ComparePageDef } from "@/lib/seo/compare-pages";
import { getAllComparePages } from "@/lib/seo/compare-pages";
import { getComparePageHero } from "@/lib/seo/problem-hero-copy";
import { MarketingCtaLink } from "@/components/marketing-cta-link";
import { FaqAccordionSection } from "@/components/faq-accordion-section";
import { buttonVariants } from "@/lib/button-variants";
import { formatSeoDate, normalizeSeoDate } from "@/lib/seo/freshness";
import { cn } from "@/lib/utils";
import { MARKETING_SHELL_WIDE } from "@/lib/marketing-section";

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
    <section className="mt-16 border-t border-black/[0.06] pt-12" aria-labelledby="compare-mesh-heading">
      <h2 id="compare-mesh-heading" className="text-xl font-bold text-foreground md:text-2xl">
        More comparisons
      </h2>
      <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
        More side-by-side guides for car-photo editing workflows.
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
  const hero = getComparePageHero(page.competitorName);
  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    dateModified: normalizeSeoDate(page.lastUpdated),
    mainEntity: page.faqs.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };
  const articleJsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: `Shoturo vs ${page.competitorName}: which is better? (2026)`,
    description: page.metaDescription,
    dateModified: normalizeSeoDate(page.lastUpdated),
    url: `https://shoturo.com/compare/${page.slug}`,
    author: {
      "@type": "Organization",
      name: "Shoturo",
    },
    publisher: {
      "@type": "Organization",
      name: "Shoturo",
    },
  };

  return (
    <>
      <JsonLd data={faqJsonLd} />
      <JsonLd data={articleJsonLd} />
      <div className="min-h-screen bg-background">
        <section className="w-full border-b border-black/[0.06] bg-[#F6F5F2] pt-24 pb-12 md:pt-28 md:pb-16">
          <div className={MARKETING_SHELL_WIDE}>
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

            <p className="text-sm font-medium uppercase tracking-[0.16em] text-muted-foreground">
              {hero.kicker}
            </p>
            <h1 className="mt-3 text-balance text-[2.125rem] font-medium tracking-tight text-foreground md:text-4xl">
              {page.heroTitle ?? hero.title}
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted-foreground md:text-[17px]">
              {hero.introLead} {page.intro}
            </p>
            <p className="mt-4 text-sm text-muted-foreground">
              Last updated <time dateTime={normalizeSeoDate(page.lastUpdated)}>{formatSeoDate(page.lastUpdated)}</time>.
              Pricing and feature framing last manually reviewed{" "}
              <time dateTime={normalizeSeoDate(page.lastVerifiedAt)}>{formatSeoDate(page.lastVerifiedAt)}</time>.
            </p>

            <div className="mt-8 rounded-xl border border-black/[0.06] bg-muted/30 p-6 md:p-8">
              <p className="text-sm font-semibold text-foreground">
                <span className="text-foreground">TL;DR:</span> {page.tldr}
              </p>
            </div>

            <div className="mt-8 overflow-hidden rounded-xl border border-black/[0.08] bg-card">
              <div className="relative aspect-[16/9]">
                <Image
                  src={page.heroImage}
                  alt={page.heroImageAlt}
                  fill
                  className="object-cover"
                  sizes="(min-width: 1024px) 960px, 100vw"
                />
              </div>
              <div className="border-t border-black/[0.06] p-5 text-sm text-muted-foreground">
                A real Shoturo output example to keep each compare page anchored in the
                product&apos;s listing workflow.
              </div>
            </div>

            <div className="mt-8 flex flex-col items-start gap-3 sm:flex-row sm:items-center">
              <MarketingCtaLink emphasis="home" />
              <Link
                href="#comparison-table"
                className="text-sm font-medium text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
              >
                Jump to comparison
              </Link>
            </div>

            <div className="mt-10 space-y-4">
              {page.bodyParagraphs.map((para, i) => (
                <p key={i} className="text-base leading-relaxed text-muted-foreground">
                  {para}
                </p>
              ))}
            </div>

            <div className="mt-10 grid gap-4 md:grid-cols-3">
              <article className="rounded-xl border border-black/[0.06] bg-card p-5">
                <p className="text-sm font-medium text-muted-foreground">Shoturo fits best</p>
                <p className="mt-2 text-sm leading-relaxed text-foreground">{page.shoturoBestFor}</p>
              </article>
              <article className="rounded-xl border border-black/[0.06] bg-card p-5">
                <p className="text-sm font-medium text-muted-foreground">{page.competitorName} fits best</p>
                <p className="mt-2 text-sm leading-relaxed text-foreground">{page.competitorBestFor}</p>
              </article>
              <article className="rounded-xl border border-black/[0.06] bg-card p-5">
                <p className="text-sm font-medium text-muted-foreground">Verify before buying</p>
                <ul className="mt-2 space-y-2 text-sm leading-relaxed text-foreground">
                  {page.verifyBeforeBuying.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </article>
            </div>

            {page.sourceLinks.length ? (
              <div className="mt-10 rounded-xl border border-black/[0.06] bg-card p-6">
                <h2 className="text-lg font-semibold text-foreground md:text-xl">Official links to verify now</h2>
                <ul className="mt-4 space-y-2">
                  {page.sourceLinks.map((link) => (
                    <li key={link.href}>
                      <a
                        href={link.href}
                        target="_blank"
                        rel="noreferrer"
                        className="text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
                      >
                        {link.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}

            {page.pricingComparison ? (
              <div className="mt-12">
                <h2 className="text-xl font-bold text-foreground md:text-2xl">Pricing comparison</h2>
                <p className="mt-2 text-sm text-muted-foreground">
                  Side-by-side framing for Turo hosts and private sellers refreshing one gallery.
                  Verify live competitor plans on their sites.
                </p>
                <div className="mt-6 overflow-x-auto rounded-xl border border-black/[0.06]">
                  <table className="w-full min-w-[640px] border-collapse text-left text-sm">
                    <thead>
                      <tr className="border-b border-black/[0.06] bg-muted/40">
                        <th scope="col" className="p-4 font-semibold text-foreground">
                          Item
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
                      {page.pricingComparison.rows.map((row) => (
                        <tr key={row.label} className="border-b border-black/[0.06] last:border-0">
                          <th scope="row" className="p-4 font-medium text-foreground align-top">
                            {row.label}
                          </th>
                          <td className="p-4 text-muted-foreground align-top">{row.shoturo}</td>
                          <td className="p-4 text-muted-foreground align-top">{row.competitor}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                {page.pricingComparison.footnote ? (
                  <p className="mt-4 text-xs text-muted-foreground">{page.pricingComparison.footnote}</p>
                ) : null}
              </div>
            ) : null}

            {page.sideBySideExamples?.length ? (
              <div className="mt-12">
                <h2 className="text-xl font-bold text-foreground md:text-2xl">Shoturo listing examples</h2>
                <p className="mt-2 text-sm text-muted-foreground">
                  Real-upload outputs from Shoturo&apos;s workflow—not competitor screenshots.
                </p>
                <div className="mt-6 grid gap-6 md:grid-cols-2">
                  {page.sideBySideExamples.map((example) => (
                    <figure
                      key={example.title}
                      className="overflow-hidden rounded-xl border border-black/[0.06] bg-card"
                    >
                      <div className="relative aspect-[16/10]">
                        <Image
                          src={example.shoturoImage}
                          alt={example.alt}
                          fill
                          className="object-cover"
                          sizes="(min-width: 768px) 440px, 100vw"
                        />
                      </div>
                      <figcaption className="border-t border-black/[0.06] p-4 text-sm text-muted-foreground">
                        {example.title}
                      </figcaption>
                    </figure>
                  ))}
                </div>
              </div>
            ) : null}

            <div id="comparison-table" className="mt-12">
              <h2 className="text-xl font-bold text-foreground md:text-2xl">Feature comparison</h2>
              <p className="mt-2 text-sm text-muted-foreground">
                High-level differences for <strong className="text-foreground">car-photo editing</strong>.
                Third-party products change often; verify details on the vendor&apos;s site.
              </p>
              <div className="mt-6 overflow-x-auto rounded-xl border border-black/[0.06]">
                <table className="w-full min-w-[640px] border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-black/[0.06] bg-muted/40">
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
                      <tr key={row.id} className="border-b border-black/[0.06] last:border-0">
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
          </div>
        </section>

        <FaqAccordionSection items={page.faqs} />

        <section className="w-full py-14 md:py-20">
          <div className={MARKETING_SHELL_WIDE}>
            <CompareMesh currentSlug={page.slug} />
          </div>
        </section>
        <RelatedLinksBlock currentPath={`/compare/${page.slug}`} />
      </div>
    </>
  );
}
