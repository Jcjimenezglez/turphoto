import Link from "next/link";
import Image from "next/image";
import {
  getFooterPlatformLinks,
  getFooterToolLinks,
  getFooterUseCaseLinks,
} from "@/lib/seo/marketing-pages";
import { getContactMailto } from "@/lib/site-url";
import { MARKETING_SHELL } from "@/lib/marketing-section";

export function Footer() {
  const toolLinks = getFooterToolLinks();
  const platformLinks = getFooterPlatformLinks();
  const useCaseLinks = getFooterUseCaseLinks();
  const resourceLinks = [
    { href: "/glossary", label: "Glossary" },
    { href: "/background-library", label: "Background library" },
    { href: "/batch", label: "Batch editor" },
    { href: "/customer-stories", label: "Customer stories" },
    { href: "/tools/category/background-editing", label: "Background editing tools" },
    { href: "/tools/category/photo-enhancement", label: "Photo enhancement tools" },
    { href: "/tools/category/batch-editing", label: "Batch editing tools" },
    { href: "/tools/category/resize-export", label: "Resize & export tools" },
    { href: "/blog", label: "Blog" },
    { href: "/compare", label: "Compare" },
    { href: "/testimonials", label: "Testimonials" },
    { href: "/product", label: "Product overview" },
    { href: "/blog/turo-listing-photo-checklist-for-hosts", label: "Turo photo checklist" },
    { href: "/blog/turo-listing-photo-mistakes-that-cost-clicks", label: "Turo photo mistakes" },
    { href: "/blog/turo-listing-photos-click-through-and-bookings", label: "Turo photo CTR guide" },
    { href: "/compare/shoturo-vs-spyne", label: "Spyne alternative" },
    { href: "/compare/shoturo-vs-autofox", label: "Autofox alternative" },
    { href: "/compare/shoturo-vs-motorcut", label: "MotorCut alternative" },
    { href: "/compare/shoturo-vs-carbg", label: "CarBG alternative" },
    { href: "/compare/shoturo-vs-photoroom", label: "PhotoRoom alternative" },
    { href: "/compare/shoturo-vs-remove-bg", label: "remove.bg alternative" },
  ];

  return (
    <footer className="w-full border-t border-black/[0.06] bg-background">
      <div className={`${MARKETING_SHELL} py-12 md:py-20 lg:py-24`}>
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
              AI photo editor for car photography. Upload a real car photo, improve the
              background and lighting, and create a cleaner listing image in minutes.
            </p>
            <div className="flex flex-col gap-2 pt-2">
              <Link
                href="/pricing"
                className="text-sm text-muted-foreground transition-colors hover:text-foreground"
              >
                Pricing
              </Link>
              <Link
                href="/about"
                className="text-sm text-muted-foreground transition-colors hover:text-foreground"
              >
                About
              </Link>
              <Link
                href="/faq"
                className="text-sm text-muted-foreground transition-colors hover:text-foreground"
              >
                FAQs
              </Link>
              <Link
                href="/affiliates"
                className="text-sm text-muted-foreground transition-colors hover:text-foreground"
              >
                Affiliates
              </Link>
              <a
                href={getContactMailto()}
                className="text-sm text-muted-foreground transition-colors hover:text-foreground"
              >
                Contact
              </a>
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
            </div>
          </div>
          <nav className="flex flex-col gap-2" aria-label="Tools">
            <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-muted-foreground">
              Tools
            </p>
            {toolLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                prefetch={false}
                className="text-sm text-muted-foreground transition-colors hover:text-foreground"
              >
                {link.label}
              </Link>
            ))}
            <Link
              href="/tools"
              className="text-sm text-muted-foreground transition-colors hover:text-foreground"
            >
              All tools
            </Link>
          </nav>
          <nav className="flex flex-col gap-2" aria-label="Platforms">
            <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-muted-foreground">
              Platforms
            </p>
            {platformLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                prefetch={false}
                className="text-sm text-muted-foreground transition-colors hover:text-foreground"
              >
                {link.label}
              </Link>
            ))}
          </nav>
          <nav className="flex flex-col gap-2" aria-label="Use case pages">
            <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-muted-foreground">
              Use Cases
            </p>
            {useCaseLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                prefetch={false}
                className="text-sm text-muted-foreground transition-colors hover:text-foreground"
              >
                {link.label}
              </Link>
            ))}
          </nav>
          <nav className="flex flex-col gap-2" aria-label="Resources">
            <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-muted-foreground">
              Resources
            </p>
            {resourceLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                prefetch={false}
                className="text-sm text-muted-foreground transition-colors hover:text-foreground"
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </div>
        <div className="mt-12 border-t border-black/[0.06] pt-8 text-sm text-muted-foreground">
          © {new Date().getFullYear()} Shoturo. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
