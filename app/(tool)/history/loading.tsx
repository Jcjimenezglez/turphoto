export default function HistoryLoading() {
  return (
    <div className="flex flex-1 flex-col min-h-0">
      <div className="px-4 py-3 sm:px-6 border-b border-border/60 shrink-0">
        <div className="h-4 w-48 bg-muted/50 rounded animate-pulse" />
      </div>
      <div className="flex-1 overflow-y-auto min-h-0">
        <div className="px-4 py-4 sm:px-6">
          <div className="grid grid-cols-2 gap-4 sm:gap-5 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
              <div key={i} className="flex flex-col gap-2 animate-pulse">
                <div className="aspect-[4/3] w-full rounded-xl bg-muted/70" />
                <div className="space-y-2 px-0.5">
                  <div className="h-3.5 w-full max-w-[90%] rounded bg-muted/70" />
                  <div className="h-3 w-2/3 rounded bg-muted/50" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
