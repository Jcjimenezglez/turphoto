import type { Metadata } from "next";
import { UsaSeoPageTemplate } from "@/components/usa-pseo/page-template";
import {
  getUsaCountryHref,
  getUsaEvergreenInternalLinks,
  getUsaEvergreenPage,
  getUsaHelpfulLinks,
  getUsaLightingExamples,
  getUsaLightingPage,
  getUsaPageFaqs,
  getUsaStructuredData,
  USA_COUNTRY,
} from "@/lib/seo/usa-pseo";

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://shoturo.com";
const PAGE = getUsaEvergreenPage("turo-photo-lighting")!;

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

export default function UsaTuroPhotoLightingPage() {
  const day = getUsaLightingPage("day")!;
  const sunset = getUsaLightingPage("sunset")!;
  const cloudy = getUsaLightingPage("cloudy")!;

  return (
    <UsaSeoPageTemplate
      kicker={`${USA_COUNTRY.name} lighting cluster`}
      title={PAGE.title}
      description={PAGE.heroDescription}
      breadcrumbItems={[
        { label: "Home", href: "/" },
        { label: USA_COUNTRY.name, href: getUsaCountryHref() },
        { label: "Turo photo lighting" },
      ]}
      overviewTitle="Lighting is one of the fastest ways to change how trustworthy a listing feels"
      overviewBody={[
        PAGE.summary,
        "This guide explains how Shoturo's lighting pages fit together so hosts can choose a more realistic or more premium look before they spend credits.",
        "The cluster is designed for USA-first growth: one lighting guide can support Miami now and future cities later without duplicating the logic.",
      ]}
      highlightItems={[
        "Day lighting for clean, readable listing photos",
        "Sunset lighting for hero shots and stronger click appeal",
        "Cloudy lighting for controlled reflections and darker paints",
        "Indoor/studio and sunrise support for edge cases and premium looks",
      ]}
      examplesKicker="Lighting examples"
      examplesTitle="Start with these three core USA lighting pages"
      examples={[
        ...getUsaLightingExamples(day).slice(0, 1),
        ...getUsaLightingExamples(sunset).slice(0, 1),
        ...getUsaLightingExamples(cloudy).slice(0, 1),
      ]}
      internalLinksTitle="Explore the full USA lighting cluster"
      internalLinks={getUsaEvergreenInternalLinks(PAGE)}
      resourceLinksTitle="Official lighting references"
      resourceLinks={getUsaHelpfulLinks({ type: "evergreen", page: PAGE })}
      faqItems={getUsaPageFaqs({ type: "evergreen", page: PAGE })}
      structuredData={getUsaStructuredData({ type: "evergreen", page: PAGE })}
    />
  );
}
