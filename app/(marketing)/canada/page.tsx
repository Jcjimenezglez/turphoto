import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LocationSeoPageTemplate } from "@/components/location-seo/page-template";
import { buildPageMetadata } from "@/lib/seo/page-metadata";
import {
  LOCATION_SEO_LAST_UPDATED,
  getLocationSeoCountryPage,
} from "@/lib/seo/location-pages";

const PAGE = getLocationSeoCountryPage("canada");

export const metadata: Metadata = PAGE
  ? buildPageMetadata({
      title: PAGE.metaTitle,
      description: PAGE.metaDescription,
      path: PAGE.href,
      ogImage: PAGE.ogImage,
      indexable: PAGE.indexable,
    })
  : {
      title: "Canada Car Photo Locations | Shoturo",
      description: "Browse Shoturo's Canada city hubs and location coverage.",
    };

export default function CanadaCountryPage() {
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
