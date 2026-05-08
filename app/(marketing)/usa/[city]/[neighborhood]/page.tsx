import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { LocationSeoPageTemplate } from "@/components/location-seo/page-template";
import {
  LOCATION_SEO_LAST_UPDATED,
  getLocationLegacyRedirect,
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
  const neighborhood = getLocationSeoNeighborhoodPage("usa", citySlug, neighborhoodSlug);
  if (neighborhood) {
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

  const redirectHref = getLocationLegacyRedirect("usa", citySlug, neighborhoodSlug);
  if (redirectHref) {
    return {
      alternates: {
        canonical: `${BASE_URL}${redirectHref}`,
      },
    };
  }

  return {};
}

export default async function UsaNeighborhoodPage({ params }: Props) {
  const { city: citySlug, neighborhood: neighborhoodSlug } = await params;
  const neighborhood = getLocationSeoNeighborhoodPage("usa", citySlug, neighborhoodSlug);
  if (!neighborhood) {
    const redirectHref = getLocationLegacyRedirect("usa", citySlug, neighborhoodSlug);
    if (redirectHref) permanentRedirect(redirectHref);
    notFound();
  }

  return (
    <LocationSeoPageTemplate
      kicker={`${neighborhood.countryName} location hub`}
      title={neighborhood.title}
      description={neighborhood.heroDescription}
      breadcrumbItems={[
        { label: "Home", href: "/" },
        { label: neighborhood.countryName, href: "/usa" },
        { label: neighborhood.cityName, href: `/usa/${neighborhood.citySlug}` },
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
