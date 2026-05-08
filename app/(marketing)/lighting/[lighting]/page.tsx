import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LocationSeoPageTemplate } from "@/components/location-seo/page-template";
import {
  LOCATION_SEO_LAST_UPDATED,
  getLocationSeoLightingPage,
} from "@/lib/seo/location-pages";

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://shoturo.com";
export const revalidate = 3600;
export const dynamicParams = true;

type Props = {
  params: Promise<{ lighting: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lighting: lightingSlug } = await params;
  const lighting = getLocationSeoLightingPage("usa", lightingSlug);
  if (!lighting) return {};

  const canonical = `${BASE_URL}${lighting.href}`;

  return {
    title: lighting.metaTitle,
    description: lighting.metaDescription,
    alternates: {
      canonical,
    },
    openGraph: {
      title: lighting.metaTitle,
      description: lighting.heroDescription,
      url: canonical,
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: lighting.metaTitle,
      description: lighting.heroDescription,
    },
  };
}

export default async function LightingPage({ params }: Props) {
  const { lighting: lightingSlug } = await params;
  const lighting = getLocationSeoLightingPage("usa", lightingSlug);
  if (!lighting) notFound();

  return (
    <LocationSeoPageTemplate
      kicker={`${lighting.countryName} lighting guide`}
      title={lighting.title}
      description={lighting.heroDescription}
      breadcrumbItems={[
        { label: "Home", href: "/" },
        { label: "Lighting" },
        { label: lighting.title },
      ]}
      overviewTitle={lighting.overviewTitle}
      overviewBody={lighting.overviewBody}
      highlightItems={lighting.highlightItems}
      examplesKicker={lighting.examplesKicker}
      examplesTitle={lighting.examplesTitle}
      examples={lighting.examples}
      internalLinksTitle={lighting.internalLinksTitle}
      internalLinks={lighting.internalLinks}
      resourceLinksTitle={lighting.resourceLinksTitle}
      resourceLinks={lighting.resourceLinks}
      factsTitle={lighting.factsTitle}
      facts={lighting.facts}
      faqItems={lighting.faqItems}
      structuredData={lighting.structuredData}
      lastUpdated={lighting.lastUpdated ?? LOCATION_SEO_LAST_UPDATED}
      currentPath={lighting.href}
    />
  );
}
