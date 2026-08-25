import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { MarketingCtaLink } from "@/components/marketing-cta-link";
import { MarketingCtaBand } from "@/components/marketing-seo/marketing-cta-band";
import { MARKETING_SHELL, MARKETING_SHELL_NARROW } from "@/lib/marketing-section";
import { buttonVariants } from "@/lib/button-variants";
import { cn } from "@/lib/utils";
import { buildPageMetadata } from "@/lib/seo/page-metadata";
import { CONTACT_EMAIL, getContactMailto } from "@/lib/site-url";

export const metadata: Metadata = buildPageMetadata({
  title: "About Shoturo — Julio Jimenez",
  description:
    "Shoturo is a pay-per-credit AI photo editor for car listing photos. Founder Julio Jimenez built it in Miami to fix driveway photos without another shoot.",
  path: "/about",
  ogImage: "/og-image.png",
});

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-background">
      <section className="w-full border-b border-black/[0.06] bg-[#F6F5F2] pt-24 pb-12 md:pt-28 md:pb-16">
        <div className={MARKETING_SHELL}>
          <div className="mx-auto max-w-3xl text-center">
            <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-muted-foreground">
              About
            </p>
            <h1 className="mx-auto mt-3 max-w-3xl text-balance text-[2rem] font-medium leading-[1.12] tracking-tight text-foreground md:text-[2.75rem]">
              Built by a host who was tired of driveway photos
            </h1>
            <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-muted-foreground md:text-[17px]">
              Shoturo is a pay-per-credit AI photo editor for car listing photos.
              Change the background. Fix the light. Same car, listing-ready — for
              sellers, marketplaces, and dealers.
            </p>
          </div>
        </div>
      </section>

      <section className="w-full py-16 md:py-20">
        <div className={MARKETING_SHELL}>
          <div className="mx-auto grid max-w-4xl items-start gap-10 md:grid-cols-[minmax(0,220px)_minmax(0,1fr)] md:gap-14">
            <div className="mx-auto w-full max-w-[220px] text-center md:mx-0 md:text-left">
              <Image
                src="/testimonials/julio.png"
                alt="Julio Jimenez, founder of Shoturo"
                width={440}
                height={440}
                className="mx-auto aspect-square w-full rounded-2xl object-cover"
                sizes="220px"
                priority
              />
              <p className="mt-4 text-lg font-medium tracking-tight text-foreground">
                Julio Jimenez
              </p>
              <p className="mt-1 text-sm text-muted-foreground">
                Founder · Turo host, Miami
              </p>
              <a
                href={getContactMailto()}
                className="mt-3 inline-block text-sm text-foreground underline decoration-black/20 underline-offset-4 transition-colors hover:decoration-black/50"
              >
                {CONTACT_EMAIL}
              </a>
            </div>

            <div className="max-w-xl space-y-5 text-base leading-relaxed text-muted-foreground md:text-[17px]">
              <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-muted-foreground">
                Why I built this
              </p>
              <p className="text-foreground">
                I host a Tesla Model Y on Turo in Miami. The car was fine. The
                photos were not — driveway, lot, whatever light I had that day.
                Guests decide from the first image. Those shots cost the click.
              </p>
              <p>
                I did not want another photoshoot. I also did not want a wallpaper
                generator or a Photoshop session. I needed a tool that takes a
                real uploaded car photo, changes the background, and fixes the
                lighting without inventing a different car.
              </p>
              <p>
                That is Shoturo. One-time credit packs from $29.99. No
                subscription. You pay for finished listing photos.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="w-full bg-[#F6F5F2] py-16 md:py-20">
        <div className={MARKETING_SHELL_NARROW}>
          <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-muted-foreground">
            Who it is for
          </p>
          <h2 className="mt-3 text-[1.75rem] font-medium tracking-tight text-foreground md:text-[2.125rem]">
            Sellers, marketplaces, and dealers — not a Turo-only tool
          </h2>
          <p className="mt-4 text-base leading-relaxed text-muted-foreground md:text-[17px]">
            Turo is one listing channel I know from hosting. Shoturo is built for
            anyone publishing a real car photo: private sellers, marketplace
            listings, indie lots, rental hosts, and small dealer desks. Same job
            on every channel — a cleaner hero on the photo you already have.
          </p>
          <p className="mt-4 text-base leading-relaxed text-muted-foreground md:text-[17px]">
            Hosts in Miami have used it on real listings. Read{" "}
            <Link
              href="/testimonials"
              className="text-foreground underline decoration-black/20 underline-offset-4 hover:decoration-black/50"
            >
              testimonials
            </Link>{" "}
            or{" "}
            <Link
              href="/customer-stories"
              className="text-foreground underline decoration-black/20 underline-offset-4 hover:decoration-black/50"
            >
              customer stories
            </Link>
            .
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <MarketingCtaLink
              emphasis="home"
              label="Start with the $29.99 pack"
              href="/pricing"
              ariaLabel="Start with the $29.99 Shoturo credit pack"
            />
            <Link
              href="/pricing"
              className={cn(
                buttonVariants({ variant: "outline", size: "lg" }),
                "h-11 rounded-full px-6"
              )}
            >
              View pricing
            </Link>
          </div>
        </div>
      </section>

      <MarketingCtaBand
        title="Start with the $29.99 pack"
        description="One-time photo credits. No subscription. Upload a real car photo, change the background, fix the light."
        secondaryHref="/pricing"
        secondaryLabel="View pricing"
      />
    </div>
  );
}
