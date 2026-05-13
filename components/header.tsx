"use client";

import Image from "next/image";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { useState } from "react";
import { MarketingCtaLink } from "@/components/marketing-cta-link";

const navLinkClass =
  "shrink-0 text-sm text-muted-foreground transition-colors hover:text-foreground focus:text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background rounded-[12px] px-2 py-1 whitespace-nowrap";

const mobileNavLinkClass =
  "block rounded-[12px] px-3 py-2 text-sm text-foreground transition-colors hover:bg-muted focus:outline-none focus-visible:ring-2 focus-visible:ring-ring";

export function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  return (
    <header className="fixed top-0 left-0 right-0 z-50 w-full border-b border-border/60 bg-background/80 backdrop-blur-xl supports-[backdrop-filter]:bg-background/70">
      <div className="mx-auto grid h-16 w-full max-w-6xl grid-cols-[auto_1fr_auto] items-center gap-3 px-4 md:grid-cols-[auto_minmax(0,1fr)_auto] md:gap-4 md:px-8 lg:max-w-7xl">
        <div className="flex min-w-0 items-center">
          <Link
            href="/"
            className="flex items-center text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background rounded-[12px]"
            aria-label="Shoturo - Home"
          >
            <Image
              src="/logotipo.png?v=3"
              alt="Shoturo"
              width={110}
              height={35}
              className="h-[35px] w-[110px] object-contain object-left"
            />
          </Link>
        </div>
        <nav
          className="scrollbar-hide hidden min-w-0 items-center justify-center gap-3 overflow-x-auto md:flex md:gap-5 lg:gap-8"
          aria-label="Main navigation"
        >
          <Link href="/platforms/turo" className={navLinkClass}>
            For Turo Hosts
          </Link>
          <Link href="/pricing" className={navLinkClass}>
            Pricing
          </Link>
          <Link href="/compare" className={navLinkClass}>
            Compare
          </Link>
          <Link href="/use-cases" className={navLinkClass}>
            Use Cases
          </Link>
          <Link href="/testimonials" className={navLinkClass}>
            Testimonials
          </Link>
          <Link href="/product" className={navLinkClass}>
            Product
          </Link>
        </nav>
        <div className="hidden min-w-0 shrink-0 items-center justify-end gap-2 md:flex">
          <Link
            href="/sign-in"
            className="text-sm text-muted-foreground transition-colors hover:text-foreground focus:text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 rounded-[12px] px-2 py-1"
          >
            Login
          </Link>
          <MarketingCtaLink
            size="sm"
            emphasis="header"
            ariaLabel="Upgrade my Turo photos — view pricing and photo packages"
          />
        </div>
        <div className="flex items-center justify-end md:hidden">
          <button
            type="button"
            aria-expanded={isMenuOpen}
            aria-controls="mobile-navigation"
            aria-label={isMenuOpen ? "Close menu" : "Open menu"}
            onClick={() => setIsMenuOpen((open) => !open)}
            className="inline-flex items-center gap-2 rounded-[12px] border border-border bg-background px-3 py-2 text-sm font-medium text-foreground shadow-sm transition-colors hover:bg-muted focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {isMenuOpen ? <X className="h-4 w-4" aria-hidden /> : <Menu className="h-4 w-4" aria-hidden />}
            <span>Menu</span>
          </button>
        </div>
      </div>
      {isMenuOpen ? (
        <div
          id="mobile-navigation"
          className="border-t border-border/60 bg-background px-4 py-4 shadow-lg md:hidden"
        >
          <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
            <Link href="/platforms/turo" className={mobileNavLinkClass} onClick={() => setIsMenuOpen(false)}>
              For Turo Hosts
            </Link>
            <Link href="/pricing" className={mobileNavLinkClass} onClick={() => setIsMenuOpen(false)}>
              Pricing
            </Link>
            <Link href="/compare" className={mobileNavLinkClass} onClick={() => setIsMenuOpen(false)}>
              Compare
            </Link>
            <Link href="/use-cases" className={mobileNavLinkClass} onClick={() => setIsMenuOpen(false)}>
              Use Cases
            </Link>
            <Link href="/testimonials" className={mobileNavLinkClass} onClick={() => setIsMenuOpen(false)}>
              Testimonials
            </Link>
            <Link href="/product" className={mobileNavLinkClass} onClick={() => setIsMenuOpen(false)}>
              Product
            </Link>
            <Link href="/sign-in" className={mobileNavLinkClass} onClick={() => setIsMenuOpen(false)}>
              Login
            </Link>
            <div className="pt-2">
              <MarketingCtaLink
                size="sm"
                emphasis="header"
                className="w-full justify-center"
                ariaLabel="Upgrade my Turo photos — view pricing and photo packages"
                onClick={() => setIsMenuOpen(false)}
              />
            </div>
          </nav>
        </div>
      ) : null}
    </header>
  );
}
