import Link from "next/link";
import { buttonVariants } from "@/lib/button-variants";

export function Header() {
  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/60 bg-background/80 backdrop-blur-xl supports-[backdrop-filter]:bg-background/70">
      <div className="container flex h-16 items-center justify-between px-4 md:px-6">
        <Link href="/" className="flex items-center gap-3 text-foreground">
          <span className="flex h-9 w-9 items-center justify-center rounded-2xl bg-foreground text-sm font-semibold text-background shadow-sm">
            S
          </span>
          <span className="text-lg font-semibold tracking-tight">Supervideo</span>
        </Link>
        <nav className="hidden items-center gap-6 md:flex">
          <span className="text-sm text-muted-foreground">Pricing</span>
          <span className="text-sm text-muted-foreground">Blog</span>
          <span className="text-sm text-muted-foreground">Affiliate</span>
          <span className="text-sm text-muted-foreground">Login</span>
        </nav>
        <div className="flex items-center gap-3">
          <Link
            href="/pricing"
            className="hidden text-sm text-muted-foreground transition-colors hover:text-foreground sm:inline-flex"
          >
            Pricing
          </Link>
          <span
            className={`${buttonVariants({ size: "sm" })} cursor-default rounded-xl px-4`}
          >
            Get Started
          </span>
        </div>
      </div>
    </header>
  );
}
