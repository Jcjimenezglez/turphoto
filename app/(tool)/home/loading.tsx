export default function HomeLoading() {
  return (
    <div className="flex flex-1 min-h-0 flex-col overflow-y-auto scrollbar-hide">
      <div className="mx-auto w-full max-w-6xl px-4 py-5 md:px-8 md:py-6">
        <div className="h-7 w-20 rounded bg-muted animate-pulse md:h-8 md:w-24" />

        <div className="mt-6 animate-pulse">
          <div className="h-4 w-16 rounded bg-muted" />
          <div className="mt-4 max-w-xs">
            <div className="aspect-[4/3] rounded-xl border-2 border-border bg-muted/40" />
            <div className="mt-2 h-3 w-28 rounded bg-muted" />
          </div>

          <div className="mt-8 space-y-8">
            {[1, 2, 3].map((section) => (
              <div key={section}>
                <div className="mb-3 h-4 w-24 rounded bg-muted" />
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <div key={i} className="space-y-2">
                      <div className="aspect-[4/3] rounded-xl bg-muted/50" />
                      <div className="h-3 w-20 rounded bg-muted" />
                    </div>
                  ))}
                </div>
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
