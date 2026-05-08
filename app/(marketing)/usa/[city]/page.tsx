import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LocationSeoPageTemplate } from "@/components/location-seo/page-template";
import {
  LOCATION_SEO_LAST_UPDATED,
  getLocationSeoCityPage,
  getLocationSeoCityPages,
  getLocationSeoCountryPage,
} from "@/lib/seo/location-pages";

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://shoturo.com";
const COUNTRY_PAGE = getLocationSeoCountryPage("usa");

type Props = {
  params: Promise<{ city: string }>;
};

export async function generateStaticParams() {
  return getLocationSeoCityPages("usa").map((city) => ({ city: city.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { city: citySlug } = await params;
  const city = getLocationSeoCityPage("usa", citySlug);
  if (!city) return {};

  const canonical = `${BASE_URL}${city.href}`;

  return {
    title: city.metaTitle,
    description: city.metaDescription,
    alternates: {
      canonical,
    },
    openGraph: {
      title: city.metaTitle,
      description: city.heroDescription,
      url: canonical,
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: `${city.name} Car Photo Locations in the USA | Shoturo`,
      description: city.heroDescription,
    },
  };
}

export default async function UsaCityPage({ params }: Props) {
  const { city: citySlug } = await params;
  const city = getLocationSeoCityPage("usa", citySlug);
  if (!city) notFound();

  return (
    <LocationSeoPageTemplate
      kicker={`${city.countryName} city hub`}
      title={city.title}
      description={city.heroDescription}
      breadcrumbItems={[
        { label: "Home", href: "/" },
        { label: city.countryName, href: COUNTRY_PAGE?.href ?? "/usa" },
        { label: city.name },
      ]}
      overviewTitle={city.overviewTitle}
      overviewBody={city.overviewBody}
      highlightItems={city.highlightItems}
      examplesKicker={city.examplesKicker}
      examplesTitle={city.examplesTitle}
      examples={city.examples}
      internalLinksTitle={city.internalLinksTitle}
      internalLinks={city.internalLinks}
      resourceLinksTitle={city.resourceLinksTitle}
      resourceLinks={city.resourceLinks}
      factsTitle={city.factsTitle}
      facts={city.facts}
      faqItems={city.faqItems}
      structuredData={city.structuredData}
      lastUpdated={city.lastUpdated ?? LOCATION_SEO_LAST_UPDATED}
      currentPath={city.href}
    />
  );
}
