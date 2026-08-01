import type { Metadata } from "next";
import { MessageSquareQuote } from "lucide-react";
import { HubMarketingPage } from "@/components/marketing-seo/hub-marketing-page";
import {
  CUSTOMER_STORIES_HUB_PAGE,
  getCustomerStoryPages,
} from "@/lib/seo/customer-stories-pages";
import { buildPageMetadata } from "@/lib/seo/page-metadata";

export const metadata: Metadata = buildPageMetadata({
  title: CUSTOMER_STORIES_HUB_PAGE.metaTitle,
  description: CUSTOMER_STORIES_HUB_PAGE.metaDescription,
  path: CUSTOMER_STORIES_HUB_PAGE.path,
  ogImage: CUSTOMER_STORIES_HUB_PAGE.ogImage,
  indexable: CUSTOMER_STORIES_HUB_PAGE.indexable,
});

export default function CustomerStoriesHubPage() {
  const pages = getCustomerStoryPages().filter((page) => page.slug !== "customer-stories");

  return (
    <HubMarketingPage
      kicker="Customer stories"
      title={CUSTOMER_STORIES_HUB_PAGE.title}
      description={CUSTOMER_STORIES_HUB_PAGE.description}
      items={pages.map((page) => ({
        href: page.path,
        title: page.title,
        description: page.description,
        icon: <MessageSquareQuote className="size-4" aria-hidden />,
      }))}
    />
  );
}
