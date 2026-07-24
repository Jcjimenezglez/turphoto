import Link from "next/link";
import {
  Building2,
  Camera,
  CarFront,
  LayoutGrid,
  RefreshCw,
  Store,
  Truck,
  Warehouse,
  type LucideIcon,
} from "lucide-react";
import {
  MARKETING_SOLUTIONS,
  type MarketingSolutionIcon,
} from "@/lib/marketing-solutions";

const SOLUTION_ICONS: Record<MarketingSolutionIcon, LucideIcon> = {
  car: CarFront,
  store: Store,
  grid: LayoutGrid,
  lot: Warehouse,
  host: RefreshCw,
  flip: Truck,
  dealer: Building2,
  camera: Camera,
};

export function PricingAudienceGuides() {
  return (
    <section className="w-full py-16 md:py-20">
      <div className="mx-auto max-w-5xl">
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-muted-foreground">
            Who pricing fits best
          </p>
          <h2 className="mt-3 text-[1.75rem] font-medium tracking-tight text-foreground md:text-[2.125rem]">
            Choose credits based on the listing workflow you run
          </h2>
          <p className="mt-4 text-muted-foreground md:text-lg">
            Shoturo pricing fits Turo hosts, private sales, marketplaces, indie lots,
            side-hustle fleets, flippers, dealership desks, and studios. Higher volume still
            works with larger credit packs, without a long-term platform contract.
          </p>
        </div>
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {MARKETING_SOLUTIONS.map((guide) => {
            const Icon = SOLUTION_ICONS[guide.icon];
            return (
              <article key={guide.id} className="rounded-2xl border border-black/[0.06] bg-background p-6">
                <div className="flex items-start gap-3">
                  <div className="rounded-md bg-muted p-2 text-muted-foreground">
                    <Icon className="h-4 w-4" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-foreground">{guide.label}</h3>
                    <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                      {guide.pricingBody}
                    </p>
                  </div>
                </div>
                <Link
                  href={guide.href}
                  className="mt-5 inline-flex text-sm font-medium text-foreground underline underline-offset-4"
                >
                  {guide.pricingLinkLabel}
                </Link>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
