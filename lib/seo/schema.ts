import type { FaqItem } from "@/lib/faq-data";
import { CREDIT_TOP_UP_PLANS } from "@/lib/credit-packs";
import { TESTIMONIAL_RATING, TESTIMONIALS } from "@/lib/landing-testimonials";
import type { MarketingStep } from "@/lib/seo/marketing-pages";
import { getSiteUrl } from "@/lib/site-url";

export type SchemaFaqItem = {
  question: string;
  answer: string;
};

export function buildAggregateRating() {
  return {
    "@type": "AggregateRating" as const,
    ratingValue: TESTIMONIAL_RATING,
    reviewCount: TESTIMONIALS.length,
    ratingCount: TESTIMONIALS.length,
    bestRating: 5,
    worstRating: 1,
  };
}

export function buildFaqPageSchema(
  items: SchemaFaqItem[] | FaqItem[],
  options: { url: string; dateModified?: string; id?: string },
) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    ...(options.id ? { "@id": options.id } : {}),
    url: options.url,
    ...(options.dateModified ? { dateModified: options.dateModified } : {}),
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };
}

export function buildProductSchema(options: {
  name: string;
  description: string;
  url: string;
  dateModified?: string;
  id?: string;
  includeRating?: boolean;
}) {
  const sortedPrices = CREDIT_TOP_UP_PLANS.map((plan) => plan.price).sort((a, b) => a - b);
  const siteUrl = getSiteUrl();

  return {
    "@context": "https://schema.org",
    "@type": "Product",
    ...(options.id ? { "@id": options.id } : {}),
    name: options.name,
    description: options.description,
    ...(options.dateModified ? { dateModified: options.dateModified } : {}),
    brand: {
      "@type": "Brand",
      name: "Shoturo",
    },
    ...(options.includeRating !== false ? { aggregateRating: buildAggregateRating() } : {}),
    offers: {
      "@type": "AggregateOffer",
      offerCount: CREDIT_TOP_UP_PLANS.length,
      lowPrice: String(sortedPrices[0] ?? 24.99),
      highPrice: String(sortedPrices.at(-1) ?? 124.99),
      priceCurrency: "USD",
      offers: CREDIT_TOP_UP_PLANS.map((plan) => ({
        "@type": "Offer",
        name: `${plan.credits} photo credits`,
        price: String(plan.price),
        priceCurrency: "USD",
        url: `${siteUrl}/pricing`,
      })),
    },
    url: options.url,
  };
}

export function buildSoftwareApplicationSchema(options: {
  name: string;
  path: string;
  description?: string;
  dateModified?: string;
  includeRating?: boolean;
  includeOffers?: boolean;
}) {
  const siteUrl = getSiteUrl();
  const sortedPrices = CREDIT_TOP_UP_PLANS.map((plan) => plan.price).sort((a, b) => a - b);

  return {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: options.name,
    applicationCategory: "PhotoEditingApplication",
    operatingSystem: "Web",
    url: `${siteUrl}${options.path}`,
    ...(options.description ? { description: options.description } : {}),
    ...(options.dateModified ? { dateModified: options.dateModified } : {}),
    ...(options.includeRating !== false ? { aggregateRating: buildAggregateRating() } : {}),
    ...(options.includeOffers !== false
      ? {
          offers: {
            "@type": "AggregateOffer",
            offerCount: CREDIT_TOP_UP_PLANS.length,
            lowPrice: String(sortedPrices[0] ?? 24.99),
            highPrice: String(sortedPrices.at(-1) ?? 124.99),
            priceCurrency: "USD",
            url: `${siteUrl}/pricing`,
          },
        }
      : {}),
  };
}

export function buildHowToSchema(
  path: string,
  steps: MarketingStep[],
  options?: { name?: string; description?: string },
) {
  const siteUrl = getSiteUrl();

  return {
    "@context": "https://schema.org",
    "@type": "HowTo",
    name: options?.name ?? "How to improve car listing photos with Shoturo",
    description:
      options?.description ??
      "Upload a real car photo, improve background and lighting, then export a cleaner listing image.",
    totalTime: "PT10M",
    url: `${siteUrl}${path}`,
    step: steps.map((item, index) => ({
      "@type": "HowToStep",
      position: index + 1,
      name: item.title,
      text: item.description,
      image: `${siteUrl}${item.image}`,
    })),
  };
}
