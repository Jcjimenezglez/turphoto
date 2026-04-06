import type { Metadata } from "next";
import { Shield } from "lucide-react";
import { PricingCards } from "@/components/pricing-cards";
import { PricingFaqs } from "@/components/pricing-faqs";

export const metadata: Metadata = {
  title: "Car Photo Editing Pricing | Shoturo",
  description:
    "Buy credits for Shoturo's AI car photo editor. Improve car listing photos with better background and lighting, without a subscription.",
};

export default function PricingPage() {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-12 md:px-8 md:py-20 lg:max-w-7xl lg:py-24">
      <div className="mx-auto max-w-3xl text-center">
        <h1 className="text-3xl font-bold tracking-tight leading-snug md:text-5xl lg:text-6xl">
          Packages for cleaner car photos.
        </h1>
        <p className="mt-4 text-muted-foreground md:text-lg lg:text-xl">
          Buy credits when you need them. Use Shoturo to upgrade car-listing photos
          without a heavier editing workflow.
        </p>
        <div className="mt-8 inline-flex items-center justify-center gap-2 rounded-lg border border-border bg-muted/50 px-5 py-3 text-sm md:text-base">
          <Shield className="h-4 w-4 text-emerald-500 shrink-0" />
          <span>No subscription. No recurring charges.</span>
        </div>
      </div>

      <div className="mx-auto mt-14 w-full">
        <p className="text-center text-sm font-semibold uppercase tracking-widest text-muted-foreground mb-6">
          Packages
        </p>
        <PricingCards />
      </div>
      <p className="mx-auto mt-8 max-w-2xl text-center text-sm text-muted-foreground">
        Better car photos help listings feel more trustworthy, whether you sell on
        Turo, Marketplace, eBay, or your own inventory page.
      </p>

      <PricingFaqs />
    </div>
  );
}
