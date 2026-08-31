import { HomeStarterBoard } from "@/components/home-starter-board";

export function HomeDashboard() {
  return (
    <div className="flex flex-1 min-h-0 flex-col overflow-y-auto scrollbar-hide">
      <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col px-4 py-5 pb-20 md:px-6 md:py-6">
        <HomeStarterBoard />
      </div>
    </div>
  );
}
