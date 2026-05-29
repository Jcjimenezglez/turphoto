import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { MarketingSeoPageTemplate } from "@/components/marketing-seo/page-template";
import { getDefaultMarketingSteps } from "@/lib/seo/marketing-pages";
import {
  PRICING_GUIDES_LAST_UPDATED,
  getPricingGuidePageBySlug,
  getPricingGuideSlugs,
} from "@/lib/seo/pricing-pages";

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://shoturo.com";

type Props = {
  params: Promise<{ slug: string }>;
};

export async function generateStaticParams() {
  return getPricingGuideSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const page = getPricingGuidePageBySlug(slug);
  if (!page) return {};

  return {
    title: page.metaTitle,
    description: page.metaDescription,
    alternates: {
      canonical: `${BASE_URL}${page.path}`,
    },
    openGraph: {
      title: page.metaTitle,
      description: page.metaDescription,
      url: `${BASE_URL}${page.path}`,
      type: "article",
    },
    twitter: {
      card: "summary_large_image",
      title: page.metaTitle,
      description: page.metaDescription,
    },
  };
}

export default async function PricingGuidePage({ params }: Props) {
  const { slug } = await params;
  const page = getPricingGuidePageBySlug(slug);
  if (!page) notFound();

  return (
    <MarketingSeoPageTemplate
      kicker={page.kicker}
      title={page.title}
      description={page.description}
      breadcrumbItems={[
        { label: "Home", href: "/" },
        { label: "Pricing", href: "/pricing" },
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
      lastUpdated={page.lastUpdated ?? PRICING_GUIDES_LAST_UPDATED}
      currentPath={page.path}
    />
  );
}
