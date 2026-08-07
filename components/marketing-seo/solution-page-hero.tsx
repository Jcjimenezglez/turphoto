import Image from "next/image";
import Link from "next/link";
import { MarketingCtaLink } from "@/components/marketing-cta-link";
import type { AppWorkflowPreset } from "@/lib/marketing-app-links";
import { LandingProofStrip } from "@/components/landing/landing-proof-strip";
import { MARKETING_SHELL } from "@/lib/marketing-section";
import { buttonVariants } from "@/lib/button-variants";
import { cn } from "@/lib/utils";

type SolutionPageHeroProps = {
  kicker: string;
  title: string;
  description: string;
  heroImages: string[];
  appPreset?: AppWorkflowPreset;
};

export function SolutionPageHero({
  kicker,
  title,
  description,
  heroImages,
  appPreset,
}: SolutionPageHeroProps) {
  const collage = heroImages.slice(0, 3);

  return (
    <section className="w-full border-b border-black/[0.06] bg-[#F6F5F2] pb-0 pt-10 md:pt-14">
      <div className={MARKETING_SHELL}>
        <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
          <div className="max-w-xl">
            <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-muted-foreground">
              {kicker}
            </p>
            <h1 className="mt-3 text-balance text-[2rem] font-medium leading-[1.12] tracking-tight text-foreground md:text-[2.75rem] lg:text-[3rem]">
              {title}
            </h1>
            <p className="mt-4 text-base leading-relaxed text-muted-foreground md:text-[17px]">
              {description}
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <MarketingCtaLink emphasis="home" appPreset={appPreset} />
              <Link
                href="/pricing"
                className={cn(
                  buttonVariants({ variant: "outline", size: "lg" }),
                  "h-11 min-h-11 rounded-full px-6 text-[15px] font-medium shadow-none"
                )}
              >
                See pricing
              </Link>
            </div>
          </div>

          {collage.length > 0 ? (
            <div className="relative mx-auto w-full max-w-lg lg:max-w-none">
              <div className="grid grid-cols-12 gap-3 md:gap-4">
                {collage[0] ? (
                  <div className="col-span-7 row-span-2 overflow-hidden rounded-2xl border border-black/[0.08] bg-white shadow-sm">
                    <div className="relative aspect-[4/5]">
                      <Image
                        src={collage[0]}
                        alt=""
                        fill
                        className="object-cover"
                        sizes="(min-width: 1024px) 40vw, 60vw"
                        priority
                      />
                    </div>
                  </div>
                ) : null}
                {collage[1] ? (
                  <div className="col-span-5 overflow-hidden rounded-2xl border border-black/[0.08] bg-white shadow-sm">
                    <div className="relative aspect-square">
                      <Image
                        src={collage[1]}
                        alt=""
                        fill
                        className="object-cover"
                        sizes="(min-width: 1024px) 20vw, 35vw"
                        priority
                      />
                    </div>
                  </div>
                ) : null}
                {collage[2] ? (
                  <div className="col-span-5 overflow-hidden rounded-2xl border border-black/[0.08] bg-white shadow-sm">
                    <div className="relative aspect-[5/4]">
                      <Image
                        src={collage[2]}
                        alt=""
                        fill
                        className="object-cover"
                        sizes="(min-width: 1024px) 20vw, 35vw"
                        priority
                      />
                    </div>
                  </div>
                ) : null}
              </div>
            </div>
          ) : null}
        </div>
      </div>
      <LandingProofStrip />
    </section>
  );
}
