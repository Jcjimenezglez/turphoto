import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { STATIC_PAGE_HERO } from "@/lib/seo/problem-hero-copy";
import { TESTIMONIAL_RATING, TESTIMONIALS } from "@/lib/landing-testimonials";
import { Quote, Star } from "lucide-react";
import { TestimonialsFaqs } from "@/components/testimonials-faqs";
import { LandingCta } from "@/components/landing-cta";
import { MarketingCtaLink } from "@/components/marketing-cta-link";
import { JsonLd } from "@/components/json-ld";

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
      <section className="relative w-full pt-24 pb-16 md:pt-28 md:pb-20 lg:pt-32 lg:pb-24">
        <div className="container mx-auto max-w-6xl px-4 md:px-8">
          <div className="mx-auto max-w-2xl text-center mb-12">
            <div className="mb-4 inline-flex flex-col items-center gap-2 sm:flex-row sm:gap-1">
              <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((i) => (
                  <Star key={i} className="h-5 w-5 fill-amber-400 text-amber-400" aria-hidden />
                ))}
              </div>
              <span className="text-sm font-medium text-muted-foreground sm:ml-2">
                {TESTIMONIAL_RATING} - Trusted by Turo hosts and car sellers
              </span>
            </div>
            <h1 className="text-3xl font-bold text-foreground md:text-4xl">
              {STATIC_PAGE_HERO.testimonials.title}
            </h1>
            <p className="mt-4 text-sm leading-relaxed text-muted-foreground md:text-base">
              {STATIC_PAGE_HERO.testimonials.description}
            </p>
            <div className="mt-6 flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
              <MarketingCtaLink emphasis="hero" />
              <Link
                href="/platforms/turo"
                className="text-sm font-medium text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
              >
                Turo listing photo guide
              </Link>
            </div>
          </div>
          <div className="grid gap-6 md:grid-cols-2">
            {TESTIMONIALS.map((t, i) => (
              <blockquote
                key={i}
                className="rounded-2xl border border-border bg-card p-6 md:p-8"
              >
                <Quote className="h-8 w-8 text-muted-foreground/40 mb-4" />
                <p className="italic text-foreground leading-relaxed">
                  &ldquo;{t.quote}&rdquo;
                </p>
                <footer className="mt-4 flex items-center gap-3">
                  <Image
                    src={t.avatar}
                    alt=""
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
                  </div>
                </footer>
              </blockquote>
            ))}
          </div>
        </div>
      </section>

      <TestimonialsFaqs />
      <LandingCta />
    </div>
  );
}
