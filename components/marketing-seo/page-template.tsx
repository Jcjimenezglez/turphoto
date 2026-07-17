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
import {
  MarketingCtaLink,
  MARKETING_PRIMARY_CTA_SHELL,
} from "@/components/marketing-cta-link";
import { RelatedLinksBlock } from "@/components/marketing-seo/related-links-block";
import { ArticleBodySections } from "@/components/marketing-seo/article-body-sections";
import { TESTIMONIALS, TESTIMONIAL_RATING } from "@/lib/landing-testimonials";
import type { ArticleSection } from "@/lib/seo/article-sections";
import {
  addDateModifiedToStructuredData,
  formatSeoDate,
  normalizeSeoDate,
} from "@/lib/seo/freshness";
import { buildFaqPageSchema } from "@/lib/seo/schema";
import type {
  MarketingStep,
  SeoExample,
  SeoFact,
  SeoFaqItem,
  SeoLink,
} from "@/lib/seo/marketing-pages";
import { getSiteUrl } from "@/lib/site-url";

type BreadcrumbItem = {
  label: string;
  href?: string;
};

type LayoutVariant = "marketing" | "article-first";

type Props = {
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
  stepItems: MarketingStep[];
  stepsTitle?: string;
  stepsDescription?: string;
  internalLinksTitle?: string;
  internalLinks?: SeoLink[];
  resourceLinksTitle?: string;
  resourceLinks?: SeoLink[];
  factsTitle?: string;
  facts?: SeoFact[];
  faqItems: SeoFaqItem[];
  structuredData?: Record<string, unknown>[];
  socialProofLabel?: string;
  socialProofTitle?: string;
  lastUpdated?: string;
  currentPath?: string;
  layoutVariant?: LayoutVariant;
  guideLink?: SeoLink;
  /** Rich article blocks inserted after overview (article-first layout only) */
  articleInsert?: ReactNode;
  /** Structured article sections (prose, stats, checklists) for blog posts */
  articleSections?: ArticleSection[];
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
    <article className="overflow-hidden rounded-2xl border border-border bg-card">
      <div className="border-b border-border p-6">
        <div className="flex items-start gap-3">
          <div className="mt-0.5 rounded-full bg-primary/10 p-2 text-primary">
            <Images className="h-4 w-4" />
          </div>
          <div>
            <h3 className="font-semibold text-foreground">{example.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              {example.description}
            </p>
          </div>
        </div>
      </div>
      {example.beforeImage && example.afterImage ? (
        <div className="aspect-[3/2] overflow-hidden">
          <DeferredBeforeAfterSlider
            beforeSrc={example.beforeImage}
            afterSrc={example.afterImage}
            beforeLabel="Original"
            afterLabel="Improved"
            sizes="(min-width: 1024px) 720px, 100vw"
          />
        </div>
      ) : example.beforeImage ? (
        <div className="relative aspect-[3/2] overflow-hidden">
          <Image
            src={example.beforeImage}
            alt={example.alt ?? example.title}
            fill
            className="object-cover"
            sizes="(min-width: 1024px) 720px, 100vw"
          />
        </div>
      ) : example.afterImage ? (
        <div className="relative aspect-[3/2] overflow-hidden">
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
          Use this page as a playbook for creating cleaner, more professional car
          listing photos.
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

function FaqSection({
  items,
  lastUpdated,
  currentPath,
}: {
  items: SeoFaqItem[];
  lastUpdated?: string;
  currentPath?: string;
}) {
  const siteUrl = getSiteUrl();
  const faqUrl = currentPath ? `${siteUrl}${currentPath}` : `${siteUrl}/#faqs`;
  const faqJsonLd = buildFaqPageSchema(items, {
    url: faqUrl,
    ...(currentPath ? { id: `${faqUrl}#faqpage` } : {}),
    ...(lastUpdated ? { dateModified: normalizeSeoDate(lastUpdated) } : {}),
  });

  return (
    <section id="faqs" className="w-full py-16 md:py-20">
      <JsonLd data={faqJsonLd} />
      <div className="container mx-auto max-w-2xl px-4 md:px-8">
        <div className="mb-12 text-center">
          <p className="text-sm font-semibold uppercase tracking-widest text-muted-foreground">
            FAQs
          </p>
          <h2 className="mt-3 text-2xl font-bold text-foreground md:text-4xl">
            Common questions
          </h2>
        </div>
        <div className="space-y-2">
          {items.map((item) => (
            <details
              key={item.question}
              className="group rounded-xl border border-border bg-card px-6 py-4"
            >
              <summary className="cursor-pointer list-none font-medium text-foreground">
                {item.question}
              </summary>
              <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
                {item.answer}
              </p>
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
    <section className="w-full border-y border-border bg-muted/30 py-16 md:py-20">
      <div className="container mx-auto max-w-5xl px-4 md:px-8">
        <div className="mx-auto mb-10 max-w-2xl text-center">
          <p className="text-sm font-semibold uppercase tracking-widest text-muted-foreground">
            Data points
          </p>
          <h2 className="mt-3 text-2xl font-bold text-foreground md:text-4xl">{title}</h2>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          {facts.map((fact) => (
            <article key={`${fact.label}-${fact.value}`} className="rounded-2xl border border-border bg-card p-5">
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

  return (
    <div>
      <h3 className="text-lg font-semibold text-foreground">{title}</h3>
      <div className="mt-4 grid gap-4 md:grid-cols-2">
        {links.map((link) => {
          const body = (
            <div className="rounded-xl border border-border bg-card p-5">
              <div className="flex items-start gap-3">
                <div className="mt-0.5 rounded-full bg-primary/10 p-2 text-primary">
                  {link.external ? (
                    <ExternalLink className="h-4 w-4" />
                  ) : (
                    <BookOpen className="h-4 w-4" />
                  )}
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
            <Link
              key={link.href}
              href={link.href}
              className="block transition-transform hover:-translate-y-0.5"
            >
              {body}
            </Link>
          );
        })}
      </div>
    </div>
  );
}

function HeroSection({
  kicker,
  title,
  description,
  breadcrumbItems,
  lastUpdated,
  layoutVariant,
}: {
  kicker: string;
  title: string;
  description: string;
  breadcrumbItems: BreadcrumbItem[];
  lastUpdated?: string;
  layoutVariant: LayoutVariant;
}) {
  const isArticle = layoutVariant === "article-first";

  return (
    <section
      className={
        isArticle
          ? "relative w-full border-b border-border pb-10 pt-24 md:pb-12 md:pt-28"
          : "relative w-full pb-16 pt-24 md:pb-20 md:pt-28 lg:pb-24 lg:pt-32"
      }
    >
      <div className={`container mx-auto px-4 md:px-8 ${isArticle ? "max-w-3xl" : "max-w-6xl"}`}>
        <Breadcrumbs items={breadcrumbItems} />
        <div className={isArticle ? "text-left" : "mx-auto max-w-4xl text-center"}>
          <p className="text-sm font-semibold uppercase tracking-widest text-muted-foreground">
            {kicker}
          </p>
          <h1
            className={
              isArticle
                ? "mt-3 text-balance text-3xl font-bold tracking-tight text-foreground md:text-4xl"
                : "mt-4 text-balance text-4xl font-extrabold tracking-tight text-foreground sm:text-5xl lg:text-6xl"
            }
          >
            {title}
          </h1>
          <p
            className={
              isArticle
                ? "mt-4 text-base leading-relaxed text-muted-foreground md:text-lg"
                : "mx-auto mt-6 max-w-3xl text-base leading-relaxed text-muted-foreground md:text-lg"
            }
          >
            {description}
          </p>
          {lastUpdated ? (
            <p className="mt-4 text-sm text-muted-foreground">
              Last updated{" "}
              <time dateTime={normalizeSeoDate(lastUpdated)}>{formatSeoDate(lastUpdated)}</time>
            </p>
          ) : null}
          {isArticle ? (
            <p className="mt-6">
              <Link
                href="#overview"
                className="text-sm font-medium text-primary underline-offset-4 hover:underline"
              >
                Jump to the guide
              </Link>
            </p>
          ) : (
            <div className={`mt-8 ${MARKETING_PRIMARY_CTA_SHELL} flex-col gap-3`}>
              <MarketingCtaLink emphasis="hero" />
              <Link
                href="#examples"
                className="text-sm font-medium text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
              >
                See examples
              </Link>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

function ProofSection({
  socialProofLabel,
  socialProofTitle,
}: {
  socialProofLabel: string;
  socialProofTitle: string;
}) {
  return (
    <section id="proof" className="relative w-full py-16 md:py-24 lg:py-28">
      <div className="container mx-auto max-w-6xl px-4 md:px-8">
        <div className="mx-auto mb-12 max-w-2xl text-center">
          <div className="mb-4 inline-flex flex-col items-center gap-2 sm:flex-row sm:gap-1">
            <div className="flex items-center gap-1">
              {[1, 2, 3, 4, 5].map((i) => (
                <Star key={i} className="h-5 w-5 fill-amber-400 text-amber-400" aria-hidden />
              ))}
            </div>
            <span className="text-sm font-medium text-muted-foreground sm:ml-2">
              {TESTIMONIAL_RATING} - {socialProofLabel}
            </span>
          </div>
          <h2 className="text-2xl font-bold text-foreground md:text-4xl">{socialProofTitle}</h2>
        </div>
        <div className="grid gap-6 md:grid-cols-2">
          {TESTIMONIALS.map((testimonial, i) => (
            <blockquote
              key={`${testimonial.turoUrl}-${i}`}
              className="rounded-2xl border border-border bg-card p-6 md:p-8"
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
                  <a
                    href={testimonial.turoUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="font-semibold text-foreground hover:underline"
                  >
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
  );
}

function OverviewSection({
  overviewTitle,
  overviewBody,
  highlightItems,
  layoutVariant,
}: {
  overviewTitle: string;
  overviewBody: string[];
  highlightItems: string[];
  layoutVariant: LayoutVariant;
}) {
  const isArticle = layoutVariant === "article-first";

  return (
    <section
      id="overview"
      className={`w-full py-16 md:py-20 ${isArticle ? "" : "border-y border-border bg-muted/30"}`}
    >
      <div className={`container mx-auto px-4 md:px-8 ${isArticle ? "max-w-3xl" : "max-w-5xl"}`}>
        <div className={isArticle ? "text-left" : "mx-auto max-w-3xl text-center"}>
          {isArticle ? null : (
            <p className="text-sm font-semibold uppercase tracking-widest text-muted-foreground">
              Overview
            </p>
          )}
          <h2
            className={
              isArticle
                ? "text-2xl font-bold text-foreground md:text-3xl"
                : "mt-3 text-2xl font-bold text-foreground md:text-4xl"
            }
          >
            {overviewTitle}
          </h2>
        </div>
        <div
          className={
            isArticle
              ? "mt-6 space-y-4 text-base leading-relaxed text-muted-foreground"
              : "mt-10 rounded-2xl border border-border bg-card p-6 md:p-8"
          }
        >
          <div
            className={
              isArticle
                ? "space-y-4"
                : "space-y-4 text-sm leading-relaxed text-muted-foreground md:text-base"
            }
          >
            {overviewBody.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
          {highlightItems.length ? (
            <ul className={`grid gap-3 md:grid-cols-2 ${isArticle ? "mt-8" : "mt-6"}`}>
              {highlightItems.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-3 rounded-xl border border-border bg-muted/40 px-4 py-3 text-sm text-foreground"
                >
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      </div>
    </section>
  );
}

function ExamplesSection({
  examplesKicker,
  examplesTitle,
  examples,
}: {
  examplesKicker: string;
  examplesTitle: string;
  examples: SeoExample[];
}) {
  if (!examples.length) return null;

  return (
    <section id="examples" className="w-full border-y border-border bg-muted/30 py-16 md:py-20">
      <div className="container mx-auto max-w-6xl px-4 md:px-8">
        <div className="mx-auto mb-12 max-w-2xl text-center">
          <p className="text-sm font-semibold uppercase tracking-widest text-muted-foreground">
            {examplesKicker}
          </p>
          <h2 className="mt-3 text-2xl font-bold text-foreground md:text-4xl">{examplesTitle}</h2>
        </div>
        <div className="grid gap-8">
          {examples.map((example) => (
            <ExampleCard key={`${example.title}-${example.href ?? "inline"}`} example={example} />
          ))}
        </div>
      </div>
    </section>
  );
}

function StepsSection({
  stepItems,
  stepsTitle,
  stepsDescription,
  layoutVariant,
}: {
  stepItems: MarketingStep[];
  stepsTitle: string;
  stepsDescription: string;
  layoutVariant: LayoutVariant;
}) {
  if (!stepItems.length) return null;

  const isArticle = layoutVariant === "article-first";

  return (
    <section
      id="how-it-works"
      className="w-full border-y border-border bg-muted/30 py-16 md:py-20"
    >
      <div className={`container mx-auto px-4 md:px-8 ${isArticle ? "max-w-3xl" : "max-w-5xl"}`}>
        <div className={isArticle ? "text-left" : "mx-auto max-w-3xl text-center"}>
          <p className="text-sm font-semibold uppercase tracking-widest text-muted-foreground">
            {isArticle ? "Photo guide" : "How it works"}
          </p>
          <h2 className="mt-3 text-2xl font-bold text-foreground md:text-4xl">{stepsTitle}</h2>
          <p
            className={
              isArticle
                ? "mt-4 max-w-2xl text-base leading-relaxed text-muted-foreground"
                : "mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-muted-foreground md:text-base"
            }
          >
            {stepsDescription}
          </p>
        </div>
        <div className="mt-10 grid gap-8">
          {stepItems.map((step) => (
            <article
              key={step.title}
              className="overflow-hidden rounded-xl border border-border bg-card"
            >
              <div className="border-b border-border p-6 pb-4">
                <h3 className="font-semibold text-foreground">{step.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{step.description}</p>
                {step.bullets?.length ? (
                  <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-muted-foreground">
                    {step.bullets.map((bullet) => (
                      <li key={bullet}>{bullet}</li>
                    ))}
                  </ul>
                ) : null}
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
  );
}

function LinksSection({
  internalLinksTitle,
  internalLinks,
  resourceLinksTitle,
  resourceLinks,
}: {
  internalLinksTitle: string;
  internalLinks: SeoLink[];
  resourceLinksTitle: string;
  resourceLinks: SeoLink[];
}) {
  if (!internalLinks.length && !resourceLinks.length) return null;

  return (
    <section className="w-full py-16 md:py-20">
      <div className="container mx-auto max-w-5xl space-y-10 px-4 md:px-8">
        <LinkGrid title={internalLinksTitle} links={internalLinks} />
        <LinkGrid title={resourceLinksTitle} links={resourceLinks} />
      </div>
    </section>
  );
}

function GuideLinkSection({ link }: { link: SeoLink }) {
  return (
    <section id="photo-guide" className="w-full border-y border-border bg-muted/30 py-16 md:py-20">
      <div className="container mx-auto max-w-3xl px-4 md:px-8">
        <div className="text-center">
          <p className="text-sm font-semibold uppercase tracking-widest text-muted-foreground">
            Capture first
          </p>
          <h2 className="mt-3 text-2xl font-bold text-foreground md:text-3xl">
            Need the full Turo photo angle guide?
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-muted-foreground md:text-base">
            This page covers when and how to refresh real listing photos with Shoturo. For
            the official 12-angle walk-around, crop rules, and gallery checklist, use the
            complete host guide.
          </p>
        </div>
        <Link
          href={link.href}
          className="mt-8 block rounded-2xl border border-border bg-card p-6 transition-transform hover:-translate-y-0.5 md:p-8"
        >
          <div className="flex items-start gap-4">
            <div className="mt-0.5 rounded-full bg-primary/10 p-2 text-primary">
              <BookOpen className="h-5 w-5" />
            </div>
            <div className="text-left">
              <p className="text-lg font-semibold text-foreground">{link.label}</p>
              {link.description ? (
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {link.description}
                </p>
              ) : null}
              <p className="mt-4 text-sm font-medium text-primary">Read the full guide →</p>
            </div>
          </div>
        </Link>
      </div>
    </section>
  );
}

function ArticleCtaSection() {
  return (
    <section className="w-full border-y border-border bg-muted/30 py-12 md:py-16">
      <div className="container mx-auto max-w-3xl px-4 text-center md:px-8">
        <p className="text-sm font-semibold uppercase tracking-widest text-muted-foreground">
          After you shoot
        </p>
        <h2 className="mt-3 text-xl font-bold text-foreground md:text-2xl">
          Clean up listing photos without a reshoot
        </h2>
        <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-muted-foreground md:text-base">
          Shoturo is built by a Turo host for background cleanup, lighting, and crop-safe exports.
        </p>
        <div className="mt-6">
          <MarketingCtaLink emphasis="hero" />
        </div>
      </div>
    </section>
  );
}

export function MarketingSeoPageTemplate({
  kicker,
  title,
  description,
  breadcrumbItems,
  overviewTitle,
  overviewBody,
  highlightItems = [],
  examplesKicker = "The difference buyers notice",
  examplesTitle,
  examples,
  stepItems,
  stepsTitle = "Stop publishing photos that look rushed",
  stepsDescription = "You already have the photo. The hard part is making it look clean, bright, and trustworthy before someone scrolls past.",
  internalLinksTitle = "Explore related pages",
  internalLinks = [],
  resourceLinksTitle = "Helpful references",
  resourceLinks = [],
  factsTitle = "Verified details for this page",
  facts = [],
  faqItems,
  structuredData = [],
  socialProofLabel = "Trusted by Turo hosts and car sellers",
  socialProofTitle = "Sellers who fixed the photo first",
  lastUpdated,
  currentPath,
  layoutVariant = "marketing",
  guideLink,
  articleInsert,
  articleSections = [],
  children,
}: Props) {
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
  const isArticle = layoutVariant === "article-first";
  const hasArticleBody = articleSections.length > 0;
  const showExamplesFooter = !isArticle || !hasArticleBody;
  const showMarketingSteps = stepItems.length > 0;
  const showArticleFooterCtas = isArticle;

  const hero = (
    <HeroSection
      kicker={kicker}
      title={title}
      description={description}
      breadcrumbItems={breadcrumbItems}
      lastUpdated={lastUpdated}
      layoutVariant={layoutVariant}
    />
  );
  const proof = (
    <ProofSection socialProofLabel={socialProofLabel} socialProofTitle={socialProofTitle} />
  );
  const overview = (
    <OverviewSection
      overviewTitle={overviewTitle}
      overviewBody={overviewBody}
      highlightItems={highlightItems}
      layoutVariant={layoutVariant}
    />
  );
  const factsSection = <FactsGrid title={factsTitle} facts={facts} />;
  const examplesSection = (
    <ExamplesSection
      examplesKicker={examplesKicker}
      examplesTitle={examplesTitle}
      examples={examples}
    />
  );
  const stepsSection = (
    <StepsSection
      stepItems={stepItems}
      stepsTitle={stepsTitle}
      stepsDescription={stepsDescription}
      layoutVariant={layoutVariant}
    />
  );
  const articleBody = articleSections.length ? (
    <ArticleBodySections sections={articleSections} />
  ) : null;
  const guideLinkSection = guideLink ? <GuideLinkSection link={guideLink} /> : null;
  const stepsOrGuide =
    showMarketingSteps ? stepsSection : guideLink ? guideLinkSection : null;
  const links = (
    <LinksSection
      internalLinksTitle={internalLinksTitle}
      internalLinks={internalLinks}
      resourceLinksTitle={resourceLinksTitle}
      resourceLinks={resourceLinks}
    />
  );
  const articleCta = <ArticleCtaSection />;
  const relatedLinks = <RelatedLinksBlock currentPath={currentPath} />;
  const faq = <FaqSection items={faqItems} lastUpdated={lastUpdated} currentPath={currentPath} />;
  const landingCta = <LandingCta />;

  return (
    <div className="min-h-screen bg-background">
      <JsonLd data={breadcrumbJsonLd} />
      {datedStructuredData.map((item, index) => (
        <JsonLd key={index} data={item} />
      ))}

      {isArticle ? (
        <>
          {hero}
          {overview}
          {articleBody}
          {articleInsert}
          {stepsOrGuide}
          {factsSection}
          {showExamplesFooter ? examplesSection : null}
          {links}
          {relatedLinks}
          {children}
          {faq}
          {articleCta}
          {showArticleFooterCtas ? null : proof}
          {showArticleFooterCtas ? null : landingCta}
        </>
      ) : (
        <>
          {hero}
          {examplesSection}
          {proof}
          {factsSection}
          {overview}
          {stepsOrGuide}
          {links}
          {relatedLinks}
          {children}
          {faq}
          {landingCta}
        </>
      )}
    </div>
  );
}
