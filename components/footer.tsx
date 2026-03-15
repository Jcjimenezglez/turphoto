import Link from "next/link";
import Image from "next/image";

export function Footer() {
  return (
    <footer className="w-full border-t border-border/70 bg-background">
      <div className="container mx-auto max-w-6xl px-4 py-12 md:px-8 md:py-20 lg:max-w-7xl lg:py-24">
        <div className="flex flex-row gap-12 items-start text-left">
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
            <Link
              href="/product"
              className="text-sm text-muted-foreground transition-colors hover:text-foreground"
            >
              Product
            </Link>
            <Link
              href="/usa/miami"
              className="text-sm text-muted-foreground transition-colors hover:text-foreground"
            >
              Miami Locations
            </Link>
            <Link
              href="/usa/turo-photo-checklist"
              className="text-sm text-muted-foreground transition-colors hover:text-foreground"
            >
              Turo Checklist
            </Link>
            <Link
              href="/testimonials"
              className="text-sm text-muted-foreground transition-colors hover:text-foreground"
            >
              Testimonials
            </Link>
            <Link
              href="/pricing"
              className="text-sm text-muted-foreground transition-colors hover:text-foreground"
            >
              Packages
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
        </div>
        <div className="mt-12 border-t border-border pt-8 text-sm text-muted-foreground">
          © {new Date().getFullYear()} Shoturo. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
