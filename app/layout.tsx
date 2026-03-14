import type { Metadata } from "next";
import { ClerkProvider } from "@clerk/nextjs";
import { ThemeProvider } from "@/components/theme-provider";
import { Toaster } from "@/components/ui/sonner";
import { SkipLink } from "@/components/skip-link";
import "./globals.css";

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
    <html lang="en" suppressHydrationWarning>
      <head>
        <meta name="google-site-verification" content="ZDh1JUwgcIsCFWAIKdRvb6QoUxxRJtouoMWGnWweBXw" />
        <link rel="icon" href="/icon.png?v=2" type="image/png" />
        <link
          href="https://api.fontshare.com/css?f[]=general-sans@400,500,600,700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body
        className="antialiased"
        suppressHydrationWarning
      >
        <ClerkProvider signInForceRedirectUrl="/pricing" signUpForceRedirectUrl="/pricing">
          <ThemeProvider
            attribute="class"
            defaultTheme="light"
            forcedTheme="light"
            enableSystem={false}
            disableTransitionOnChange
          >
            <div id="portal-root" />
            <SkipLink />
            {children}
            <Toaster />
          </ThemeProvider>
        </ClerkProvider>
      </body>
    </html>
  );
}
