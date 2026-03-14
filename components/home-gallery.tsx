"use client";

import Image from "next/image";
import { LazyMount } from "@/components/lazy-mount";
import { cn } from "@/lib/utils";
import { HOME_GALLERY_IMAGES, HOME_GALLERY_ENTRIES } from "@/lib/home-gallery-images";

const GALLERY_MAX_ROWS = 30;

/** Mobile pattern: w=3/1, s=1/1, ww=two 3/1 stacked, ss=two 1/1 stacked, 2=two cols always normal. */
const MOBILE_ROW_PATTERN: ("w" | "s" | "ww" | "ss" | 2)[] = [
  "w", "s", 2, "ww", "ss", 2, "w", "s", "ww", 2, "s", "w", "ss", 2, "ww", "ss",
];

function GalleryPlaceholder({ className }: { className?: string }) {
  return <div className={cn("w-full rounded-none bg-muted/40 animate-pulse", className)} aria-hidden />;
}

function GalleryImage({
  url,
  className,
  useCover,
  loading,
  fetchPriority,
  sizes,
  flip,
}: {
  url: string;
  className?: string;
  useCover: boolean;
  loading: "eager" | "lazy";
  fetchPriority: "high" | "low";
  sizes: string;
  flip?: boolean;
}) {
  return (
    <div
      className={cn(
        "group overflow-hidden rounded-none bg-muted/30 w-full min-w-0",
        "ring-1 ring-black/[0.04] dark:ring-white/[0.06]",
        "transition-all duration-300 ease-out",
        "hover:ring-black/[0.08] hover:dark:ring-white/[0.1]",
        "hover:shadow-lg hover:shadow-black/5 dark:hover:shadow-black/20",
        "hover:-translate-y-0.5",
        className
      )}
    >
      <img
        src={url}
        alt=""
        className={cn(
          "block w-full h-full transition-transform duration-500 ease-out group-hover:scale-[1.02]",
          useCover ? "object-cover object-center" : "h-auto object-contain",
          flip && "scale-x-[-1]"
        )}
        loading={loading}
        fetchPriority={fetchPriority}
        decoding="async"
        sizes={sizes}
        draggable={false}
      />
    </div>
  );
}

type HomeGalleryProps = {
  /** When true, hide logo and empty state (for landing page examples). */
  variant?: "home" | "landing";
};

export function HomeGallery({ variant = "home" }: HomeGalleryProps) {
  const images = HOME_GALLERY_IMAGES;
  const isLanding = variant === "landing";

  if (images.length === 0 && !isLanding) {
    return (
      <div className="w-full max-w-4xl mx-auto">
        <div className="hidden sm:flex justify-center mb-6 lg:mb-8">
          <Image
            src="/logotipo.png?v=3"
            alt="Shoturo"
            width={110}
            height={35}
            className="h-[35px] w-[110px] object-contain"
          />
        </div>
        <div className="flex min-h-[50vh] flex-col items-center justify-center px-6">
          <p className="text-center text-muted-foreground text-sm">
            Use <strong className="text-foreground">Add Photo</strong> below to select images
          </p>
        </div>
      </div>
    );
  }

  if (images.length === 0 && isLanding) return null;

  const rows: { urls: string[]; aspect: "w" | "s" | "ww" | "ss" | 2 }[] = [];
  let idx = 0;
  let patternIndex = 0;
  while (idx < images.length && rows.length < GALLERY_MAX_ROWS) {
    const slot = MOBILE_ROW_PATTERN[patternIndex % MOBILE_ROW_PATTERN.length];
    const count = slot === 2 || slot === "ww" || slot === "ss" ? 2 : 1;
    const slice = images.slice(idx, idx + count);
    if (slice.length > 0) rows.push({ urls: slice, aspect: slot });
    idx += count;
    patternIndex += 1;
  }

  return (
    <div className="w-full max-w-4xl mx-auto lg:max-w-5xl xl:max-w-6xl">
      {!isLanding && (
        <div className="hidden sm:flex justify-center mb-6 lg:mb-8">
          <Image
            src="/logotipo.png?v=3"
            alt="Shoturo"
            width={110}
            height={35}
            className="h-[35px] w-[110px] object-contain"
          />
        </div>
      )}
      {/* Mobile: controlled layout with varied aspect ratios */}
      <div className="flex flex-col gap-3 sm:hidden w-full">
        {rows.map((row, rowIdx) => {
          const isTwoCols = row.aspect === 2;
          const cellAspect =
            row.aspect === "w" || row.aspect === "ww"
              ? "aspect-[3/1]"
              : row.aspect === "s" || row.aspect === "ss"
                ? "aspect-square"
                : "";
          const useCover = !isTwoCols;
          return (
            <LazyMount
              key={rowIdx}
              eager={rowIdx < 2}
              rootMargin="600px"
              className={cn(
                "grid gap-3 w-full items-stretch",
                isTwoCols ? "grid-cols-2" : "grid-cols-1"
              )}
              fallback={
                <>
                  {row.urls.map((_, i) => (
                    <GalleryPlaceholder key={`${rowIdx}-${i}`} className={cellAspect || "aspect-[4/3]"} />
                  ))}
                </>
              }
            >
              {row.urls.map((url, i) => (
                <GalleryImage
                  key={`${rowIdx}-${i}`}
                  url={url}
                  className={cellAspect}
                  useCover={useCover}
                  loading={rowIdx === 0 ? "eager" : "lazy"}
                  fetchPriority={rowIdx === 0 ? "high" : "low"}
                  sizes={isTwoCols ? "(max-width: 640px) 50vw, 33vw" : "100vw"}
                />
              ))}
            </LazyMount>
          );
        })}
      </div>
      {/* Desktop: 4 columns grid, posiciones custom para imágenes destacadas */}
      <div className="hidden sm:grid sm:grid-cols-4 sm:gap-3 sm:grid-flow-dense w-full">
        {HOME_GALLERY_ENTRIES.slice(0, 21).map((entry, i) => {
          const isFeatured = entry.span === "2x2";
          const g = entry.grid;
          const isWide = isFeatured || (g?.colSpan ?? 0) > 1;
          const gridStyle =
            g || isFeatured
              ? {
                  ...(g?.sizePx && { width: g.sizePx[0], height: g.sizePx[1] }),
                  gridColumn: g
                    ? g.colStart !== undefined
                      ? `${g.colStart} / span ${g.colSpan}`
                      : `span ${g.colSpan}`
                    : "span 2",
                  gridRow: g?.rowStart ? `${g.rowStart} / span ${g.rowSpan ?? 1}` : g?.rowSpan ? `span ${g.rowSpan}` : isFeatured ? "span 2" : undefined,
                }
              : undefined;
          const aspectClass =
            g?.sizePx
              ? ""
              : g?.aspect === "3/1"
                ? "aspect-[3/1]"
                : !g && !isFeatured
                  ? "aspect-[4/3]"
                  : "";
          return (
            <LazyMount
              key={i}
              eager={i < 8}
              rootMargin="700px"
              className={cn("w-full min-w-0", aspectClass)}
              style={gridStyle}
              fallback={
                <GalleryPlaceholder
                  className={cn(aspectClass || "aspect-[4/3]", "w-full h-full")}
                />
              }
            >
              <GalleryImage
                url={entry.url}
                className="h-full"
                useCover={true}
                loading={i < 8 ? "eager" : "lazy"}
                fetchPriority={i < 4 ? "high" : "low"}
                flip={entry.flip}
                sizes={
                  isWide
                    ? "(min-width: 1024px) 50vw, (min-width: 640px) 50vw, 100vw"
                    : "(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
                }
              />
            </LazyMount>
          );
        })}
      </div>
    </div>
  );
}
