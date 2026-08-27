export default function GarageLoading() {
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="shrink-0 border-b border-border/60 px-4 py-3 sm:px-6">
        <div className="h-4 w-48 animate-pulse rounded bg-muted/50" />
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto">
        <div className="px-4 py-4 sm:px-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="flex animate-pulse flex-col gap-2">
                <div className="aspect-[16/10] w-full rounded-xl bg-muted/70" />
                <div className="h-3.5 w-2/3 rounded bg-muted/70" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
