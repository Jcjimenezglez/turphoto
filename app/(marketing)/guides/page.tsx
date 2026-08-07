import type { Metadata } from "next";
import { BookOpen } from "lucide-react";
import { HubMarketingPage } from "@/components/marketing-seo/hub-marketing-page";
import { buildPageMetadata } from "@/lib/seo/page-metadata";
import { HUB_HERO_COPY } from "@/lib/seo/problem-hero-copy";
import { getGuidePages } from "@/lib/seo/guide-pages";
import { PAGE_PRIMARY_KEYWORDS } from "@/lib/seo/keyword-map";

const BASE_PATH = "/guides";

export const metadata: Metadata = buildPageMetadata({
  title: "Car Photography Guides | Shoturo",
  description:
    "Car photography guides for listing photos — shooting tips, selling online, and editing without Photoshop.",
  path: BASE_PATH,
});

export default function GuidesHubPage() {
  const pages = getGuidePages();

  return (
    <HubMarketingPage
      kicker={HUB_HERO_COPY.guides?.kicker ?? "Guides"}
      title={HUB_HERO_COPY.guides?.title ?? "Car photography and listing photo guides"}
      description={
        HUB_HERO_COPY.guides?.description ??
        "Educational guides for sellers, hosts, and dealers — capture better photos and know when to edit backgrounds and light."
      }
      items={pages.map((page) => ({
        href: page.path,
        title: page.title,
        description: page.description,
        meta: PAGE_PRIMARY_KEYWORDS[page.path],
        icon: <BookOpen className="size-4" aria-hidden />,
      }))}
    />
  );
}
