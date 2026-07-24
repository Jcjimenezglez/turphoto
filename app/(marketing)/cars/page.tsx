import type { Metadata } from "next";
import { MARKETING_SHELL } from "@/lib/marketing-section";
import Link from "next/link";
import { MarketingCtaLink } from "@/components/marketing-cta-link";
import { MarketingInteriorHero } from "@/components/marketing-interior-hero";
import { HUB_HERO_COPY } from "@/lib/seo/problem-hero-copy";
import { getVehicleHubGroups } from "@/lib/seo/vehicle-pages";

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://shoturo.com";

export const metadata: Metadata = {
  title: "Car model listing photo guides | Shoturo",
  description:
    "Browse make and model specific guides to improve listing photos with cleaner backgrounds and better lighting.",
  alternates: {
    canonical: `${BASE_URL}/cars`,
  },
};

export default function VehicleHubPage() {
  const groups = getVehicleHubGroups();

  return (
    <div className={`${MARKETING_SHELL} pt-24 pb-12 md:pt-28 md:pb-20`}>
      <MarketingInteriorHero
        variant="inline"
        title={HUB_HERO_COPY.cars.title}
        description={HUB_HERO_COPY.cars.description}
        actions={<MarketingCtaLink emphasis="home" />}
      />

      <div className="mt-12 grid gap-6 md:grid-cols-2">
        {groups.map((group) => (
          <section key={group.makeSlug} className="rounded-xl border border-black/[0.08] bg-card p-6">
            <h2 className="text-xl font-semibold text-foreground">{group.makeName}</h2>
            <ul className="mt-4 grid gap-2">
              {group.modelSlugs.map((modelSlug) => (
                <li key={modelSlug}>
                  <Link
                    href={`/cars/${group.makeSlug}/${modelSlug}`}
                    className="text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
                  >
                    {modelSlug.replace(/-/g, " ")}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
