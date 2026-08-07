import Link from "next/link";
import { MarketingCtaLink } from "@/components/marketing-cta-link";
import type { AppWorkflowPreset } from "@/lib/marketing-app-links";
import { HOME_HERO } from "@/lib/seo/problem-hero-copy";
import { MARKETING_SHELL } from "@/lib/marketing-section";
import { buttonVariants } from "@/lib/button-variants";
import { cn } from "@/lib/utils";

type MarketingCtaBandProps = {
  title?: string;
  description?: string;
  secondaryHref?: string;
  secondaryLabel?: string;
  appPreset?: AppWorkflowPreset;
};

export function MarketingCtaBand({
  title = "Try one photo free, then pick a plan",
  description = HOME_HERO.description,
  secondaryHref = "/product",
  secondaryLabel = "See how it works",
  appPreset,
}: MarketingCtaBandProps) {
  return (
    <section className="w-full bg-gradient-to-b from-[#2d1f4e] via-[#1a1230] to-[#0f0a18] py-16 md:py-24">
      <div className={MARKETING_SHELL}>
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-balance text-[1.75rem] font-medium tracking-tight text-white md:text-[2.25rem]">
            {title}
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-white/75 md:text-[17px]">
            {description}
          </p>
          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <MarketingCtaLink
              emphasis="home"
              appPreset={appPreset}
              className="bg-lime-300 text-foreground hover:bg-lime-200"
            />
            <Link
              href={secondaryHref}
              className={cn(
                buttonVariants({ variant: "outline", size: "lg" }),
                "h-11 rounded-full border-white/25 bg-transparent px-6 text-[15px] font-medium text-white hover:bg-white/10 hover:text-white"
              )}
            >
              {secondaryLabel}
            </Link>
          </div>
          <p className="mt-3 text-[13px] text-white/60">1 free photo · no card required</p>
        </div>
      </div>
    </section>
  );
}
