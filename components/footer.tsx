import Link from "next/link";

const FOOTER_LINKS = {
  Product: [
    { label: "Pricing", href: "/pricing" },
    { label: "Creator", href: "/create" },
    { label: "Affiliate Program", href: "#" },
  ],
  Resources: [
    { label: "Blog", href: "#" },
    { label: "Contact", href: "#" },
    { label: "Community", href: "#" },
  ],
};

export function Footer() {
  return (
    <footer className="w-full border-t border-border/70 bg-background">
      <div className="container mx-auto max-w-6xl px-4 py-12 md:px-6 md:py-16">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-4">
            <Link href="/" className="flex items-center gap-3 text-foreground">
              <span className="flex h-9 w-9 items-center justify-center rounded-2xl bg-foreground text-sm font-semibold text-background">
                S
              </span>
              <span className="font-semibold tracking-tight">Supervideo</span>
            </Link>
            <p className="max-w-xs text-sm text-muted-foreground">
              Create faceless AI videos for YouTube Shorts and TikTok with script,
              voiceover, visuals, captions, and publishing in one flow.
            </p>
          </div>
          <div>
            <h3 className="text-sm font-medium text-foreground">Product</h3>
            <ul className="mt-4 space-y-3">
              {FOOTER_LINKS.Product.map((l) => (
                <li key={l.label}>
                  <Link
                    href={l.href}
                    className="text-sm text-muted-foreground transition-colors hover:text-foreground"
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="text-sm font-medium text-foreground">Resources</h3>
            <ul className="mt-4 space-y-3">
              {FOOTER_LINKS.Resources.map((l) => (
                <li key={l.label}>
                  <Link
                    href={l.href}
                    className="text-sm text-muted-foreground transition-colors hover:text-foreground"
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="text-sm font-medium text-foreground">Channels</h3>
            <ul className="mt-4 space-y-3 text-sm text-muted-foreground">
              <li>YouTube Shorts</li>
              <li>TikTok</li>
              <li>Faceless storytelling</li>
            </ul>
          </div>
        </div>
        <div className="mt-12 border-t border-border pt-8 text-sm text-muted-foreground">
          © {new Date().getFullYear()} Supervideo. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
