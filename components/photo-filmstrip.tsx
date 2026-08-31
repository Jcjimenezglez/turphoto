"use client";

import { Fragment, useEffect, useRef, useState } from "react";
import { Plus } from "lucide-react";
import { getFilmstripThumbnailUrl } from "@/lib/photo-display-url";
import { cn } from "@/lib/utils";

export type PhotoFilmstripItem = {
  id: string;
  src: string;
  alt?: string;
};

export function filmstripThumbSrc(url: string) {
  return getFilmstripThumbnailUrl(url);
}

export function toFilmstripItems(
  photos: Array<{ url?: string; enhanced?: string }>,
  options?: { preferEnhanced?: boolean }
): PhotoFilmstripItem[] {
  const preferEnhanced = options?.preferEnhanced ?? false;
  return photos.map((photo, index) => {
    const raw = preferEnhanced ? photo.enhanced || photo.url || "" : photo.url || "";
    return {
      id: `${photo.enhanced || photo.url || "photo"}-${index}`,
      src: filmstripThumbSrc(raw),
      alt: `Photo ${index + 1}`,
    };
  });
}

export function PhotoFilmstrip({
  items,
  activeIndex,
  onSelect,
  onAddPhotos,
  canAddPhotos = false,
  addDisabled = false,
  className,
}: {
  items: PhotoFilmstripItem[];
  activeIndex: number;
  onSelect: (index: number) => void;
  onAddPhotos?: () => void;
  canAddPhotos?: boolean;
  addDisabled?: boolean;
  className?: string;
}) {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const [overflows, setOverflows] = useState(false);
  const showAdd = Boolean(onAddPhotos) && canAddPhotos;

  useEffect(() => {
    const scroller = scrollerRef.current;
    if (!scroller) return;
    const syncOverflow = () => {
      setOverflows(scroller.scrollWidth > scroller.clientWidth + 4);
    };
    syncOverflow();
    const observer = new ResizeObserver(syncOverflow);
    observer.observe(scroller);
    return () => observer.disconnect();
  }, [activeIndex, items.length, showAdd]);

  useEffect(() => {
    const scroller = scrollerRef.current;
    if (!scroller) return;
    const active = scroller.querySelector<HTMLElement>(`[data-filmstrip-index="${activeIndex}"]`);
    active?.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
  }, [activeIndex, items.length]);

  if (items.length === 0 && !showAdd) return null;

  return (
    <div className={cn("bg-background", className)}>
      <div
        ref={scrollerRef}
        className={cn(
          "overflow-x-auto overscroll-x-contain scrollbar-hide [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden",
          overflows &&
            "[mask-image:linear-gradient(to_right,transparent,black_1.25rem,black_calc(100%-1.25rem),transparent)]"
        )}
        role="listbox"
        aria-label="Photos"
      >
        <div className="flex w-max min-w-full items-center justify-center px-3 py-3">
          {items.map((item, index) => {
            const selected = index === activeIndex;
            return (
              <Fragment key={item.id}>
                {index > 0 ? <span className="mx-2 h-8 w-px shrink-0 bg-border" aria-hidden /> : null}
                <button
                  type="button"
                  data-filmstrip-index={index}
                  role="option"
                  aria-selected={selected}
                  aria-label={item.alt ?? `Photo ${index + 1}`}
                  onClick={() => onSelect(index)}
                  className={cn(
                    "relative size-14 shrink-0 overflow-hidden rounded-[18px] bg-muted/40 transition-opacity md:size-16",
                    selected ? "opacity-100" : "opacity-45 hover:opacity-80"
                  )}
                >
                  {item.src ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={item.src} alt="" className="h-full w-full object-cover" />
                  ) : (
                    <span className="block h-full w-full bg-muted" aria-hidden />
                  )}
                </button>
              </Fragment>
            );
          })}
          {showAdd ? (
            <>
              {items.length > 0 ? <span className="mx-2 h-8 w-px shrink-0 bg-border" aria-hidden /> : null}
              <button
                type="button"
                onClick={onAddPhotos}
                disabled={addDisabled}
                aria-label="Add photos"
                className="flex size-14 shrink-0 flex-col items-center justify-center gap-0.5 rounded-[18px] border border-dashed border-border bg-muted/30 text-muted-foreground transition-colors hover:bg-muted disabled:opacity-50 md:size-16"
              >
                <Plus className="h-4 w-4" />
                <span className="px-1 text-center text-[9px] font-medium leading-tight">Add photos</span>
              </button>
            </>
          ) : null}
        </div>
      </div>
    </div>
  );
}
