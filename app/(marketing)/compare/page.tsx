import type { Metadata } from "next";
import { Swords } from "lucide-react";
import { HubMarketingPage } from "@/components/marketing-seo/hub-marketing-page";
import { getCompareHubHero } from "@/lib/seo/problem-hero-copy";
import { getAllComparePages } from "@/lib/seo/compare-pages";

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://shoturo.com";

export const metadata: Metadata = {
  title: "Compare Shoturo vs Listing Photo Tools | Shoturo",
  description:
    "Compare Shoturo with PhotoRoom, Canva, Spyne, and other tools for vehicle listing photos, Turo, and marketplace workflows.",
  alternates: {
    canonical: `${BASE_URL}/compare`,
  },
  openGraph: {
    title: "Compare Shoturo vs Listing Photo Tools | Shoturo",
    description:
      "Compare Shoturo with PhotoRoom, Canva, Spyne, and other tools for vehicle listing photos and Turo workflows.",
    url: `${BASE_URL}/compare`,
    type: "website",
  },
};

export default function CompareHubPage() {
  const pages = getAllComparePages();
  const hero = getCompareHubHero();

  return (
    <HubMarketingPage
      kicker="Compare"
      title={hero.title}
      description={hero.description}
      items={pages.map((page) => ({
        href: `/compare/${page.slug}`,
        title: `Shoturo vs ${page.competitorName}`,
        description: page.metaDescription,
        icon: <Swords className="size-4" aria-hidden />,
      }))}
    />
  );
}
