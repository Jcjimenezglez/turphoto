export default function HistoryLoading() {
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="grid grid-cols-2 border-b border-border">
        <div className="h-11" />
        <div className="h-11" />
      </div>
      <div className="grid grid-cols-2 gap-3 px-4 pt-6">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="aspect-[4/3] animate-pulse rounded-2xl bg-muted/70" />
        ))}
      </div>
    </div>
  );
}
