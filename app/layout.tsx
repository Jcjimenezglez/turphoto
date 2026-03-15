import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { SkipLink } from "@/components/skip-link";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Shoturo - Professional car photos for Turo without a photographer",
  description: "Upload driveway photos and get professional shots with premium backgrounds, ready for Turo",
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
      </head>
      <body className="antialiased">
        <div id="portal-root" />
        <SkipLink />
        {children}
      </body>
    </html>
  );
}
