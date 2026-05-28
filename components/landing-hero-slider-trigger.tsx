"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import type { BeforeAfterSliderProps } from "@/components/before-after-slider";

const BeforeAfterSlider = dynamic(
  () => import("@/components/before-after-slider").then((mod) => mod.BeforeAfterSlider),
  { ssr: false }
);

type Props = BeforeAfterSliderProps & {
  compareLabel?: string;
};

export function LandingHeroSliderTrigger({
  compareLabel = "Compare before & after",
  ...sliderProps
}: Props) {
  const [showSlider, setShowSlider] = useState(false);

  if (!showSlider) {
    return (
      <button
        type="button"
        onClick={() => setShowSlider(true)}
        className="absolute bottom-4 left-1/2 z-20 -translate-x-1/2 rounded-full border border-white/20 bg-black/70 px-4 py-2 text-sm font-medium text-white shadow-lg backdrop-blur-sm transition-colors hover:bg-black/85 focus:outline-none focus-visible:ring-2 focus-visible:ring-white/80"
      >
        {compareLabel}
      </button>
    );
  }

  return (
    <div className="absolute inset-0">
      <BeforeAfterSlider {...sliderProps} imageLoading="eager" priority />
    </div>
  );
}
