import type { Metadata } from "next";
import Script from "next/script";
import { Inter } from "next/font/google";
import { SkipLink } from "@/components/skip-link";
import "./globals.css";

const GOOGLE_ADS_ID = "AW-17981379200";
const GA4_MEASUREMENT_ID = "G-RBPQ0XHD7P";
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
      description: "Professional car photos for Turo without a photographer. Upload driveway photos and get AI-enhanced shots with premium backgrounds.",
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      name: "Shoturo",
      url: SITE_URL,
      description: "Upload driveway photos and get professional shots with premium backgrounds, ready for Turo",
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
  title: "Shoturo - Professional car photos for Turo without a photographer",
  description: "Upload driveway photos and get professional shots with premium backgrounds, ready for Turo",
  openGraph: {
    title: "Shoturo - Professional car photos for Turo without a photographer",
    description: "Upload driveway photos and get professional shots with premium backgrounds, ready for Turo",
    url: SITE_URL,
    siteName: "Shoturo",
    type: "website",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Before and after: car photo improved with AI — driveway to professional background",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Shoturo - Professional car photos for Turo without a photographer",
    description: "Upload driveway photos and get professional shots with premium backgrounds, ready for Turo",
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
    <html lang="en" className={inter.variable}>
      <head>
        <meta name="google-site-verification" content="ZDh1JUwgcIsCFWAIKdRvb6QoUxxRJtouoMWGnWweBXw" />
        <link rel="icon" href="/icon.png?v=3" type="image/png" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(SCHEMA_ORG) }}
        />
      </head>
      <body className="antialiased">
        <Script
          src={`https://www.googletagmanager.com/gtag/js?id=${GOOGLE_ADS_ID}`}
          strategy="afterInteractive"
        />
        <Script id="google-ads" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', '${GOOGLE_ADS_ID}');
            gtag('config', '${GA4_MEASUREMENT_ID}');
          `}
        </Script>
        <div id="portal-root" />
        <SkipLink />
        {children}
      </body>
    </html>
  );
}
