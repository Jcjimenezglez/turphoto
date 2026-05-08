import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LocationSeoPageTemplate } from "@/components/location-seo/page-template";
import {
  LOCATION_SEO_LAST_UPDATED,
  getLocationSeoCountryPage,
} from "@/lib/seo/location-pages";

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://shoturo.com";
const PAGE = getLocationSeoCountryPage("usa");

export const metadata: Metadata = {
  title: PAGE?.metaTitle ?? "USA Car Photo Locations | Shoturo",
  description: PAGE?.metaDescription ?? "Browse Shoturo's USA city hubs and location coverage.",
  alternates: {
    canonical: `${BASE_URL}${PAGE?.href ?? "/usa"}`,
  },
  openGraph: {
    title: PAGE?.metaTitle ?? "USA Car Photo Locations | Shoturo",
    description: PAGE?.heroDescription ?? "Explore Shoturo's USA city hubs and location coverage.",
    url: `${BASE_URL}${PAGE?.href ?? "/usa"}`,
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: PAGE?.metaTitle ?? "USA Car Photo Locations | Shoturo",
    description: PAGE?.heroDescription ?? "Explore Shoturo's USA city hubs and location coverage.",
  },
};

export default function UsaCountryPage() {
  if (!PAGE) notFound();

  return (
    <LocationSeoPageTemplate
      kicker={`${PAGE.name} country hub`}
      title={PAGE.title}
      description={PAGE.heroDescription}
      breadcrumbItems={[
        { label: "Home", href: "/" },
        { label: PAGE.name },
      ]}
      overviewTitle={PAGE.overviewTitle}
      overviewBody={PAGE.overviewBody}
      highlightItems={PAGE.highlightItems}
      examplesKicker={PAGE.examplesKicker}
      examplesTitle={PAGE.examplesTitle}
      examples={PAGE.examples}
      internalLinksTitle={PAGE.internalLinksTitle}
      internalLinks={PAGE.internalLinks}
      resourceLinksTitle={PAGE.resourceLinksTitle}
      resourceLinks={PAGE.resourceLinks}
      factsTitle={PAGE.factsTitle}
      facts={PAGE.facts}
      faqItems={PAGE.faqItems}
      structuredData={PAGE.structuredData}
      lastUpdated={PAGE.lastUpdated ?? LOCATION_SEO_LAST_UPDATED}
      currentPath={PAGE.href}
    />
  );
}
