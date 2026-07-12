import Link from "next/link";
import Image from "next/image";
import {
  getFooterPlatformLinks,
  getFooterToolLinks,
  getFooterUseCaseLinks,
} from "@/lib/seo/marketing-pages";
import { getContactMailto } from "@/lib/site-url";

export function Footer() {
  const toolLinks = getFooterToolLinks();
  const platformLinks = getFooterPlatformLinks();
  const useCaseLinks = getFooterUseCaseLinks();
  const locationAndGuideLinks = [
    { href: "/platforms/turo", label: "Turo listing photos" },
    { href: "/blog/turo-listing-photo-checklist-for-hosts", label: "Turo photo checklist" },
    { href: "/blog/turo-listing-photo-mistakes-that-cost-clicks", label: "Turo photo mistakes" },
    { href: "/blog/turo-listing-photos-click-through-and-bookings", label: "Turo photo CTR guide" },
    { href: "/blog", label: "Blog" },
    { href: "/use-cases", label: "Use cases overview" },
  ];
  const compareGuideLinks = [
    { href: "/compare/shoturo-vs-spyne", label: "Spyne alternative" },
    { href: "/compare/shoturo-vs-car-studio-ai", label: "vs Car Studio AI" },
    { href: "/compare/shoturo-vs-autofox", label: "Autofox alternative" },
    { href: "/compare/shoturo-vs-motorcut", label: "MotorCut alternative" },
    { href: "/compare/shoturo-vs-carbg", label: "CarBG alternative" },
  ];

  return (
    <footer className="w-full border-t border-border/70 bg-background">
      <div className="container mx-auto max-w-6xl px-4 py-12 md:px-8 md:py-20 lg:max-w-7xl lg:py-24">
        <div className="grid gap-12 text-left md:grid-cols-[minmax(0,1.2fr)_repeat(5,minmax(0,1fr))]">
          <div className="flex flex-col gap-4">
            <Link href="/" className="flex items-center text-foreground">
              <Image
                src="/logotipo.png?v=3"
                alt="Shoturo"
                width={110}
                height={35}
                className="h-[35px] w-[110px] object-contain object-left"
              />
            </Link>
            <p className="max-w-xs text-sm text-muted-foreground">
              AI photo editor for Turo and car listing photos. Upload a real car photo,
              improve the background and lighting, and create a cleaner listing image
              in minutes.
            </p>
          </div>
          <nav className="flex flex-col gap-2" aria-label="Footer navigation">
            <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
              Core
            </p>
            <Link
              href="/platforms/turo"
              className="text-sm text-muted-foreground transition-colors hover:text-foreground"
            >
              Turo listing photos
            </Link>
            <Link
              href="/pricing"
              className="text-sm text-muted-foreground transition-colors hover:text-foreground"
            >
              Pricing
            </Link>
            <Link
              href="/product"
              className="text-sm text-muted-foreground transition-colors hover:text-foreground"
            >
              Product
            </Link>
            <Link
              href="/tools"
              className="text-sm text-muted-foreground transition-colors hover:text-foreground"
            >
              Tools
            </Link>
            <Link
              href="/compare"
              className="text-sm text-muted-foreground transition-colors hover:text-foreground"
            >
              Compare
            </Link>
            <Link
              href="/use-cases"
              className="text-sm text-muted-foreground transition-colors hover:text-foreground"
            >
              Use Cases
            </Link>
            <Link
              href="/testimonials"
              className="text-sm text-muted-foreground transition-colors hover:text-foreground"
            >
              Testimonials
            </Link>
            <Link
              href="/faq"
              className="text-sm text-muted-foreground transition-colors hover:text-foreground"
            >
              FAQs
            </Link>
            <Link
              href="/blog"
              className="text-sm text-muted-foreground transition-colors hover:text-foreground"
            >
              Blog
            </Link>
            <Link
              href="/privacy"
              className="text-sm text-muted-foreground transition-colors hover:text-foreground"
            >
              Privacy
            </Link>
            <Link
              href="/terms"
              className="text-sm text-muted-foreground transition-colors hover:text-foreground"
            >
              Terms
            </Link>
            <Link
              href="/affiliates"
              className="text-sm text-muted-foreground transition-colors hover:text-foreground"
            >
              Affiliates
            </Link>
            <a
              href={getContactMailto()}
              className="text-sm text-muted-foreground transition-colors hover:text-foreground"
            >
              Contact
            </a>
          </nav>
          <nav className="flex flex-col gap-2" aria-label="Tools">
            <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
              Tools
            </p>
            {toolLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                prefetch={false}
                className="text-sm text-muted-foreground transition-colors hover:text-foreground"
              >
                {link.label}
              </Link>
            ))}
          </nav>
          <nav className="flex flex-col gap-2" aria-label="Platforms">
            <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
              Platforms
            </p>
            {platformLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                prefetch={false}
                className="text-sm text-muted-foreground transition-colors hover:text-foreground"
              >
                {link.label}
              </Link>
            ))}
          </nav>
          <nav className="flex flex-col gap-2" aria-label="Use case pages">
            <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
              Use Cases
            </p>
            {useCaseLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                prefetch={false}
                className="text-sm text-muted-foreground transition-colors hover:text-foreground"
              >
                {link.label}
              </Link>
            ))}
          </nav>
          <nav className="flex flex-col gap-2" aria-label="Location and guide pages">
            <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
              Guides
            </p>
            {locationAndGuideLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                prefetch={false}
                className="text-sm text-muted-foreground transition-colors hover:text-foreground"
              >
                {link.label}
              </Link>
            ))}
          </nav>
          <nav className="flex flex-col gap-2" aria-label="Compare guides">
            <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
              Compare Guides
            </p>
            {compareGuideLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                prefetch={false}
                className="text-sm text-muted-foreground transition-colors hover:text-foreground"
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </div>
        <div className="mt-12 border-t border-border pt-8 text-sm text-muted-foreground">
          © {new Date().getFullYear()} Shoturo. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
