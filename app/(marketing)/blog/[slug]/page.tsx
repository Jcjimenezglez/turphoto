import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { EmailCaptureBanner } from "@/components/email-capture-banner";
import { ArticleMarketingPage } from "@/components/marketing-seo/article-marketing-page";
import { TuroPhotoGuideSections } from "@/components/marketing-seo/turo-photo-guide-sections";
import { buildPageMetadata } from "@/lib/seo/page-metadata";
import { getBlogArticleSections } from "@/lib/seo/blog-article-sections";
import { getBlogPageBySlug, getBlogSlugs } from "@/lib/seo/blog-pages";
import { MARKETING_SHELL_NARROW } from "@/lib/marketing-section";

type Props = {
  params: Promise<{ slug: string }>;
};

export async function generateStaticParams() {
  return getBlogSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const page = getBlogPageBySlug(slug);
  if (!page) return {};

  return buildPageMetadata({
    title: page.metaTitle,
    description: page.metaDescription,
    path: page.path,
    ogImage: page.ogImage,
    indexable: page.indexable,
    type: "article",
  });
}

export default async function BlogDetailPage({ params }: Props) {
  const { slug } = await params;
  const page = getBlogPageBySlug(slug);
  if (!page) notFound();
  const showTuroChecklistCapture = slug === "turo-listing-photo-checklist-for-hosts";
  const showTuroPillarSections = slug === "turo-listing-photos-complete-guide-2026";

  return (
    <ArticleMarketingPage
      page={page}
      breadcrumbParent={{ label: "Blog", href: "/blog" }}
      articleSections={getBlogArticleSections(slug)}
      articleInsert={showTuroPillarSections ? <TuroPhotoGuideSections /> : undefined}
    >
      {showTuroChecklistCapture ? (
        <section className="w-full bg-[#F6F5F2] py-16 md:py-20">
          <div className={MARKETING_SHELL_NARROW}>
            <EmailCaptureBanner />
          </div>
        </section>
      ) : null}
    </ArticleMarketingPage>
  );
}
