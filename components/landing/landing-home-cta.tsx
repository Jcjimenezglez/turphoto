import Link from "next/link";
import {
  MarketingCtaLink,
  MARKETING_PRIMARY_CTA_ARIA_LABEL,
} from "@/components/marketing-cta-link";
import { HOME_HERO } from "@/lib/seo/problem-hero-copy";
import { HOME_SECTION, HOME_SHELL } from "@/lib/landing-home";

export function LandingHomeCta() {
  return (
    <section id="resources" className="w-full bg-[#F6F5F2] py-16 md:py-24">
      <div className={HOME_SHELL}>
        <div className="max-w-xl">
          <p className={HOME_SECTION.eyebrow}>Start editing</p>
          <h2 className={HOME_SECTION.title}>
            Pick a plan and clean up your listing photos
          </h2>
          <p className={HOME_SECTION.body}>{HOME_HERO.description}</p>
          <div className="mt-8 flex flex-col items-start gap-3 sm:flex-row sm:items-center">
            <MarketingCtaLink
              emphasis="home"
              ariaLabel={MARKETING_PRIMARY_CTA_ARIA_LABEL}
            />
            <Link
              href="/product"
              className="inline-flex h-11 items-center rounded-full border border-black/10 bg-background px-5 text-[15px] font-medium text-foreground transition-colors hover:bg-white"
            >
              See how it works
            </Link>
          </div>
          <p className="mt-3 text-[13px] text-muted-foreground">Plans from $29.99</p>
        </div>
      </div>
    </section>
  );
}
