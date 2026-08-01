import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ToolMarketingPage } from "@/components/marketing-seo/tool-marketing-page";
import { buildPageMetadata } from "@/lib/seo/page-metadata";
import {
  MARKETING_SEO_LAST_UPDATED,
  getToolPageBySlug,
  getToolSlugs,
} from "@/lib/seo/marketing-pages";

type Props = {
  params: Promise<{ slug: string }>;
};

export async function generateStaticParams() {
  return getToolSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const page = getToolPageBySlug(slug);
  if (!page) return {};

  return buildPageMetadata({
    title: page.metaTitle,
    description: page.metaDescription,
    path: page.path,
    ogImage: page.ogImage,
    indexable: page.indexable,
  });
}

export default async function ToolPage({ params }: Props) {
  const { slug } = await params;
  const page = getToolPageBySlug(slug);
  if (!page) notFound();

  return (
    <ToolMarketingPage
      page={{
        ...page,
        lastUpdated: page.lastUpdated ?? MARKETING_SEO_LAST_UPDATED,
      }}
    />
  );
}
