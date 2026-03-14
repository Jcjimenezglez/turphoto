"use client";

import Image from "next/image";
import { LazyMount } from "@/components/lazy-mount";
import { cn } from "@/lib/utils";
import { HOME_GALLERY_IMAGES } from "@/lib/home-gallery-images";

const GALLERY_MAX_ROWS = 30;

/** Mobile pattern: w=3/1, s=1/1, ww=two 3/1 stacked, ss=two 1/1 stacked, 2=two cols always normal. */
const MOBILE_ROW_PATTERN: ("w" | "s" | "ww" | "ss" | 2)[] = [
  "w", "s", 2, "ww", "ss", 2, "w", "s", "ww", 2, "s", "w", "ss", 2, "ww", "ss",
];

function GalleryPlaceholder({ className }: { className?: string }) {
  return <div className={cn("w-full rounded-2xl bg-muted/40 animate-pulse", className)} aria-hidden />;
}

function GalleryImage({
  url,
  className,
  useCover,
  loading,
  fetchPriority,
  sizes,
}: {
  url: string;
  className?: string;
  useCover: boolean;
  loading: "eager" | "lazy";
  fetchPriority: "high" | "low";
  sizes: string;
}) {
  return (
    <div
      className={cn(
        "group overflow-hidden rounded-2xl bg-muted/30 w-full min-w-0",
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
          useCover ? "object-cover object-center" : "h-auto object-contain"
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

export function HomeGallery() {
  const images = HOME_GALLERY_IMAGES;

  if (images.length === 0) {
    return (
      <div className="w-full max-w-4xl mx-auto">
        {/* Desktop: logo centered above empty state */}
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
      {/* Desktop: logo centered above gallery */}
      <div className="hidden sm:flex justify-center mb-6 lg:mb-8">
        <Image
          src="/logotipo.png?v=3"
          alt="Shoturo"
          width={110}
          height={35}
          className="h-[35px] w-[110px] object-contain"
        />
      </div>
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
      {/* Desktop: masonry with consistent gaps */}
      <div
        className="hidden sm:block columns-3 gap-4 lg:columns-4 lg:gap-6"
        style={{ columnFill: "balance" as const }}
      >
        {images.map((url, i) => (
          <LazyMount
            key={i}
            eager={i < 4}
            rootMargin="700px"
            className="break-inside-avoid mb-4"
            fallback={<GalleryPlaceholder className={i % 2 === 0 ? "aspect-[4/3]" : "aspect-[3/4]"} />}
          >
            <div className={cn("w-full", i % 2 === 0 ? "aspect-[4/3]" : "aspect-[3/4]")}>
              <GalleryImage
                url={url}
                useCover={false}
                loading={i < 2 ? "eager" : "lazy"}
                fetchPriority={i < 2 ? "high" : "low"}
                sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
              />
            </div>
          </LazyMount>
        ))}
      </div>
    </div>
  );
}
