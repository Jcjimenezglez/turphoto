import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SolutionMarketingPage } from "@/components/marketing-seo/solution-marketing-page";
import { buildPageMetadata } from "@/lib/seo/page-metadata";
import {
  getUseCasePageBySlug,
  getUseCaseSlugs,
} from "@/lib/seo/marketing-pages";

type Props = {
  params: Promise<{ slug: string }>;
};

export async function generateStaticParams() {
  return getUseCaseSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const page = getUseCasePageBySlug(slug);
  if (!page) return {};

  return buildPageMetadata({
    title: page.metaTitle,
    description: page.metaDescription,
    path: page.path,
    ogImage: page.ogImage,
    indexable: page.indexable,
  });
}

export default async function UseCasePage({ params }: Props) {
  const { slug } = await params;
  const page = getUseCasePageBySlug(slug);
  if (!page) notFound();

  return (
    <SolutionMarketingPage
      page={page}
      breadcrumbParent={{ label: "Use cases", href: "/use-cases" }}
    />
  );
}
