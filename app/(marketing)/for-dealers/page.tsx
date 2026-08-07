import type { Metadata } from "next";
import { SolutionMarketingPage } from "@/components/marketing-seo/solution-marketing-page";
import { buildPageMetadata } from "@/lib/seo/page-metadata";
import { FOR_DEALERS_PAGE } from "@/lib/seo/pillar-pages";

export const metadata: Metadata = buildPageMetadata({
  title: FOR_DEALERS_PAGE.metaTitle,
  description: FOR_DEALERS_PAGE.metaDescription,
  path: FOR_DEALERS_PAGE.path,
  ogImage: FOR_DEALERS_PAGE.ogImage,
});

export default function ForDealersPage() {
  return (
    <SolutionMarketingPage
      page={FOR_DEALERS_PAGE}
      breadcrumbParent={{ label: "Dealers", href: "/for-dealers" }}
      options={{ showRelatedSolutions: false, appPreset: "dealer" }}
    />
  );
}
