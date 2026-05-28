import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LocationSeoPageTemplate } from "@/components/location-seo/page-template";
import { getPublicSpotStaticParams } from "@/lib/locations/public-pages";
import { buildPageMetadata } from "@/lib/seo/page-metadata";
import {
  LOCATION_SEO_LAST_UPDATED,
  getLocationSeoSpotPage,
} from "@/lib/seo/location-pages";

export const revalidate = 3600;

type Props = {
  params: Promise<{ city: string; neighborhood: string; spot: string }>;
};

export async function generateStaticParams() {
  return getPublicSpotStaticParams("canada");
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { city: citySlug, neighborhood: neighborhoodSlug, spot: spotSlug } = await params;
  const spot = getLocationSeoSpotPage("canada", citySlug, neighborhoodSlug, spotSlug);
  if (!spot) return {};

  return buildPageMetadata({
    title: spot.metaTitle,
    description: spot.metaDescription,
    path: spot.href,
    ogImage: spot.ogImage,
    indexable: spot.indexable,
  });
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
