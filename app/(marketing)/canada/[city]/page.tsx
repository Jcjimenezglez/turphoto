import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LocationSeoPageTemplate } from "@/components/location-seo/page-template";
import { buildPageMetadata } from "@/lib/seo/page-metadata";
import {
  LOCATION_SEO_LAST_UPDATED,
  getLocationSeoCityPage,
  getLocationSeoCityPages,
  getLocationSeoCountryPage,
} from "@/lib/seo/location-pages";

const COUNTRY_PAGE = getLocationSeoCountryPage("canada");

type Props = {
  params: Promise<{ city: string }>;
};

export async function generateStaticParams() {
  return getLocationSeoCityPages("canada").map((city) => ({ city: city.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { city: citySlug } = await params;
  const city = getLocationSeoCityPage("canada", citySlug);
  if (!city) return {};

  return buildPageMetadata({
    title: city.metaTitle,
    description: city.metaDescription,
    path: city.href,
    ogImage: city.ogImage,
    indexable: city.indexable,
  });
}

export default async function CanadaCityPage({ params }: Props) {
  const { city: citySlug } = await params;
  const city = getLocationSeoCityPage("canada", citySlug);
  if (!city) notFound();

  return (
    <LocationSeoPageTemplate
      kicker={
        city.countrySlug === "canada" && (city.slug === "montreal" || city.slug === "toronto")
          ? `${city.name} listing photos`
          : `${city.countryName} city hub`
      }
      title={city.title}
      description={city.heroDescription}
      breadcrumbItems={[
        { label: "Home", href: "/" },
        { label: city.countryName, href: COUNTRY_PAGE?.href ?? "/canada" },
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
