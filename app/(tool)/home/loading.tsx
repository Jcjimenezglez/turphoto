import { cn } from "@/lib/utils";

export default function HomeLoading() {
  return (
    <div className="flex flex-1 min-h-0 flex-col overflow-y-auto scrollbar-hide">
      <div className="mx-auto w-full max-w-6xl px-4 py-6 md:px-8 md:py-8">
        <div className="rounded-2xl border border-border bg-muted/30 p-5 md:p-8 animate-pulse">
          <div className="h-3 w-24 rounded bg-muted" />
          <div className="mt-4 h-8 w-56 max-w-full rounded bg-muted" />
          <div className="mt-3 h-4 w-full max-w-md rounded bg-muted" />
          <div className="mt-6 h-11 w-36 rounded-full bg-muted" />
        </div>

        <div className="mt-8 hidden md:block animate-pulse">
          <div className="mb-3 h-4 w-24 rounded bg-muted" />
          <div className="flex flex-wrap gap-2">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="h-9 w-28 rounded-full bg-muted/70" />
            ))}
          </div>
        </div>

        <div className="mt-8 grid gap-4 md:grid-cols-3 animate-pulse">
          {[1, 2, 3].map((i) => (
            <div key={i} className="overflow-hidden rounded-2xl border border-border bg-card">
              <div className="aspect-[16/10] bg-muted/50" />
              <div className="space-y-2 px-4 py-3.5">
                <div className="h-4 w-32 rounded bg-muted" />
                <div className="h-3 w-full rounded bg-muted/70" />
              </div>
            </div>
          ))}
        </div>

        <div className="mt-10 grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-5 md:gap-4 animate-pulse">
          {Array.from({ length: 12 }).map((_, i) => (
            <div key={i} className="space-y-2">
              <div className={cn("rounded-xl bg-muted/50", "aspect-square md:aspect-[4/3]")} />
              <div className="h-3 w-16 rounded bg-muted mx-auto md:mx-0" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
