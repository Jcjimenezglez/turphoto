"use client";

import { cn } from "@/lib/utils";
import { HOME_GALLERY_IMAGES } from "@/lib/home-gallery-images";

const GALLERY_MAX_ROWS = 30;

/** Mobile pattern: w=3/1, s=1/1, ww=two 3/1 stacked, ss=two 1/1 stacked, 2=two cols always normal. */
const MOBILE_ROW_PATTERN: ("w" | "s" | "ww" | "ss" | 2)[] = [
  "w", "s", 2, "ww", "ss", 2, "w", "s", "ww", 2, "s", "w", "ss", 2, "ww", "ss",
];

export function HomeGallery() {
  const images = HOME_GALLERY_IMAGES;

  if (images.length === 0) {
    return (
      <div className="flex min-h-[50vh] flex-col items-center justify-center px-6">
        <p className="text-center text-muted-foreground text-sm">
          Use <strong className="text-foreground">Add Photo</strong> below to select images
        </p>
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
    <div className="w-full max-w-4xl mx-auto sm:columns-3 sm:gap-3 sm:block">
      <div className="flex flex-col gap-2 sm:hidden w-full">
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
          <div
            key={rowIdx}
            className={cn(
              "grid gap-2 w-full items-start",
              isTwoCols ? "grid-cols-2" : "grid-cols-1"
            )}
          >
            {row.urls.map((url, i) => (
              <div
                key={`${rowIdx}-${i}`}
                className={cn(
                  "overflow-hidden rounded-xl bg-muted/50 w-full min-w-0",
                  cellAspect
                )}
              >
                <img
                  src={url}
                  alt=""
                  className={cn(
                    "block w-full h-full",
                    useCover ? "object-cover object-center" : "h-auto object-contain"
                  )}
                  loading={rowIdx < 4 ? "eager" : "lazy"}
                  fetchPriority={rowIdx < 2 ? "high" : "low"}
                  decoding="async"
                  sizes={isTwoCols ? "(max-width: 640px) 50vw, 33vw" : "100vw"}
                />
              </div>
            ))}
          </div>
          );
        })}
      </div>
      <div className="hidden sm:block columns-3 gap-3" style={{ columnFill: "balance" as const }}>
        {images.map((url, i) => (
          <div key={i} className="break-inside-avoid mb-3">
            <div className="overflow-hidden rounded-xl bg-muted/50">
              <img
                src={url}
                alt=""
                className="w-full h-auto block object-contain align-top"
                loading={i < 12 ? "eager" : "lazy"}
                fetchPriority={i < 6 ? "high" : "low"}
                decoding="async"
                sizes="33vw"
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
