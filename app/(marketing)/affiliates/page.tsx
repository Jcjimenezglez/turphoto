import type { Metadata } from "next";
import { AffiliateEarningsCalculator } from "@/components/affiliate-earnings-calculator";
import { AffiliateJoinCta } from "@/components/affiliate-join-cta";
import { AffiliatesPageProviders } from "@/components/affiliates-page-providers";
import { FaqAccordionSection } from "@/components/faq-accordion-section";
import { JsonLd } from "@/components/json-ld";
import { LandingCta } from "@/components/landing-cta";
import {
  AFFILIATE_AUDIENCE_CARDS,
  AFFILIATE_COMMISSION_PERCENT,
  AFFILIATE_FAQ_ITEMS,
  AFFILIATE_STATS,
  AFFILIATE_STEPS,
} from "@/lib/affiliate-program-content";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://shoturo.com";

export const metadata: Metadata = {
  title: "Affiliate program — earn 20% cash per referral | Shoturo",
  description:
    "Join the Shoturo affiliate program: share your link and earn 20% cash when friends buy their first plan. Built for Turo hosts, dealers, and creators.",
  alternates: {
    canonical: "/affiliates",
  },
  openGraph: {
    title: "Shoturo affiliate program",
    description:
      "Earn 20% cash when someone you refer buys their first Shoturo plan. Bank payouts via Stripe Connect.",
    url: `${SITE_URL}/affiliates`,
    type: "website",
  },
};

function affiliatePageJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "WebPage",
    "@id": `${SITE_URL}/affiliates#webpage`,
    url: `${SITE_URL}/affiliates`,
    name: "Shoturo affiliate program",
    description:
      "Earn 20% cash commission when you refer customers to Shoturo's AI car listing photo editor.",
    isPartOf: {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      name: "Shoturo",
      url: SITE_URL,
    },
    inLanguage: "en-US",
  };
}

function affiliateFaqJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: AFFILIATE_FAQ_ITEMS.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };
}

export default function AffiliatesPage() {
  return (
    <AffiliatesPageProviders>
    <div className="min-h-screen bg-background">
      <JsonLd data={affiliatePageJsonLd()} />
      <JsonLd data={affiliateFaqJsonLd()} />

      <section className="w-full pt-24 pb-14 md:pt-28 md:pb-16">
        <div className="container mx-auto max-w-6xl px-4 md:px-8">
          <div className="max-w-3xl border-b border-border/60 pb-10 md:pb-12">
            <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-muted-foreground">
              Earn cash commissions
            </p>
            <h1 className="mt-3 text-balance text-3xl font-semibold tracking-tight text-foreground md:text-4xl">
              Shoturo affiliate program
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted-foreground md:text-[17px]">
              Get {AFFILIATE_COMMISSION_PERCENT}% cash when someone you refer buys their first Shoturo
              plan — the AI photo editor Turo hosts and car sellers use for cleaner listing galleries.
            </p>
            <div className="mt-8">
              <AffiliateJoinCta className="items-start [&_p]:text-left" />
            </div>
          </div>
        </div>
      </section>

      <section className="w-full border-y border-border/60 bg-muted/40 py-14 md:py-16">
        <div className="container mx-auto max-w-6xl px-4 md:px-8">
          <div className="mx-auto mb-10 max-w-2xl text-center">
            <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-muted-foreground">
              Your potential earnings
            </p>
            <h2 className="mt-3 text-2xl font-semibold tracking-tight text-foreground md:text-3xl">
              See what referrals could pay
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-muted-foreground md:text-base">
              Commission applies to each referral&apos;s first plan purchase. Higher plans mean higher
              payouts.
            </p>
          </div>
          <AffiliateEarningsCalculator />
        </div>
      </section>

      <section className="w-full py-16 md:py-20">
        <div className="container mx-auto max-w-6xl px-4 md:px-8">
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {AFFILIATE_STATS.map((stat) => (
              <div
                key={stat.label}
                className="rounded-2xl border border-border bg-card p-6 text-center"
              >
                <p className="text-2xl font-bold text-foreground md:text-3xl">{stat.value}</p>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="w-full border-y border-border/60 bg-muted/40 py-14 md:py-16">
        <div className="container mx-auto max-w-6xl px-4 md:px-8">
          <div className="mx-auto mb-12 max-w-2xl text-center">
            <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-muted-foreground">
              Who it&apos;s for
            </p>
            <h2 className="mt-3 text-2xl font-semibold tracking-tight text-foreground md:text-3xl">
              Who is the Shoturo affiliate program for?
            </h2>
          </div>
          <div className="grid gap-6 md:grid-cols-3">
            {AFFILIATE_AUDIENCE_CARDS.map((card) => (
              <article
                key={card.title}
                className="rounded-2xl border border-border bg-card p-6 md:p-8"
              >
                <h3 className="text-lg font-semibold text-foreground">{card.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                  {card.description}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="w-full py-16 md:py-20">
        <div className="container mx-auto max-w-6xl px-4 md:px-8">
          <div className="mx-auto mb-12 max-w-2xl text-center">
            <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-muted-foreground">
              Simple process
            </p>
            <h2 className="mt-3 text-2xl font-semibold tracking-tight text-foreground md:text-3xl">
              How the affiliate program works
            </h2>
          </div>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {AFFILIATE_STEPS.map((item) => (
              <article
                key={item.step}
                className="rounded-2xl border border-border bg-card p-6"
              >
                <span className="inline-flex size-10 items-center justify-center rounded-full bg-primary/10 text-sm font-bold text-primary">
                  {item.step}
                </span>
                <h3 className="mt-4 font-semibold text-foreground">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {item.description}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <FaqAccordionSection items={AFFILIATE_FAQ_ITEMS} id="affiliate-faqs" />

      <section className="w-full border-t border-border bg-muted/30 py-16 md:py-20">
        <div className="container mx-auto max-w-3xl px-4 text-center md:px-8">
          <h2 className="text-2xl font-semibold tracking-tight text-foreground md:text-3xl">
            Start earning today
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-muted-foreground">
            Buy a plan, share your link, and earn {AFFILIATE_COMMISSION_PERCENT}% on every referred
            customer&apos;s first purchase. No complicated terms.
          </p>
          <div className="mt-8">
            <AffiliateJoinCta />
          </div>
          <p className="mt-4 text-xs text-muted-foreground">
            Already a customer? Click above to open your affiliate link and stats.
          </p>
        </div>
      </section>

      <LandingCta />
    </div>
    </AffiliatesPageProviders>
  );
}
