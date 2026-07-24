"use client";

import Link from "next/link";
import { ChevronDown, Menu, X } from "lucide-react";
import { useState } from "react";
import {
  MarketingCtaLink,
  MARKETING_PRIMARY_CTA_ARIA_LABEL,
} from "@/components/marketing-cta-link";
import {
  MARKETING_NAV_GROUPS,
  MARKETING_NAV_PRICING,
} from "@/lib/marketing-nav";
import { cn } from "@/lib/utils";

const mobileNavLinkClass =
  "block rounded-xl px-3 py-2 text-sm text-foreground transition-colors hover:bg-[#F6F5F2] focus:outline-none focus-visible:ring-2 focus-visible:ring-ring";

export function MobileNav() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [openGroupId, setOpenGroupId] = useState<string | null>("product");

  const close = () => setIsMenuOpen(false);

  return (
    <div className="flex shrink-0 items-center justify-end md:hidden">
      <button
        type="button"
        aria-expanded={isMenuOpen}
        aria-controls="mobile-navigation"
        aria-label={isMenuOpen ? "Close menu" : "Open menu"}
        onClick={() => setIsMenuOpen((open) => !open)}
        className="inline-flex items-center gap-2 rounded-full border border-black/10 bg-background px-3.5 py-2 text-sm font-medium text-foreground transition-colors hover:bg-[#F6F5F2] focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        {isMenuOpen ? <X className="h-4 w-4" aria-hidden /> : <Menu className="h-4 w-4" aria-hidden />}
        <span>Menu</span>
      </button>
      {isMenuOpen ? (
        <div
          id="mobile-navigation"
          className="absolute left-0 right-0 top-14 max-h-[calc(100dvh-3.5rem)] overflow-y-auto border-t border-black/[0.06] bg-background/95 px-6 py-4 shadow-lg backdrop-blur-xl md:top-16 md:px-10 lg:px-12"
        >
          <nav aria-label="Mobile navigation" className="flex flex-col gap-2">
            {MARKETING_NAV_GROUPS.map((group) => {
              const isOpen = openGroupId === group.id;
              return (
                <div key={group.id} className="rounded-2xl border border-black/[0.06]">
                  <button
                    type="button"
                    className="flex w-full items-center justify-between px-3 py-2.5 text-left text-sm font-medium text-foreground"
                    aria-expanded={isOpen}
                    onClick={() => setOpenGroupId(isOpen ? null : group.id)}
                  >
                    {group.label}
                    <ChevronDown
                      className={cn("h-4 w-4 transition-transform", isOpen && "rotate-180")}
                      aria-hidden
                    />
                  </button>
                  {isOpen ? (
                    <div className="border-t border-black/[0.06] px-1 py-1">
                      {group.items.map((item) => (
                        <Link
                          key={item.href}
                          href={item.href}
                          className={mobileNavLinkClass}
                          onClick={close}
                        >
                          <span className="font-medium">{item.label}</span>
                          <span className="mt-0.5 block text-xs text-muted-foreground">
                            {item.description}
                          </span>
                        </Link>
                      ))}
                    </div>
                  ) : null}
                </div>
              );
            })}
            <Link href={MARKETING_NAV_PRICING.href} className={mobileNavLinkClass} onClick={close}>
              {MARKETING_NAV_PRICING.label}
            </Link>
            <Link href="/sign-in" className={mobileNavLinkClass} onClick={close}>
              Login
            </Link>
            <div className="pt-2">
              <MarketingCtaLink
                size="sm"
                emphasis="header"
                className="w-full justify-center"
                ariaLabel={MARKETING_PRIMARY_CTA_ARIA_LABEL}
                onClick={close}
              />
            </div>
          </nav>
        </div>
      ) : null}
    </div>
  );
}
