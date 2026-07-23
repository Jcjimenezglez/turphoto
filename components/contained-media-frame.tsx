"use client";

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ImgHTMLAttributes,
  type ReactNode,
  type SyntheticEvent,
} from "react";
import { getContainedImageRect } from "@/lib/contained-image-rect";
import { cn } from "@/lib/utils";

type ContainedMediaFrameProps = {
  src: string;
  alt: string;
  children?: ReactNode;
  className?: string;
  imgClassName?: string;
  onFrameClick?: () => void;
} & Omit<ImgHTMLAttributes<HTMLImageElement>, "src" | "alt" | "className" | "children">;

/**
 * Centers an object-contain image and sizes a frame to the rendered image rect
 * so overlays (loading, identifying, selection) only cover the photo — not letterboxing.
 */
export function ContainedMediaFrame({
  src,
  alt,
  children,
  className,
  imgClassName,
  onFrameClick,
  onLoad,
  ...imgProps
}: ContainedMediaFrameProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const [stageSize, setStageSize] = useState({ width: 0, height: 0 });
  const [naturalSize, setNaturalSize] = useState<{ width: number; height: number } | null>(null);

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const update = () => {
      const { width, height } = el.getBoundingClientRect();
      if (width > 0 && height > 0) setStageSize({ width, height });
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const syncNaturalSize = useCallback((img: HTMLImageElement) => {
    if (img.naturalWidth > 0 && img.naturalHeight > 0) {
      setNaturalSize({ width: img.naturalWidth, height: img.naturalHeight });
      return true;
    }
    return false;
  }, []);

  useLayoutEffect(() => {
    const img = imgRef.current;
    // Reset and sync in the same layout pass. A separate useEffect(null) after
    // this would wipe cached sizes when onLoad is skipped.
    if (!img) {
      setNaturalSize(null);
      return;
    }
    if (img.complete && img.naturalWidth > 0 && img.naturalHeight > 0) {
      setNaturalSize({ width: img.naturalWidth, height: img.naturalHeight });
      return;
    }
    setNaturalSize(null);
  }, [src]);

  const handleLoad = useCallback(
    (e: SyntheticEvent<HTMLImageElement>) => {
      syncNaturalSize(e.currentTarget);
      onLoad?.(e);
    },
    [onLoad, syncNaturalSize]
  );

  const box = useMemo(() => {
    if (!naturalSize || stageSize.width <= 0 || stageSize.height <= 0) {
      return null;
    }
    return getContainedImageRect(
      stageSize.width,
      stageSize.height,
      naturalSize.width,
      naturalSize.height
    );
  }, [naturalSize, stageSize]);

  return (
    <div
      ref={stageRef}
      className={cn("relative flex h-full w-full items-center justify-center bg-transparent", className)}
      onClick={onFrameClick}
    >
      <div
        className="relative overflow-hidden"
        style={
          box
            ? { width: box.width, height: box.height }
            : { maxWidth: "100%", maxHeight: "100%" }
        }
      >
        <img
          ref={imgRef}
          src={src}
          alt={alt}
          className={cn(
            box
              ? "absolute inset-0 h-full w-full object-cover"
              : "block max-h-full max-w-full object-contain object-center",
            imgClassName
          )}
          onLoad={handleLoad}
          {...imgProps}
        />
        {children}
      </div>
    </div>
  );
}
