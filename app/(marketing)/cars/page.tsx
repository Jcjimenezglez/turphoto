import type { Metadata } from "next";
import Link from "next/link";
import { MarketingCtaLink } from "@/components/marketing-cta-link";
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
    <div className="mx-auto w-full max-w-6xl px-4 py-12 md:px-8 md:py-20">
      <div className="mx-auto max-w-3xl text-center">
        <h1 className="text-3xl font-bold tracking-tight md:text-5xl">
          Car listing photo guides by make and model
        </h1>
        <p className="mt-4 text-muted-foreground md:text-lg">
          Pick your vehicle and get a practical Shoturo workflow for cleaner listing photos.
        </p>
        <div className="mt-8 flex justify-center">
          <MarketingCtaLink emphasis="hero" />
        </div>
      </div>

      <div className="mt-12 grid gap-6 md:grid-cols-2">
        {groups.map((group) => (
          <section key={group.makeSlug} className="rounded-xl border border-border bg-card p-6">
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
