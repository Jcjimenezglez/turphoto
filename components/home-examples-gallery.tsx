"use client";

import Image from "next/image";
import { HOME_GALLERY_IMAGES } from "@/lib/home-gallery-images";
import { cn } from "@/lib/utils";

const DISPLAY_COUNT = 14;

type MosaicSlot = "default" | "wide" | "tall" | "feature";

/** Repeating desktop mosaic — dense grid without manual pixel placement. */
const DESKTOP_MOSAIC: MosaicSlot[] = [
  "feature",
  "default",
  "tall",
  "default",
  "wide",
  "default",
  "default",
  "tall",
  "default",
  "wide",
  "default",
  "default",
  "default",
  "wide",
];

const DESKTOP_SLOT_CLASS: Record<MosaicSlot, string> = {
  default: "col-span-1 row-span-1",
  wide: "col-span-2 row-span-1",
  tall: "col-span-1 row-span-2",
  feature: "col-span-2 row-span-2",
};

function GalleryCell({
  url,
  className,
  priority,
  sizes,
}: {
  url: string;
  className?: string;
  priority?: boolean;
  sizes: string;
}) {
  return (
    <div
      className={cn(
        "relative min-h-0 overflow-hidden rounded-xl bg-[#F6F5F2] ring-1 ring-black/[0.04]",
        className
      )}
    >
      <Image
        src={url}
        alt=""
        fill
        className="object-cover"
        sizes={sizes}
        loading={priority ? "eager" : "lazy"}
        priority={priority}
        draggable={false}
      />
    </div>
  );
}

export function HomeExamplesGallery() {
  const images = HOME_GALLERY_IMAGES.slice(0, DISPLAY_COUNT);

  return (
    <div className="w-full">
      <div className="grid grid-cols-2 gap-2.5 sm:hidden">
        {images.map((url, index) => (
          <GalleryCell
            key={url}
            url={url}
            priority={index < 3}
            sizes={index === 0 ? "100vw" : "(max-width: 640px) 50vw"}
            className={cn(index === 0 ? "col-span-2 aspect-[16/10]" : "aspect-[4/3]")}
          />
        ))}
      </div>

      <div className="hidden sm:grid sm:grid-cols-4 sm:auto-rows-[minmax(120px,1fr)] sm:gap-3 lg:auto-rows-[minmax(148px,1fr)]">
        {images.map((url, index) => {
          const slot = DESKTOP_MOSAIC[index % DESKTOP_MOSAIC.length] ?? "default";
          return (
            <GalleryCell
              key={url}
              url={url}
              priority={index < 4}
              sizes="(min-width: 1024px) 25vw, 33vw"
              className={DESKTOP_SLOT_CLASS[slot]}
            />
          );
        })}
      </div>
    </div>
  );
}
