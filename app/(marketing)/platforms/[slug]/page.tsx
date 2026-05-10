import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { MarketingSeoPageTemplate } from "@/components/marketing-seo/page-template";
import { TuroPlatformDeepDive } from "@/components/marketing-seo/turo-platform-deep-dive";
import {
  MARKETING_SEO_LAST_UPDATED,
  getDefaultMarketingSteps,
  getPlatformPageBySlug,
  getPlatformSlugs,
} from "@/lib/seo/marketing-pages";

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://shoturo.com";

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
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: page.metaTitle,
      description: page.metaDescription,
    },
  };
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
      socialProofTitle="What car sellers say"
      lastUpdated={page.lastUpdated ?? MARKETING_SEO_LAST_UPDATED}
      currentPath={page.path}
    >
      {isTuroPage ? <TuroPlatformDeepDive /> : null}
    </MarketingSeoPageTemplate>
  );
}
