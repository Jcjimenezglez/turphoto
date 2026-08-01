import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SolutionMarketingPage } from "@/components/marketing-seo/solution-marketing-page";
import { buildPageMetadata } from "@/lib/seo/page-metadata";
import {
  getPricingGuidePageBySlug,
  getPricingGuideSlugs,
} from "@/lib/seo/pricing-pages";

type Props = {
  params: Promise<{ slug: string }>;
};

export async function generateStaticParams() {
  return getPricingGuideSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const page = getPricingGuidePageBySlug(slug);
  if (!page) return {};

  return buildPageMetadata({
    title: page.metaTitle,
    description: page.metaDescription,
    path: page.path,
    ogImage: page.ogImage,
    indexable: page.indexable,
  });
}

export default async function PricingGuidePage({ params }: Props) {
  const { slug } = await params;
  const page = getPricingGuidePageBySlug(slug);
  if (!page) notFound();

  return (
    <SolutionMarketingPage
      page={page}
      breadcrumbParent={{ label: "Pricing", href: "/pricing" }}
      options={{ showRelatedSolutions: false }}
    />
  );
}
