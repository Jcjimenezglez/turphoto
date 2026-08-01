import type { Metadata } from "next";
import { BriefcaseBusiness } from "lucide-react";
import { HubMarketingPage } from "@/components/marketing-seo/hub-marketing-page";
import { HUB_HERO_COPY } from "@/lib/seo/problem-hero-copy";
import { getUseCasePages } from "@/lib/seo/marketing-pages";

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://shoturo.com";

export const metadata: Metadata = {
  title: "Vehicle Listing Photo Use Cases | Shoturo",
  description:
    "Vehicle listing photo use cases for Turo hosts, private sellers, marketplaces, indie lots, flippers, dealerships, and photographers—cleaner real-car photos without a slower editing workflow.",
  alternates: {
    canonical: `${BASE_URL}/use-cases`,
  },
};

export default function UseCasesPage() {
  const pages = getUseCasePages();

  return (
    <HubMarketingPage
      kicker={HUB_HERO_COPY.useCases.kicker}
      title={HUB_HERO_COPY.useCases.title}
      description={HUB_HERO_COPY.useCases.description}
      items={pages.map((page) => ({
        href: page.path,
        title: page.title,
        description: page.description,
        icon: <BriefcaseBusiness className="size-4" aria-hidden />,
      }))}
    />
  );
}
