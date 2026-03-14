import { cn } from "@/lib/utils";

export default function HomeLoading() {
  return (
    <div className="flex flex-1 flex-col min-h-0 overflow-hidden">
      <div className="w-full max-w-4xl mx-auto lg:max-w-5xl xl:max-w-6xl flex-1 min-h-0 overflow-y-auto">
        {/* Logo placeholder */}
        <div className="hidden sm:flex justify-center mb-6 lg:mb-8">
          <div className="h-[35px] w-[110px] bg-muted/50 rounded animate-pulse" />
        </div>
        {/* Mobile: row pattern skeleton */}
        <div className="flex sm:hidden flex-col gap-3">
          {[1, 2, 3, 4, 5].map((i) => (
            <div
              key={i}
              className={cn(
                "rounded-none bg-muted/40 animate-pulse",
                i % 3 === 0 ? "aspect-[3/1]" : i % 3 === 1 ? "aspect-square" : "h-24"
              )}
            />
          ))}
        </div>
        {/* Desktop: 4 cols grid skeleton */}
        <div className="hidden sm:grid sm:grid-cols-4 sm:gap-3 w-full">
          {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((i) => (
            <div key={i} className="w-full aspect-[4/3] rounded-none bg-muted/40 animate-pulse" />
          ))}
        </div>
      </div>
    </div>
  );
}
