import type { Metadata } from "next";
import { Suspense } from "react";
import { Analytics } from "@vercel/analytics/react";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import { MarketingAnalytics } from "@/components/marketing-analytics";
import { AttributionFirstTouch } from "@/components/attribution-first-touch";
import { AttributionMixpanelSync } from "@/components/attribution-mixpanel-sync";
import { SkipLink } from "@/components/skip-link";
import { TESTIMONIAL_RATING, TESTIMONIALS } from "@/lib/landing-testimonials";
import "./globals.css";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://shoturo.com";

const SCHEMA_ORG = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": `${SITE_URL}/#organization`,
      name: "Shoturo",
      url: SITE_URL,
      logo: `${SITE_URL}/icon.png`,
      aggregateRating: {
        "@type": "AggregateRating",
        ratingValue: TESTIMONIAL_RATING,
        reviewCount: TESTIMONIALS.length,
      },
      description:
        "AI photo editor for car listings. Upload a real car photo, improve the background and lighting, and create a cleaner image for Turo, marketplaces, and selling online.",
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      name: "Shoturo",
      url: SITE_URL,
      description:
        "Upload a real car photo and turn it into a cleaner listing image with better background and lighting using Shoturo.",
      publisher: { "@id": `${SITE_URL}/#organization` },
    },
  ],
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "AI Photo Editor for Car Listings | Shoturo",
  description:
    "AI photo editor for car listings. Upload a real car photo and turn it into a cleaner listing image with better background and lighting using Shoturo.",
  openGraph: {
    title: "AI Photo Editor for Car Listings | Shoturo",
    description:
      "AI photo editor for car listings. Upload a real car photo and turn it into a cleaner listing image with better background and lighting using Shoturo.",
    url: SITE_URL,
    siteName: "Shoturo",
    type: "website",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Before and after car photo improved with Shoturo",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "AI Photo Editor for Car Listings | Shoturo",
    description:
      "AI photo editor for car listings. Upload a real car photo and turn it into a cleaner listing image with better background and lighting using Shoturo.",
    images: ["/og-image.png"],
  },
  icons: {
    icon: "/icon.png",
    apple: "/icon.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${GeistSans.variable} ${GeistMono.variable}`}
      suppressHydrationWarning
    >
      <head>
        <meta name="google-site-verification" content="ZDh1JUwgcIsCFWAIKdRvb6QoUxxRJtouoMWGnWweBXw" />
        <link rel="icon" href="/icon.png?v=3" type="image/png" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(SCHEMA_ORG) }}
        />
      </head>
      <body className="antialiased" suppressHydrationWarning>
        <Suspense fallback={null}>
          <MarketingAnalytics />
          <AttributionFirstTouch />
          <AttributionMixpanelSync />
        </Suspense>
        <div id="portal-root" />
        <SkipLink />
        {children}
        <Analytics />
      </body>
    </html>
  );
}
