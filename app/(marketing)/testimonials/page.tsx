import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { STATIC_PAGE_HERO } from "@/lib/seo/problem-hero-copy";
import { TESTIMONIAL_RATING, TESTIMONIALS } from "@/lib/landing-testimonials";
import { Quote, Star } from "lucide-react";
import { MarketingCtaBand } from "@/components/marketing-seo/marketing-cta-band";
import { SolutionFaqSection } from "@/components/marketing-seo/solution-faq-section";
import { MarketingCtaLink } from "@/components/marketing-cta-link";
import { HostProfileMiniStats } from "@/components/marketing-seo/host-profile-proof";
import { TuroCtaButton } from "@/components/marketing-seo/turo-cta-button";
import { JsonLd } from "@/components/json-ld";
import {
  CUSTOMER_STORY_HOST_DATA,
  TESTIMONIAL_STORY_SLUGS,
} from "@/lib/seo/customer-story-data";
import { TESTIMONIALS_FAQ_ITEMS } from "@/lib/faq-data";
import { MARKETING_SHELL, MARKETING_SHELL_WIDE } from "@/lib/marketing-section";
import { buttonVariants } from "@/lib/button-variants";
import { cn } from "@/lib/utils";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://shoturo.com";

export const metadata: Metadata = {
  title: "Turo Host Reviews | Shoturo Listing Photo Tool",
  description:
    "Reviews from Turo hosts who refreshed listing photos with Shoturo—cleaner hero shots, consistent galleries, and faster updates without scheduling a photographer.",
  alternates: {
    canonical: `${SITE_URL}/testimonials`,
  },
  openGraph: {
    title: "Turo Host Reviews | Shoturo Listing Photo Tool",
    description:
      "Reviews from Turo hosts who refreshed listing photos with Shoturo—cleaner hero shots, consistent galleries, and faster updates without scheduling a photographer.",
    url: `${SITE_URL}/testimonials`,
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Turo Host Reviews | Shoturo Listing Photo Tool",
    description:
      "Reviews from Turo hosts who refreshed listing photos with Shoturo—cleaner hero shots, consistent galleries, and faster updates without scheduling a photographer.",
  },
};

export default function TestimonialsPage() {
  const reviewsJsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": `${SITE_URL}/#organization`,
    name: "Shoturo",
    aggregateRating: {
      "@type": "AggregateRating",
      ratingValue: TESTIMONIAL_RATING,
      reviewCount: TESTIMONIALS.length,
    },
    review: TESTIMONIALS.map((testimonial) => ({
      "@type": "Review",
      author: {
        "@type": "Person",
        name: testimonial.name,
      },
      reviewBody: testimonial.quote,
      reviewRating: {
        "@type": "Rating",
        ratingValue: 5,
      },
    })),
  };

  return (
    <div className="min-h-screen bg-background">
      <JsonLd data={reviewsJsonLd} />
      <section className="w-full border-b border-black/[0.06] bg-[#F6F5F2] pt-24 pb-12 md:pt-28 md:pb-16">
        <div className={`${MARKETING_SHELL} text-center`}>
          <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-muted-foreground">
            Testimonials
          </p>
          <h1 className="mx-auto mt-3 max-w-3xl text-balance text-[2rem] font-medium leading-[1.12] tracking-tight text-foreground md:text-[2.75rem]">
            {STATIC_PAGE_HERO.testimonials.title}
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-muted-foreground md:text-[17px]">
            {STATIC_PAGE_HERO.testimonials.description}
          </p>
          <div className="mt-4 flex items-center justify-center gap-2">
            <div className="flex items-center gap-1">
              {[1, 2, 3, 4, 5].map((i) => (
                <Star key={i} className="h-4 w-4 fill-amber-400 text-amber-400" aria-hidden />
              ))}
            </div>
            <span className="text-sm text-muted-foreground">
              {TESTIMONIAL_RATING} — Trusted by Turo hosts and car sellers
            </span>
          </div>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <MarketingCtaLink emphasis="home" />
            <Link
              href="/customer-stories"
              className={cn(buttonVariants({ variant: "outline", size: "lg" }), "h-11 rounded-full px-6")}
            >
              Read customer stories
            </Link>
          </div>
        </div>
      </section>

      <section className="w-full py-16 md:py-20">
        <div className={MARKETING_SHELL_WIDE}>
          <div className="grid gap-6 md:grid-cols-2">
            {TESTIMONIALS.map((t, i) => {
              const storySlug = TESTIMONIAL_STORY_SLUGS[t.name];
              const hostData = storySlug ? CUSTOMER_STORY_HOST_DATA[storySlug] : undefined;

              return (
                <blockquote
                  key={i}
                  className="rounded-2xl border border-black/[0.06] bg-background p-6 md:p-8"
                >
                  {hostData?.listingImages?.[0] ? (
                    <div className="mb-5 overflow-hidden rounded-xl border border-black/[0.06]">
                      <Image
                        src={hostData.listingImages[0].src}
                        alt={hostData.listingImages[0].alt}
                        width={1024}
                        height={546}
                        className="h-auto w-full object-cover"
                        sizes="(min-width: 768px) 40vw, 100vw"
                      />
                    </div>
                  ) : null}
                  <Quote className="h-8 w-8 text-muted-foreground/40 mb-4" />
                  <p className="italic text-foreground leading-relaxed">
                    &ldquo;{t.quote}&rdquo;
                  </p>
                  <footer className="mt-4 flex items-start gap-3">
                    <Image
                      src={t.avatar}
                      alt={
                        hostData?.turoStats
                          ? `${t.name} Turo host — ${hostData.turoStats.trips} trips`
                          : `${t.name} Turo host`
                      }
                      width={48}
                      height={48}
                      className="h-12 w-12 rounded-full object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <cite className="not-italic">
                        {storySlug ? (
                          <Link
                            href={`/customer-stories/${storySlug}`}
                            className="font-semibold text-foreground hover:underline"
                          >
                            {t.name}
                          </Link>
                        ) : (
                          <span className="font-semibold text-foreground">{t.name}</span>
                        )}
                      </cite>
                      <span className="text-muted-foreground"> — {t.role}</span>
                      <div className="mt-4">
                        <TuroCtaButton name={t.name} href={t.turoUrl} />
                      </div>
                      {hostData ? (
                        <HostProfileMiniStats
                          hostProfile={{
                            turoStats: hostData.turoStats,
                            allStarHost: hostData.allStarHost,
                            fleetHighlight: hostData.fleetHighlight,
                          }}
                          storyHref={storySlug ? `/customer-stories/${storySlug}` : undefined}
                        />
                      ) : storySlug ? (
                        <HostProfileMiniStats
                          hostProfile={{}}
                          storyHref={`/customer-stories/${storySlug}`}
                        />
                      ) : null}
                    </div>
                  </footer>
                </blockquote>
              );
            })}
          </div>
        </div>
      </section>

      <SolutionFaqSection items={TESTIMONIALS_FAQ_ITEMS} path="/testimonials" />
      <MarketingCtaBand />
    </div>
  );
}
