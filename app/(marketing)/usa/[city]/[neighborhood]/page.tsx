import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { UsaSeoPageTemplate } from "@/components/usa-pseo/page-template";
import {
  getUsaCountryHref,
  getUsaHelpfulLinks,
  getUsaLegacyLocationRedirect,
  getUsaLocationPageExamples,
  getUsaNeighborhoodHref,
  getUsaNeighborhoodInternalLinks,
  getUsaNeighborhoodPage,
  getUsaNeighborhoodPages,
  getUsaPageFaqs,
  getUsaStructuredData,
  USA_COUNTRY,
} from "@/lib/seo/usa-pseo";

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://shoturo.com";

type Props = {
  params: Promise<{ city: string; neighborhood: string }>;
};

export async function generateStaticParams() {
  return getUsaNeighborhoodPages().map((page) => ({
    city: page.citySlug,
    neighborhood: page.slug,
  }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { city: citySlug, neighborhood: neighborhoodSlug } = await params;
  const neighborhood = getUsaNeighborhoodPage(citySlug, neighborhoodSlug);
  if (neighborhood) {
    const canonical = `${BASE_URL}${getUsaNeighborhoodHref(neighborhood)}`;
    const title = `${neighborhood.name} Car Photos in ${neighborhood.cityName}, USA | Shoturo`;
    return {
      title,
      description: neighborhood.summary,
      alternates: { canonical },
      openGraph: {
        title,
        description: neighborhood.heroDescription,
        url: canonical,
        type: "website",
        images: neighborhood.afterImage ? [{ url: neighborhood.afterImage }] : undefined,
      },
      twitter: {
        card: "summary_large_image",
        title,
        description: neighborhood.heroDescription,
      },
    };
  }

  const redirectHref = getUsaLegacyLocationRedirect(citySlug, neighborhoodSlug);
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
  const neighborhood = getUsaNeighborhoodPage(citySlug, neighborhoodSlug);
  if (!neighborhood) {
    const redirectHref = getUsaLegacyLocationRedirect(citySlug, neighborhoodSlug);
    if (redirectHref) permanentRedirect(redirectHref);
    notFound();
  }

  return (
    <UsaSeoPageTemplate
      kicker={`${USA_COUNTRY.name} neighborhood hub`}
      title={`${neighborhood.name} car photos in ${neighborhood.cityName}, ${neighborhood.stateName}`}
      description={neighborhood.heroDescription}
      breadcrumbItems={[
        { label: "Home", href: "/" },
        { label: USA_COUNTRY.name, href: getUsaCountryHref() },
        { label: neighborhood.cityName, href: `/usa/${neighborhood.citySlug}` },
        { label: neighborhood.name },
      ]}
      overviewTitle={`Why ${neighborhood.name} works for professional car photos`}
      overviewBody={[
        neighborhood.summary,
        neighborhood.whyItWorks,
        `This page explains the overall look of ${neighborhood.name}, then links to more specific iconic spots inside the area so users can choose a backdrop with the right level of specificity.`,
      ]}
      highlightItems={[
        ...neighborhood.bestFor,
        `Recommended lighting: ${neighborhood.recommendedLightingSlugs.join(", ")}`,
      ]}
      examplesKicker="Neighborhood proof"
      examplesTitle={`See the strongest ${neighborhood.name} spot pages first`}
      examples={getUsaLocationPageExamples(neighborhood)}
      internalLinksTitle={`More ${neighborhood.cityName} pages related to ${neighborhood.name}`}
      internalLinks={getUsaNeighborhoodInternalLinks(neighborhood)}
      resourceLinksTitle="Official neighborhood references"
      resourceLinks={getUsaHelpfulLinks({ type: "neighborhood", neighborhood })}
      faqItems={getUsaPageFaqs({ type: "neighborhood", neighborhood })}
      structuredData={getUsaStructuredData({ type: "neighborhood", neighborhood })}
    />
  );
}
