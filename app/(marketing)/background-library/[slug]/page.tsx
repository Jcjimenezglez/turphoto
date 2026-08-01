import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { MarketingSeoPageTemplate } from "@/components/marketing-seo/page-template";
import {
  getBackgroundLibraryPageBySlug,
  getBackgroundLibrarySlugs,
} from "@/lib/seo/background-library-pages";
import {
  MARKETING_SEO_LAST_UPDATED,
  getDefaultMarketingSteps,
} from "@/lib/seo/marketing-pages";
import { buildPageMetadata } from "@/lib/seo/page-metadata";

type Props = {
  params: Promise<{ slug: string }>;
};

export async function generateStaticParams() {
  return getBackgroundLibrarySlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const page = getBackgroundLibraryPageBySlug(slug);
  if (!page) return {};

  return buildPageMetadata({
    title: page.metaTitle,
    description: page.metaDescription,
    path: page.path,
    ogImage: page.ogImage,
    indexable: page.indexable,
  });
}

export default async function BackgroundLibraryTypePage({ params }: Props) {
  const { slug } = await params;
  const page = getBackgroundLibraryPageBySlug(slug);
  if (!page) notFound();

  return (
    <MarketingSeoPageTemplate
      kicker={page.kicker}
      title={page.title}
      description={page.description}
      breadcrumbItems={[
        { label: "Home", href: "/" },
        { label: "Background library", href: "/background-library" },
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
      socialProofTitle={page.socialProofTitle}
      socialProofLabel={page.socialProofLabel}
      lastUpdated={page.lastUpdated ?? MARKETING_SEO_LAST_UPDATED}
      currentPath={page.path}
    />
  );
}
