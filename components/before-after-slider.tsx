"use client";

import Image from "next/image";
import { useState, useCallback, useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

export type BeforeAfterSliderProps = {
  beforeSrc: string;
  afterSrc: string;
  beforeLabel?: string;
  afterLabel?: string;
  beforeAlt?: string;
  afterAlt?: string;
  className?: string;
  imageLoading?: "eager" | "lazy";
  priority?: boolean;
  sizes?: string;
  unoptimized?: boolean;
  quality?: number;
  /** Homepage polish only — defaults preserve tool/SEO templates. */
  variant?: "default" | "home";
  /** Cover fills the frame; contain shows the full photo (tool results). */
  imageFit?: "cover" | "contain";
};

/**
 * Classic before/after slider: both images fill the parent frame with object-cover
 * so the container outline and both sides always match height.
 */
export function BeforeAfterSlider({
  beforeSrc,
  afterSrc,
  beforeLabel = "Original",
  afterLabel = "Improved",
  beforeAlt,
  afterAlt,
  className,
  imageLoading = "lazy",
  priority = false,
  sizes = "100vw",
  unoptimized = false,
  quality = 90,
  variant = "default",
  imageFit = "cover",
}: BeforeAfterSliderProps) {
  const isHome = variant === "home";
  const objectClass = imageFit === "contain" ? "object-contain" : "object-cover";
  const [position, setPosition] = useState(50);
  const containerRef = useRef<HTMLDivElement>(null);
  const beforeClipRef = useRef<HTMLDivElement>(null);
  const afterClipRef = useRef<HTMLDivElement>(null);
  const handleRef = useRef<HTMLDivElement>(null);
  const labelBeforeRef = useRef<HTMLSpanElement>(null);
  const labelAfterRef = useRef<HTMLSpanElement>(null);
  const latestXRef = useRef<number | null>(null);
  const pendingXRef = useRef<number | null>(null);
  const rafRef = useRef<number | null>(null);

  const applyVisualPosition = useCallback((x: number) => {
    if (beforeClipRef.current) beforeClipRef.current.style.clipPath = `inset(0 ${100 - x}% 0 0)`;
    if (afterClipRef.current) afterClipRef.current.style.clipPath = `inset(0 0 0 ${x}%)`;
    if (handleRef.current) handleRef.current.style.left = `${x}%`;
    if (labelBeforeRef.current) labelBeforeRef.current.style.opacity = x > 15 ? "1" : "0";
    if (labelAfterRef.current) labelAfterRef.current.style.opacity = x < 85 ? "1" : "0";
  }, []);

  const flushVisualPosition = useCallback(() => {
    rafRef.current = null;
    if (pendingXRef.current === null) return;
    const x = pendingXRef.current;
    latestXRef.current = x;
    applyVisualPosition(x);
  }, [applyVisualPosition]);

  const handleMove = useCallback(
    (clientX: number) => {
      const el = containerRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      if (rect.width <= 0) return;
      const x = Math.max(0, Math.min(100, ((clientX - rect.left) / rect.width) * 100));
      pendingXRef.current = x;
      if (rafRef.current === null) {
        rafRef.current = window.requestAnimationFrame(flushVisualPosition);
      }
    },
    [flushVisualPosition]
  );

  const handlePointerMove = useCallback(
    (e: PointerEvent) => {
      handleMove(e.clientX);
    },
    [handleMove]
  );

  const stopDragging = useCallback(() => {
    window.removeEventListener("pointermove", handlePointerMove);
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (pendingXRef.current !== null) {
      latestXRef.current = pendingXRef.current;
      applyVisualPosition(pendingXRef.current);
    }
    if (latestXRef.current !== null) setPosition(latestXRef.current);
  }, [applyVisualPosition, handlePointerMove]);

  const handlePointerDown = (e: React.PointerEvent) => {
    e.preventDefault();
    handleMove(e.clientX);
    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    window.addEventListener("pointerup", stopDragging, { once: true });
    window.addEventListener("pointercancel", stopDragging, { once: true });
  };

  useEffect(() => {
    applyVisualPosition(position);
  }, [applyVisualPosition, position]);

  useEffect(() => {
    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", stopDragging);
      window.removeEventListener("pointercancel", stopDragging);
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
      }
    };
  }, [handlePointerMove, stopDragging]);

  return (
    <div
      ref={containerRef}
      className={cn(
        "relative h-full w-full min-w-0 overflow-hidden rounded-none",
        imageFit === "contain" && "bg-muted/30",
        className
      )}
      onPointerDown={handlePointerDown}
    >
      <div
        ref={afterClipRef}
        className="absolute inset-0 overflow-hidden will-change-[clip-path]"
        style={{ clipPath: `inset(0 0 0 ${position}%)` }}
      >
        <Image
          src={afterSrc}
          alt={afterAlt ?? afterLabel}
          fill
          sizes={sizes}
          unoptimized={unoptimized}
          className={cn(objectClass, "object-center")}
          loading={priority ? undefined : imageLoading}
          preload={priority}
          fetchPriority={priority ? "high" : "auto"}
          quality={quality}
          draggable={false}
        />
      </div>
      <div
        ref={beforeClipRef}
        className="absolute inset-0 overflow-hidden will-change-[clip-path]"
        style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
      >
        <Image
          src={beforeSrc}
          alt={beforeAlt ?? beforeLabel}
          fill
          sizes={sizes}
          unoptimized={unoptimized}
          className={cn(objectClass, "object-center")}
          loading={imageLoading}
          fetchPriority={priority ? "high" : "auto"}
          quality={quality}
          draggable={false}
        />
      </div>
      <div
        ref={handleRef}
        className="absolute top-0 bottom-0 z-10 flex w-12 min-w-12 -translate-x-1/2 cursor-ew-resize items-center justify-center touch-none select-none"
        style={{ left: `${position}%` }}
        role="slider"
        aria-valuenow={position}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={`Compare before and after: ${Math.round(position)}%`}
      >
        <div
          className={cn(
            "pointer-events-none absolute left-1/2 top-1/2 flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-border bg-white shadow-lg",
            isHome && "border-black/10 shadow-md"
          )}
        >
          <span
            className={cn(
              "h-2.5 w-2.5 rounded-full",
              isHome ? "bg-brand" : "hidden"
            )}
            aria-hidden
          />
          {!isHome ? (
            <Image
              src="/icon.png"
              alt=""
              width={20}
              height={20}
              className="h-5 w-5 object-contain"
              aria-hidden
            />
          ) : null}
        </div>
      </div>
      <span
        ref={labelBeforeRef}
        className={cn(
          "absolute left-3 top-3 z-20 px-2 py-1 text-xs font-medium text-white transition-opacity duration-150",
          isHome ? "rounded-full bg-black/55 backdrop-blur-sm" : "rounded-md bg-black/60"
        )}
        style={{ opacity: position > 15 ? 1 : 0 }}
      >
        {beforeLabel}
      </span>
      <span
        ref={labelAfterRef}
        className={cn(
          "absolute right-3 top-3 z-20 px-2 py-1 text-xs font-medium text-white transition-opacity duration-150",
          isHome ? "rounded-full bg-black/55 backdrop-blur-sm" : "rounded-md bg-black/60"
        )}
        style={{ opacity: position < 85 ? 1 : 0 }}
      >
        {afterLabel}
      </span>
    </div>
  );
}
