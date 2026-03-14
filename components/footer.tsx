import Link from "next/link";
import Image from "next/image";

const FOOTER_LINKS = {
  Product: [
    { label: "Pricing", href: "/pricing" },
    { label: "Get started", href: "/pricing" },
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
      <div className="container mx-auto max-w-6xl px-4 py-12 md:px-8 md:py-20 lg:max-w-7xl lg:py-24">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-4">
            <Link href="/" className="flex items-center gap-2 text-foreground">
              <Image
                src="/isotipo.png"
                alt=""
                width={44}
                height={44}
                className="h-11 w-11 object-contain"
              />
              <span className="text-[20px] font-bold tracking-tight">Shoturo</span>
            </Link>
            <p className="max-w-xs text-sm text-muted-foreground">
              Professional car photos for Turo hosts. Upload, enhance, export—no photographer needed.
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
            <h3 className="text-sm font-medium text-foreground">For Turo hosts</h3>
            <ul className="mt-4 space-y-3 text-sm text-muted-foreground">
              <li>Car photography</li>
              <li>Turo listings</li>
              <li>AI enhancement</li>
            </ul>
          </div>
        </div>
        <div className="mt-12 border-t border-border pt-8 text-sm text-muted-foreground">
          © {new Date().getFullYear()} Shoturo. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
