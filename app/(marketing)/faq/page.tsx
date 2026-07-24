import type { Metadata } from "next";
import Link from "next/link";
import { ChevronDown } from "lucide-react";
import { JsonLd } from "@/components/json-ld";
import { STATIC_PAGE_HERO } from "@/lib/seo/problem-hero-copy";
import { FAQ_PAGE_ITEMS } from "@/lib/faq-data";
import { MARKETING_SEO_LAST_UPDATED } from "@/lib/seo/marketing-pages";
import { normalizeSeoDate } from "@/lib/seo/freshness";
import { buildPageMetadata } from "@/lib/seo/page-metadata";
import { buildFaqPageSchema } from "@/lib/seo/schema";
import { getSiteUrl } from "@/lib/site-url";
import { MARKETING_SECTION, MARKETING_SHELL } from "@/lib/marketing-section";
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
  const siteUrl = getSiteUrl();
  const pageLastModified = normalizeSeoDate(MARKETING_SEO_LAST_UPDATED);
  const structuredData = buildFaqPageSchema(FAQ_PAGE_ITEMS, {
    id: `${siteUrl}/faq#faqpage`,
    url: `${siteUrl}/faq`,
    dateModified: pageLastModified,
  });

  return (
    <>
      <JsonLd data={structuredData} />
      <div className={`${MARKETING_SHELL} pt-24 pb-16 md:pt-28 md:pb-20`}>
        <header className={MARKETING_SECTION.headerCenter}>
          <p className={MARKETING_SECTION.kicker}>{STATIC_PAGE_HERO.faq.kicker}</p>
          <h1 className="mt-3 text-balance text-[2.125rem] font-medium tracking-tight text-foreground md:text-4xl">
            {STATIC_PAGE_HERO.faq.title}
          </h1>
          <p className={cn(MARKETING_SECTION.description, "mx-auto")}>
            {STATIC_PAGE_HERO.faq.description}
          </p>
        </header>

        <div className="mx-auto max-w-2xl space-y-2">
          {FAQ_PAGE_ITEMS.map((item) => (
            <details
              key={item.question}
              className="group rounded-xl border border-black/[0.08] bg-card px-5 py-4 text-left"
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium text-foreground">
                {item.question}
                <ChevronDown
                  className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-180"
                  aria-hidden
                />
              </summary>
              <p className="mt-4 text-sm leading-relaxed text-muted-foreground">{item.answer}</p>
            </details>
          ))}
        </div>

        <div className="mx-auto mt-12 max-w-2xl text-center">
          <Link href="/" className={cn(buttonVariants({ variant: "outline" }))}>
            Back to home
          </Link>
        </div>
      </div>
    </>
  );
}
