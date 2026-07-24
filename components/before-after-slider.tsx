"use client";

import Image from "next/image";
import { useState, useCallback, useEffect, useRef } from "react";
import { getContainedImageRect } from "@/lib/contained-image-rect";
import { cn } from "@/lib/utils";

type Dimensions = { width: number; height: number };

function useImageDimensions(src: string): Dimensions | null {
  const [dims, setDims] = useState<Dimensions | null>(null);

  useEffect(() => {
    setDims(null);
    const img = new window.Image();
    const apply = () => {
      if (img.naturalWidth > 0 && img.naturalHeight > 0) {
        setDims({ width: img.naturalWidth, height: img.naturalHeight });
      }
    };
    img.onload = apply;
    img.src = src;
    if (img.complete) apply();
  }, [src]);

  return dims;
}

function useContainerSize(ref: React.RefObject<HTMLDivElement | null>): Dimensions | null {
  const [size, setSize] = useState<Dimensions | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const update = () => {
      const { width, height } = el.getBoundingClientRect();
      if (width > 0 && height > 0) setSize({ width, height });
    };

    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, [ref]);

  return size;
}

export type BeforeAfterSliderProps = {
  beforeSrc: string;
  afterSrc: string;
  beforeLabel?: string;
  afterLabel?: string;
  className?: string;
  imageLoading?: "eager" | "lazy";
  priority?: boolean;
  sizes?: string;
  unoptimized?: boolean;
  quality?: number;
};

/**
 * Classic before/after slider: both images fill the same frame with object-cover
 * so mismatched aspect ratios never leave a shorter Before side.
 */
export function BeforeAfterSlider({
  beforeSrc,
  afterSrc,
  beforeLabel = "Original",
  afterLabel = "Improved",
  className,
  imageLoading = "lazy",
  priority = false,
  sizes = "100vw",
  unoptimized = false,
  quality = 82,
}: BeforeAfterSliderProps) {
  const [position, setPosition] = useState(50);
  const stageRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const beforeClipRef = useRef<HTMLDivElement>(null);
  const afterClipRef = useRef<HTMLDivElement>(null);
  const handleRef = useRef<HTMLDivElement>(null);
  const labelBeforeRef = useRef<HTMLSpanElement>(null);
  const labelAfterRef = useRef<HTMLSpanElement>(null);
  const latestXRef = useRef<number | null>(null);
  const pendingXRef = useRef<number | null>(null);
  const rafRef = useRef<number | null>(null);
  const afterDims = useImageDimensions(afterSrc);
  const stageSize = useContainerSize(stageRef);

  // Size the frame to the After image contained in the stage (matches desktop Compare).
  // Both images then cover that frame so Before/After always share the same height.
  const compareBox =
    afterDims && stageSize && stageSize.width > 0 && stageSize.height > 0
      ? getContainedImageRect(
          stageSize.width,
          stageSize.height,
          afterDims.width,
          afterDims.height
        )
      : null;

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
      ref={stageRef}
      className={cn("relative h-full w-full min-w-0 overflow-hidden rounded-none", className)}
    >
      <div
        ref={containerRef}
        className="absolute overflow-hidden"
        style={
          compareBox
            ? {
                left: compareBox.left,
                top: compareBox.top,
                width: compareBox.width,
                height: compareBox.height,
              }
            : { inset: 0 }
        }
        onPointerDown={handlePointerDown}
      >
        <div
          ref={afterClipRef}
          className="absolute inset-0 overflow-hidden will-change-[clip-path]"
          style={{ clipPath: `inset(0 0 0 ${position}%)` }}
        >
          <Image
            src={afterSrc}
            alt={afterLabel}
            fill
            sizes={sizes}
            unoptimized={unoptimized}
            className="object-cover object-center"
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
            alt={beforeLabel}
            fill
            sizes={sizes}
            unoptimized={unoptimized}
            className="object-cover object-center"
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
          <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-white border-2 border-border shadow-lg flex items-center justify-center pointer-events-none">
            <Image src="/icon.png" alt="" width={20} height={20} className="w-5 h-5 object-contain" aria-hidden />
          </div>
        </div>
        <span
          ref={labelBeforeRef}
          className="absolute left-3 top-3 z-20 rounded-md bg-black/60 px-2 py-1 text-xs font-medium text-white transition-opacity duration-150"
          style={{ opacity: position > 15 ? 1 : 0 }}
        >
          {beforeLabel}
        </span>
        <span
          ref={labelAfterRef}
          className="absolute right-3 top-3 z-20 rounded-md bg-black/60 px-2 py-1 text-xs font-medium text-white transition-opacity duration-150"
          style={{ opacity: position < 85 ? 1 : 0 }}
        >
          {afterLabel}
        </span>
      </div>
    </div>
  );
}
