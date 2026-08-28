export default function PhotosLoading() {
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="grid grid-cols-2 border-b border-border">
        <div className="h-11" />
        <div className="h-11" />
      </div>
      <div className="px-4 pt-3">
        <div className="h-3 w-48 animate-pulse rounded bg-muted/50" />
      </div>
      <div className="grid grid-cols-2 gap-3 px-4 pt-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="flex flex-col gap-1.5">
            <div className="aspect-[4/3] animate-pulse rounded-2xl bg-muted/70" />
            <div className="h-3.5 w-2/3 animate-pulse rounded bg-muted/70" />
            <div className="h-3 w-1/3 animate-pulse rounded bg-muted/50" />
          </div>
        ))}
      </div>
    </div>
  );
}
