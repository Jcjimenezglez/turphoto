import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LocationSeoPageTemplate } from "@/components/location-seo/page-template";
import {
  LOCATION_SEO_LAST_UPDATED,
  getLocationSeoSpotPage,
} from "@/lib/seo/location-pages";

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://shoturo.com";
export const revalidate = 3600;
export const dynamicParams = true;

type Props = {
  params: Promise<{ city: string; neighborhood: string; spot: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { city: citySlug, neighborhood: neighborhoodSlug, spot: spotSlug } = await params;
  const spot = getLocationSeoSpotPage("canada", citySlug, neighborhoodSlug, spotSlug);
  if (!spot) return {};

  const canonical = `${BASE_URL}${spot.href}`;

  return {
    title: spot.metaTitle,
    description: spot.metaDescription,
    alternates: { canonical },
    openGraph: {
      title: spot.metaTitle,
      description: spot.heroDescription,
      url: canonical,
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: spot.metaTitle,
      description: spot.heroDescription,
    },
  };
}

export default async function CanadaSpotPage({ params }: Props) {
  const { city: citySlug, neighborhood: neighborhoodSlug, spot: spotSlug } = await params;
  const spot = getLocationSeoSpotPage("canada", citySlug, neighborhoodSlug, spotSlug);
  if (!spot) notFound();

  return (
    <LocationSeoPageTemplate
      kicker={`${spot.countryName} iconic spot page`}
      title={spot.title}
      description={spot.heroDescription}
      breadcrumbItems={[
        { label: "Home", href: "/" },
        { label: spot.countryName, href: "/canada" },
        { label: spot.cityName, href: `/canada/${spot.citySlug}` },
        { label: spot.neighborhoodName, href: `/canada/${spot.citySlug}/${spot.neighborhoodSlug}` },
        { label: spot.name },
      ]}
      overviewTitle={spot.overviewTitle}
      overviewBody={spot.overviewBody}
      highlightItems={spot.highlightItems}
      examplesKicker={spot.examplesKicker}
      examplesTitle={spot.examplesTitle}
      examples={spot.examples}
      internalLinksTitle={spot.internalLinksTitle}
      internalLinks={spot.internalLinks}
      resourceLinksTitle={spot.resourceLinksTitle}
      resourceLinks={spot.resourceLinks}
      factsTitle={spot.factsTitle}
      facts={spot.facts}
      faqItems={spot.faqItems}
      structuredData={spot.structuredData}
      lastUpdated={spot.lastUpdated ?? LOCATION_SEO_LAST_UPDATED}
      currentPath={spot.href}
    />
  );
}
