import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { UsaSeoPageTemplate } from "@/components/usa-pseo/page-template";
import {
  getUsaCountryHref,
  getUsaHelpfulLinks,
  getUsaLightingExamples,
  getUsaLightingHref,
  getUsaLightingInternalLinks,
  getUsaLightingPage,
  getUsaLightingPages,
  getUsaPageFaqs,
  getUsaStructuredData,
  USA_COUNTRY,
} from "@/lib/seo/usa-pseo";

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://shoturo.com";

type Props = {
  params: Promise<{ lighting: string }>;
};

export async function generateStaticParams() {
  return getUsaLightingPages().map((lighting) => ({ lighting: lighting.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lighting: lightingSlug } = await params;
  const lighting = getUsaLightingPage(lightingSlug);
  if (!lighting) return {};

  const canonical = `${BASE_URL}${getUsaLightingHref(lighting)}`;
  const title = `${lighting.name} for Car Photos in the USA | Shoturo`;

  return {
    title,
    description: lighting.summary,
    alternates: {
      canonical,
    },
    openGraph: {
      title,
      description: lighting.heroDescription,
      url: canonical,
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description: lighting.heroDescription,
    },
  };
}

export default async function UsaLightingPage({ params }: Props) {
  const { lighting: lightingSlug } = await params;
  const lighting = getUsaLightingPage(lightingSlug);
  if (!lighting) notFound();

  return (
    <UsaSeoPageTemplate
      kicker={`${USA_COUNTRY.name} lighting guide`}
      title={`${lighting.name} for professional car photos`}
      description={lighting.heroDescription}
      breadcrumbItems={[
        { label: "Home", href: "/" },
        { label: USA_COUNTRY.name, href: getUsaCountryHref() },
        { label: "Lighting", href: "/usa/turo-photo-lighting" },
        { label: lighting.name },
      ]}
      overviewTitle={`When ${lighting.name.toLowerCase()} is the right choice`}
      overviewBody={[
        lighting.summary,
        `This page explains where ${lighting.name.toLowerCase()} fits inside Shoturo's USA-first SEO system and which Miami location pages pair well with it for Turo hosts, private sellers, and dealerships.`,
        `Because lighting pages are reusable across every future USA city, this cluster scales cleanly even as Shoturo adds more states and more local backgrounds.`,
      ]}
      highlightItems={lighting.bestFor}
      examplesKicker="Lighting pairings"
      examplesTitle={`Miami locations that pair well with ${lighting.name.toLowerCase()}`}
      examples={getUsaLightingExamples(lighting)}
      internalLinksTitle={`Explore related ${lighting.name.toLowerCase()} pages`}
      internalLinks={getUsaLightingInternalLinks(lighting)}
      resourceLinksTitle="Official lighting references"
      resourceLinks={getUsaHelpfulLinks({ type: "lighting", lighting })}
      faqItems={getUsaPageFaqs({ type: "lighting", lighting })}
      structuredData={getUsaStructuredData({ type: "lighting", lighting })}
    />
  );
}
