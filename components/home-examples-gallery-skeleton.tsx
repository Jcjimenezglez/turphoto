function SkeletonCard() {
  return (
    <div className="w-[220px] shrink-0 overflow-hidden rounded-2xl border border-black/[0.08] sm:w-[240px]">
      <div className="aspect-[4/3] bg-muted/60 animate-pulse" />
      <div className="flex items-center gap-2 px-3 py-2.5">
        <div className="h-3.5 flex-1 rounded bg-muted/60 animate-pulse" />
        <div className="size-7 shrink-0 rounded-full bg-muted/60 animate-pulse" />
      </div>
    </div>
  );
}

function SkeletonRow() {
  return (
    <section className="min-w-0">
      <div className="mb-3 h-6 w-28 rounded bg-muted/60 animate-pulse" />
      <div className="-mx-4 overflow-hidden px-4 md:-mx-6 md:px-6">
        <div className="flex gap-3">
          {Array.from({ length: 4 }).map((_, index) => (
            <SkeletonCard key={index} />
          ))}
        </div>
      </div>
    </section>
  );
}

export function HomeExamplesGallerySkeleton() {
  return (
    <div className="flex flex-col gap-8">
      <SkeletonRow />
      <SkeletonRow />
      <SkeletonRow />
    </div>
  );
}

export function HomeDashboardSkeleton() {
  return (
    <div className="flex flex-1 min-h-0 flex-col overflow-y-auto scrollbar-hide">
      <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col px-4 py-5 pb-20 md:px-6 md:py-6">
        <HomeExamplesGallerySkeleton />
      </div>
    </div>
  );
}
