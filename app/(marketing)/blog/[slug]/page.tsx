import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { EmailCaptureBanner } from "@/components/email-capture-banner";
import { MarketingSeoPageTemplate } from "@/components/marketing-seo/page-template";
import { TuroPhotoGuideSections } from "@/components/marketing-seo/turo-photo-guide-sections";
import { buildPageMetadata } from "@/lib/seo/page-metadata";
import { getBlogArticleSections } from "@/lib/seo/blog-article-sections";
import { getDefaultMarketingSteps } from "@/lib/seo/marketing-pages";
import {
  BLOG_PAGES_LAST_UPDATED,
  getBlogPageBySlug,
  getBlogSlugs,
} from "@/lib/seo/blog-pages";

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
    <MarketingSeoPageTemplate
      kicker={page.kicker}
      title={page.title}
      description={page.description}
      breadcrumbItems={[
        { label: "Home", href: "/" },
        { label: "Blog", href: "/blog" },
        { label: page.title },
      ]}
      overviewTitle={page.overviewTitle}
      overviewBody={page.overviewBody}
      highlightItems={page.highlightItems}
      examplesKicker={page.examplesKicker}
      examplesTitle={page.examplesTitle}
      examples={page.examples}
      internalLinksTitle={page.internalLinksTitle}
      internalLinks={page.internalLinks}
      resourceLinksTitle={page.resourceLinksTitle}
      resourceLinks={page.resourceLinks}
      factsTitle={page.factsTitle}
      facts={page.facts}
      faqItems={page.faqItems}
      structuredData={page.structuredData}
      stepItems={page.stepItems ?? getDefaultMarketingSteps()}
      stepsTitle={page.stepsTitle}
      stepsDescription={page.stepsDescription}
      socialProofTitle={page.socialProofTitle}
      socialProofLabel={page.socialProofLabel}
      lastUpdated={page.lastUpdated ?? BLOG_PAGES_LAST_UPDATED}
      currentPath={page.path}
      layoutVariant="article-first"
      articleSections={getBlogArticleSections(slug)}
      articleInsert={showTuroPillarSections ? <TuroPhotoGuideSections /> : undefined}
    >
      {showTuroChecklistCapture ? (
        <section className="w-full border-y border-border bg-muted/30 py-16 md:py-20">
          <div className="container mx-auto max-w-2xl px-4 md:px-8">
            <EmailCaptureBanner />
          </div>
        </section>
      ) : null}
    </MarketingSeoPageTemplate>
  );
}
