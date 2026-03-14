"use client";

import { useState, useCallback, useRef } from "react";
import { cn } from "@/lib/utils";

type Props = {
  beforeSrc: string;
  afterSrc: string;
  beforeLabel?: string;
  afterLabel?: string;
  className?: string;
};

export function BeforeAfterSlider({
  beforeSrc,
  afterSrc,
  beforeLabel = "Original",
  afterLabel = "Improved",
  className,
}: Props) {
  const [position, setPosition] = useState(50);
  const containerRef = useRef<HTMLDivElement>(null);

  const handleMove = useCallback(
    (clientX: number) => {
      const el = containerRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const x = Math.max(0, Math.min(100, ((clientX - rect.left) / rect.width) * 100));
      setPosition(x);
    },
    []
  );

  const handleMouseMove = useCallback(
    (e: MouseEvent) => handleMove(e.clientX),
    [handleMove]
  );

  const handleMouseUp = () => {
    window.removeEventListener("mousemove", handleMouseMove);
    window.removeEventListener("mouseup", handleMouseUp);
  };

  const handleMouseDownFull = (e: React.MouseEvent) => {
    e.preventDefault();
    handleMove(e.clientX);
    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("mouseup", handleMouseUp);
  };

  const handleTouchMove = useCallback(
    (e: TouchEvent) => {
      if (e.touches.length) handleMove(e.touches[0].clientX);
    },
    [handleMove]
  );

  const handleTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length) handleMove(e.touches[0].clientX);
    window.addEventListener("touchmove", handleTouchMove, { passive: true });
    window.addEventListener("touchend", () => {
      window.removeEventListener("touchmove", handleTouchMove);
    });
  };

  return (
    <div
      ref={containerRef}
      className={cn("relative aspect-[4/3] w-full max-w-2xl mx-auto overflow-hidden rounded-none border border-border shadow-xl", className)}
    >
      {/* Improved (right side - background) */}
      <img
        src={afterSrc}
        alt={afterLabel}
        className="absolute inset-0 w-full h-full object-contain"
        draggable={false}
      />
      {/* Original (left side - clipped overlay) */}
      <div
        className="absolute inset-0 overflow-hidden"
        style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
      >
        <img
          src={beforeSrc}
          alt={beforeLabel}
          className="absolute inset-0 w-full h-full object-contain object-[left_top]"
          style={{ width: "100%" }}
          draggable={false}
        />
      </div>
      {/* Slider handle - wider hit area for easier drag */}
      <div
        className="absolute top-0 bottom-0 w-4 cursor-ew-resize z-10 flex items-center justify-center -translate-x-1/2"
        style={{ left: `${position}%` }}
        onMouseDown={handleMouseDownFull}
        onTouchStart={handleTouchStart}
        role="slider"
        aria-valuenow={position}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={`Compare before and after: ${Math.round(position)}%`}
      >
        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-white border-2 border-border shadow-lg flex items-center justify-center pointer-events-none">
          <svg
            className="w-4 h-4 text-foreground"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <path d="M15 19l-7-7 7-7" />
            <path d="M9 5l7 7-7 7" />
          </svg>
        </div>
      </div>
      {/* Labels - left = Original (offset right on desktop to avoid Close button), right = Improved */}
      <span
        className="absolute left-3 top-3 md:left-14 rounded-md bg-black/60 px-2 py-1 text-xs font-medium text-white z-20 transition-opacity"
        style={{ opacity: position > 15 ? 1 : 0 }}
      >
        {beforeLabel}
      </span>
      <span
        className="absolute right-3 top-3 rounded-md bg-black/60 px-2 py-1 text-xs font-medium text-white z-20 transition-opacity"
        style={{ opacity: position < 85 ? 1 : 0 }}
      >
        {afterLabel}
      </span>
    </div>
  );
}
