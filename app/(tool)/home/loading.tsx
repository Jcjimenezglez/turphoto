export default function HomeLoading() {
  return (
    <div className="flex flex-1 min-h-0 flex-col overflow-y-auto scrollbar-hide">
      <div className="mx-auto w-full max-w-6xl px-4 py-5 md:px-8 md:py-6">
        <div className="h-7 w-20 rounded bg-muted animate-pulse md:h-8 md:w-24" />

        <div className="mt-6 flex items-start gap-3 sm:gap-4 animate-pulse">
          <div className="flex w-[148px] shrink-0 flex-col items-center gap-2 sm:w-[156px]">
            <div className="h-14 w-14 rounded-2xl border-2 border-border bg-muted/50 sm:h-16 sm:w-16" />
            <div className="h-3 w-24 rounded bg-muted" />
          </div>
          <div className="flex min-w-0 flex-1 gap-3 overflow-hidden sm:gap-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="flex w-[88px] shrink-0 flex-col items-center gap-2 sm:w-[96px]">
                <div className="h-14 w-14 rounded-2xl bg-muted/50 sm:h-16 sm:w-16" />
                <div className="h-3 w-16 rounded bg-muted" />
              </div>
            ))}
          </div>
        </div>

        <div className="mt-10 animate-pulse">
          <div className="mb-3 h-4 w-32 rounded bg-muted" />
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="overflow-hidden rounded-xl border border-border">
                <div className="aspect-[4/3] bg-muted/50" />
                <div className="px-3 py-2">
                  <div className="h-3 w-24 rounded bg-muted" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
