import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  LEAN_CONTENT_PAGE_OPTIONS,
  SolutionMarketingPage,
} from "@/components/marketing-seo/solution-marketing-page";
import { getBatchPageBySlug, getBatchSlugs } from "@/lib/seo/batch-pages";
import { buildPageMetadata } from "@/lib/seo/page-metadata";

type Props = {
  params: Promise<{ slug: string }>;
};

export async function generateStaticParams() {
  return getBatchSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const page = getBatchPageBySlug(slug);
  if (!page) return {};

  return buildPageMetadata({
    title: page.metaTitle,
    description: page.metaDescription,
    path: page.path,
    ogImage: page.ogImage,
    indexable: page.indexable,
  });
}

export default async function BatchWorkflowPage({ params }: Props) {
  const { slug } = await params;
  const page = getBatchPageBySlug(slug);
  if (!page) notFound();

  return (
    <SolutionMarketingPage
      page={page}
      breadcrumbParent={{ label: "Batch editing", href: "/batch" }}
      options={LEAN_CONTENT_PAGE_OPTIONS}
    />
  );
}
