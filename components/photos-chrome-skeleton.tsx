export function PhotosChromeSkeleton({ cards = 4 }: { cards?: number }) {
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col px-4 md:px-6">
      <div className="flex shrink-0 flex-col gap-3 pt-4 md:pt-6">
        <div className="hidden h-8 w-28 animate-pulse rounded-md bg-muted/70 md:block" />
        <div className="flex items-center gap-1">
          <div className="h-7 w-16 animate-pulse rounded-md bg-muted/70" />
          <div className="h-7 w-16 animate-pulse rounded-md bg-muted/40" />
        </div>
        <div className="h-3 w-40 animate-pulse rounded-md bg-muted/50" />
      </div>
      <div className="grid grid-cols-2 gap-3 pt-4 sm:gap-4 md:grid-cols-4">
        {Array.from({ length: cards }).map((_, i) => (
          <div key={i} className="flex flex-col gap-1.5">
            <div className="aspect-[4/3] animate-pulse rounded-lg bg-muted/70" />
            <div className="h-3.5 w-2/3 animate-pulse rounded-md bg-muted/70" />
            <div className="h-3 w-1/3 animate-pulse rounded-md bg-muted/50" />
          </div>
        ))}
      </div>
      </div>
    </div>
  );
}
