export function PhotosChromeSkeleton({ cards = 4 }: { cards?: number }) {
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex items-center gap-1 px-4 py-2">
        <div className="h-7 w-16 animate-pulse rounded-md bg-muted/70" />
        <div className="h-7 w-16 animate-pulse rounded-md bg-muted/40" />
      </div>
      <div className="px-4 pt-1">
        <div className="h-3 w-40 animate-pulse rounded-md bg-muted/50" />
      </div>
      <div className="grid grid-cols-2 gap-3 px-4 pt-4 md:grid-cols-3 lg:grid-cols-4">
        {Array.from({ length: cards }).map((_, i) => (
          <div key={i} className="flex flex-col gap-1.5">
            <div className="aspect-[4/3] animate-pulse rounded-lg bg-muted/70" />
            <div className="h-3.5 w-2/3 animate-pulse rounded-md bg-muted/70" />
            <div className="h-3 w-1/3 animate-pulse rounded-md bg-muted/50" />
          </div>
        ))}
      </div>
    </div>
  );
}
