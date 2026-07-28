import Link from "next/link";
import { MarketingCtaLink } from "@/components/marketing-cta-link";
import { HOME_HERO } from "@/lib/seo/problem-hero-copy";
import { MARKETING_SECTION, MARKETING_SHELL } from "@/lib/marketing-section";

export function LandingCta() {
  return (
    <section id="resources" className="w-full bg-[#F6F5F2] py-16 md:py-24">
      <div className={MARKETING_SHELL}>
        <div className="mx-auto max-w-xl text-center">
          <p className={MARKETING_SECTION.eyebrow}>Start editing</p>
          <h2 className={`${MARKETING_SECTION.title} mx-auto`}>
            Try one photo free, then pick a plan
          </h2>
          <p className={`${MARKETING_SECTION.body} mx-auto`}>{HOME_HERO.description}</p>
          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <MarketingCtaLink emphasis="home" />
            <Link
              href="/product"
              className="inline-flex h-11 items-center rounded-full border border-black/10 bg-background px-5 text-[15px] font-medium text-foreground transition-colors hover:bg-white"
            >
              See how it works
            </Link>
          </div>
          <p className="mt-3 text-[13px] text-muted-foreground">1 free photo · no card required</p>
        </div>
      </div>
    </section>
  );
}
