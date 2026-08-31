import Image from "next/image";
import Link from "next/link";
import { ArrowRight, CheckCircle2, ExternalLink } from "lucide-react";
import { DeferredBeforeAfterSlider } from "@/components/deferred-before-after-slider";
import { JsonLd } from "@/components/json-ld";
import { MarketingCtaBand } from "@/components/marketing-seo/marketing-cta-band";
import { LandingFeatureStory } from "@/components/landing/landing-feature-story";
import { MarketingProductStage } from "@/components/landing/marketing-product-stage";
import { MarketingCtaLink } from "@/components/marketing-cta-link";
import { MARKETING_NAV_ICONS } from "@/components/marketing-nav-icons";
import { RelatedLinksBlock } from "@/components/marketing-seo/related-links-block";
import { ToolPageHero } from "@/components/marketing-seo/tool-page-hero";
import { TESTIMONIALS } from "@/lib/landing-testimonials";
import {
  addDateModifiedToStructuredData,
  normalizeSeoDate,
} from "@/lib/seo/freshness";
import type { MarketingSeoPage, SeoLink } from "@/lib/seo/marketing-pages";
import { getToolPages } from "@/lib/seo/marketing-pages";
import {
  getMarketingNavIconForHref,
  getMarketingNavIconForToolSlug,
} from "@/lib/seo/marketing-link-icons";
import { buildFaqPageSchema } from "@/lib/seo/schema";
import {
  resolveToolExamples,
  resolveToolFacts,
  resolveToolOutcomeBlocks,
  resolveToolSteps,
} from "@/lib/seo/tool-page-defaults";
import { getSiteUrl } from "@/lib/site-url";
import { MARKETING_SHELL, MARKETING_SHELL_WIDE } from "@/lib/marketing-section";
import { seoExampleImageAlts } from "@/lib/seo/example-alts";

type Props = {
  page: MarketingSeoPage;
};

const BACKGROUND_TOOL_SLUGS = new Set([
  "background-remover",
  "change-background-color",
  "white-background",
  "black-background",
  "blur-background",
  "transparent-background",
  "add-background",
  "customize-background",
  "instant-shadows",
  "virtual-car-photo-studio",
  "photo-enhancer",
  "batch-mode",
]);

function LinkNavIcon({ href, external }: { href: string; external?: boolean }) {
  if (external) {
    return <ExternalLink className="size-4" aria-hidden />;
  }
  const Icon = MARKETING_NAV_ICONS[getMarketingNavIconForHref(href)];
  return <Icon className="size-4" aria-hidden />;
}

function ToolBenefitRows({
  blocks,
  examples,
}: {
  blocks: { title: string; body: string }[];
  examples: ReturnType<typeof resolveToolExamples>;
}) {
  const pairs = examples.filter((e) => e.beforeImage && e.afterImage);

  return (
    <section className="w-full py-16 md:py-24">
      <div className={`${MARKETING_SHELL_WIDE} space-y-20 md:space-y-28`}>
        {blocks.slice(0, 4).map((block, index) => {
          const example = pairs[index] ?? pairs[pairs.length - 1];
          if (example?.beforeImage && example.afterImage) {
            const alts = seoExampleImageAlts(example);
            return (
              <LandingFeatureStory
                key={block.title}
                eyebrow={index === 0 ? "Better workflow" : "Real results"}
                title={block.title}
                body={block.body}
                beforeSrc={example.beforeImage}
                afterSrc={example.afterImage}
                beforeAlt={alts.beforeAlt}
                afterAlt={alts.afterAlt}
                reverse={index % 2 === 1}
              />
            );
          }

          return (
            <article
              key={block.title}
              className="mx-auto max-w-2xl text-center md:max-w-3xl md:text-left"
            >
              <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-muted-foreground">
                Better workflow
              </p>
              <h2 className="mt-3 text-[1.75rem] font-medium tracking-tight text-foreground md:text-[2.125rem]">
                {block.title}
              </h2>
              <p className="mt-4 text-base leading-relaxed text-muted-foreground">
                {block.body}
              </p>
              <div className="mt-6">
                <MarketingCtaLink emphasis="home" />
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}

function ToolStatsBand({ facts }: { facts: ReturnType<typeof resolveToolFacts> }) {
  return (
    <section className="w-full border-y border-black/[0.06] bg-[#F6F5F2] py-16 md:py-20">
      <div className={MARKETING_SHELL_WIDE}>
        <div className="mb-10 max-w-xl">
          <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-muted-foreground">
            Real results
          </p>
          <h2 className="mt-3 text-[1.75rem] font-medium tracking-tight text-foreground md:text-[2.125rem]">
            Built for listing photos that win the click
          </h2>
        </div>
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {facts.map((fact) => (
            <article key={fact.label}>
              <p className="text-3xl font-semibold tracking-tight text-foreground md:text-4xl">
                {fact.value}
              </p>
              <p className="mt-2 text-sm font-medium text-foreground">{fact.label}</p>
              {fact.detail ? (
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {fact.detail}
                </p>
              ) : null}
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function ToolStepsSection({
  steps,
  title,
  description,
}: {
  steps: ReturnType<typeof resolveToolSteps>;
  title?: string;
  description?: string;
}) {
  return (
    <section id="how-it-works" className="w-full py-16 md:py-24">
      <div className={MARKETING_SHELL_WIDE}>
        <div className="mx-auto max-w-2xl text-center md:max-w-3xl">
          <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-muted-foreground">
            Try it yourself
          </p>
          <h2 className="mt-3 text-[1.75rem] font-medium tracking-tight text-foreground md:text-[2.125rem]">
            {title ?? "How it works"}
          </h2>
          {description ? (
            <p className="mt-4 text-base leading-relaxed text-muted-foreground">
              {description}
            </p>
          ) : null}
        </div>
        <ol className="mt-12 grid gap-10 md:grid-cols-3 md:gap-8">
          {steps.map((step, index) => (
            <li key={step.title} className="text-left">
              <span className="text-4xl font-light text-muted-foreground/60">
                {index + 1}
              </span>
              <h3 className="mt-4 text-lg font-semibold text-foreground">{step.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {step.description}
              </p>
            </li>
          ))}
        </ol>
        <div className="mt-10 flex justify-center">
          <MarketingCtaLink emphasis="home" />
        </div>
      </div>
    </section>
  );
}

function ToolExamplesGallery({
  examples,
  title,
  kicker,
  beforeLabel = "Before",
  afterLabel = "After",
}: {
  examples: ReturnType<typeof resolveToolExamples>;
  title: string;
  kicker?: string;
  beforeLabel?: string;
  afterLabel?: string;
}) {
  const withPairs = examples.filter((e) => e.beforeImage && e.afterImage);
  if (!withPairs.length) return null;

  return (
    <section id="examples" className="w-full bg-[#F6F5F2] py-16 md:py-20">
      <div className={MARKETING_SHELL}>
        <div className="mb-10 max-w-2xl text-left md:mb-12">
          <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-muted-foreground">
            {kicker ?? "Examples"}
          </p>
          <h2 className="mt-3 text-[1.75rem] font-medium tracking-tight text-foreground md:text-[2.125rem]">
            {title}
          </h2>
        </div>
        <div className="grid gap-8 lg:grid-cols-2">
          {withPairs.map((example) => {
            const alts = seoExampleImageAlts(example);
            return (
              <article
                key={example.title}
                className="overflow-hidden rounded-2xl border border-black/[0.08] bg-card"
              >
                <div className="border-b border-black/[0.06] p-5">
                  <h3 className="font-semibold text-foreground">{example.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    {example.description}
                  </p>
                </div>
                <MarketingProductStage frameClassName="aspect-[3/2]">
                  <DeferredBeforeAfterSlider
                    beforeSrc={example.beforeImage!}
                    afterSrc={example.afterImage!}
                    beforeLabel={beforeLabel}
                    afterLabel={afterLabel}
                    beforeAlt={alts.beforeAlt}
                    afterAlt={alts.afterAlt}
                    sizes="(min-width: 1024px) 50vw, 100vw"
                    variant="home"
                  />
                </MarketingProductStage>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function ToolRelatedToolsGrid({ currentPath }: { currentPath: string }) {
  const currentSlug = currentPath.replace(/^\/tools\//, "");
  const preferBackgroundCluster = BACKGROUND_TOOL_SLUGS.has(currentSlug);

  const tools = getToolPages()
    .filter((tool) => tool.path !== currentPath)
    .sort((a, b) => {
      if (!preferBackgroundCluster) return a.slug.localeCompare(b.slug);
      const aBg = BACKGROUND_TOOL_SLUGS.has(a.slug) ? 0 : 1;
      const bBg = BACKGROUND_TOOL_SLUGS.has(b.slug) ? 0 : 1;
      if (aBg !== bBg) return aBg - bBg;
      return a.slug.localeCompare(b.slug);
    })
    .slice(0, 12);
  if (!tools.length) return null;

  return (
    <section className="w-full py-16 md:py-24">
      <div className={MARKETING_SHELL_WIDE}>
        <div className="mb-10 max-w-2xl">
          <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-muted-foreground">
            A complete solution
          </p>
          <h2 className="mt-3 text-[1.75rem] font-medium tracking-tight text-foreground md:text-[2.125rem]">
            Every tool to make your listings sell at first sight
          </h2>
          <p className="mt-4 text-base leading-relaxed text-muted-foreground">
            From background cleanup to batch exports—built for car listing photos, not generic
            product shots.
          </p>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {tools.map((tool) => {
            const Icon = MARKETING_NAV_ICONS[getMarketingNavIconForToolSlug(tool.slug)];
            return (
              <Link
                key={tool.slug}
                href={tool.path}
                className="group flex items-start gap-3 rounded-xl border border-black/[0.08] bg-card p-4 transition-colors hover:border-foreground/20 hover:bg-[#F6F5F2]/50"
              >
                <div className="rounded-xl bg-[#F6F5F2] p-2 text-muted-foreground">
                  <Icon className="size-4" aria-hidden />
                </div>
                <div className="min-w-0 flex-1">
                  <h3 className="font-medium text-foreground group-hover:underline">
                    {tool.title.replace(/ that.*/i, "").slice(0, 48)}
                  </h3>
                  <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">
                    {tool.description}
                  </p>
                </div>
                <ArrowRight className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden />
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function ToolStoryCards() {
  const stories = TESTIMONIALS.slice(0, 3);
  return (
    <section className="w-full border-t border-black/[0.06] bg-[#F6F5F2] py-16 md:py-20">
      <div className={MARKETING_SHELL_WIDE}>
        <div className="mb-10 max-w-2xl">
          <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-muted-foreground">
            Customer stories
          </p>
          <h2 className="mt-3 text-[1.75rem] font-medium tracking-tight text-foreground md:text-[2.125rem]">
            Trusted by hosts and sellers who fixed the first image
          </h2>
        </div>
        <div className="grid gap-6 md:grid-cols-3">
          {stories.map((story) => (
            <blockquote
              key={story.name}
              className="flex h-full flex-col rounded-2xl border border-black/[0.08] bg-card p-6"
            >
              <p className="flex-1 text-sm leading-relaxed text-foreground">
                &ldquo;{story.quote}&rdquo;
              </p>
              <footer className="mt-6 flex items-center gap-3">
                <Image
                  src={story.avatar}
                  alt=""
                  width={40}
                  height={40}
                  className="size-10 rounded-full object-cover"
                />
                <div className="text-sm">
                  <p className="font-medium text-foreground">{story.name}</p>
                  <p className="text-muted-foreground">{story.role}</p>
                </div>
              </footer>
            </blockquote>
          ))}
        </div>
        <Link
          href="/customer-stories"
          className="mt-8 inline-flex text-sm font-medium text-foreground underline-offset-4 hover:underline"
        >
          See all customer stories →
        </Link>
      </div>
    </section>
  );
}

function ToolLinkGrid({ title, links }: { title: string; links: SeoLink[] }) {
  if (!links.length) return null;
  return (
    <div>
      <h3 className="text-lg font-semibold text-foreground">{title}</h3>
      <div className="mt-4 grid gap-4 md:grid-cols-2">
        {links.map((link) => {
          const body = (
            <div className="rounded-xl border border-black/[0.06] bg-card p-5">
              <div className="flex items-start gap-3">
                <div className="mt-0.5 rounded-xl bg-[#F6F5F2] p-2 text-muted-foreground">
                  <LinkNavIcon href={link.href} external={link.external} />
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

function ToolFaqSection({
  page,
}: {
  page: MarketingSeoPage;
}) {
  const siteUrl = getSiteUrl();
  const faqUrl = `${siteUrl}${page.path}`;
  const faqJsonLd = buildFaqPageSchema(page.faqItems, {
    url: faqUrl,
    id: `${faqUrl}#faqpage`,
    ...(page.lastUpdated ? { dateModified: normalizeSeoDate(page.lastUpdated) } : {}),
  });

  return (
    <section id="faqs" className="w-full py-16 md:py-20">
      <JsonLd data={faqJsonLd} />
      <div className={MARKETING_SHELL_WIDE}>
        <div className="grid gap-10 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-16">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-muted-foreground">
              FAQs
            </p>
            <h2 className="mt-3 text-[1.75rem] font-medium tracking-tight text-foreground md:text-[2.125rem]">
              Frequently asked questions
            </h2>
          </div>
          <div className="space-y-2">
            {page.faqItems.map((item) => (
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
      </div>
    </section>
  );
}

function ToolHighlightsBand({ items }: { items: string[] }) {
  if (!items.length) return null;
  return (
    <section className="w-full border-t border-black/[0.06] py-12 md:py-16">
      <div className={MARKETING_SHELL_WIDE}>
        <ul className="grid gap-3 md:grid-cols-2">
          {items.map((item) => (
            <li
              key={item}
              className="flex items-start gap-3 rounded-xl border border-black/[0.06] bg-[#F6F5F2]/50 px-4 py-3 text-sm text-foreground"
            >
              <CheckCircle2 className="mt-0.5 size-4 shrink-0" aria-hidden />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function ToolMarketingPage({ page }: Props) {
  const siteUrl = getSiteUrl();
  const examples = resolveToolExamples(page);
  const outcomeBlocks = resolveToolOutcomeBlocks(page);
  const steps = resolveToolSteps(page);
  const facts = resolveToolFacts(page);
  const datedStructuredData = addDateModifiedToStructuredData(
    page.structuredData ?? [],
    page.lastUpdated
  );

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    ...(page.lastUpdated ? { dateModified: normalizeSeoDate(page.lastUpdated) } : {}),
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: siteUrl },
      { "@type": "ListItem", position: 2, name: "Tools", item: `${siteUrl}/tools` },
      { "@type": "ListItem", position: 3, name: page.title },
    ],
  };

  return (
    <div className="min-h-screen bg-background">
      <JsonLd data={breadcrumbJsonLd} />
      {datedStructuredData.map((item, index) => (
        <JsonLd key={index} data={item} />
      ))}

      <ToolPageHero
        title={page.title}
        description={page.description}
        examples={examples}
        toolSlug={page.slug}
      />
      <ToolBenefitRows blocks={outcomeBlocks} examples={examples} />
      <ToolStatsBand facts={facts} />
      <ToolStepsSection
        steps={steps}
        title={page.stepsTitle}
        description={page.stepsDescription}
      />
      <ToolExamplesGallery
        examples={examples}
        title={page.examplesTitle || "Before and after on real listing photos"}
        kicker={page.examplesKicker}
      />
      <ToolHighlightsBand items={page.highlightItems} />
      <ToolRelatedToolsGrid currentPath={page.path} />
      <ToolStoryCards />
      <section className="w-full py-16 md:py-20">
        <div className={`${MARKETING_SHELL_WIDE} space-y-10`}>
          <ToolLinkGrid
            title={page.internalLinksTitle ?? "Explore related pages"}
            links={page.internalLinks}
          />
          {page.resourceLinks?.length ? (
            <ToolLinkGrid
              title={page.resourceLinksTitle ?? "Helpful references"}
              links={page.resourceLinks}
            />
          ) : null}
        </div>
      </section>
      <RelatedLinksBlock currentPath={page.path} />
      <ToolFaqSection page={page} />
      <MarketingCtaBand />
    </div>
  );
}
