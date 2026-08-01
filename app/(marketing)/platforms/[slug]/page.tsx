import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SolutionMarketingPage } from "@/components/marketing-seo/solution-marketing-page";
import { TuroPlatformDeepDive } from "@/components/marketing-seo/turo-platform-deep-dive";
import { buildPageMetadata } from "@/lib/seo/page-metadata";
import {
  getPlatformPageBySlug,
  getPlatformSlugs,
} from "@/lib/seo/marketing-pages";

type Props = {
  params: Promise<{ slug: string }>;
};

export async function generateStaticParams() {
  return getPlatformSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const page = getPlatformPageBySlug(slug);
  if (!page) return {};

  return buildPageMetadata({
    title: page.metaTitle,
    description: page.metaDescription,
    path: page.path,
    ogImage: page.ogImage,
    indexable: page.indexable,
  });
}

export default async function PlatformPage({ params }: Props) {
  const { slug } = await params;
  const page = getPlatformPageBySlug(slug);
  if (!page) notFound();

  const isTuroPage = page.slug === "turo";

  return (
    <SolutionMarketingPage
      page={page}
      breadcrumbParent={{ label: "Platforms", href: "/platforms" }}
    >
      {isTuroPage ? <TuroPlatformDeepDive /> : null}
    </SolutionMarketingPage>
  );
}
