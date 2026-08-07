import Image from "next/image";
import Link from "next/link";
import { Upload } from "lucide-react";
import {
  MarketingCtaLink,
  MARKETING_PRIMARY_CTA_ARIA_LABEL,
} from "@/components/marketing-cta-link";
import { LandingProofStrip } from "@/components/landing/landing-proof-strip";
import type { SeoExample } from "@/lib/seo/marketing-pages";
import { MARKETING_SHELL } from "@/lib/marketing-section";

const QUICK_BENEFITS = [
  "Real car uploads",
  "Listing-ready in minutes",
  "One-time credit packs",
] as const;

type ToolPageHeroProps = {
  title: string;
  description: string;
  examples: SeoExample[];
  toolSlug?: string;
};

export function ToolPageHero({ title, description, examples, toolSlug }: ToolPageHeroProps) {
  const sampleExamples = examples.filter((e) => e.beforeImage).slice(0, 4);

  return (
    <section className="w-full border-b border-black/[0.06] bg-background pb-0 pt-8 md:pt-12">
      <div className={MARKETING_SHELL}>
        <div className="mx-auto max-w-3xl text-center">
          <h1 className="text-balance text-[2rem] font-medium leading-[1.12] tracking-tight text-foreground md:text-[2.75rem] lg:text-[3rem]">
            {title}
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-muted-foreground md:text-[17px]">
            {description}
          </p>
        </div>

        <div className="relative mx-auto mt-10 max-w-2xl">
          {sampleExamples.length > 0 ? (
            <div className="pointer-events-none absolute inset-0 hidden md:block" aria-hidden>
              {sampleExamples.map((example, index) => {
                const positions = [
                  "left-0 top-4 -rotate-6",
                  "right-0 top-8 rotate-6",
                  "bottom-6 left-4 rotate-3",
                  "bottom-4 right-2 -rotate-3",
                ];
                const image = example.afterImage ?? example.beforeImage;
                if (!image) return null;
                return (
                  <div
                    key={`${example.title}-${index}`}
                    className={`absolute w-[88px] overflow-hidden rounded-xl border border-black/[0.08] bg-white shadow-md ${positions[index] ?? positions[0]}`}
                  >
                    <div className="relative aspect-[4/3]">
                      <Image
                        src={image}
                        alt=""
                        fill
                        className="object-cover"
                        sizes="88px"
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          ) : null}

          <div className="relative z-10 flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-black/[0.12] bg-[#F6F5F2]/60 px-6 py-12 text-center md:py-16">
            <div className="flex size-12 items-center justify-center rounded-full bg-background shadow-sm">
              <Upload className="size-5 text-foreground/70" aria-hidden />
            </div>
            <div className="mt-6">
              <MarketingCtaLink
                emphasis="home"
                label="Start from a photo"
                ariaLabel={MARKETING_PRIMARY_CTA_ARIA_LABEL}
                appTool={toolSlug}
              />
            </div>
            <p className="mt-3 text-sm text-muted-foreground">
              Or drop an image after you sign in
            </p>
          </div>
        </div>

        {sampleExamples.length > 0 ? (
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3 md:hidden">
            <span className="text-sm text-muted-foreground">No image? Try one of these:</span>
            <div className="flex gap-2">
              {sampleExamples.slice(0, 3).map((example) => {
                const image = example.afterImage ?? example.beforeImage;
                if (!image) return null;
                return (
                  <div
                    key={example.title}
                    className="relative size-14 overflow-hidden rounded-lg border border-black/[0.08]"
                  >
                    <Image src={image} alt="" fill className="object-cover" sizes="56px" />
                  </div>
                );
              })}
            </div>
          </div>
        ) : null}

        <ul className="mx-auto mt-8 flex max-w-xl flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm text-muted-foreground">
          {QUICK_BENEFITS.map((benefit) => (
            <li key={benefit} className="flex items-center gap-2">
              <span className="size-1.5 rounded-full bg-foreground/40" aria-hidden />
              {benefit}
            </li>
          ))}
        </ul>
      </div>
      <LandingProofStrip />
    </section>
  );
}
