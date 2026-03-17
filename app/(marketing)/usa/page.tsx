import type { Metadata } from "next";
import { UsaSeoPageTemplate } from "@/components/usa-pseo/page-template";
import {
  getUsaCountryHref,
  getUsaCountryInternalLinks,
  getUsaCountryPage,
  getUsaHelpfulLinks,
  getUsaLocationExamples,
  getUsaPageFaqs,
  getUsaStructuredData,
  USA_COUNTRY,
} from "@/lib/seo/usa-pseo";

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://shoturo.com";
const PAGE = getUsaCountryPage();

export const metadata: Metadata = {
  title: "USA Car Photo Locations | Shoturo",
  description: PAGE.summary,
  alternates: {
    canonical: `${BASE_URL}${getUsaCountryHref()}`,
  },
  openGraph: {
    title: "USA Car Photo Locations | Shoturo",
    description: PAGE.heroDescription,
    url: `${BASE_URL}${getUsaCountryHref()}`,
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "USA Car Photo Locations | Shoturo",
    description: PAGE.heroDescription,
  },
};

export default function UsaCountryPage() {
  return (
    <UsaSeoPageTemplate
      kicker={`${USA_COUNTRY.name} country hub`}
      title="USA car photo locations"
      description={PAGE.heroDescription}
      breadcrumbItems={[
        { label: "Home", href: "/" },
        { label: USA_COUNTRY.name },
      ]}
      overviewTitle="A geographic pSEO system for car photo backgrounds"
      overviewBody={[
        PAGE.summary,
        "The USA hub now sits above city, neighborhood, and iconic spot pages so each location cluster can grow without staying trapped in a flat list of slugs.",
        "Miami is the first full rollout, but the structure is designed so more cities can be added later without rebuilding routes, metadata, or internal links.",
      ]}
      highlightItems={[
        "USA hub to city hub to neighborhood hub to iconic spot route hierarchy",
        "Miami-first rollout with room for more cities later",
        "Outbound references and internal links at each geographic level",
      ]}
      examplesKicker="USA rollout"
      examplesTitle="Start with Miami's strongest neighborhood pages"
      examples={getUsaLocationExamples("miami")}
      internalLinksTitle="Explore the live USA cluster"
      internalLinks={getUsaCountryInternalLinks(PAGE)}
      resourceLinksTitle="Official USA references"
      resourceLinks={getUsaHelpfulLinks({ type: "country", country: PAGE })}
      faqItems={getUsaPageFaqs({ type: "country", country: PAGE })}
      structuredData={getUsaStructuredData({ type: "country", country: PAGE })}
    />
  );
}
