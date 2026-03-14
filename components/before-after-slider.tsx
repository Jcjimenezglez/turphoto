"use client";

import { useState, useCallback, useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

type Props = {
  beforeSrc: string;
  afterSrc: string;
  beforeLabel?: string;
  afterLabel?: string;
  className?: string;
  imageLoading?: "eager" | "lazy";
};

export function BeforeAfterSlider({
  beforeSrc,
  afterSrc,
  beforeLabel = "Original",
  afterLabel = "Improved",
  className,
  imageLoading = "lazy",
}: Props) {
  const [position, setPosition] = useState(50);
  const containerRef = useRef<HTMLDivElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);
  const handleRef = useRef<HTMLDivElement>(null);
  const labelBeforeRef = useRef<HTMLSpanElement>(null);
  const labelAfterRef = useRef<HTMLSpanElement>(null);
  const latestXRef = useRef<number | null>(null);
  const pendingXRef = useRef<number | null>(null);
  const rafRef = useRef<number | null>(null);

  const applyVisualPosition = useCallback((x: number) => {
    if (overlayRef.current) overlayRef.current.style.width = `${x}%`;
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
      const x = Math.max(0, Math.min(100, ((clientX - rect.left) / rect.width) * 100));
      pendingXRef.current = x;
      if (rafRef.current === null) {
        rafRef.current = window.requestAnimationFrame(flushVisualPosition);
      }
    },
    [flushVisualPosition]
  );

  const stopDragging = useCallback(() => {
    window.removeEventListener("pointermove", handlePointerMove);
    window.removeEventListener("pointerup", stopDragging);
    window.removeEventListener("pointercancel", stopDragging);
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (pendingXRef.current !== null) {
      latestXRef.current = pendingXRef.current;
      applyVisualPosition(pendingXRef.current);
    }
    if (latestXRef.current !== null) setPosition(latestXRef.current);
  }, [applyVisualPosition]);

  const handlePointerMove = useCallback(
    (e: PointerEvent) => handleMove(e.clientX),
    [handleMove]
  );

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
      className={cn("relative aspect-[4/3] w-full min-w-0 max-w-full overflow-hidden rounded-none border border-border shadow-xl md:max-w-2xl md:mx-auto", className)}
    >
      {/* Improved (right side - background) */}
      <img
        src={afterSrc}
        alt={afterLabel}
        className="absolute inset-0 w-full h-full object-cover"
        loading={imageLoading}
        fetchPriority={imageLoading === "eager" ? "high" : "low"}
        decoding="async"
        draggable={false}
      />
      {/* Original (left side - clipped overlay) */}
      <div
        ref={overlayRef}
        className="absolute inset-y-0 left-0 overflow-hidden will-change-[width]"
        style={{ width: `${position}%` }}
      >
        <img
          src={beforeSrc}
          alt={beforeLabel}
          className="absolute inset-0 w-full h-full object-cover object-[left_top]"
          loading={imageLoading}
          fetchPriority={imageLoading === "eager" ? "high" : "low"}
          decoding="async"
          draggable={false}
        />
      </div>
      {/* Slider handle - full area clickable (w-12 matches visible circle) */}
      <div
        ref={handleRef}
        className="absolute top-0 bottom-0 z-10 flex w-12 min-w-12 -translate-x-1/2 cursor-ew-resize items-center justify-center touch-none select-none"
        style={{ left: `${position}%` }}
        onPointerDown={handlePointerDown}
        role="slider"
        aria-valuenow={position}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={`Compare before and after: ${Math.round(position)}%`}
      >
        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-white border-2 border-border shadow-lg flex items-center justify-center pointer-events-none">
          <img src="/icon.png" alt="" className="w-5 h-5 object-contain" aria-hidden />
        </div>
      </div>
      {/* Labels - left = Original (hidden when slider near left), right = Improved (hidden when slider near right) */}
      <span
        ref={labelBeforeRef}
        className="absolute left-3 top-3 md:left-14 rounded-md bg-black/60 px-2 py-1 text-xs font-medium text-white z-20 transition-opacity duration-150"
        style={{ opacity: position > 15 ? 1 : 0 }}
      >
        {beforeLabel}
      </span>
      <span
        ref={labelAfterRef}
        className="absolute right-3 top-3 rounded-md bg-black/60 px-2 py-1 text-xs font-medium text-white z-20 transition-opacity duration-150"
        style={{ opacity: position < 85 ? 1 : 0 }}
      >
        {afterLabel}
      </span>
    </div>
  );
}
