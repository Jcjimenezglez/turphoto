import Link from "next/link";
import { CarFront, LayoutGrid, Store } from "lucide-react";

const AUDIENCE_GUIDES = [
  {
    title: "Turo hosts",
    description:
      "Good for hosts refreshing hero angles, testing multiple looks, and upgrading listing photos without scheduling another shoot.",
    href: "/platforms/turo",
    linkLabel: "See Turo workflow",
    icon: CarFront,
  },
  {
    title: "Sell a car online",
    description:
      "Best when you need enough credits for a full listing gallery, a few retries, and a cleaner hero image before you publish to classifieds or resale sites.",
    href: "/use-cases/sell-car-online",
    linkLabel: "See online selling workflow",
    icon: Store,
  },
  {
    title: "Marketplace listings",
    description:
      "Useful when you want faster cleanup for Facebook Marketplace, eBay, and other channels where the first image drives trust.",
    href: "/use-cases/marketplace-listings",
    linkLabel: "See marketplace workflow",
    icon: LayoutGrid,
  },
];

export function PricingAudienceGuides() {
  return (
    <section className="w-full py-16 md:py-20">
      <div className="mx-auto max-w-5xl">
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-muted-foreground">
            Who pricing fits best
          </p>
          <h2 className="mt-3 text-2xl font-semibold tracking-tight text-foreground md:text-3xl">
            Choose credits based on the listing workflow you run
          </h2>
          <p className="mt-4 text-muted-foreground md:text-lg">
            Shoturo pricing is built around Turo hosts first, then one-car online sales and
            marketplace listings. Teams with higher volume can still scale up with larger
            credit packs—without a long-term platform contract.
          </p>
        </div>
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {AUDIENCE_GUIDES.map((guide) => {
            const Icon = guide.icon;
            return (
              <article key={guide.title} className="rounded-2xl border border-border bg-card p-6">
                <div className="flex items-start gap-3">
                  <div className="rounded-md bg-muted p-2 text-muted-foreground">
                    <Icon className="h-4 w-4" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-foreground">{guide.title}</h3>
                    <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                      {guide.description}
                    </p>
                  </div>
                </div>
                <Link
                  href={guide.href}
                  className="mt-5 inline-flex text-sm font-medium text-foreground underline underline-offset-4"
                >
                  {guide.linkLabel}
                </Link>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
