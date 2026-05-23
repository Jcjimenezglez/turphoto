import type { Metadata } from "next";
import Link from "next/link";
import { BriefcaseBusiness } from "lucide-react";
import { MarketingCtaLink } from "@/components/marketing-cta-link";
import { getUseCasePages } from "@/lib/seo/marketing-pages";

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://shoturo.com";

export const metadata: Metadata = {
  title: "Vehicle Listing Photo Use Cases | Shoturo",
  description:
    "Vehicle listing photo use cases: Turo, sell car online, marketplace listings, and dealer inventory—cleaner real-car photos without a slower editing workflow.",
  alternates: {
    canonical: `${BASE_URL}/use-cases`,
  },
};

export default function UseCasesPage() {
  const pages = getUseCasePages();

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-12 md:px-8 md:py-20">
      <div className="mx-auto max-w-3xl text-center">
        <p className="text-sm font-semibold uppercase tracking-widest text-muted-foreground">
          Use cases
        </p>
        <h1 className="mt-3 text-3xl font-bold tracking-tight text-foreground md:text-5xl">
          Use Shoturo where cleaner car photos drive better results
        </h1>
        <p className="mt-4 text-muted-foreground md:text-lg">
          One workflow for any car listing: improve backgrounds and lighting on real
          uploads before you publish on Turo, classifieds, or marketplaces.
        </p>
        <div className="mt-8 flex justify-center">
          <MarketingCtaLink emphasis="hero" />
        </div>
      </div>
      <ul className="mt-12 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {pages.map((page) => (
          <li key={page.slug}>
            <Link
              href={page.path}
              className="block rounded-xl border border-border bg-card p-5 transition-transform hover:-translate-y-0.5"
            >
              <div className="flex items-start gap-3">
                <div className="rounded-full bg-primary/10 p-2 text-primary">
                  <BriefcaseBusiness className="h-4 w-4" />
                </div>
                <div>
                  <h2 className="font-semibold text-foreground">{page.title}</h2>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    {page.metaDescription}
                  </p>
                </div>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
