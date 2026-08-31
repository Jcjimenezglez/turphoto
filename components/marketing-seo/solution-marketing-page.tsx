import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowRight, CheckCircle2, ExternalLink } from "lucide-react";
import { DeferredBeforeAfterSlider } from "@/components/deferred-before-after-slider";
import { JsonLd } from "@/components/json-ld";
import { MarketingCtaBand } from "@/components/marketing-seo/marketing-cta-band";
import { SolutionFaqSection } from "@/components/marketing-seo/solution-faq-section";
import { LandingFeatureStory } from "@/components/landing/landing-feature-story";
import { MarketingProductStage } from "@/components/landing/marketing-product-stage";
import { MarketingCtaLink } from "@/components/marketing-cta-link";
import type { AppWorkflowPreset } from "@/lib/marketing-app-links";
import { MARKETING_NAV_ICONS } from "@/components/marketing-nav-icons";
import { RelatedLinksBlock } from "@/components/marketing-seo/related-links-block";
import { SolutionPageHero } from "@/components/marketing-seo/solution-page-hero";
import { TESTIMONIALS } from "@/lib/landing-testimonials";
import { MARKETING_SOLUTIONS } from "@/lib/marketing-solutions";
import { MARKETING_SHELL, MARKETING_SHELL_WIDE } from "@/lib/marketing-section";
import { seoExampleImageAlts } from "@/lib/seo/example-alts";
import {
  addDateModifiedToStructuredData,
  normalizeSeoDate,
} from "@/lib/seo/freshness";
import type { MarketingSeoPage, SeoLink } from "@/lib/seo/marketing-pages";
import { getToolPages } from "@/lib/seo/marketing-pages";
import { getMarketingNavIconForHref } from "@/lib/seo/marketing-link-icons";
import {
  resolveSolutionExamples,
  resolveSolutionFacts,
  resolveSolutionGalleryImages,
  resolveSolutionHeroImages,
  resolveSolutionOutcomeBlocks,
  resolveSolutionPainPoints,
  resolveSolutionSteps,
} from "@/lib/seo/solution-page-defaults";
import { getSiteUrl } from "@/lib/site-url";

export type SolutionMarketingPageOptions = {
  showRelatedSolutions?: boolean;
  showStoryCards?: boolean;
  showScaleSection?: boolean;
  showWorkflowSteps?: boolean;
  showToolsBento?: boolean;
  showPainPoints?: boolean;
  showOverviewIntro?: boolean;
  showBenefitRows?: boolean;
  showExamples?: boolean;
  showHighlights?: boolean;
  showStatsBand?: boolean;
  appPreset?: AppWorkflowPreset;
};

const DEFAULT_SOLUTION_OPTIONS: Required<
  Omit<SolutionMarketingPageOptions, "appPreset">
> = {
  showRelatedSolutions: true,
  showStoryCards: true,
  showScaleSection: true,
  showWorkflowSteps: true,
  showToolsBento: true,
  showPainPoints: true,
  showOverviewIntro: true,
  showBenefitRows: true,
  showExamples: true,
  showHighlights: true,
  showStatsBand: true,
};

export const LEAN_CONTENT_PAGE_OPTIONS: SolutionMarketingPageOptions = {
  showRelatedSolutions: false,
  showStoryCards: false,
  showScaleSection: false,
  showWorkflowSteps: false,
  showToolsBento: true,
  showPainPoints: true,
  showOverviewIntro: true,
  showBenefitRows: true,
};

export const ARTICLE_PAGE_OPTIONS: SolutionMarketingPageOptions = {
  showRelatedSolutions: false,
  showStoryCards: false,
  showScaleSection: false,
  showWorkflowSteps: true,
  showToolsBento: false,
  showPainPoints: false,
  showOverviewIntro: false,
  showBenefitRows: false,
};

/** Turo platforms page: unique workflow body lives in TuroPlatformDeepDive. */
export const TURO_PLATFORM_PAGE_OPTIONS: SolutionMarketingPageOptions = {
  showRelatedSolutions: false,
  showStoryCards: false,
  showScaleSection: false,
  showWorkflowSteps: false,
  showToolsBento: false,
  showPainPoints: false,
  showOverviewIntro: false,
  showBenefitRows: false,
  showExamples: false,
  showHighlights: false,
  showStatsBand: false,
};

type Props = {
  page: MarketingSeoPage;
  breadcrumbParent: { label: string; href: string };
  children?: ReactNode;
  afterHero?: ReactNode;
  options?: SolutionMarketingPageOptions;
};

function SolutionPainPointsSection({
  points,
}: {
  points: ReturnType<typeof resolveSolutionPainPoints>;
}) {
  if (!points.length) return null;

  return (
    <section className="w-full py-16 md:py-20">
      <div className={MARKETING_SHELL_WIDE}>
        <div className="mx-auto max-w-2xl text-center md:max-w-3xl">
          <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-muted-foreground">
            Sound familiar?
          </p>
          <h2 className="mt-3 text-[1.75rem] font-medium tracking-tight text-foreground md:text-[2.125rem]">
            Listing photos should not hold you back
          </h2>
        </div>
        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {points.map((point) => (
            <article
              key={point.title}
              className="rounded-2xl border border-black/[0.08] bg-card p-6"
            >
              <h3 className="text-lg font-semibold text-foreground">{point.title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                {point.body}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function SolutionOverviewIntro({
  title,
  body,
}: {
  title: string;
  body: string[];
}) {
  return (
    <section className="w-full border-t border-black/[0.06] bg-[#F6F5F2] py-16 md:py-20">
      <div className={`${MARKETING_SHELL_WIDE} mx-auto max-w-3xl text-center`}>
        <h2 className="text-[1.75rem] font-medium tracking-tight text-foreground md:text-[2.125rem]">
          {title}
        </h2>
        {body[0] ? (
          <p className="mt-4 text-base leading-relaxed text-muted-foreground md:text-[17px]">
            {body[0]}
          </p>
        ) : null}
      </div>
    </section>
  );
}

function SolutionBenefitRows({
  blocks,
  examples,
}: {
  blocks: ReturnType<typeof resolveSolutionOutcomeBlocks>;
  examples: ReturnType<typeof resolveSolutionExamples>;
}) {
  const pairs = examples.filter((e) => e.beforeImage && e.afterImage);

  return (
    <section className="w-full py-16 md:py-24">
      <div className={`${MARKETING_SHELL_WIDE} space-y-20 md:space-y-28`}>
        {blocks.slice(0, 3).map((block, index) => {
          const example = pairs[index % pairs.length];
          if (example?.beforeImage && example.afterImage) {
            const alts = seoExampleImageAlts(example);
            return (
              <LandingFeatureStory
                key={block.title}
                eyebrow={index === 0 ? "Built for your workflow" : "Real results"}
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
                Built for your workflow
              </p>
              <h2 className="mt-3 text-[1.75rem] font-medium tracking-tight text-foreground md:text-[2.125rem]">
                {block.title}
              </h2>
              <p className="mt-4 text-base leading-relaxed text-muted-foreground">
                {block.body}
              </p>
            </article>
          );
        })}
      </div>
    </section>
  );
}

function SolutionToolsBento({ toolLinks }: { toolLinks: SeoLink[] }) {
  const tools =
    toolLinks.length > 0
      ? toolLinks
      : getToolPages()
          .slice(0, 4)
          .map((tool) => ({
            href: tool.path,
            label: tool.title.split(" that")[0] ?? tool.title,
            description: tool.description,
          }));

  if (!tools.length) return null;

  return (
    <section className="w-full border-y border-black/[0.06] bg-[#F6F5F2] py-16 md:py-20">
      <div className={MARKETING_SHELL_WIDE}>
        <div className="mb-10 max-w-2xl">
          <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-muted-foreground">
            One workflow
          </p>
          <h2 className="mt-3 text-[1.75rem] font-medium tracking-tight text-foreground md:text-[2.125rem]">
            Every tool to make your listings sell at first sight
          </h2>
          <p className="mt-4 text-base leading-relaxed text-muted-foreground">
            Background cleanup, lighting, and exports—built for car listing photos, not generic
            product shots.
          </p>
        </div>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {tools.slice(0, 4).map((tool, index) => (
            <Link
              key={tool.href}
              href={tool.href}
              className={`group flex flex-col justify-between rounded-2xl border border-black/[0.08] bg-card p-5 transition-colors hover:border-foreground/20 hover:bg-white ${
                index === 0 ? "md:col-span-2 md:row-span-2 md:p-8" : ""
              }`}
            >
              <div>
                <h3
                  className={`font-semibold text-foreground group-hover:underline ${
                    index === 0 ? "text-xl md:text-2xl" : "text-base"
                  }`}
                >
                  {tool.label}
                </h3>
                {tool.description ? (
                  <p
                    className={`mt-2 leading-relaxed text-muted-foreground ${
                      index === 0 ? "text-sm md:text-base" : "text-sm"
                    }`}
                  >
                    {tool.description}
                  </p>
                ) : null}
              </div>
              <span className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-foreground">
                Learn more
                <ArrowRight className="size-4" aria-hidden />
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

function SolutionWorkflowCards({
  steps,
  title,
  description,
  appPreset,
}: {
  steps: ReturnType<typeof resolveSolutionSteps>;
  title?: string;
  description?: string;
  appPreset?: AppWorkflowPreset;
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
        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((step, index) => (
            <article
              key={step.title}
              className="overflow-hidden rounded-2xl border border-black/[0.08] bg-card"
            >
              <div className="relative aspect-[4/3] overflow-hidden bg-[#F6F5F2]">
                <Image
                  src={step.image}
                  alt={step.alt}
                  fill
                  className="object-cover"
                  sizes="(min-width: 1024px) 25vw, 50vw"
                />
              </div>
              <div className="p-5">
                <span className="text-sm font-medium text-muted-foreground">
                  Step {index + 1}
                </span>
                <h3 className="mt-1 text-lg font-semibold text-foreground">{step.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {step.description}
                </p>
              </div>
            </article>
          ))}
        </div>
        <div className="mt-10 flex justify-center">
          <MarketingCtaLink emphasis="home" appPreset={appPreset} />
        </div>
      </div>
    </section>
  );
}

function SolutionScaleSection({
  title,
  body,
  galleryImages,
  appPreset,
}: {
  title: string;
  body: string[];
  galleryImages: string[];
  appPreset?: AppWorkflowPreset;
}) {
  const images = galleryImages.slice(0, 9);
  if (!images.length) return null;

  return (
    <section className="w-full border-t border-black/[0.06] bg-[#F6F5F2] py-16 md:py-24">
      <div className={MARKETING_SHELL_WIDE}>
        <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
          <div className="max-w-xl">
            <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-muted-foreground">
              At scale
            </p>
            <h2 className="mt-3 text-[1.75rem] font-medium tracking-tight text-foreground md:text-[2.125rem]">
              {title}
            </h2>
            {body.slice(1, 4).map((paragraph) => (
              <p
                key={paragraph.slice(0, 40)}
                className="mt-4 text-base leading-relaxed text-muted-foreground"
              >
                {paragraph}
              </p>
            ))}
            <div className="mt-8">
              <MarketingCtaLink emphasis="home" appPreset={appPreset} />
            </div>
          </div>
          <div className="grid grid-cols-3 gap-2 md:gap-3">
            {images.map((src, index) => (
              <div
                key={`${src}-${index}`}
                className="overflow-hidden rounded-xl border border-black/[0.08] bg-white"
              >
                <div className="relative aspect-square">
                  <Image
                    src={src}
                    alt=""
                    fill
                    className="object-cover"
                    sizes="(min-width: 1024px) 12vw, 25vw"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function SolutionStatsBand({ facts }: { facts: ReturnType<typeof resolveSolutionFacts> }) {
  return (
    <section className="w-full border-y border-black/[0.06] py-16 md:py-20">
      <div className={MARKETING_SHELL_WIDE}>
        <div className="mb-10 max-w-xl">
          <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-muted-foreground">
            Trusted workflow
          </p>
          <h2 className="mt-3 text-[1.75rem] font-medium tracking-tight text-foreground md:text-[2.125rem]">
            The most trusted AI photo editor for car listings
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

function SolutionExamplesGallery({
  examples,
  title,
  kicker,
}: {
  examples: ReturnType<typeof resolveSolutionExamples>;
  title: string;
  kicker?: string;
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
                    beforeLabel="Original"
                    afterLabel="Improved"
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

function SolutionHighlightsBand({ items }: { items: string[] }) {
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

function SolutionRelatedGrid({ currentPath }: { currentPath: string }) {
  const solutions = MARKETING_SOLUTIONS.filter((s) => s.href !== currentPath).slice(0, 4);
  if (!solutions.length) return null;

  return (
    <section className="w-full py-16 md:py-24">
      <div className={MARKETING_SHELL_WIDE}>
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-xl">
            <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-muted-foreground">
              More solutions
            </p>
            <h2 className="mt-3 text-[1.75rem] font-medium tracking-tight text-foreground md:text-[2.125rem]">
              Built for every listing workflow
            </h2>
          </div>
          <Link
            href="/use-cases"
            className="text-sm font-medium text-foreground underline-offset-4 hover:underline"
          >
            See all use cases →
          </Link>
        </div>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {solutions.map((solution) => (
            <Link
              key={solution.id}
              href={solution.href}
              className="group overflow-hidden rounded-2xl border border-black/[0.08] bg-card transition-colors hover:border-foreground/20"
            >
              <div className="relative aspect-[4/3] overflow-hidden bg-[#F6F5F2]">
                <Image
                  src={solution.image}
                  alt={solution.imageAlt}
                  fill
                  className="object-cover transition-transform group-hover:scale-[1.02]"
                  sizes="(min-width: 1024px) 25vw, 50vw"
                />
              </div>
              <div className="p-4">
                <h3 className="font-semibold text-foreground group-hover:underline">
                  {solution.label}
                </h3>
                <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">
                  {solution.navDescription}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

function SolutionStoryCards() {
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

function SolutionLinkNavIcon({
  href,
  external,
}: {
  href: string;
  external?: boolean;
}) {
  if (external) {
    return <ExternalLink className="size-4" aria-hidden />;
  }
  const Icon = MARKETING_NAV_ICONS[getMarketingNavIconForHref(href)];
  return <Icon className="size-4" aria-hidden />;
}

function SolutionLinkGrid({ title, links }: { title: string; links: SeoLink[] }) {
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
                  <SolutionLinkNavIcon href={link.href} external={link.external} />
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

export function SolutionMarketingPage({
  page,
  breadcrumbParent,
  children,
  afterHero,
  options,
}: Props) {
  const resolvedOptions = { ...DEFAULT_SOLUTION_OPTIONS, ...options };
  const siteUrl = getSiteUrl();
  const examples = resolveSolutionExamples(page);
  const heroImages = resolveSolutionHeroImages(page);
  const painPoints = resolveSolutionPainPoints(page);
  const outcomeBlocks = resolveSolutionOutcomeBlocks(page);
  const steps = resolveSolutionSteps(page);
  const facts = resolveSolutionFacts(page);
  const galleryImages = resolveSolutionGalleryImages(page);
  const toolLinks = page.internalLinks.filter((link) => link.href.startsWith("/tools/"));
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
      {
        "@type": "ListItem",
        position: 2,
        name: breadcrumbParent.label,
        item: `${siteUrl}${breadcrumbParent.href}`,
      },
      { "@type": "ListItem", position: 3, name: page.title },
    ],
  };

  return (
    <div className="min-h-screen bg-background">
      <JsonLd data={breadcrumbJsonLd} />
      {datedStructuredData.map((item, index) => (
        <JsonLd key={index} data={item} />
      ))}

      <SolutionPageHero
        kicker={page.kicker}
        title={page.title}
        description={page.description}
        heroImages={heroImages}
        appPreset={resolvedOptions.appPreset}
      />
      {afterHero}
      {resolvedOptions.showPainPoints ? (
        <SolutionPainPointsSection points={painPoints} />
      ) : null}
      {resolvedOptions.showOverviewIntro ? (
        <SolutionOverviewIntro title={page.overviewTitle} body={page.overviewBody} />
      ) : null}
      {resolvedOptions.showBenefitRows ? (
        <SolutionBenefitRows blocks={outcomeBlocks} examples={examples} />
      ) : null}
      {resolvedOptions.showToolsBento ? (
        <SolutionToolsBento toolLinks={toolLinks} />
      ) : null}
      {resolvedOptions.showWorkflowSteps && steps.length > 0 ? (
        <SolutionWorkflowCards
          steps={steps}
          title={page.stepsTitle}
          description={page.stepsDescription}
          appPreset={resolvedOptions.appPreset}
        />
      ) : null}
      {resolvedOptions.showScaleSection && galleryImages.length > 0 ? (
        <SolutionScaleSection
          title="Bulk listing photo editing at scale"
          body={page.overviewBody}
          galleryImages={galleryImages}
          appPreset={resolvedOptions.appPreset}
        />
      ) : null}
      {resolvedOptions.showStatsBand ? <SolutionStatsBand facts={facts} /> : null}
      {resolvedOptions.showExamples ? (
        <SolutionExamplesGallery
          examples={examples}
          title={page.examplesTitle || "Before and after on real listing photos"}
          kicker={page.examplesKicker}
        />
      ) : null}
      {resolvedOptions.showHighlights ? (
        <SolutionHighlightsBand items={page.highlightItems} />
      ) : null}
      {resolvedOptions.showRelatedSolutions ? (
        <SolutionRelatedGrid currentPath={page.path} />
      ) : null}
      {resolvedOptions.showStoryCards ? <SolutionStoryCards /> : null}
      <section className="w-full py-16 md:py-20">
        <div className={`${MARKETING_SHELL_WIDE} space-y-10`}>
          <SolutionLinkGrid
            title={page.internalLinksTitle ?? "Explore related pages"}
            links={page.internalLinks}
          />
          {page.resourceLinks?.length ? (
            <SolutionLinkGrid
              title={page.resourceLinksTitle ?? "Helpful references"}
              links={page.resourceLinks}
            />
          ) : null}
        </div>
      </section>
      <RelatedLinksBlock currentPath={page.path} />
      {children}
      <SolutionFaqSection
        items={page.faqItems}
        path={page.path}
        lastUpdated={page.lastUpdated}
      />
      <MarketingCtaBand
        appPreset={resolvedOptions.appPreset}
        title={page.ctaTitle}
        description={page.ctaDescription}
      />
    </div>
  );
}
