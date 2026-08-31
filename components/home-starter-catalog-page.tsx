import { HomeStarterCard } from "@/components/home-starter-card";
import { ToolPageHeader } from "@/components/tool-page-header";
import {
  getHomeStarterSection,
  type HomeStarterSectionId,
} from "@/lib/home-starter-catalog";

export function HomeStarterCatalogPage({ section }: { section: HomeStarterSectionId }) {
  const def = getHomeStarterSection(section);

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-y-auto scrollbar-hide">
      <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col px-4 py-5 pb-20 md:px-6 md:py-6">
        <ToolPageHeader className="hidden md:block" title={def.title} />
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {def.cards.map((card, index) => (
            <HomeStarterCard
              key={card.id}
              card={card}
              className="w-full"
              priority={index < 4}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
