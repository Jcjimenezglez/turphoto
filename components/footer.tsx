import Link from "next/link";

const FOOTER_LINKS = {
  Product: [
    { label: "Pricing", href: "/pricing" },
    { label: "Tools", href: "#" },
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
    <footer className="w-full border-t border-border bg-background">
      <div className="container mx-auto max-w-5xl px-4 py-12 md:px-6 md:py-16">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <Link href="/" className="font-semibold text-foreground">
              Supervideo
            </Link>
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
        </div>
        <div className="mt-12 border-t border-border pt-8 text-sm text-muted-foreground">
          © {new Date().getFullYear()} Supervideo. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
