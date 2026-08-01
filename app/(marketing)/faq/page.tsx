import type { Metadata } from "next";
import Link from "next/link";
import { MarketingCtaLink } from "@/components/marketing-cta-link";
import { MarketingCtaBand } from "@/components/marketing-seo/marketing-cta-band";
import { SolutionFaqSection } from "@/components/marketing-seo/solution-faq-section";
import { STATIC_PAGE_HERO } from "@/lib/seo/problem-hero-copy";
import { FAQ_PAGE_ITEMS } from "@/lib/faq-data";
import { MARKETING_SEO_LAST_UPDATED } from "@/lib/seo/marketing-pages";
import { buildPageMetadata } from "@/lib/seo/page-metadata";
import { MARKETING_SHELL } from "@/lib/marketing-section";
import { buttonVariants } from "@/lib/button-variants";
import { cn } from "@/lib/utils";

export const metadata: Metadata = buildPageMetadata({
  title: "FAQs — Shoturo",
  description:
    "Answers about Shoturo: AI photo editing for car photos, packages, backgrounds, exports, and the strongest use cases today.",
  path: "/faq",
  ogImage: "/og-image.png",
});

export default function FaqPage() {
  return (
    <>
      <div className="min-h-screen bg-background">
        <section className="w-full border-b border-black/[0.06] bg-[#F6F5F2] pt-24 pb-12 md:pt-28 md:pb-16">
          <div className={`${MARKETING_SHELL} text-center`}>
            <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-muted-foreground">
              {STATIC_PAGE_HERO.faq.kicker}
            </p>
            <h1 className="mx-auto mt-3 max-w-3xl text-balance text-[2rem] font-medium leading-[1.12] tracking-tight text-foreground md:text-[2.75rem]">
              {STATIC_PAGE_HERO.faq.title}
            </h1>
            <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-muted-foreground md:text-[17px]">
              {STATIC_PAGE_HERO.faq.description}
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <MarketingCtaLink emphasis="home" />
              <Link
                href="/product"
                className={cn(buttonVariants({ variant: "outline", size: "lg" }), "h-11 rounded-full px-6")}
              >
                See how it works
              </Link>
            </div>
          </div>
        </section>

        <SolutionFaqSection
          items={FAQ_PAGE_ITEMS}
          path="/faq"
          lastUpdated={MARKETING_SEO_LAST_UPDATED}
          title={STATIC_PAGE_HERO.faq.title}
          description={STATIC_PAGE_HERO.faq.description}
        />

        <MarketingCtaBand />
      </div>
    </>
  );
}
