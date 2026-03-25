import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ComparePageTemplate } from "@/components/compare-page-template";
import {
  getComparePageBySlug,
  getCompareSlugs,
} from "@/lib/seo/compare-pages";

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://shoturo.com";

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
  return {
    title: page.metaTitle,
    description: page.metaDescription,
    alternates: {
      canonical: `${BASE_URL}/compare/${slug}`,
    },
    openGraph: {
      title: page.metaTitle,
      description: page.metaDescription,
      url: `${BASE_URL}/compare/${slug}`,
      type: "article",
    },
    twitter: {
      card: "summary_large_image",
      title: page.metaTitle,
      description: page.metaDescription,
    },
  };
}

export default async function CompareDetailPage({ params }: Props) {
  const { slug } = await params;
  const page = getComparePageBySlug(slug);
  if (!page) notFound();
  return <ComparePageTemplate page={page} />;
}
