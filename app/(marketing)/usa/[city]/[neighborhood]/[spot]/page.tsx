import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { UsaSeoPageTemplate } from "@/components/usa-pseo/page-template";
import {
  getUsaCountryHref,
  getUsaHelpfulLinks,
  getUsaLocationPageExamples,
  getUsaPageFaqs,
  getUsaSpotHref,
  getUsaSpotInternalLinks,
  getUsaSpotPage,
  getUsaSpotPages,
  getUsaStructuredData,
  USA_COUNTRY,
} from "@/lib/seo/usa-pseo";

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://shoturo.com";

type Props = {
  params: Promise<{ city: string; neighborhood: string; spot: string }>;
};

export async function generateStaticParams() {
  return getUsaSpotPages().map((page) => ({
    city: page.citySlug,
    neighborhood: page.neighborhoodSlug,
    spot: page.slug,
  }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { city: citySlug, neighborhood: neighborhoodSlug, spot: spotSlug } = await params;
  const spot = getUsaSpotPage(citySlug, neighborhoodSlug, spotSlug);
  if (!spot) return {};

  const canonical = `${BASE_URL}${getUsaSpotHref(spot)}`;
  const title = `${spot.name} Car Photos in ${spot.cityName}, USA | Shoturo`;

  return {
    title,
    description: spot.summary,
    alternates: { canonical },
    openGraph: {
      title,
      description: spot.heroDescription,
      url: canonical,
      type: "website",
      images: spot.afterImage ? [{ url: spot.afterImage }] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description: spot.heroDescription,
    },
  };
}

export default async function UsaSpotPage({ params }: Props) {
  const { city: citySlug, neighborhood: neighborhoodSlug, spot: spotSlug } = await params;
  const spot = getUsaSpotPage(citySlug, neighborhoodSlug, spotSlug);
  if (!spot) notFound();

  return (
    <UsaSeoPageTemplate
      kicker={`${USA_COUNTRY.name} iconic spot page`}
      title={`${spot.name} car photos in ${spot.cityName}, ${spot.stateName}`}
      description={spot.heroDescription}
      breadcrumbItems={[
        { label: "Home", href: "/" },
        { label: USA_COUNTRY.name, href: getUsaCountryHref() },
        { label: spot.cityName, href: `/usa/${spot.citySlug}` },
        { label: spot.neighborhoodName, href: `/usa/${spot.citySlug}/${spot.neighborhoodSlug}` },
        { label: spot.name },
      ]}
      overviewTitle={`Why ${spot.name} works for professional car photos`}
      overviewBody={[
        spot.summary,
        spot.whyItWorks,
        `Shoturo uses this page to explain when ${spot.name} is a better fit than the broader ${spot.neighborhoodName} hub, so users can choose a more specific landmark look with more confidence.`,
      ]}
      highlightItems={[
        ...spot.bestFor,
        `Recommended lighting: ${spot.recommendedLightingSlugs.join(", ")}`,
      ]}
      examplesKicker="Spot proof"
      examplesTitle={`See how ${spot.name} can change the final listing image`}
      examples={getUsaLocationPageExamples(spot)}
      internalLinksTitle={`More ${spot.cityName} pages related to ${spot.name}`}
      internalLinks={getUsaSpotInternalLinks(spot)}
      resourceLinksTitle="Official spot references"
      resourceLinks={getUsaHelpfulLinks({ type: "spot", spot })}
      faqItems={getUsaPageFaqs({ type: "spot", spot })}
      structuredData={getUsaStructuredData({ type: "spot", spot })}
    />
  );
}
