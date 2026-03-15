import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { UsaSeoPageTemplate } from "@/components/usa-pseo/page-template";
import {
  getUsaCityPage,
  getUsaHelpfulLinks,
  getUsaLocationHref,
  getUsaLocationInternalLinks,
  getUsaLocationPage,
  getUsaLocationPageExamples,
  getUsaLocationPages,
  getUsaPageFaqs,
  USA_COUNTRY,
} from "@/lib/seo/usa-pseo";

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://shoturo.com";

type Props = {
  params: Promise<{ city: string; location: string }>;
};

export async function generateStaticParams() {
  return getUsaLocationPages().map((location) => ({
    city: location.citySlug,
    location: location.slug,
  }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { city: citySlug, location: locationSlug } = await params;
  const location = getUsaLocationPage(citySlug, locationSlug);
  if (!location) return {};

  const canonical = `${BASE_URL}${getUsaLocationHref(location)}`;
  const title = `${location.name} Car Photos in ${location.cityName}, USA | Shoturo`;

  return {
    title,
    description: location.summary,
    alternates: {
      canonical,
    },
    openGraph: {
      title,
      description: location.heroDescription,
      url: canonical,
      type: "website",
      images: location.afterImage ? [{ url: location.afterImage }] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description: location.heroDescription,
    },
  };
}

export default async function UsaLocationPage({ params }: Props) {
  const { city: citySlug, location: locationSlug } = await params;
  const location = getUsaLocationPage(citySlug, locationSlug);
  const city = getUsaCityPage(citySlug);
  if (!location || !city) notFound();

  return (
    <UsaSeoPageTemplate
      kicker={`${USA_COUNTRY.name} location landing`}
      title={`${location.name} car photos in ${location.cityName}, ${location.stateName}`}
      description={location.heroDescription}
      breadcrumbItems={[
        { label: "Home", href: "/" },
        { label: USA_COUNTRY.name },
        { label: city.name, href: `/usa/${city.slug}` },
        { label: location.name },
      ]}
      overviewTitle={`Why ${location.name} works for professional car photos`}
      overviewBody={[
        location.summary,
        location.whyItWorks,
        `Shoturo uses this page to explain when ${location.name} is a better fit for Turo hero shots, private-sale photos, or dealership inventory so users can choose a location with more confidence.`,
      ]}
      highlightItems={[
        ...location.bestFor,
        `Recommended lighting: ${location.recommendedLightingSlugs.join(", ")}`,
      ]}
      examplesKicker="Location proof"
      examplesTitle={`See how ${location.name} can change the final listing image`}
      examples={getUsaLocationPageExamples(location)}
      internalLinksTitle={`More ${city.name} pages related to ${location.name}`}
      internalLinks={getUsaLocationInternalLinks(location)}
      resourceLinks={getUsaHelpfulLinks({ type: "location", location })}
      faqItems={getUsaPageFaqs({ type: "location", location })}
    />
  );
}
