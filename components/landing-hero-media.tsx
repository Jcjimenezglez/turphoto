import Image from "next/image";
import { LandingHeroSliderTrigger } from "@/components/landing-hero-slider-trigger";

const HERO_BEFORE = "/demo/before.webp";
const HERO_AFTER = "/demo/after.webp";
const HERO_SIZES = "(min-width: 1024px) 896px, 100vw";

type Props = {
  videoSrc?: string | null;
};

export function LandingHeroMedia({ videoSrc = null }: Props) {
  if (videoSrc) {
    return (
      <video
        src={videoSrc}
        autoPlay
        muted
        loop
        playsInline
        className="h-full w-full object-cover"
        aria-label="Shoturo demo"
      />
    );
  }

  return (
    <div className="relative h-full w-full">
      <Image
        src={HERO_AFTER}
        alt="Car listing photo improved with Shoturo"
        fill
        className="object-cover"
        sizes={HERO_SIZES}
        priority
        fetchPriority="high"
      />
      <span className="absolute right-3 top-3 z-10 rounded-md bg-black/60 px-2 py-1 text-xs font-medium text-white">
        After
      </span>
      <LandingHeroSliderTrigger
        beforeSrc={HERO_BEFORE}
        afterSrc={HERO_AFTER}
        beforeLabel="Before"
        afterLabel="After"
        sizes={HERO_SIZES}
      />
    </div>
  );
}
