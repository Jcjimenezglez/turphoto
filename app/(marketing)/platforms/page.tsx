import type { Metadata } from "next";
import { Store } from "lucide-react";
import { HubMarketingPage } from "@/components/marketing-seo/hub-marketing-page";
import { HUB_HERO_COPY } from "@/lib/seo/problem-hero-copy";
import { getPlatformPages } from "@/lib/seo/marketing-pages";

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://shoturo.com";

export const metadata: Metadata = {
  title: "Car Listing Platform Photo Guides | Shoturo",
  description:
    "Platform guides for car listing photos: Turo, Facebook Marketplace, eBay, CarGurus, Autotrader, Craigslist, and more.",
  alternates: {
    canonical: `${BASE_URL}/platforms`,
  },
};

export default function PlatformsPage() {
  const pages = getPlatformPages();

  return (
    <HubMarketingPage
      kicker={HUB_HERO_COPY.platforms.kicker}
      title={HUB_HERO_COPY.platforms.title}
      description={HUB_HERO_COPY.platforms.description}
      items={pages.map((page) => ({
        href: page.path,
        title: page.title,
        description: page.description,
        icon: <Store className="size-4" aria-hidden />,
      }))}
    />
  );
}
