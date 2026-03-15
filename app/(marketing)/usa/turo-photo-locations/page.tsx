import type { Metadata } from "next";
import { UsaSeoPageTemplate } from "@/components/usa-pseo/page-template";
import {
  getFeaturedUsaLocations,
  getUsaEvergreenInternalLinks,
  getUsaEvergreenPage,
  getUsaHelpfulLinks,
  getUsaLocationHref,
  getUsaPageFaqs,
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
        { label: USA_COUNTRY.name },
        { label: "Turo photo locations" },
      ]}
      overviewTitle="Use the right background, not just any pretty background"
      overviewBody={[
        PAGE.summary,
        "This guide organizes Shoturo's Miami-first location pages by intent so users can choose a setting that fits the car, the shot angle, and the listing style.",
        "As Shoturo adds more USA cities, the same location model will keep scaling from city hubs to state coverage without changing the landing-page structure.",
      ]}
      highlightItems={[
        "Ocean, bridge, urban, marina, and nature location styles",
        "Location pages designed for Turo hosts, private sales, and dealerships",
        "Direct internal links into Miami and lighting clusters",
        "Trust anchored by real testimonials and official Turo guidance",
      ]}
      examplesKicker="Featured USA locations"
      examplesTitle="Start with Shoturo's strongest Miami location pages"
      examples={featuredMiamiLocations.map((location) => ({
        title: location.name,
        description: location.summary,
        href: getUsaLocationHref(location),
        beforeImage: location.beforeImage,
        afterImage: location.afterImage,
      }))}
      internalLinksTitle="More USA location pages"
      internalLinks={getUsaEvergreenInternalLinks(PAGE)}
      resourceLinks={getUsaHelpfulLinks({ type: "evergreen", page: PAGE })}
      faqItems={getUsaPageFaqs({ type: "evergreen", page: PAGE })}
    />
  );
}
