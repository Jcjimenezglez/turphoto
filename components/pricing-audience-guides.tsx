import Link from "next/link";
import { Building2, CarFront, Store } from "lucide-react";

const AUDIENCE_GUIDES = [
  {
    title: "Private sellers",
    description:
      "Best when you need enough credits for a full listing gallery, a few retries, and a cleaner hero image before you publish.",
    href: "/pricing/private-sellers-vs-dealerships",
    linkLabel: "See pricing guidance",
    icon: Store,
  },
  {
    title: "Turo hosts",
    description:
      "Good for hosts refreshing hero angles, testing multiple looks, and upgrading listing photos without scheduling another shoot.",
    href: "/platforms/turo",
    linkLabel: "See Turo workflow",
    icon: CarFront,
  },
  {
    title: "Dealerships and inventory teams",
    description:
      "Useful when you want a flexible pay-as-you-go editing workflow for repeated batches instead of committing to dealer-style software first.",
    href: "/compare/shoturo-vs-spyne",
    linkLabel: "Compare with Spyne",
    icon: Building2,
  },
];

export function PricingAudienceGuides() {
  return (
    <section className="w-full py-16 md:py-20">
      <div className="mx-auto max-w-5xl">
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-sm font-semibold uppercase tracking-widest text-muted-foreground">
            Who pricing fits best
          </p>
          <h2 className="mt-3 text-2xl font-bold text-foreground md:text-4xl">
            Choose credits based on the listing workflow you run
          </h2>
          <p className="mt-4 text-muted-foreground md:text-lg">
            Shoturo pricing is designed for real car-photo editing needs, whether you are
            selling one car, refreshing a Turo gallery, or handling repeat inventory.
          </p>
        </div>
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {AUDIENCE_GUIDES.map((guide) => {
            const Icon = guide.icon;
            return (
              <article key={guide.title} className="rounded-2xl border border-border bg-card p-6">
                <div className="flex items-start gap-3">
                  <div className="rounded-full bg-primary/10 p-2 text-primary">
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
