import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { UsaSeoPageTemplate } from "@/components/usa-pseo/page-template";
import {
  getUsaCountryHref,
  getUsaCityHref,
  getUsaCityInternalLinks,
  getUsaCityPage,
  getUsaCityPages,
  getUsaHelpfulLinks,
  getUsaLocationExamples,
  getUsaPageFaqs,
  getUsaStructuredData,
  USA_COUNTRY,
  USA_NEIGHBORHOOD_PAGE_COUNT,
  USA_LOCATION_PAGE_COUNT,
  USA_SPOT_PAGE_COUNT,
} from "@/lib/seo/usa-pseo";

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://shoturo.com";

type Props = {
  params: Promise<{ city: string }>;
};

export async function generateStaticParams() {
  return getUsaCityPages().map((city) => ({ city: city.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { city: citySlug } = await params;
  const city = getUsaCityPage(citySlug);
  if (!city) return {};

  const canonical = `${BASE_URL}${getUsaCityHref(city)}`;

  return {
    title: `${city.name} Car Photo Locations in the USA | Shoturo`,
    description: city.summary,
    alternates: {
      canonical,
    },
    openGraph: {
      title: `${city.name} Car Photo Locations in the USA | Shoturo`,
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
  const city = getUsaCityPage(citySlug);
  if (!city) notFound();

  return (
    <UsaSeoPageTemplate
      kicker={`${USA_COUNTRY.name} city hub`}
      title={`Professional car photos in ${city.name}, ${city.stateName}`}
      description={city.heroDescription}
      breadcrumbItems={[
        { label: "Home", href: "/" },
        { label: USA_COUNTRY.name, href: getUsaCountryHref() },
        { label: city.name },
      ]}
      overviewTitle={`Start with ${city.name}, then browse neighborhood hubs and iconic spots`}
      overviewBody={[
        city.summary,
        `This hub now groups Miami backgrounds by neighborhood first, then by iconic spots inside each area, so Turo hosts, private sellers, and dealerships can choose a backdrop with more intent than a generic driveway replacement.`,
        `Today the rollout is Miami-first. As Shoturo adds more cities and eventually more state coverage, the same country > city > neighborhood > spot model can expand without changing the landing structure.`,
      ]}
      highlightItems={[
        `${USA_NEIGHBORHOOD_PAGE_COUNT} Miami neighborhood hubs and ${USA_SPOT_PAGE_COUNT} iconic spot pages`,
        `${USA_LOCATION_PAGE_COUNT} total Miami location pages in the live pSEO cluster`,
        "Ocean, bridge, urban, marina, and nature coverage across neighborhoods and landmarks",
        "Internal linking path from city hub to neighborhood hubs, spot pages, lighting guides, and pricing",
      ]}
      examplesKicker="Miami examples"
      examplesTitle={`Browse the strongest ${city.name} neighborhood pages first`}
      examples={getUsaLocationExamples(city.slug)}
      internalLinksTitle={`Explore more ${city.name} neighborhood pages`}
      internalLinks={getUsaCityInternalLinks(city)}
      resourceLinksTitle="Official Miami references"
      resourceLinks={getUsaHelpfulLinks({ type: "city", city })}
      faqItems={getUsaPageFaqs({ type: "city", city })}
      structuredData={getUsaStructuredData({ type: "city", city })}
    />
  );
}
