import Link from "next/link";
import Image from "next/image";
import {
  getFeaturedUsaLocations,
  getFeaturedUsaSpots,
  getUsaLocationHref,
  getUsaLightingPages,
} from "@/lib/seo/usa-pseo";

export function Footer() {
  const featuredLocations = [
    ...getFeaturedUsaLocations("miami"),
    ...getFeaturedUsaLocations("miami-beach"),
    ...getFeaturedUsaLocations("coral-gables"),
  ];
  const featuredSpots = [
    ...getFeaturedUsaSpots("miami"),
    ...getFeaturedUsaSpots("miami-beach"),
    ...getFeaturedUsaSpots("coral-gables"),
  ];
  const lightingPages = getUsaLightingPages();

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
              Professional car photos in minutes. Upload from your driveway, replace the background with AI, enhance lighting. Perfect for Turo hosts, car sellers, and dealerships.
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
            <p className="pt-3 text-xs font-semibold uppercase tracking-widest text-muted-foreground">
              Compare
            </p>
            <Link
              href="/compare"
              className="text-sm text-muted-foreground transition-colors hover:text-foreground"
            >
              All comparisons
            </Link>
            <Link
              href="/compare/shoturo-vs-chatgpt"
              className="text-sm text-muted-foreground transition-colors hover:text-foreground"
            >
              vs ChatGPT
            </Link>
            <Link
              href="/compare/shoturo-vs-gemini"
              className="text-sm text-muted-foreground transition-colors hover:text-foreground"
            >
              vs Gemini
            </Link>
            <Link
              href="/compare/shoturo-vs-midjourney"
              className="text-sm text-muted-foreground transition-colors hover:text-foreground"
            >
              vs Midjourney
            </Link>
            <Link
              href="/compare/shoturo-vs-canva"
              className="text-sm text-muted-foreground transition-colors hover:text-foreground"
            >
              vs Canva
            </Link>
            <Link
              href="/compare/shoturo-vs-car-photo-booth"
              className="text-sm text-muted-foreground transition-colors hover:text-foreground"
            >
              vs Car Photo Booth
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
          <nav className="flex flex-col gap-2" aria-label="USA guides">
            <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
              USA Guides
            </p>
            <Link
              href="/usa/miami"
              className="text-sm text-muted-foreground transition-colors hover:text-foreground"
            >
              Miami
            </Link>
            <Link
              href="/usa/miami-beach"
              className="text-sm text-muted-foreground transition-colors hover:text-foreground"
            >
              Miami Beach
            </Link>
            <Link
              href="/usa/turo-photo-locations"
              className="text-sm text-muted-foreground transition-colors hover:text-foreground"
            >
              Turo Photo Locations
            </Link>
            <Link
              href="/usa/turo-photo-lighting"
              className="text-sm text-muted-foreground transition-colors hover:text-foreground"
            >
              Turo Photo Lighting
            </Link>
            <Link
              href="/usa/turo-photo-checklist"
              className="text-sm text-muted-foreground transition-colors hover:text-foreground"
            >
              Turo Checklist
            </Link>
          </nav>
          <nav className="flex flex-col gap-2" aria-label="Lighting pages">
            <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
              Lighting
            </p>
            {lightingPages.map((page) => (
              <Link
                key={page.slug}
                href={`/usa/lighting/${page.slug}`}
                className="text-sm text-muted-foreground transition-colors hover:text-foreground"
              >
                {page.name}
              </Link>
            ))}
          </nav>
          <nav className="flex flex-col gap-2" aria-label="Featured Miami-Dade neighborhoods">
            <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
              Neighborhoods
            </p>
            {featuredLocations.map((location) => (
              <Link
                key={location.id}
                href={getUsaLocationHref(location)}
                className="text-sm text-muted-foreground transition-colors hover:text-foreground"
              >
                {location.name}
              </Link>
            ))}
          </nav>
          <nav className="flex flex-col gap-2" aria-label="Featured Miami iconic spots">
            <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
              Iconic Spots
            </p>
            {featuredSpots.map((spot) => (
              <Link
                key={spot.id}
                href={getUsaLocationHref(spot)}
                className="text-sm text-muted-foreground transition-colors hover:text-foreground"
              >
                {spot.name}
              </Link>
            ))}
          </nav>
        </div>
        <div className="mt-12 border-t border-border pt-8 text-sm text-muted-foreground">
          © {new Date().getFullYear()} Shoturo. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
