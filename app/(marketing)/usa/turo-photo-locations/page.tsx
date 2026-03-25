import type { Metadata } from "next";
import { UsaSeoPageTemplate } from "@/components/usa-pseo/page-template";
import {
  getUsaCountryHref,
  getFeaturedUsaLocations,
  getUsaEvergreenInternalLinks,
  getUsaEvergreenPage,
  getUsaHelpfulLinks,
  getUsaLocationHref,
  getUsaPageFaqs,
  getUsaStructuredData,
  USA_COUNTRY,
} from "@/lib/seo/usa-pseo";

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://shoturo.com";
const PAGE = getUsaEvergreenPage("turo-photo-locations")!;

export const metadata: Metadata = {
  title: `${PAGE.title} | Shoturo`,
  description: PAGE.summary,
  alternates: {
    canonical: `${BASE_URL}/usa/${PAGE.slug}`,
  },
  openGraph: {
    title: `${PAGE.title} | Shoturo`,
    description: PAGE.heroDescription,
    url: `${BASE_URL}/usa/${PAGE.slug}`,
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: `${PAGE.title} | Shoturo`,
    description: PAGE.heroDescription,
  },
};

export default function UsaTuroPhotoLocationsPage() {
  const featuredMiamiLocations = getFeaturedUsaLocations("miami");

  return (
    <UsaSeoPageTemplate
      kicker={`${USA_COUNTRY.name} location cluster`}
      title={PAGE.title}
      description={PAGE.heroDescription}
      breadcrumbItems={[
        { label: "Home", href: "/" },
        { label: USA_COUNTRY.name, href: getUsaCountryHref() },
        { label: "Turo photo locations" },
      ]}
      overviewTitle="Use the right neighborhood or iconic spot, not just any pretty background"
      overviewBody={[
        PAGE.summary,
        "This guide organizes Shoturo's Miami-first location pages from neighborhood hubs down to iconic spots so users can choose a setting that fits the car, the shot angle, and the listing style.",
        "As Shoturo adds more USA cities, the same country > city > neighborhood > spot model will keep scaling without changing the landing-page structure.",
      ]}
      highlightItems={[
        "Neighborhood hubs for broader style intent and iconic spot pages for landmark intent",
        "Ocean, bridge, urban, marina, and nature coverage across the Miami rollout",
        "Direct internal links into Miami hubs, spot pages, and lighting clusters",
        "Trust anchored by official Turo guidance plus curated outbound references",
      ]}
      examplesKicker="Featured USA locations"
      examplesTitle="Start with Shoturo's strongest Miami neighborhood pages"
      examples={featuredMiamiLocations.map((location) => ({
        title: location.name,
        description: location.summary,
        href: getUsaLocationHref(location),
        beforeImage: location.beforeImage,
        afterImage: location.afterImage,
      }))}
      internalLinksTitle="More USA location pages"
      internalLinks={getUsaEvergreenInternalLinks(PAGE)}
      resourceLinksTitle="Official USA references"
      resourceLinks={getUsaHelpfulLinks({ type: "evergreen", page: PAGE })}
      faqItems={getUsaPageFaqs({ type: "evergreen", page: PAGE })}
      structuredData={getUsaStructuredData({ type: "evergreen", page: PAGE })}
    />
  );
}
