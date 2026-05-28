import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ComparePageTemplate } from "@/components/compare-page-template";
import { buildPageMetadata } from "@/lib/seo/page-metadata";
import {
  getComparePageBySlug,
  getCompareSlugs,
} from "@/lib/seo/compare-pages";

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  return getCompareSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const page = getComparePageBySlug(slug);
  if (!page) {
    return { title: "Compare | Shoturo" };
  }
  return buildPageMetadata({
    title: page.metaTitle,
    description: page.metaDescription,
    path: `/compare/${slug}`,
    ogImage: page.heroImage,
    type: "article",
  });
}

export default async function CompareDetailPage({ params }: Props) {
  const { slug } = await params;
  const page = getComparePageBySlug(slug);
  if (!page) notFound();
  return <ComparePageTemplate page={page} />;
}
