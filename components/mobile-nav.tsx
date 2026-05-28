"use client";

import Link from "next/link";
import { Menu, X } from "lucide-react";
import { useState } from "react";
import {
  MarketingCtaLink,
  MARKETING_PRIMARY_CTA_ARIA_LABEL,
} from "@/components/marketing-cta-link";

const mobileNavLinkClass =
  "block rounded-[12px] px-3 py-2 text-sm text-foreground transition-colors hover:bg-muted focus:outline-none focus-visible:ring-2 focus-visible:ring-ring";

export function MobileNav() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  return (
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
      {isMenuOpen ? (
        <div
          id="mobile-navigation"
          className="absolute left-0 right-0 top-16 border-t border-border/60 bg-background px-4 py-4 shadow-lg"
        >
          <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
            <Link href="/use-cases" className={mobileNavLinkClass} onClick={() => setIsMenuOpen(false)}>
              Car listings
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
                ariaLabel={MARKETING_PRIMARY_CTA_ARIA_LABEL}
                onClick={() => setIsMenuOpen(false)}
              />
            </div>
          </nav>
        </div>
      ) : null}
    </div>
  );
}
