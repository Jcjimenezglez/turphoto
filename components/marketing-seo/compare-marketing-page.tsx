import Image from "next/image";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { JsonLd } from "@/components/json-ld";
import { MarketingCtaBand } from "@/components/marketing-seo/marketing-cta-band";
import { RelatedLinksBlock } from "@/components/marketing-seo/related-links-block";
import { SolutionFaqSection } from "@/components/marketing-seo/solution-faq-section";
import type { ComparePageDef } from "@/lib/seo/compare-pages";
import { getAllComparePages } from "@/lib/seo/compare-pages";
import { getComparePageHero } from "@/lib/seo/problem-hero-copy";
import { MarketingCtaLink } from "@/components/marketing-cta-link";
import { buttonVariants } from "@/lib/button-variants";
import { formatSeoDate, normalizeSeoDate } from "@/lib/seo/freshness";
import { cn } from "@/lib/utils";
import { MARKETING_SHELL, MARKETING_SHELL_WIDE } from "@/lib/marketing-section";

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
    <section aria-labelledby="compare-mesh-heading">
      <div className="mb-10 max-w-2xl">
        <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-muted-foreground">
          More comparisons
        </p>
        <h2
          id="compare-mesh-heading"
          className="mt-3 text-[1.75rem] font-medium tracking-tight text-foreground md:text-[2.125rem]"
        >
          Explore other side-by-side guides
        </h2>
        <p className="mt-3 text-base leading-relaxed text-muted-foreground">
          More side-by-side guides for car-photo editing workflows.
        </p>
      </div>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {pages.map((p) => (
          <Link
            key={p.slug}
            href={`/compare/${p.slug}`}
            className="group flex h-full flex-col rounded-2xl border border-black/[0.08] bg-card p-5 transition-colors hover:border-foreground/20 hover:bg-[#F6F5F2]/40"
          >
            <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-muted-foreground">
              Compare
            </p>
            <h3 className="mt-1 text-base font-semibold text-foreground group-hover:underline md:text-lg">
              Shoturo vs {p.competitorName}
            </h3>
            <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-muted-foreground">
              {p.metaDescription}
            </p>
            <span className="mt-4 inline-flex text-sm font-medium text-foreground">
              Read comparison →
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}

function CompareTable<TRow extends { label: string; shoturo: string; competitor: string }>({
  title,
  description,
  competitorName,
  rows,
  rowKey,
}: {
  title: string;
  description?: string;
  competitorName: string;
  rows: TRow[];
  rowKey: (row: TRow) => string;
}) {
  return (
    <div>
      <h2 className="text-[1.75rem] font-medium tracking-tight text-foreground md:text-[2.125rem]">
        {title}
      </h2>
      {description ? (
        <p className="mt-3 max-w-2xl text-base leading-relaxed text-muted-foreground">
          {description}
        </p>
      ) : null}
      <div className="mt-8 overflow-x-auto rounded-xl border border-black/[0.06]">
        <table className="w-full min-w-[640px] border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-black/[0.06] bg-muted/40">
              <th scope="col" className="p-4 font-semibold text-foreground">
                Feature
              </th>
              <th
                scope="col"
                className="bg-[#F6F5F2] p-4 font-semibold text-foreground"
              >
                Shoturo
              </th>
              <th scope="col" className="p-4 font-semibold text-foreground">
                {competitorName}
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={rowKey(row)} className="border-b border-black/[0.06] last:border-0">
                <th scope="row" className="w-[28%] p-4 align-top font-medium text-foreground">
                  {row.label}
                </th>
                <td className="bg-[#F6F5F2]/60 p-4 align-top text-muted-foreground">
                  {row.shoturo}
                </td>
                <td className="p-4 align-top text-muted-foreground">{row.competitor}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function CompareMarketingPage({ page }: { page: ComparePageDef }) {
  const hero = getComparePageHero(page.competitorName);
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
      <JsonLd data={articleJsonLd} />
      <div className="min-h-screen bg-background">
        <section className="w-full border-b border-black/[0.06] bg-[#F6F5F2] pt-24 pb-12 md:pt-28 md:pb-16">
          <div className={MARKETING_SHELL}>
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

            <div className="grid items-start gap-10 lg:grid-cols-2 lg:gap-16">
              <div className="max-w-xl">
                <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-muted-foreground">
                  {hero.kicker}
                </p>
                <h1 className="mt-3 text-balance text-[2rem] font-medium leading-[1.12] tracking-tight text-foreground md:text-[2.75rem]">
                  {page.heroTitle ?? hero.title}
                </h1>
                <p className="mt-4 text-base leading-relaxed text-muted-foreground md:text-[17px]">
                  {hero.introLead} {page.intro}
                </p>
                <p className="mt-4 text-sm text-muted-foreground">
                  Last updated{" "}
                  <time dateTime={normalizeSeoDate(page.lastUpdated)}>
                    {formatSeoDate(page.lastUpdated)}
                  </time>
                  . Pricing and feature framing last manually reviewed{" "}
                  <time dateTime={normalizeSeoDate(page.lastVerifiedAt)}>
                    {formatSeoDate(page.lastVerifiedAt)}
                  </time>
                  .
                </p>

                <div className="mt-8 rounded-xl border border-black/[0.06] bg-background/80 p-6">
                  <p className="text-sm font-semibold text-foreground">
                    <span className="text-foreground">TL;DR:</span> {page.tldr}
                  </p>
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
              </div>

              <div className="overflow-hidden rounded-2xl border border-black/[0.08] bg-card shadow-sm">
                <div className="relative aspect-[4/3]">
                  <Image
                    src={page.heroImage}
                    alt={page.heroImageAlt}
                    fill
                    className="object-cover"
                    sizes="(min-width: 1024px) 40vw, 100vw"
                    priority
                  />
                </div>
                <div className="border-t border-black/[0.06] p-5 text-sm text-muted-foreground">
                  A real Shoturo output example to keep each compare page anchored in the
                  product&apos;s listing workflow.
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="w-full py-16 md:py-20">
          <div className={MARKETING_SHELL_WIDE}>
            <div className="space-y-4">
              {page.bodyParagraphs.map((para, i) => (
                <p key={i} className="text-base leading-relaxed text-muted-foreground">
                  {para}
                </p>
              ))}
            </div>

            <div className="mt-12 grid gap-4 md:grid-cols-3">
              <article className="rounded-2xl border border-black/[0.08] bg-card p-5">
                <p className="text-sm font-medium text-muted-foreground">Shoturo fits best</p>
                <p className="mt-2 text-sm leading-relaxed text-foreground">
                  {page.shoturoBestFor}
                </p>
              </article>
              <article className="rounded-2xl border border-black/[0.08] bg-card p-5">
                <p className="text-sm font-medium text-muted-foreground">
                  {page.competitorName} fits best
                </p>
                <p className="mt-2 text-sm leading-relaxed text-foreground">
                  {page.competitorBestFor}
                </p>
              </article>
              <article className="rounded-2xl border border-black/[0.08] bg-card p-5">
                <p className="text-sm font-medium text-muted-foreground">Verify before buying</p>
                <ul className="mt-2 space-y-2 text-sm leading-relaxed text-foreground">
                  {page.verifyBeforeBuying.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </article>
            </div>

            {page.sourceLinks.length ? (
              <div className="mt-12 rounded-2xl border border-black/[0.08] bg-card p-6">
                <h2 className="text-lg font-semibold text-foreground md:text-xl">
                  Official links to verify now
                </h2>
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
          </div>
        </section>

        {page.pricingComparison ? (
          <section className="w-full bg-[#F6F5F2] py-16 md:py-20">
            <div className={MARKETING_SHELL_WIDE}>
              <CompareTable
                title="Pricing comparison"
                description="Side-by-side framing for Turo hosts and private sellers refreshing one gallery. Verify live competitor plans on their sites."
                competitorName={page.competitorName}
                rows={page.pricingComparison.rows}
                rowKey={(row) => row.label}
              />
              {page.pricingComparison.footnote ? (
                <p className="mt-4 text-xs text-muted-foreground">
                  {page.pricingComparison.footnote}
                </p>
              ) : null}
            </div>
          </section>
        ) : null}

        {page.sideBySideExamples?.length ? (
          <section className="w-full py-16 md:py-20">
            <div className={MARKETING_SHELL_WIDE}>
              <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-muted-foreground">
                Examples
              </p>
              <h2 className="mt-3 text-[1.75rem] font-medium tracking-tight text-foreground md:text-[2.125rem]">
                Shoturo listing examples
              </h2>
              <p className="mt-3 max-w-2xl text-base leading-relaxed text-muted-foreground">
                Real-upload outputs from Shoturo&apos;s workflow—not competitor screenshots.
              </p>
              <div className="mt-8 grid gap-6 md:grid-cols-2">
                {page.sideBySideExamples.map((example) => (
                  <figure
                    key={example.title}
                    className="overflow-hidden rounded-2xl border border-black/[0.06] bg-card"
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
          </section>
        ) : null}

        <section id="comparison-table" className="w-full bg-[#F6F5F2] py-16 md:py-20">
          <div className={MARKETING_SHELL_WIDE}>
            <CompareTable
              title="Feature comparison"
              description="High-level differences for car-photo editing. Third-party products change often; verify details on the vendor's site."
              competitorName={page.competitorName}
              rows={page.tableRows}
              rowKey={(row) => row.id}
            />
          </div>
        </section>

        <SolutionFaqSection
          items={page.faqs}
          path={`/compare/${page.slug}`}
          lastUpdated={page.lastUpdated}
        />

        <section className="w-full border-t border-black/[0.06] py-16 md:py-20">
          <div className={MARKETING_SHELL_WIDE}>
            <CompareMesh currentSlug={page.slug} />
          </div>
        </section>

        <RelatedLinksBlock currentPath={`/compare/${page.slug}`} />
        <MarketingCtaBand />
      </div>
    </>
  );
}
