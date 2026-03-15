"use client";

import { MarketingCtaLink } from "@/components/marketing-cta-link";
import { useToolAccessStatus } from "@/components/use-tool-access-status";

export function LandingCta() {
  const { hasAccess } = useToolAccessStatus();

  return (
    <section id="resources" className="w-full py-20 md:py-28">
      <div className="container mx-auto max-w-3xl px-4 md:px-8 text-center">
        <p className="text-sm font-semibold uppercase tracking-widest text-muted-foreground">
          {hasAccess ? "Home" : "Packages"}
        </p>
        <h2 className="mt-4 text-2xl font-bold text-foreground md:text-4xl">
          {hasAccess
            ? "Your account is ready whenever you want to edit more photos."
            : "Get pro photos that win more trips. No subscription."}
        </h2>
        <div className="mt-10 flex justify-center">
          <MarketingCtaLink className="min-h-[52px] px-10" />
        </div>
      </div>
    </section>
  );
}
