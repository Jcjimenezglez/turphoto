import Image from "next/image";
import Link from "next/link";
import {
  MarketingCtaLink,
  MARKETING_PRIMARY_CTA_ARIA_LABEL,
} from "@/components/marketing-cta-link";
import { MarketingDesktopNav } from "@/components/marketing-desktop-nav";
import { MobileNav } from "@/components/mobile-nav";
import { MARKETING_SHELL } from "@/lib/marketing-section";

export function Header() {
  return (
    <header className="fixed top-0 left-0 right-0 z-50 w-full border-b border-border/60 bg-background/80 backdrop-blur-xl supports-[backdrop-filter]:bg-background/70">
      <div className={`relative grid h-16 w-full grid-cols-[auto_1fr_auto] items-center gap-3 md:grid-cols-[auto_minmax(0,1fr)_auto] md:gap-4 ${MARKETING_SHELL}`}>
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
              priority
            />
          </Link>
        </div>
        <MarketingDesktopNav />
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
            ariaLabel={MARKETING_PRIMARY_CTA_ARIA_LABEL}
          />
        </div>
        <MobileNav />
      </div>
    </header>
  );
}
