"use client";

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * Full-width photo stage whose height matches the image aspect ratio (capped),
 * so landscape photos don't leave large empty bands above/below on mobile.
 */
export function MobileAdaptivePhotoStage({
  src,
  children,
  className,
  maxHeightRatio = 0.65,
  maxHeightPx = 560,
  fallbackHeightPx = 220,
}: {
  src: string;
  children: ReactNode;
  className?: string;
  /** Fraction of viewport height used as the portrait max. */
  maxHeightRatio?: number;
  maxHeightPx?: number;
  fallbackHeightPx?: number;
}) {
  const stageRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  const [viewportH, setViewportH] = useState(0);
  const [natural, setNatural] = useState<{ width: number; height: number } | null>(null);

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const update = () => {
      const next = el.getBoundingClientRect().width;
      if (next > 0) setWidth(next);
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const syncViewport = () => setViewportH(window.innerHeight);
    syncViewport();
    window.addEventListener("resize", syncViewport);
    return () => window.removeEventListener("resize", syncViewport);
  }, []);

  useEffect(() => {
    setNatural(null);
    const img = new window.Image();
    const apply = () => {
      if (img.naturalWidth > 0 && img.naturalHeight > 0) {
        setNatural({ width: img.naturalWidth, height: img.naturalHeight });
      }
    };
    img.onload = apply;
    img.src = src;
    if (img.complete) apply();
  }, [src]);

  const maxH = Math.min(
    maxHeightPx,
    viewportH > 0 ? viewportH * maxHeightRatio : maxHeightPx
  );

  const height = useMemo(() => {
    if (!natural || width <= 0) return Math.min(fallbackHeightPx, maxH);
    const ideal = width * (natural.height / natural.width);
    return Math.min(ideal, maxH);
  }, [fallbackHeightPx, maxH, natural, width]);

  return (
    <div
      ref={stageRef}
      className={cn("relative w-full overflow-hidden bg-transparent", className)}
      style={{ height }}
    >
      {children}
    </div>
  );
}
