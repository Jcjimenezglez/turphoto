import { HomeStarterCard } from "@/components/home-starter-card";
import { ToolPageHeader } from "@/components/tool-page-header";
import {
  getHomeStarterSection,
  type HomeStarterSectionId,
} from "@/lib/home-starter-catalog";

export function HomeStarterCatalogPage({ section }: { section: HomeStarterSectionId }) {
  const def = getHomeStarterSection(section);
  const groups = def.groups;

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-y-auto scrollbar-hide">
      <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col px-4 py-5 pb-20 md:px-6 md:py-6">
        <ToolPageHeader className="hidden md:block" title={def.title} />

        {groups && groups.length > 0 ? (
          <>
            <nav
              className="mt-4 flex flex-wrap gap-2"
              aria-label="Cities"
            >
              {groups.map((group) => (
                <a
                  key={group.id}
                  href={`#${group.id}`}
                  className="inline-flex min-h-[32px] items-center rounded-full border border-black/[0.08] bg-background px-3 text-xs font-medium text-foreground hover:border-black/[0.16]"
                >
                  {group.title}
                </a>
              ))}
            </nav>
            <div className="mt-8 flex flex-col gap-10">
              {groups.map((group) => (
                <section key={group.id} id={group.id} className="scroll-mt-6">
                  <div className="mb-3">
                    <h2 className="text-lg font-semibold tracking-tight text-foreground">
                      {group.title}
                    </h2>
                    {group.subtitle ? (
                      <p className="mt-0.5 text-xs text-muted-foreground">{group.subtitle}</p>
                    ) : null}
                  </div>
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                    {group.cards.map((card, index) => (
                      <HomeStarterCard
                        key={card.id}
                        card={card}
                        className="w-full"
                        priority={index < 2 && group.id === groups[0]?.id}
                      />
                    ))}
                  </div>
                </section>
              ))}
            </div>
          </>
        ) : (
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
        )}
      </div>
    </div>
  );
}
