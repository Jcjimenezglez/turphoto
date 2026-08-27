import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { HostProfileProof } from "@/components/marketing-seo/host-profile-proof";
import {
  LEAN_CONTENT_PAGE_OPTIONS,
  SolutionMarketingPage,
} from "@/components/marketing-seo/solution-marketing-page";
import {
  getCustomerStoryPageBySlug,
  getCustomerStorySlugs,
} from "@/lib/seo/customer-stories-pages";
import { buildPageMetadata } from "@/lib/seo/page-metadata";

type Props = {
  params: Promise<{ slug: string }>;
};

export async function generateStaticParams() {
  return getCustomerStorySlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const page = getCustomerStoryPageBySlug(slug);
  if (!page) return {};

  return buildPageMetadata({
    title: page.metaTitle,
    description: page.metaDescription,
    path: page.path,
    ogImage: page.ogImage,
    indexable: page.indexable,
  });
}

export default async function CustomerStoryPage({ params }: Props) {
  const { slug } = await params;
  const page = getCustomerStoryPageBySlug(slug);
  if (!page) notFound();

  return (
    <SolutionMarketingPage
      page={page}
      breadcrumbParent={{ label: "Customer stories", href: "/customer-stories" }}
      options={{
        ...LEAN_CONTENT_PAGE_OPTIONS,
        showStoryCards: false,
        showPainPoints: false,
        showBenefitRows: false,
        showExamples: false,
        showStatsBand: false,
      }}
      afterHero={
        page.hostProfile && page.hostName ? (
          <HostProfileProof
            hostProfile={page.hostProfile}
            hostName={page.hostName}
            turoUrl={page.turoUrl}
          />
        ) : page.turoUrl && page.hostName ? (
          <HostProfileProof
            hostProfile={{}}
            hostName={page.hostName}
            turoUrl={page.turoUrl}
          />
        ) : null
      }
    />
  );
}
