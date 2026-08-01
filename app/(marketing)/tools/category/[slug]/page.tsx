import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  LEAN_CONTENT_PAGE_OPTIONS,
  SolutionMarketingPage,
} from "@/components/marketing-seo/solution-marketing-page";
import { buildPageMetadata } from "@/lib/seo/page-metadata";
import {
  getToolCategoryPageBySlug,
  getToolCategorySlugs,
} from "@/lib/seo/tool-category-pages";

type Props = {
  params: Promise<{ slug: string }>;
};

export async function generateStaticParams() {
  return getToolCategorySlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const page = getToolCategoryPageBySlug(slug);
  if (!page) return {};

  return buildPageMetadata({
    title: page.metaTitle,
    description: page.metaDescription,
    path: page.path,
    ogImage: page.ogImage,
    indexable: page.indexable,
  });
}

export default async function ToolCategoryPage({ params }: Props) {
  const { slug } = await params;
  const page = getToolCategoryPageBySlug(slug);
  if (!page) notFound();

  return (
    <SolutionMarketingPage
      page={page}
      breadcrumbParent={{ label: "Tools", href: "/tools" }}
      options={LEAN_CONTENT_PAGE_OPTIONS}
    />
  );
}
