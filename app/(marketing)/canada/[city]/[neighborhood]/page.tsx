import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LocationSeoPageTemplate } from "@/components/location-seo/page-template";
import {
  LOCATION_SEO_LAST_UPDATED,
  getLocationSeoNeighborhoodPage,
} from "@/lib/seo/location-pages";

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://shoturo.com";
export const revalidate = 3600;
export const dynamicParams = true;

type Props = {
  params: Promise<{ city: string; neighborhood: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { city: citySlug, neighborhood: neighborhoodSlug } = await params;
  const neighborhood = getLocationSeoNeighborhoodPage("canada", citySlug, neighborhoodSlug);
  if (!neighborhood) return {};

  const canonical = `${BASE_URL}${neighborhood.href}`;
  return {
    title: neighborhood.metaTitle,
    description: neighborhood.metaDescription,
    alternates: { canonical },
    openGraph: {
      title: neighborhood.metaTitle,
      description: neighborhood.heroDescription,
      url: canonical,
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: neighborhood.metaTitle,
      description: neighborhood.heroDescription,
    },
  };
}

export default async function CanadaNeighborhoodPage({ params }: Props) {
  const { city: citySlug, neighborhood: neighborhoodSlug } = await params;
  const neighborhood = getLocationSeoNeighborhoodPage("canada", citySlug, neighborhoodSlug);
  if (!neighborhood) notFound();

  return (
    <LocationSeoPageTemplate
      kicker={`${neighborhood.countryName} location hub`}
      title={neighborhood.title}
      description={neighborhood.heroDescription}
      breadcrumbItems={[
        { label: "Home", href: "/" },
        { label: neighborhood.countryName, href: "/canada" },
        { label: neighborhood.cityName, href: `/canada/${neighborhood.citySlug}` },
        { label: neighborhood.name },
      ]}
      overviewTitle={neighborhood.overviewTitle}
      overviewBody={neighborhood.overviewBody}
      highlightItems={neighborhood.highlightItems}
      examplesKicker={neighborhood.examplesKicker}
      examplesTitle={neighborhood.examplesTitle}
      examples={neighborhood.examples}
      internalLinksTitle={neighborhood.internalLinksTitle}
      internalLinks={neighborhood.internalLinks}
      resourceLinksTitle={neighborhood.resourceLinksTitle}
      resourceLinks={neighborhood.resourceLinks}
      factsTitle={neighborhood.factsTitle}
      facts={neighborhood.facts}
      faqItems={neighborhood.faqItems}
      structuredData={neighborhood.structuredData}
      lastUpdated={neighborhood.lastUpdated ?? LOCATION_SEO_LAST_UPDATED}
      currentPath={neighborhood.href}
    />
  );
}
