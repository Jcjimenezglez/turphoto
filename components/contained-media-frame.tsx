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

const naturalSizeCache = new Map<string, { width: number; height: number }>();

function readCachedNaturalSize(src: string) {
  return naturalSizeCache.get(src) ?? null;
}

function writeCachedNaturalSize(src: string, size: { width: number; height: number }) {
  naturalSizeCache.set(src, size);
}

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
  const [naturalSize, setNaturalSize] = useState<{ width: number; height: number } | null>(
    () => readCachedNaturalSize(src)
  );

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

  const syncNaturalSize = useCallback((img: HTMLImageElement, imageSrc = src) => {
    if (img.naturalWidth > 0 && img.naturalHeight > 0) {
      const next = { width: img.naturalWidth, height: img.naturalHeight };
      writeCachedNaturalSize(imageSrc, next);
      setNaturalSize(next);
      return true;
    }
    return false;
  }, [src]);

  useLayoutEffect(() => {
    const cached = readCachedNaturalSize(src);
    if (cached) {
      setNaturalSize(cached);
    }

    const img = imgRef.current;
    if (!img) {
      if (!cached) setNaturalSize(null);
      return;
    }
    if (img.complete && img.naturalWidth > 0 && img.naturalHeight > 0) {
      syncNaturalSize(img, src);
      return;
    }
    // Keep prior/cached size while the next image decodes so the frame never
    // collapses into intrinsic-image layout (expanded flash → snap).
    if (!cached) setNaturalSize(null);
  }, [src, syncNaturalSize]);

  const handleLoad = useCallback(
    (e: SyntheticEvent<HTMLImageElement>) => {
      syncNaturalSize(e.currentTarget, src);
      onLoad?.(e);
    },
    [onLoad, src, syncNaturalSize]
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
      className={cn("relative flex h-full w-full items-center justify-center overflow-hidden bg-transparent", className)}
      onClick={onFrameClick}
    >
      <div
        className="relative overflow-hidden"
        style={
          box
            ? { width: box.width, height: box.height }
            : {
                // Explicit stage fill while measuring — never rely on max-* alone,
                // or the img sizes to intrinsic pixels and then snaps down.
                position: "absolute",
                inset: 0,
              }
        }
      >
        <img
          ref={imgRef}
          src={src}
          alt={alt}
          className={cn(
            "absolute inset-0 h-full w-full",
            box ? "object-cover" : "object-contain object-center",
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
