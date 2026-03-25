"use client";

import { UserButton, useUser } from "@clerk/nextjs";
import Link from "next/link";
import Image from "next/image";
import { MarketingCtaLink } from "@/components/marketing-cta-link";
import { useToolAccessStatus } from "@/components/use-tool-access-status";

const navLinkClass =
  "shrink-0 text-sm text-muted-foreground transition-colors hover:text-foreground focus:text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background rounded-[12px] px-2 py-1 whitespace-nowrap";

export function Header() {
  const { isLoaded, isSignedIn } = useUser();
  const { hasAccess } = useToolAccessStatus();

  return (
    <header className="fixed top-0 left-0 right-0 z-50 w-full border-b border-border/60 bg-background/80 backdrop-blur-xl supports-[backdrop-filter]:bg-background/70">
      <div className="mx-auto grid h-16 w-full max-w-6xl grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-2 px-4 md:gap-4 md:px-8 lg:max-w-7xl">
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
        <nav
          className="scrollbar-hide flex min-w-0 items-center justify-center gap-3 overflow-x-auto md:gap-6 lg:gap-8"
          aria-label="Main navigation"
        >
          <Link href="/pricing" className={navLinkClass}>
            Packages
          </Link>
          <Link href="/compare" className={navLinkClass}>
            Compare
          </Link>
          <Link href="/testimonials" className={navLinkClass}>
            Testimonials
          </Link>
          <Link href="/product" className={navLinkClass}>
            Product
          </Link>
        </nav>
        <div className="flex min-w-0 shrink-0 items-center justify-end gap-2">
          {isLoaded && isSignedIn ? (
            <>
              <Link
                href="/home"
                className="hidden text-sm text-muted-foreground transition-colors hover:text-foreground focus:text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 rounded-[12px] px-2 py-1 sm:inline-flex"
              >
                Home
              </Link>
              <UserButton
                appearance={{
                  elements: {
                    avatarBox: "h-9 w-9",
                  },
                }}
              />
            </>
          ) : (
            <>
              {!hasAccess ? (
                <Link
                  href="/sign-in"
                  className="text-sm text-muted-foreground transition-colors hover:text-foreground focus:text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 rounded-[12px] px-2 py-1"
                >
                  Login
                </Link>
              ) : null}
              <MarketingCtaLink size="sm" className="px-4" />
            </>
          )}
        </div>
      </div>
    </header>
  );
}
