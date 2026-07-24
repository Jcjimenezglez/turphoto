import Link from "next/link";
import { CarFront, LayoutGrid, Store } from "lucide-react";

const AUDIENCE_GUIDES = [
  {
    title: "Indie used-car lots",
    description:
      "Good when you refresh inventory in waves and need every unit to look consistent without a studio pipeline.",
    href: "/use-cases/indie-used-car-lots",
    linkLabel: "See indie lot workflow",
    icon: Store,
  },
  {
    title: "Side-hustle hosts",
    description:
      "Best for hosts with one to three cars who need hero and gallery refreshes without a photographer.",
    href: "/use-cases/side-hustle-hosts",
    linkLabel: "See side-hustle workflow",
    icon: CarFront,
  },
  {
    title: "Flippers & wholesale",
    description:
      "Useful when turn rate matters and you need usable first photos from rushed lot or curb shots.",
    href: "/use-cases/car-flippers-wholesale",
    linkLabel: "See flipper workflow",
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
            Shoturo pricing starts with Turo hosts, then one-car online sales and marketplace
            listings. Higher volume still works with larger credit packs, without a long-term
            platform contract.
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
