import { HomeDashboardSkeleton } from "@/components/home-examples-gallery-skeleton";

export default function HomeLoading() {
  return (
    <div className="flex flex-1 flex-col min-h-0 overflow-hidden">
      <HomeDashboardSkeleton />
    </div>
  );
}
