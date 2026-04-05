import type { Metadata } from "next";
import { Suspense } from "react";
import { Inter } from "next/font/google";
import { MarketingAnalytics } from "@/components/marketing-analytics";
import { SkipLink } from "@/components/skip-link";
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
      description:
        "AI photo editor for product and listing photos. Upload a real image, improve the background and lighting, and create a cleaner listing-ready result.",
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      name: "Shoturo",
      url: SITE_URL,
      description:
        "Upload a real photo and turn it into a cleaner product or listing image with AI background replacement and lighting enhancement.",
      publisher: { "@id": `${SITE_URL}/#organization` },
    },
  ],
};

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "Shoturo - AI Photo Editor for Listing Photos",
  description:
    "Upload a real photo and turn it into a cleaner product or listing image with AI background replacement and lighting enhancement.",
  openGraph: {
    title: "Shoturo - AI Photo Editor for Listing Photos",
    description:
      "Upload a real photo and turn it into a cleaner product or listing image with AI background replacement and lighting enhancement.",
    url: SITE_URL,
    siteName: "Shoturo",
    type: "website",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Before and after listing photo improved with AI",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Shoturo - AI Photo Editor for Listing Photos",
    description:
      "Upload a real photo and turn it into a cleaner product or listing image with AI background replacement and lighting enhancement.",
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
    <html lang="en" className={inter.variable} suppressHydrationWarning>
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
        </Suspense>
        <div id="portal-root" />
        <SkipLink />
        {children}
      </body>
    </html>
  );
}
