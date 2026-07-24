import { cn } from "@/lib/utils";

type MarketingProductStageProps = {
  children: React.ReactNode;
  className?: string;
  /** Inner frame aspect / sizing wrapper class */
  frameClassName?: string;
};

/**
 * Warm canvas framing for homepage product visuals only.
 */
export function MarketingProductStage({
  children,
  className,
  frameClassName,
}: MarketingProductStageProps) {
  return (
    <div
      className={cn(
        "overflow-hidden rounded-2xl border border-black/[0.06] bg-[#F6F5F2] p-2 sm:p-3 md:p-4",
        className
      )}
    >
      <div
        className={cn(
          "overflow-hidden rounded-xl border border-black/[0.05] bg-background shadow-[0_1px_2px_rgba(0,0,0,0.04)]",
          frameClassName
        )}
      >
        {children}
      </div>
    </div>
  );
}
