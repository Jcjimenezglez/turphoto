"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { BeforeAfterSliderProps } from "@/components/before-after-slider";

const ClientBeforeAfterSlider = dynamic(
  () => import("@/components/before-after-slider").then((mod) => mod.BeforeAfterSlider),
  { ssr: false }
);

export function DeferredBeforeAfterSlider(props: BeforeAfterSliderProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [shouldLoad, setShouldLoad] = useState(false);

  useEffect(() => {
    const node = containerRef.current;
    if (!node || shouldLoad) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setShouldLoad(true);
          observer.disconnect();
        }
      },
      { rootMargin: "300px 0px" }
    );

    observer.observe(node);

    return () => observer.disconnect();
  }, [shouldLoad]);

  return (
    <div ref={containerRef} className="relative h-full w-full min-w-0 overflow-hidden rounded-none">
      {shouldLoad ? (
        <ClientBeforeAfterSlider {...props} />
      ) : (
        <>
          <Image
            src={props.afterSrc}
            alt={props.afterAlt ?? props.afterLabel ?? "Improved"}
            fill
            sizes={props.sizes ?? "100vw"}
            className="object-cover"
            loading="lazy"
            quality={90}
          />
          <span className="absolute right-3 top-3 z-20 rounded-md bg-black/60 px-2 py-1 text-xs font-medium text-white">
            {props.afterLabel ?? "Improved"}
          </span>
        </>
      )}
    </div>
  );
}
