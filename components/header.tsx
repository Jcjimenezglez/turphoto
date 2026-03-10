import Link from "next/link";
import { buttonVariants } from "@/lib/button-variants";

export function Header() {
  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/60 bg-background/80 backdrop-blur-xl supports-[backdrop-filter]:bg-background/70">
      <div className="container flex h-16 items-center justify-between px-4 md:px-6">
        <Link
          href="/"
          className="flex items-center gap-3 text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background rounded-[12px]"
          aria-label="Supervideo home"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-[12px] bg-foreground text-sm font-semibold text-background shadow-sm" aria-hidden="true">
            S
          </span>
          <span className="text-lg font-semibold tracking-tight">Supervideo</span>
        </Link>
        <nav className="hidden items-center gap-6 md:flex" aria-label="Main navigation">
          <Link href="/pricing" className="text-sm text-muted-foreground transition-colors hover:text-foreground focus:text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 rounded-[12px] px-2 py-1">
            Pricing
          </Link>
          <span className="text-sm text-muted-foreground" aria-disabled="true">Blog</span>
          <span className="text-sm text-muted-foreground" aria-disabled="true">Affiliate</span>
          <span className="text-sm text-muted-foreground" aria-disabled="true">Login</span>
        </nav>
        <div className="flex items-center gap-3">
          <Link
            href="/pricing"
            className="hidden text-sm text-muted-foreground transition-colors hover:text-foreground focus:text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 rounded-[12px] px-2 py-1 sm:inline-flex"
          >
            Pricing
          </Link>
          <Link
            href="/sign-up"
            className={`${buttonVariants({ size: "sm" })} px-4`}
            aria-label="Get started"
          >
            Get Started
          </Link>
        </div>
      </div>
    </header>
  );
}
