import type { Metadata } from "next";
import { Layers } from "lucide-react";
import { HubMarketingPage } from "@/components/marketing-seo/hub-marketing-page";
import { BATCH_HUB_PAGE, getBatchPages } from "@/lib/seo/batch-pages";
import { buildPageMetadata } from "@/lib/seo/page-metadata";

export const metadata: Metadata = buildPageMetadata({
  title: BATCH_HUB_PAGE.metaTitle,
  description: BATCH_HUB_PAGE.metaDescription,
  path: BATCH_HUB_PAGE.path,
  ogImage: BATCH_HUB_PAGE.ogImage,
  indexable: BATCH_HUB_PAGE.indexable,
});

export default function BatchHubPage() {
  const pages = getBatchPages().filter((page) => page.slug !== "batch");

  return (
    <HubMarketingPage
      kicker="Batch editing"
      title={BATCH_HUB_PAGE.title}
      description={BATCH_HUB_PAGE.description}
      items={pages.map((page) => ({
        href: page.path,
        title: page.title,
        description: page.description,
        icon: <Layers className="size-4" aria-hidden />,
      }))}
    />
  );
}
