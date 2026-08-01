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
} from "@/components/marketing-cta-link";
import { MarketingInteriorHero } from "@/components/marketing-interior-hero";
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
  HostProfileData,
  MarketingStep,
  SeoExample,
  SeoFact,
  SeoFaqItem,
  SeoLink,
} from "@/lib/seo/marketing-pages";
import { getSectionVisibility, type PageArchetype } from "@/lib/seo/page-archetypes";
import { HostProfileProof } from "@/components/marketing-seo/host-profile-proof";
import { getToolPages } from "@/lib/seo/marketing-pages";
import { getSiteUrl } from "@/lib/site-url";
import { MARKETING_SHELL, MARKETING_SHELL_NARROW, MARKETING_SHELL_WIDE } from "@/lib/marketing-section";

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
  outcomeBlocks?: { title: string; body: string }[];
  showRelatedTools?: boolean;
  showStoryCards?: boolean;
  pageArchetype?: PageArchetype;
  hostProfile?: HostProfileData;
  hostName?: string;
  turoUrl?: string;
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
        <div className="flex min-h-52 items-center justify-center bg-muted/40 p-8 text-left text-sm text-muted-foreground">
          Use this page as a practical guide for cleaner car listing photos.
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
      <div className={MARKETING_SHELL}>
        <div className="mx-auto mb-10 max-w-2xl text-center md:mb-12">
          <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-muted-foreground">
            FAQs
          </p>
          <h2 className="mt-3 text-[1.75rem] font-medium tracking-tight text-foreground md:text-[2.125rem]">
            Common questions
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
    <section className="w-full bg-[#F6F5F2] py-16 md:py-20">
      <div className={MARKETING_SHELL_WIDE}>
        <div className="mb-10 max-w-2xl text-left">
          <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-muted-foreground">
            Data points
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

  return (
    <div>
      <h3 className="text-lg font-semibold text-foreground">{title}</h3>
      <div className="mt-4 grid gap-4 md:grid-cols-2">
        {links.map((link) => {
          const body = (
            <div className="rounded-xl border border-black/[0.06] bg-card p-5">
              <div className="flex items-start gap-3">
                <div className="mt-0.5 rounded-md bg-muted p-2 text-muted-foreground">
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
    <MarketingInteriorHero
      kicker={kicker}
      title={title}
      description={description}
      breadcrumbs={<Breadcrumbs items={breadcrumbItems} />}
      meta={
        isArticle && lastUpdated ? (
          <p className="mt-3 text-sm text-muted-foreground">
            Last updated{" "}
            <time dateTime={normalizeSeoDate(lastUpdated)}>{formatSeoDate(lastUpdated)}</time>
          </p>
        ) : null
      }
      actions={
        isArticle ? (
          <Link
            href="#overview"
            className="text-sm font-medium text-foreground underline-offset-4 hover:underline"
          >
            Jump to the guide
          </Link>
        ) : (
          <>
            <MarketingCtaLink emphasis="home" />
            <Link
              href="#examples"
              className="text-sm font-medium text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
            >
              See examples
            </Link>
          </>
        )
      }
    />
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
      <div className={MARKETING_SHELL}>
        <div className="mb-10 max-w-2xl text-left md:mb-12">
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
          <h2 className="text-[1.75rem] font-medium tracking-tight text-foreground md:text-[2.125rem]">{socialProofTitle}</h2>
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

function OutcomeBlocksSection({ blocks }: { blocks: { title: string; body: string }[] }) {
  if (!blocks.length) return null;
  return (
    <section className="w-full py-16 md:py-20">
      <div className={MARKETING_SHELL_WIDE}>
        <div className="grid gap-6 md:grid-cols-2">
          {blocks.map((block) => (
            <article key={block.title} className="rounded-xl border border-black/[0.08] bg-card p-6">
              <h2 className="text-lg font-semibold text-foreground">{block.title}</h2>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{block.body}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function RelatedToolsSection({ currentPath }: { currentPath?: string }) {
  const tools = getToolPages().filter((tool) => tool.path !== currentPath).slice(0, 12);
  if (!tools.length) return null;
  return (
    <section className="w-full border-t border-black/[0.06] bg-[#F6F5F2] py-16 md:py-20">
      <div className={MARKETING_SHELL_WIDE}>
        <div className="mb-10 max-w-2xl text-left">
          <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-muted-foreground">
            Related tools
          </p>
          <h2 className="mt-3 text-[1.75rem] font-medium tracking-tight text-foreground md:text-[2.125rem]">
            More car listing photo tools
          </h2>
        </div>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {tools.map((tool) => (
            <Link
              key={tool.slug}
              href={tool.path}
              className="rounded-xl border border-black/[0.08] bg-card p-5 transition-colors hover:border-foreground/20"
            >
              <h3 className="font-semibold text-foreground">{tool.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{tool.description}</p>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

function StoryCardsSection() {
  const stories = TESTIMONIALS.slice(0, 3);
  return (
    <section className="w-full py-16 md:py-20">
      <div className={MARKETING_SHELL_WIDE}>
        <div className="mb-10 max-w-2xl text-left">
          <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-muted-foreground">
            Customer stories
          </p>
          <h2 className="mt-3 text-[1.75rem] font-medium tracking-tight text-foreground md:text-[2.125rem]">
            Hosts who fixed the photo first
          </h2>
        </div>
        <div className="grid gap-6 md:grid-cols-3">
          {stories.map((story) => (
            <blockquote key={story.name} className="rounded-xl border border-black/[0.08] bg-card p-6">
              <Quote className="h-5 w-5 text-muted-foreground" />
              <p className="mt-4 text-sm leading-relaxed text-foreground">{story.quote}</p>
              <footer className="mt-4 text-sm text-muted-foreground">
                <div className="font-medium text-foreground">{story.name}</div>
                <div>{story.role}</div>
              </footer>
            </blockquote>
          ))}
        </div>
        <div className="mt-8">
          <Link href="/customer-stories" className="text-sm font-medium text-foreground underline-offset-4 hover:underline">
            Read all customer stories
          </Link>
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
      className={`w-full py-16 md:py-20 ${isArticle ? "" : "bg-[#F6F5F2]"}`}
    >
      <div className={isArticle ? MARKETING_SHELL_NARROW : MARKETING_SHELL_WIDE}>
        <div className={isArticle ? "text-left" : "mx-auto max-w-3xl text-left"}>
          {isArticle ? null : (
            <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-muted-foreground">
              Overview
            </p>
          )}
          <h2
            className={
              isArticle
                ? "text-[1.75rem] font-medium tracking-tight text-foreground md:text-[2.125rem]"
                : "mt-3 text-[1.75rem] font-medium tracking-tight text-foreground md:text-[2.125rem]"
            }
          >
            {overviewTitle}
          </h2>
        </div>
        <div
          className={
            isArticle
              ? "mt-6 space-y-4 text-base leading-relaxed text-muted-foreground"
              : "mt-10 rounded-xl border border-black/[0.08] bg-card p-6 md:p-8"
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
    <section id="examples" className="w-full bg-[#F6F5F2] py-16 md:py-20">
      <div className={MARKETING_SHELL}>
        <div className="mb-10 max-w-2xl text-left md:mb-12">
          <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-muted-foreground">
            {examplesKicker}
          </p>
          <h2 className="mt-3 text-[1.75rem] font-medium tracking-tight text-foreground md:text-[2.125rem]">{examplesTitle}</h2>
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
      className="w-full bg-[#F6F5F2] py-16 md:py-20"
    >
      <div className={isArticle ? MARKETING_SHELL_NARROW : MARKETING_SHELL_WIDE}>
        <div className={isArticle ? "text-left" : "mx-auto max-w-3xl text-left"}>
          <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-muted-foreground">
            {isArticle ? "Photo guide" : "How it works"}
          </p>
          <h2 className="mt-3 text-[1.75rem] font-medium tracking-tight text-foreground md:text-[2.125rem]">{stepsTitle}</h2>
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
              className="overflow-hidden rounded-xl border border-black/[0.06] bg-card"
            >
              <div className="border-b border-black/[0.06] p-6 pb-4">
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
      <div className={`${MARKETING_SHELL_WIDE} space-y-10`}>
        <LinkGrid title={internalLinksTitle} links={internalLinks} />
        <LinkGrid title={resourceLinksTitle} links={resourceLinks} />
      </div>
    </section>
  );
}

function GuideLinkSection({ link }: { link: SeoLink }) {
  return (
    <section id="photo-guide" className="w-full bg-[#F6F5F2] py-16 md:py-20">
      <div className={MARKETING_SHELL_NARROW}>
        <div className="text-left">
          <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-muted-foreground">
            Capture first
          </p>
          <h2 className="mt-3 text-[1.75rem] font-medium tracking-tight text-foreground md:text-[2.125rem]">
            Need the full Turo photo angle guide?
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-muted-foreground md:text-base">
            This page covers when to refresh listing photos with Shoturo. For the official 12-angle
            walk-around, crop rules, and gallery checklist, use the complete host guide.
          </p>
        </div>
        <Link
          href={link.href}
          className="mt-8 block rounded-xl border border-black/[0.08] bg-card p-6 transition-transform hover:-translate-y-0.5 md:p-8"
        >
          <div className="flex items-start gap-4">
            <div className="mt-0.5 rounded-md bg-muted p-2 text-muted-foreground">
              <BookOpen className="h-5 w-5" />
            </div>
            <div className="text-left">
              <p className="text-lg font-semibold text-foreground">{link.label}</p>
              {link.description ? (
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {link.description}
                </p>
              ) : null}
              <p className="mt-4 text-sm font-medium text-foreground">Read the full guide →</p>
            </div>
          </div>
        </Link>
      </div>
    </section>
  );
}

function ArticleCtaSection() {
  return (
    <section className="w-full bg-[#F6F5F2] py-12 md:py-16">
      <div className={`${MARKETING_SHELL_NARROW} text-left`}>
        <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-muted-foreground">
          After you shoot
        </p>
        <h2 className="mt-3 text-xl font-semibold tracking-tight text-foreground md:text-2xl">
          Clean up listing photos without a reshoot
        </h2>
        <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted-foreground md:text-base">
          Shoturo is built by a Turo host for background cleanup, lighting, and crop-safe exports.
        </p>
        <div className="mt-6 flex justify-start">
          <MarketingCtaLink emphasis="home" />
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
  examplesKicker = "Before and after",
  examplesTitle,
  examples,
  stepItems,
  stepsTitle = "Clean up listing photos before you publish",
  stepsDescription = "You already have the photo. Make it look clean and bright before someone scrolls past.",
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
  outcomeBlocks = [],
  showRelatedTools = false,
  showStoryCards = false,
  pageArchetype,
  hostProfile,
  hostName,
  turoUrl,
}: Props) {
  const siteUrl = getSiteUrl();
  const visibility = getSectionVisibility(pageArchetype ?? "hub");
  const showExamples = visibility.examples && examples.length > 0;
  const showProof = visibility.proof;
  const showSteps = visibility.steps && stepItems.length > 0;
  const showOutcomeBlocks = visibility.outcomeBlocks && outcomeBlocks.length > 0;
  const showRelatedToolsSection = (showRelatedTools || visibility.relatedTools) && visibility.relatedTools;
  const showStoryCardsSection = (showStoryCards || visibility.storyCards) && visibility.storyCards;
  const showLandingCta = visibility.landingCta;
  const showFacts = visibility.facts && facts.length > 0;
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
  const proof = showProof ? (
    <ProofSection socialProofLabel={socialProofLabel} socialProofTitle={socialProofTitle} />
  ) : null;
  const overview = (
    <OverviewSection
      overviewTitle={overviewTitle}
      overviewBody={overviewBody}
      highlightItems={highlightItems}
      layoutVariant={layoutVariant}
    />
  );
  const factsSection = showFacts ? <FactsGrid title={factsTitle} facts={facts} /> : null;
  const examplesSection = showExamples ? (
    <ExamplesSection
      examplesKicker={examplesKicker}
      examplesTitle={examplesTitle}
      examples={examples}
    />
  ) : null;
  const stepsSection = showSteps ? (
    <StepsSection
      stepItems={stepItems}
      stepsTitle={stepsTitle}
      stepsDescription={stepsDescription}
      layoutVariant={layoutVariant}
    />
  ) : null;
  const articleBody = articleSections.length ? (
    <ArticleBodySections sections={articleSections} />
  ) : null;
  const guideLinkSection = guideLink ? <GuideLinkSection link={guideLink} /> : null;
  const stepsOrGuide =
    showSteps ? stepsSection : guideLink ? guideLinkSection : null;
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
  const landingCta = showLandingCta ? <LandingCta /> : null;
  const hostProfileSection =
    hostProfile && hostName ? (
      <HostProfileProof hostProfile={hostProfile} hostName={hostName} turoUrl={turoUrl} />
    ) : null;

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
          {hostProfileSection}
          {factsSection}
          {overview}
          {showOutcomeBlocks ? <OutcomeBlocksSection blocks={outcomeBlocks} /> : null}
          {stepsOrGuide}
          {showStoryCardsSection ? <StoryCardsSection /> : null}
          {showRelatedToolsSection ? <RelatedToolsSection currentPath={currentPath} /> : null}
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
