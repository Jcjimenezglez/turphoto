import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { STATIC_PAGE_HERO } from "@/lib/seo/problem-hero-copy";
import { TESTIMONIAL_RATING, TESTIMONIALS } from "@/lib/landing-testimonials";
import { Quote, Star } from "lucide-react";
import { TestimonialsFaqs } from "@/components/testimonials-faqs";
import { LandingCta } from "@/components/landing-cta";
import { MarketingCtaLink } from "@/components/marketing-cta-link";
import { MarketingInteriorHero } from "@/components/marketing-interior-hero";
import { HostProfileMiniStats } from "@/components/marketing-seo/host-profile-proof";
import { JsonLd } from "@/components/json-ld";
import {
  CUSTOMER_STORY_HOST_DATA,
  TESTIMONIAL_STORY_SLUGS,
} from "@/lib/seo/customer-story-data";
import { MARKETING_SHELL } from "@/lib/marketing-section";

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
      <section className="relative w-full pt-24 pb-12 md:pt-28 md:pb-16">
        <div className={MARKETING_SHELL}>
          <MarketingInteriorHero
            variant="inline"
            className="mb-10 border-b-0 pb-0 md:mb-12 md:pb-0"
            title={STATIC_PAGE_HERO.testimonials.title}
            description={STATIC_PAGE_HERO.testimonials.description}
            meta={
              <div className="mt-4 flex items-center gap-2">
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <Star key={i} className="h-4 w-4 fill-amber-400 text-amber-400" aria-hidden />
                  ))}
                </div>
                <span className="text-sm text-muted-foreground">
                  {TESTIMONIAL_RATING} — Trusted by Turo hosts and car sellers
                </span>
              </div>
            }
            actions={
              <>
                <MarketingCtaLink emphasis="home" />
                <Link
                  href="/platforms/turo"
                  className="text-sm font-medium text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
                >
                  Turo listing photo guide
                </Link>
              </>
            }
          />
          <div className="grid gap-6 md:grid-cols-2">
            {TESTIMONIALS.map((t, i) => {
              const storySlug = TESTIMONIAL_STORY_SLUGS[t.name];
              const hostData = storySlug ? CUSTOMER_STORY_HOST_DATA[storySlug] : undefined;
              const profileImage = hostData?.turoProfileImage;

              return (
                <blockquote
                  key={i}
                  className="rounded-2xl border border-black/[0.06] bg-background p-6 md:p-8"
                >
                  <Quote className="h-8 w-8 text-muted-foreground/40 mb-4" />
                  <p className="italic text-foreground leading-relaxed">
                    &ldquo;{t.quote}&rdquo;
                  </p>
                  <footer className="mt-4 flex items-start gap-3">
                    <Image
                      src={profileImage ?? t.avatar}
                      alt={
                        hostData?.turoStats
                          ? `${t.name} Turo host — ${hostData.turoStats.trips} trips`
                          : ""
                      }
                      width={40}
                      height={40}
                      className="h-10 w-10 rounded-full object-cover"
                    />
                    <div>
                      <cite className="not-italic">
                        <Link
                          href={t.turoUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="font-semibold text-foreground hover:underline"
                        >
                          {t.name}
                        </Link>
                      </cite>
                      <span className="text-muted-foreground"> — {t.role}</span>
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

      <TestimonialsFaqs />
      <LandingCta />
    </div>
  );
}
