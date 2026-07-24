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
import { MARKETING_SECTION } from "@/lib/marketing-section";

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
        <div className="mx-auto mb-10 max-w-xl text-center md:mb-12">
          <p className={MARKETING_SECTION.eyebrow}>Who pricing fits best</p>
          <h2 className={MARKETING_SECTION.title}>
            Choose credits based on the listing workflow you run
          </h2>
          <p className={`${MARKETING_SECTION.body} mx-auto`}>
            Shoturo pricing fits Turo hosts, private sales, marketplaces, indie lots,
            side-hustle fleets, flippers, dealership desks, and studios. Higher volume still
            works with larger credit packs, without a long-term platform contract.
          </p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {MARKETING_SOLUTIONS.map((guide) => {
            const Icon = SOLUTION_ICONS[guide.icon];
            return (
              <article
                key={guide.id}
                className="flex h-full flex-col rounded-2xl border border-black/[0.1] bg-background p-5 transition-colors hover:border-black/20 hover:bg-[#F6F5F2]/40"
              >
                <div className={MARKETING_SECTION.iconWrap}>
                  <Icon className="h-4 w-4" />
                </div>
                <h3 className="mt-4 text-base font-medium text-foreground">{guide.label}</h3>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-muted-foreground">
                  {guide.pricingBody}
                </p>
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
