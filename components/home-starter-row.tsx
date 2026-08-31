import Link from "next/link";
import { HomeStarterCard } from "@/components/home-starter-card";
import {
  getHomeStarterCarouselCards,
  homeStarterSectionHasMore,
  type HomeStarterSection,
} from "@/lib/home-starter-catalog";

export function HomeStarterRow({
  section,
  priorityCount = 0,
}: {
  section: HomeStarterSection;
  priorityCount?: number;
}) {
  const cards = getHomeStarterCarouselCards(section);
  const hasMore = homeStarterSectionHasMore(section);

  return (
    <section className="min-w-0">
      <div className="mb-3 flex items-baseline justify-between gap-3">
        <h2 className="text-lg font-semibold tracking-tight text-foreground">{section.title}</h2>
        {hasMore ? (
          <Link
            href={section.href}
            className="shrink-0 text-sm font-medium text-muted-foreground hover:text-foreground"
          >
            View more
          </Link>
        ) : null}
      </div>
      <div className="-mx-4 overflow-x-auto px-4 scrollbar-hide md:-mx-6 md:px-6">
        <div className="flex snap-x snap-mandatory gap-3 pb-1">
          {cards.map((card, index) => (
            <HomeStarterCard
              key={card.id}
              card={card}
              priority={index < priorityCount}
              className="w-[220px] snap-start sm:w-[240px]"
            />
          ))}
        </div>
      </div>
    </section>
  );
}
