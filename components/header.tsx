import Link from "next/link";
import {
  MarketingCtaLink,
  MARKETING_PRIMARY_CTA_ARIA_LABEL,
} from "@/components/marketing-cta-link";
import { HomeLogoLink } from "@/components/home-logo-link";
import { MarketingDesktopNav } from "@/components/marketing-desktop-nav";
import { MobileNav } from "@/components/mobile-nav";
import { MARKETING_SHELL } from "@/lib/marketing-section";

export function Header() {
  return (
    <header className="fixed top-0 left-0 right-0 z-50 w-full border-b border-black/[0.05] bg-background/75 backdrop-blur-xl supports-[backdrop-filter]:bg-background/65">
      <div
        className={`relative grid h-14 w-full grid-cols-[auto_1fr_auto] items-center gap-3 md:h-16 md:grid-cols-[auto_minmax(0,1fr)_auto] md:gap-4 ${MARKETING_SHELL}`}
      >
        <div className="flex min-w-0 items-center">
          <HomeLogoLink />
        </div>
        <MarketingDesktopNav />
        <div className="hidden min-w-0 shrink-0 items-center justify-end gap-1.5 md:flex">
          <Link
            href="/sign-in"
            className="rounded-full px-3 py-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground focus:text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            Login
          </Link>
          <MarketingCtaLink
            size="sm"
            emphasis="header"
            ariaLabel={MARKETING_PRIMARY_CTA_ARIA_LABEL}
          />
        </div>
        <MobileNav />
      </div>
    </header>
  );
}
