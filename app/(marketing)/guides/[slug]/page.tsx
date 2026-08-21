import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArticleMarketingPage } from "@/components/marketing-seo/article-marketing-page";
import { TuroPhotoGuideSections } from "@/components/marketing-seo/turo-photo-guide-sections";
import { buildPageMetadata } from "@/lib/seo/page-metadata";
import { getGuideArticleSections } from "@/lib/seo/guide-article-sections";
import { getGuidePageBySlug, getGuideSlugs } from "@/lib/seo/guide-pages";

type Props = {
  params: Promise<{ slug: string }>;
};

export async function generateStaticParams() {
  return getGuideSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const page = getGuidePageBySlug(slug);
  if (!page) return {};

  return buildPageMetadata({
    title: page.metaTitle,
    description: page.metaDescription,
    path: page.path,
    ogImage: page.ogImage,
    type: "article",
  });
}

export default async function GuideDetailPage({ params }: Props) {
  const { slug } = await params;
  const page = getGuidePageBySlug(slug);
  if (!page) notFound();

  const showTuroGuideSections = slug === "turo-photos";

  return (
    <ArticleMarketingPage
      page={page}
      breadcrumbParent={{ label: "Guides", href: "/guides" }}
      articleSections={getGuideArticleSections(slug)}
      articleInsert={showTuroGuideSections ? <TuroPhotoGuideSections /> : undefined}
    />
  );
}
