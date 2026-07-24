import type { Metadata } from "next";
import { MARKETING_SHELL } from "@/lib/marketing-section";
import Link from "next/link";
import { BriefcaseBusiness } from "lucide-react";
import { MarketingCtaLink } from "@/components/marketing-cta-link";
import { MarketingInteriorHero } from "@/components/marketing-interior-hero";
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
    <div className={`${MARKETING_SHELL} pt-24 pb-12 md:pt-28 md:pb-20`}>
      <MarketingInteriorHero
        variant="inline"
        kicker={HUB_HERO_COPY.useCases.kicker}
        title={HUB_HERO_COPY.useCases.title}
        description={HUB_HERO_COPY.useCases.description}
        actions={<MarketingCtaLink emphasis="home" />}
      />
      <ul className="mt-12 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {pages.map((page) => (
          <li key={page.slug}>
            <Link
              href={page.path}
              className="flex h-full flex-col rounded-2xl border border-black/[0.1] bg-background p-5 transition-colors hover:border-black/20 hover:bg-[#F6F5F2]/40"
            >
              <div className="rounded-xl bg-[#F6F5F2] p-2 text-muted-foreground w-fit">
                <BriefcaseBusiness className="h-4 w-4" />
              </div>
              <h2 className="mt-4 text-base font-medium text-foreground">{page.title}</h2>
              <p className="mt-2 flex-1 text-sm leading-relaxed text-muted-foreground">
                {page.description}
              </p>
              <span className="mt-5 inline-flex text-sm font-medium text-foreground">
                Explore →
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
