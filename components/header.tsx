import Link from "next/link";

export function Header() {
  return (
    <header className="sticky top-0 z-50 w-full border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-14 items-center justify-between px-4 md:px-6">
        <Link href="/" className="font-semibold text-lg text-foreground">
          Supervideo
        </Link>
        <nav className="flex items-center gap-6">
          <Link
            href="/pricing"
            className="text-sm text-muted-foreground transition-colors hover:text-foreground"
          >
            Pricing
          </Link>
          <span className="rounded-md border border-border bg-background px-4 py-2 text-sm font-medium text-foreground">
            Get Started
          </span>
        </nav>
      </div>
    </header>
  );
}
