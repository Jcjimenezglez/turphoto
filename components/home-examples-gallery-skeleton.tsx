import {
  HOME_GALLERY_DESKTOP_MOSAIC,
  HOME_GALLERY_DESKTOP_SLOT_CLASS,
  HOME_GALLERY_DISPLAY_COUNT,
} from "@/lib/home-gallery-mosaic";
import { cn } from "@/lib/utils";

const DISPLAY_COUNT = HOME_GALLERY_DISPLAY_COUNT;

function SkeletonCell({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "min-h-0 rounded-xl bg-muted/60 animate-pulse ring-1 ring-black/[0.04]",
        className
      )}
      aria-hidden
    />
  );
}

export function HomeExamplesGallerySkeleton() {
  return (
    <div className="w-full">
      <div className="grid grid-cols-2 gap-2.5 sm:hidden">
        {Array.from({ length: DISPLAY_COUNT }).map((_, index) => (
          <SkeletonCell
            key={index}
            className={cn(index === 0 ? "col-span-2 aspect-[16/10]" : "aspect-[4/3]")}
          />
        ))}
      </div>

      <div className="hidden sm:grid sm:grid-cols-4 sm:auto-rows-[minmax(120px,1fr)] sm:gap-3 lg:auto-rows-[minmax(148px,1fr)]">
        {Array.from({ length: DISPLAY_COUNT }).map((_, index) => {
          const slot = HOME_GALLERY_DESKTOP_MOSAIC[index % HOME_GALLERY_DESKTOP_MOSAIC.length] ?? "default";
          return <SkeletonCell key={index} className={HOME_GALLERY_DESKTOP_SLOT_CLASS[slot]} />;
        })}
      </div>
    </div>
  );
}

export function HomeDashboardSkeleton() {
  return (
    <div className="flex flex-1 min-h-0 flex-col overflow-y-auto scrollbar-hide">
      <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col px-4 py-5 pb-24 md:px-8 md:py-8 md:pb-8">
        <section className="mb-8 w-full md:mb-10">
          <div className="mx-auto max-w-2xl text-center">
            <div className="mx-auto h-7 w-48 max-w-full rounded-lg bg-muted animate-pulse md:h-8" aria-hidden />
            <div className="mx-auto mt-3 h-4 w-full max-w-md rounded bg-muted/60 animate-pulse" aria-hidden />
          </div>
          <div className="mt-4 grid grid-cols-2 gap-2.5">
            <div className="min-h-[88px] rounded-2xl bg-muted/60 animate-pulse" aria-hidden />
            <div className="min-h-[88px] rounded-2xl bg-muted/60 animate-pulse" aria-hidden />
          </div>
        </section>
        <section className="w-full">
          <div className="mx-auto max-w-2xl text-center">
            <div
              className="mx-auto h-8 w-56 max-w-full rounded-lg bg-muted animate-pulse md:h-9 md:w-72"
              aria-hidden
            />
            <div
              className="mx-auto mt-3 h-4 w-full max-w-md rounded bg-muted/60 animate-pulse"
              aria-hidden
            />
          </div>
          <div className="mt-6 w-full md:mt-8">
            <HomeExamplesGallerySkeleton />
          </div>
        </section>
      </div>
    </div>
  );
}
