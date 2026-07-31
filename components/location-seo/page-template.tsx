import Image from "next/image";
import Link from "next/link";
import {
  BookOpen,
  CheckCircle2,
  ExternalLink,
  Images,
  Quote,
  Star,
} from "lucide-react";
import type { ReactNode } from "react";
import { DeferredBeforeAfterSlider } from "@/components/deferred-before-after-slider";
import { JsonLd } from "@/components/json-ld";
import { LandingCta } from "@/components/landing-cta";
import { MarketingCtaLink } from "@/components/marketing-cta-link";
import { MarketingInteriorHero } from "@/components/marketing-interior-hero";
import { RelatedLinksBlock } from "@/components/marketing-seo/related-links-block";
import { TESTIMONIALS, TESTIMONIAL_RATING } from "@/lib/landing-testimonials";
import {
  addDateModifiedToStructuredData,
  formatSeoDate,
  normalizeSeoDate,
} from "@/lib/seo/freshness";
import { LANDING_CORE_STEPS, LANDING_PAIN_COPY } from "@/lib/seo/landing-content";
import type { SeoExample, SeoFact, SeoFaqItem, SeoLink } from "@/lib/seo/location-pages";
import { getSiteUrl } from "@/lib/site-url";
import { MARKETING_SHELL, MARKETING_SHELL_NARROW, MARKETING_SHELL_WIDE } from "@/lib/marketing-section";

type BreadcrumbItem = {
  label: string;
  href?: string;
};

export type LocationSeoPageTemplateProps = {
  kicker: string;
  title: string;
  description: string;
  breadcrumbItems: BreadcrumbItem[];
  overviewTitle: string;
  overviewBody: string[];
  highlightItems?: string[];
  examplesKicker?: string;
  examplesTitle: string;
  examples: SeoExample[];
  internalLinksTitle?: string;
  internalLinks?: SeoLink[];
  resourceLinksTitle?: string;
  resourceLinks?: SeoLink[];
  factsTitle?: string;
  facts?: SeoFact[];
  faqItems: SeoFaqItem[];
  structuredData?: Record<string, unknown>[];
  lastUpdated?: string;
  currentPath?: string;
  children?: ReactNode;
};

function Breadcrumbs({ items }: { items: BreadcrumbItem[] }) {
  return (
    <nav aria-label="Breadcrumb" className="mb-6 text-sm text-muted-foreground">
      <ol className="flex flex-wrap items-center gap-2">
        {items.map((item, index) => (
          <li key={`${item.label}-${index}`} className="flex items-center gap-2">
            {item.href ? (
              <Link href={item.href} className="hover:text-foreground hover:underline">
                {item.label}
              </Link>
            ) : (
              <span className="text-foreground">{item.label}</span>
            )}
            {index < items.length - 1 ? <span>/</span> : null}
          </li>
        ))}
      </ol>
    </nav>
  );
}

function ExampleCard({ example }: { example: SeoExample }) {
  const content = (
    <article className="overflow-hidden rounded-xl border border-black/[0.08] bg-card">
      <div className="border-b border-black/[0.06] p-6">
        <div className="flex items-start gap-3">
          <div className="mt-0.5 rounded-md bg-muted p-2 text-muted-foreground">
            <Images className="h-4 w-4" />
          </div>
          <div>
            <h3 className="font-semibold text-foreground">{example.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{example.description}</p>
          </div>
        </div>
      </div>
      {example.beforeImage && example.afterImage ? (
        <div className="aspect-[4/3] overflow-hidden">
          <DeferredBeforeAfterSlider
            beforeSrc={example.beforeImage}
            afterSrc={example.afterImage}
            beforeLabel="Original"
            afterLabel="Improved"
            sizes="(min-width: 1024px) 720px, 100vw"
          />
        </div>
      ) : example.afterImage ? (
        <div className="relative aspect-[4/3] overflow-hidden">
          <Image
            src={example.afterImage}
            alt={example.alt ?? example.title}
            fill
            className="object-cover"
            sizes="(min-width: 1024px) 720px, 100vw"
          />
        </div>
      ) : (
        <div className="flex min-h-52 items-center justify-center bg-muted/40 p-8 text-center text-sm text-muted-foreground">
          This landing uses Shoturo&apos;s shared location framework and can scale as new countries and city assets go live.
        </div>
      )}
    </article>
  );

  if (!example.href) return content;

  return (
    <Link href={example.href} className="block transition-transform hover:-translate-y-0.5">
      {content}
    </Link>
  );
}

function FaqSection({ items, lastUpdated }: { items: SeoFaqItem[]; lastUpdated?: string }) {
  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    ...(lastUpdated ? { dateModified: normalizeSeoDate(lastUpdated) } : {}),
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };

  return (
    <section id="faqs" className="w-full py-16 md:py-20">
      <JsonLd data={faqJsonLd} />
      <div className={MARKETING_SHELL}>
        <div className="mx-auto mb-10 max-w-2xl text-center md:mb-12">
          <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-muted-foreground">FAQs</p>
          <h2 className="mt-3 text-[1.75rem] font-medium tracking-tight text-foreground md:text-[2.125rem]">
            Frequently asked questions
          </h2>
        </div>
        <div className="mx-auto max-w-2xl space-y-2">
          {items.map((item) => (
            <details
              key={item.question}
              className="group rounded-xl border border-black/[0.08] bg-card px-5 py-4 text-left"
            >
              <summary className="cursor-pointer list-none font-medium text-foreground">
                {item.question}
              </summary>
              <p className="mt-4 text-sm leading-relaxed text-muted-foreground">{item.answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

function FactsGrid({ title, facts }: { title: string; facts: SeoFact[] }) {
  if (!facts.length) return null;

  return (
    <section className="w-full bg-[#F6F5F2] py-16 md:py-20">
      <div className={MARKETING_SHELL_WIDE}>
        <div className="mb-10 max-w-2xl text-left">
          <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-muted-foreground">
            Local data
          </p>
          <h2 className="mt-3 text-[1.75rem] font-medium tracking-tight text-foreground md:text-[2.125rem]">{title}</h2>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          {facts.map((fact) => (
            <article key={`${fact.label}-${fact.value}`} className="rounded-xl border border-black/[0.08] bg-card p-5">
              <p className="text-sm font-medium text-muted-foreground">{fact.label}</p>
              <p className="mt-2 text-lg font-semibold text-foreground">{fact.value}</p>
              {fact.detail ? (
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{fact.detail}</p>
              ) : null}
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function LinkGrid({
  title,
  links,
}: {
  title: string;
  links: SeoLink[];
}) {
  if (!links.length) return null;

  // Country hubs list every city — use a compact directory instead of large cards.
  const compact = links.length > 16;

  if (compact) {
    return (
      <div>
        <h3 className="text-lg font-semibold text-foreground">{title}</h3>
        <p className="mt-2 text-sm text-muted-foreground">
          {links.length} city hubs — open any market to browse local car photo locations.
        </p>
        <ul className="mt-6 columns-1 gap-x-8 sm:columns-2 lg:columns-3">
          {links.map((link) => (
            <li key={link.href} className="mb-2 break-inside-avoid">
              {link.external ? (
                <a
                  href={link.href}
                  target="_blank"
                  rel="noreferrer"
                  className="text-sm font-medium text-foreground underline-offset-4 hover:underline"
                >
                  {link.label.replace(/ car photo locations$/i, "")}
                </a>
              ) : (
                <Link
                  href={link.href}
                  className="text-sm font-medium text-foreground underline-offset-4 hover:underline"
                >
                  {link.label.replace(/ car photo locations$/i, "")}
                </Link>
              )}
            </li>
          ))}
        </ul>
      </div>
    );
  }

  return (
    <div>
      <h3 className="text-lg font-semibold text-foreground">{title}</h3>
      <div className="mt-4 grid gap-4 md:grid-cols-2">
        {links.map((link) => {
          const body = (
            <div className="rounded-xl border border-black/[0.06] bg-card p-5">
              <div className="flex items-start gap-3">
                <div className="mt-0.5 rounded-md bg-muted p-2 text-muted-foreground">
                  {link.external ? <ExternalLink className="h-4 w-4" /> : <BookOpen className="h-4 w-4" />}
                </div>
                <div>
                  <p className="font-medium text-foreground">{link.label}</p>
                  {link.description ? (
                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                      {link.description}
                    </p>
                  ) : null}
                </div>
              </div>
            </div>
          );

          return link.external ? (
            <a
              key={link.href}
              href={link.href}
              target="_blank"
              rel="noreferrer"
              className="block transition-transform hover:-translate-y-0.5"
            >
              {body}
            </a>
          ) : (
            <Link key={link.href} href={link.href} className="block transition-transform hover:-translate-y-0.5">
              {body}
            </Link>
          );
        })}
      </div>
    </div>
  );
}

export function LocationSeoPageTemplate({
  kicker,
  title,
  description,
  breadcrumbItems,
  overviewTitle,
  overviewBody,
  highlightItems = [],
  examplesKicker = "Examples",
  examplesTitle,
  examples,
  internalLinksTitle = "Explore related location pages",
  internalLinks = [],
  resourceLinksTitle = "Official links and references",
  resourceLinks = [],
  factsTitle = "Verified details for this location",
  facts = [],
  faqItems,
  structuredData = [],
  lastUpdated,
  currentPath,
  children,
}: LocationSeoPageTemplateProps) {
  const siteUrl = getSiteUrl();
  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    ...(lastUpdated ? { dateModified: normalizeSeoDate(lastUpdated) } : {}),
    itemListElement: breadcrumbItems.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.label,
      item: item.href ? `${siteUrl}${item.href}` : undefined,
    })),
  };
  const datedStructuredData = addDateModifiedToStructuredData(structuredData, lastUpdated);

  return (
    <div className="min-h-screen bg-background">
      <JsonLd data={breadcrumbJsonLd} />
      {datedStructuredData.map((item, index) => (
        <JsonLd key={index} data={item} />
      ))}

      <MarketingInteriorHero
        kicker={kicker}
        title={title}
        description={description}
        breadcrumbs={<Breadcrumbs items={breadcrumbItems} />}
        meta={
          lastUpdated ? (
            <p className="mt-3 text-sm text-muted-foreground">
              Last updated{" "}
              <time dateTime={normalizeSeoDate(lastUpdated)}>{formatSeoDate(lastUpdated)}</time>
            </p>
          ) : null
        }
        actions={<MarketingCtaLink emphasis="home" />}
      />

      <FactsGrid title={factsTitle} facts={facts} />

      <section className="relative w-full py-16 md:py-24 lg:py-28">
        <div className={MARKETING_SHELL}>
          <div className="mb-10 max-w-2xl text-left md:mb-12">
            <div className="mb-4 inline-flex flex-col items-center gap-2 sm:flex-row sm:gap-1">
              <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((i) => (
                  <Star key={i} className="h-5 w-5 fill-amber-400 text-amber-400" aria-hidden />
                ))}
              </div>
              <span className="text-sm font-medium text-muted-foreground sm:ml-2">
                {TESTIMONIAL_RATING} — Trusted by Turo hosts and car owners
              </span>
            </div>
            <h2 className="text-[1.75rem] font-medium tracking-tight text-foreground md:text-[2.125rem]">
              Proof that Shoturo works in the real world
            </h2>
          </div>
          <div className="grid gap-6 md:grid-cols-2">
            {TESTIMONIALS.map((testimonial, i) => (
              <blockquote
                key={`${testimonial.turoUrl}-${i}`}
                className="rounded-xl border border-black/[0.08] bg-card p-6 md:p-8"
              >
                <Quote className="mb-4 h-8 w-8 text-muted-foreground/40" />
                <p className="leading-relaxed text-foreground">&ldquo;{testimonial.quote}&rdquo;</p>
                <footer className="mt-4 flex items-center gap-3 text-sm text-muted-foreground">
                  <Image
                    src={testimonial.avatar}
                    alt=""
                    width={44}
                    height={44}
                    className="h-11 w-11 rounded-full object-cover"
                  />
                  <div>
                    <a href={testimonial.turoUrl} target="_blank" rel="noreferrer" className="font-semibold text-foreground hover:underline">
                      {testimonial.name}
                    </a>
                    <div>{testimonial.role}</div>
                  </div>
                </footer>
              </blockquote>
            ))}
          </div>
        </div>
      </section>

      <section className="w-full bg-[#F6F5F2] py-12 md:py-16">
        <div className={`${MARKETING_SHELL_NARROW} text-center`}>
          <h2 className="text-[1.75rem] font-medium tracking-tight text-foreground md:text-[2.125rem]">
            {LANDING_PAIN_COPY.title}
          </h2>
          <p className="mt-4 leading-relaxed text-muted-foreground">{LANDING_PAIN_COPY.body}</p>
        </div>
      </section>

      <section className="w-full bg-[#F6F5F2] py-16 md:py-20">
        <div className={MARKETING_SHELL_WIDE}>
          <div className="mx-auto max-w-3xl text-center">
            <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-muted-foreground">
              Why this page matters
            </p>
            <h2 className="mt-3 text-[1.75rem] font-medium tracking-tight text-foreground md:text-[2.125rem]">
              {overviewTitle}
            </h2>
          </div>
          <div className="mt-10 rounded-xl border border-black/[0.08] bg-card p-6 md:p-8">
            <div className="space-y-4 text-sm leading-relaxed text-muted-foreground md:text-base">
              {overviewBody.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
            {highlightItems.length ? (
              <ul className="mt-6 grid gap-3 md:grid-cols-2">
                {highlightItems.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-3 rounded-xl border border-black/[0.06] bg-muted/40 px-4 py-3 text-sm text-foreground"
                  >
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-foreground" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
        </div>
      </section>

      <section className="w-full bg-[#F6F5F2] py-16 md:py-20">
        <div className={MARKETING_SHELL}>
          <div className="mb-10 max-w-2xl text-left md:mb-12">
            <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-muted-foreground">
              {examplesKicker}
            </p>
            <h2 className="mt-3 text-[1.75rem] font-medium tracking-tight text-foreground md:text-[2.125rem]">
              {examplesTitle}
            </h2>
          </div>
          <div className="grid gap-8">
            {examples.map((example) => (
              <ExampleCard key={`${example.title}-${example.href ?? "inline"}`} example={example} />
            ))}
          </div>
        </div>
      </section>

      <section className="w-full bg-[#F6F5F2] py-16 md:py-20">
        <div className={MARKETING_SHELL_WIDE}>
          <div className="mb-10 max-w-2xl text-left md:mb-12">
            <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-muted-foreground">
              What you get
            </p>
            <h2 className="mt-3 text-[1.75rem] font-medium tracking-tight text-foreground md:text-[2.125rem]">
              No equipment. No experience. No reshoots.
            </h2>
          </div>
          <div className="grid gap-8">
            {LANDING_CORE_STEPS.map((step) => (
              <article
                key={step.title}
                className="overflow-hidden rounded-xl border border-black/[0.06] bg-card"
              >
                <div className="border-b border-black/[0.06] p-6 pb-4">
                  <h3 className="font-semibold text-foreground">{step.title}</h3>
                  <p className="mt-2 text-sm text-muted-foreground">{step.description}</p>
                </div>
                <Image
                  src={step.imageMobile}
                  alt={step.alt}
                  width={800}
                  height={600}
                  className="block h-auto w-full object-cover md:hidden"
                />
                <Image
                  src={step.image}
                  alt={step.alt}
                  width={800}
                  height={600}
                  className="hidden h-auto w-full object-cover md:block"
                />
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="w-full py-16 md:py-20">
        <div className={`${MARKETING_SHELL_WIDE} space-y-10`}>
          <LinkGrid title={internalLinksTitle} links={internalLinks} />
          <LinkGrid title={resourceLinksTitle} links={resourceLinks} />
        </div>
      </section>

      <RelatedLinksBlock currentPath={currentPath} />
      {children}
      <FaqSection items={faqItems} lastUpdated={lastUpdated} />
      <LandingCta />
    </div>
  );
}
