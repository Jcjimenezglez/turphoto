import Image from "next/image";
import Link from "next/link";
import { Star } from "lucide-react";
import { HOME_SHELL } from "@/lib/landing-home";
import { TESTIMONIAL_RATING, TESTIMONIALS } from "@/lib/landing-testimonials";

const PROOF_AVATARS = TESTIMONIALS.slice(0, 5);

export function LandingProofStrip() {
  return (
    <section className="mt-8 w-full border-y border-black/[0.06] bg-[#F6F5F2] py-8 md:mt-10 md:py-10">
      <div className={HOME_SHELL}>
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex -space-x-2" aria-hidden>
              {PROOF_AVATARS.map((t) => (
                <Image
                  key={t.name}
                  src={t.avatar}
                  alt=""
                  width={32}
                  height={32}
                  className="h-8 w-8 rounded-full border-2 border-[#F6F5F2] object-cover"
                />
              ))}
            </div>
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-0.5">
                {[1, 2, 3, 4, 5].map((i) => (
                  <Star
                    key={i}
                    className="h-3.5 w-3.5 fill-foreground text-foreground"
                    aria-hidden
                  />
                ))}
              </div>
              <p className="text-sm text-muted-foreground">
                <span className="font-medium text-foreground">{TESTIMONIAL_RATING}</span>
                {" · "}
                Trusted by car sellers and Turo hosts
              </p>
            </div>
          </div>
          <Link
            href="/testimonials"
            className="text-sm font-medium text-foreground underline-offset-4 transition-colors hover:underline"
          >
            See customer results →
          </Link>
        </div>
      </div>
    </section>
  );
}
