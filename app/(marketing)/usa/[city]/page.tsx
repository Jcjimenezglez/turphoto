import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { UsaSeoPageTemplate } from "@/components/usa-pseo/page-template";
import {
  getUsaCityHref,
  getUsaCityInternalLinks,
  getUsaCityPage,
  getUsaCityPages,
  getUsaHelpfulLinks,
  getUsaLocationExamples,
  getUsaPageFaqs,
  USA_COUNTRY,
  USA_LOCATION_PAGE_COUNT,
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
        { label: USA_COUNTRY.name },
        { label: city.name },
      ]}
      overviewTitle={`Start with ${city.name}, then expand across the USA`}
      overviewBody={[
        city.summary,
        `This hub groups Miami backgrounds by location so Turo hosts, private sellers, and dealerships can choose a style that matches the car instead of settling for a generic driveway look.`,
        `Today the inventory is Miami-first. As Shoturo adds more cities and eventually full state coverage, the same USA route model will continue to expand without changing the landing structure.`,
      ]}
      highlightItems={[
        `${USA_LOCATION_PAGE_COUNT} Miami location pages ready from the current dataset`,
        "Ocean, bridge, urban, marina, and nature background coverage",
        "Turo, private-sale, and dealership-intent copy on the same framework",
        "Internal linking path from city hub to location pages, lighting guides, and pricing",
      ]}
      examplesKicker="Miami examples"
      examplesTitle={`Browse the strongest ${city.name} location pages first`}
      examples={getUsaLocationExamples(city.slug)}
      internalLinksTitle={`Explore more ${city.name} location pages`}
      internalLinks={getUsaCityInternalLinks(city)}
      resourceLinks={getUsaHelpfulLinks({ type: "city", city })}
      faqItems={[
        {
          question: `How many location pages does Shoturo currently have for ${city.name}?`,
          answer: `The current USA-first rollout starts with ${city.name} and supports ${USA_LOCATION_PAGE_COUNT} Miami location pages generated from Shoturo's structured location dataset.`,
        },
        ...getUsaPageFaqs({ type: "city", city }),
      ]}
    />
  );
}
