import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { MarketingSeoPageTemplate } from "@/components/marketing-seo/page-template";
import { buildPageMetadata } from "@/lib/seo/page-metadata";
import { TuroPlatformDeepDive } from "@/components/marketing-seo/turo-platform-deep-dive";
import { TURO_PILLAR_GUIDE_LINK } from "@/lib/seo/turo-photo-guide-content";
import {
  MARKETING_SEO_LAST_UPDATED,
  getDefaultMarketingSteps,
  getPlatformPageBySlug,
  getPlatformSlugs,
} from "@/lib/seo/marketing-pages";

type Props = {
  params: Promise<{ slug: string }>;
};

export async function generateStaticParams() {
  return getPlatformSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const page = getPlatformPageBySlug(slug);
  if (!page) return {};

  return buildPageMetadata({
    title: page.metaTitle,
    description: page.metaDescription,
    path: page.path,
    ogImage: page.ogImage,
    indexable: page.indexable,
  });
}

export default async function PlatformPage({ params }: Props) {
  const { slug } = await params;
  const page = getPlatformPageBySlug(slug);
  if (!page) notFound();

  const isTuroPage = page.slug === "turo";

  return (
    <MarketingSeoPageTemplate
      kicker={page.kicker}
      title={page.title}
      description={page.description}
      breadcrumbItems={[
        { label: "Home", href: "/" },
        { label: "Platforms", href: "/platforms" },
        { label: page.title },
      ]}
      overviewTitle={page.overviewTitle}
      overviewBody={page.overviewBody}
      highlightItems={page.highlightItems}
      examplesKicker={page.examplesKicker}
      examplesTitle={page.examplesTitle}
      examples={page.examples}
      internalLinksTitle={page.internalLinksTitle}
      internalLinks={page.internalLinks}
      resourceLinksTitle={page.resourceLinksTitle}
      resourceLinks={page.resourceLinks}
      factsTitle={page.factsTitle}
      facts={page.facts}
      faqItems={page.faqItems}
      structuredData={page.structuredData}
      stepItems={page.stepItems ?? getDefaultMarketingSteps()}
      stepsTitle={page.stepsTitle}
      stepsDescription={page.stepsDescription}
      guideLink={isTuroPage ? TURO_PILLAR_GUIDE_LINK : undefined}
      socialProofTitle={page.socialProofTitle}
      socialProofLabel={page.socialProofLabel}
      lastUpdated={page.lastUpdated ?? MARKETING_SEO_LAST_UPDATED}
      currentPath={page.path}
    >
      {isTuroPage ? <TuroPlatformDeepDive /> : null}
    </MarketingSeoPageTemplate>
  );
}
