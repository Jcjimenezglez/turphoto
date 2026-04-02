import Link from "next/link";
import Image from "next/image";
import {
  getFooterPlatformLinks,
  getFooterToolLinks,
  getFooterUseCaseLinks,
} from "@/lib/seo/marketing-pages";

export function Footer() {
  const toolLinks = getFooterToolLinks();
  const platformLinks = getFooterPlatformLinks();
  const useCaseLinks = getFooterUseCaseLinks();

  return (
    <footer className="w-full border-t border-border/70 bg-background">
      <div className="container mx-auto max-w-6xl px-4 py-12 md:px-8 md:py-20 lg:max-w-7xl lg:py-24">
        <div className="grid gap-12 text-left md:grid-cols-[minmax(0,1.2fr)_repeat(4,minmax(0,1fr))]">
          <div className="flex flex-col gap-4">
            <Link href="/" className="flex items-center text-foreground">
              <Image
                src="/logotipo.png?v=3"
                alt="Shoturo"
                width={110}
                height={35}
                className="h-[35px] w-[110px] object-contain object-left"
              />
            </Link>
            <p className="max-w-xs text-sm text-muted-foreground">
              AI photo editor for product and listing photos. Upload a real image,
              improve the background and lighting, and create a cleaner result in
              minutes.
            </p>
          </div>
          <nav className="flex flex-col gap-2" aria-label="Footer navigation">
            <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
              Core
            </p>
            <Link
              href="/product"
              className="text-sm text-muted-foreground transition-colors hover:text-foreground"
            >
              Product
            </Link>
            <Link
              href="/pricing"
              className="text-sm text-muted-foreground transition-colors hover:text-foreground"
            >
              Packages
            </Link>
            <Link
              href="/compare"
              className="text-sm text-muted-foreground transition-colors hover:text-foreground"
            >
              Compare
            </Link>
            <Link
              href="/tools"
              className="text-sm text-muted-foreground transition-colors hover:text-foreground"
            >
              Tools
            </Link>
            <Link
              href="/platforms"
              className="text-sm text-muted-foreground transition-colors hover:text-foreground"
            >
              Platforms
            </Link>
            <Link
              href="/use-cases"
              className="text-sm text-muted-foreground transition-colors hover:text-foreground"
            >
              Use Cases
            </Link>
            <Link
              href="/testimonials"
              className="text-sm text-muted-foreground transition-colors hover:text-foreground"
            >
              Testimonials
            </Link>
            <Link
              href="/faq"
              className="text-sm text-muted-foreground transition-colors hover:text-foreground"
            >
              FAQs
            </Link>
            <Link
              href="/privacy"
              className="text-sm text-muted-foreground transition-colors hover:text-foreground"
            >
              Privacy
            </Link>
            <Link
              href="/terms"
              className="text-sm text-muted-foreground transition-colors hover:text-foreground"
            >
              Terms
            </Link>
          </nav>
          <nav className="flex flex-col gap-2" aria-label="Tools">
            <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
              Tools
            </p>
            {toolLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="text-sm text-muted-foreground transition-colors hover:text-foreground"
              >
                {link.label}
              </Link>
            ))}
          </nav>
          <nav className="flex flex-col gap-2" aria-label="Platforms">
            <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
              Platforms
            </p>
            {platformLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="text-sm text-muted-foreground transition-colors hover:text-foreground"
              >
                {link.label}
              </Link>
            ))}
          </nav>
          <nav className="flex flex-col gap-2" aria-label="Use case pages">
            <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
              Use Cases
            </p>
            {useCaseLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="text-sm text-muted-foreground transition-colors hover:text-foreground"
              >
                {link.label}
              </Link>
            ))}
          </nav>
          <nav className="flex flex-col gap-2" aria-label="Compare guides">
            <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
              Compare Guides
            </p>
            <Link href="/compare/shoturo-vs-chatgpt" className="text-sm text-muted-foreground transition-colors hover:text-foreground">
              vs ChatGPT
            </Link>
            <Link href="/compare/shoturo-vs-gemini" className="text-sm text-muted-foreground transition-colors hover:text-foreground">
              vs Gemini
            </Link>
            <Link href="/compare/shoturo-vs-midjourney" className="text-sm text-muted-foreground transition-colors hover:text-foreground">
              vs Midjourney
            </Link>
            <Link href="/compare/shoturo-vs-canva" className="text-sm text-muted-foreground transition-colors hover:text-foreground">
              vs Canva
            </Link>
            <Link href="/compare/shoturo-vs-car-photo-booth" className="text-sm text-muted-foreground transition-colors hover:text-foreground">
              vs Car Photo Booth
            </Link>
          </nav>
        </div>
        <div className="mt-12 border-t border-border pt-8 text-sm text-muted-foreground">
          © {new Date().getFullYear()} Shoturo. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
