import type { Metadata } from "next";
import { SolutionMarketingPage } from "@/components/marketing-seo/solution-marketing-page";
import { buildPageMetadata } from "@/lib/seo/page-metadata";
import { SELL_CAR_PHOTOS_PAGE } from "@/lib/seo/pillar-pages";

export const metadata: Metadata = buildPageMetadata({
  title: SELL_CAR_PHOTOS_PAGE.metaTitle,
  description: SELL_CAR_PHOTOS_PAGE.metaDescription,
  path: SELL_CAR_PHOTOS_PAGE.path,
  ogImage: SELL_CAR_PHOTOS_PAGE.ogImage,
});

export default function SellCarPhotosPage() {
  return (
    <SolutionMarketingPage
      page={SELL_CAR_PHOTOS_PAGE}
      breadcrumbParent={{ label: "Sell online", href: "/sell-car-photos" }}
      options={{ showRelatedSolutions: false, appPreset: "sell" }}
    />
  );
}
