import { cn } from "@/lib/utils";

export default function HomeLoading() {
  return (
    <div className="flex flex-1 min-h-0 flex-col overflow-y-auto scrollbar-hide">
      <div className="mx-auto w-full max-w-6xl px-4 py-5 md:px-8 md:py-6">
        <div className="h-7 w-20 rounded bg-muted animate-pulse md:h-8 md:w-24" />

        <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 animate-pulse">
          {Array.from({ length: 10 }).map((_, i) => (
            <div key={i} className="flex min-h-[52px] items-center gap-2.5 rounded-xl border border-border px-3 py-2.5">
              <div className="h-8 w-8 shrink-0 rounded-lg bg-muted" />
              <div className="h-3 flex-1 rounded bg-muted/70" />
            </div>
          ))}
        </div>

        <div className="mt-8 animate-pulse">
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

        <div className="mt-8 animate-pulse">
          <div className="h-4 w-16 rounded bg-muted" />
          <div className="mt-4 grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-5">
            {Array.from({ length: 10 }).map((_, i) => (
              <div key={i} className="space-y-2">
                <div className={cn("rounded-xl bg-muted/50", "aspect-square md:aspect-[4/3]")} />
                <div className="h-3 w-16 rounded bg-muted" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
