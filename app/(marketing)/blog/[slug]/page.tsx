import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { EmailCaptureBanner } from "@/components/email-capture-banner";
import { MarketingSeoPageTemplate } from "@/components/marketing-seo/page-template";
import { getDefaultMarketingSteps } from "@/lib/seo/marketing-pages";
import {
  BLOG_PAGES_LAST_UPDATED,
  getBlogPageBySlug,
  getBlogSlugs,
} from "@/lib/seo/blog-pages";

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://shoturo.com";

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

  return {
    title: page.metaTitle,
    description: page.metaDescription,
    alternates: {
      canonical: `${BASE_URL}${page.path}`,
    },
    openGraph: {
      title: page.metaTitle,
      description: page.metaDescription,
      url: `${BASE_URL}${page.path}`,
      type: "article",
    },
    twitter: {
      card: "summary_large_image",
      title: page.metaTitle,
      description: page.metaDescription,
    },
  };
}

export default async function BlogDetailPage({ params }: Props) {
  const { slug } = await params;
  const page = getBlogPageBySlug(slug);
  if (!page) notFound();
  const showTuroChecklistCapture = slug === "turo-listing-photo-checklist-for-hosts";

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
      socialProofTitle="What car sellers say"
      lastUpdated={page.lastUpdated ?? BLOG_PAGES_LAST_UPDATED}
      currentPath={page.path}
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
