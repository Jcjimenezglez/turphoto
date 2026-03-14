export default function HistoryLoading() {
  return (
    <div className="flex flex-1 flex-col min-h-0">
      <div className="px-4 py-3 sm:px-6 border-b border-border/60 shrink-0">
        <div className="h-4 w-48 bg-muted/50 rounded animate-pulse" />
      </div>
      <div className="flex-1 overflow-y-auto min-h-0">
        <div className="py-2">
          {[1, 2, 3, 4, 5].map((i) => (
            <div
              key={i}
              className="flex items-center gap-3 px-4 py-3 border-b border-border/40 animate-pulse"
            >
              <div className="h-12 w-12 shrink-0 rounded-lg bg-muted/70" />
              <div className="min-w-0 flex-1 space-y-2">
                <div className="h-3 w-32 bg-muted/70 rounded" />
                <div className="h-3 w-24 bg-muted/50 rounded" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
