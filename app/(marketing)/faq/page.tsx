import type { Metadata } from "next";
import Link from "next/link";
import { ChevronDown } from "lucide-react";
import { STATIC_PAGE_HERO } from "@/lib/seo/problem-hero-copy";
import { FAQ_PAGE_ITEMS } from "@/lib/faq-data";
import { MARKETING_SEO_LAST_UPDATED } from "@/lib/seo/marketing-pages";
import { normalizeSeoDate } from "@/lib/seo/freshness";
import { buttonVariants } from "@/lib/button-variants";
import { cn } from "@/lib/utils";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://shoturo.com";

export const metadata: Metadata = {
  title: "FAQs — Shoturo",
  description:
    "Answers about Shoturo: AI photo editing for car photos, packages, backgrounds, exports, and the strongest use cases today.",
  alternates: {
    canonical: "/faq",
  },
  openGraph: {
    title: "FAQs — Shoturo",
    description:
      "Answers about AI photo editing for car photos: how it works, pricing, and the workflows Shoturo fits best.",
    url: `${SITE_URL}/faq`,
  },
};

function faqPageJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "@id": `${SITE_URL}/faq#faqpage`,
    url: `${SITE_URL}/faq`,
    dateModified: normalizeSeoDate(MARKETING_SEO_LAST_UPDATED),
    mainEntity: FAQ_PAGE_ITEMS.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };
}

export default function FaqPage() {
  const structuredData = faqPageJsonLd();

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <div className="mx-auto w-full max-w-6xl px-4 py-12 md:px-8 md:py-20 lg:max-w-7xl lg:py-24">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-semibold uppercase tracking-widest text-muted-foreground">{STATIC_PAGE_HERO.faq.kicker}</p>
          <h1 className="mt-3 text-3xl font-bold tracking-tight text-foreground md:text-5xl">
            {STATIC_PAGE_HERO.faq.title}
          </h1>
          <p className="mt-4 text-muted-foreground md:text-lg">
            {STATIC_PAGE_HERO.faq.description}
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link href="/pricing" className={cn(buttonVariants({ size: "lg" }))}>
              View packages
            </Link>
            <Link href="/product" className={cn(buttonVariants({ variant: "outline", size: "lg" }))}>
              How it works
            </Link>
            <Link href="/compare" className={cn(buttonVariants({ variant: "outline", size: "lg" }))}>
              Compare tools
            </Link>
          </div>
        </div>

        <section id="faqs" aria-label="FAQ answers" className="mx-auto mt-14 max-w-2xl">
          <div className="space-y-2">
            {FAQ_PAGE_ITEMS.map((item) => (
              <details
                key={item.question}
                className="group rounded-xl border border-border bg-card px-6 py-4"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-2 font-medium text-foreground">
                  {item.question}
                  <ChevronDown className="h-4 w-4 shrink-0 transition-transform group-open:rotate-180" />
                </summary>
                <p className="mt-4 text-sm leading-relaxed text-muted-foreground">{item.answer}</p>
              </details>
            ))}
          </div>
        </section>
      </div>
    </>
  );
}
