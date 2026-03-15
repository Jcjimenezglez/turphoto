import { Shield } from "lucide-react";
import { PricingCards } from "@/components/pricing-cards";
import { PricingFaqs } from "@/components/pricing-faqs";

export default function PricingPage() {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-12 md:px-8 md:py-20 lg:max-w-7xl lg:py-24">
      <div className="mx-auto max-w-3xl text-center">
        <h1 className="text-3xl font-bold tracking-tight leading-snug md:text-5xl lg:text-6xl">
          Packages for your Turo listings.
        </h1>
        <p className="mt-4 text-muted-foreground md:text-lg lg:text-xl">
          Skip the photographer. Packages from $29.99, automatic account setup after checkout, and no $150-300 photo session.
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
        One extra booking can pay for your package. Better photos help convert more views into rentals.
      </p>

      <PricingFaqs />
    </div>
  );
}
