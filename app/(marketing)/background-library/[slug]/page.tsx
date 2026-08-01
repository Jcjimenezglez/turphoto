import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  LEAN_CONTENT_PAGE_OPTIONS,
  SolutionMarketingPage,
} from "@/components/marketing-seo/solution-marketing-page";
import {
  getBackgroundLibraryPageBySlug,
  getBackgroundLibrarySlugs,
} from "@/lib/seo/background-library-pages";
import { buildPageMetadata } from "@/lib/seo/page-metadata";

type Props = {
  params: Promise<{ slug: string }>;
};

export async function generateStaticParams() {
  return getBackgroundLibrarySlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const page = getBackgroundLibraryPageBySlug(slug);
  if (!page) return {};

  return buildPageMetadata({
    title: page.metaTitle,
    description: page.metaDescription,
    path: page.path,
    ogImage: page.ogImage,
    indexable: page.indexable,
  });
}

export default async function BackgroundLibraryTypePage({ params }: Props) {
  const { slug } = await params;
  const page = getBackgroundLibraryPageBySlug(slug);
  if (!page) notFound();

  return (
    <SolutionMarketingPage
      page={page}
      breadcrumbParent={{ label: "Background library", href: "/background-library" }}
      options={LEAN_CONTENT_PAGE_OPTIONS}
    />
  );
}
