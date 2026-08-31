import { HomeStarterRow } from "@/components/home-starter-row";
import { HOME_STARTER_SECTIONS } from "@/lib/home-starter-catalog";

export function HomeStarterBoard() {
  return (
    <div className="flex flex-col gap-8">
      {HOME_STARTER_SECTIONS.map((section, index) => (
        <HomeStarterRow
          key={section.id}
          section={section}
          priorityCount={index === 0 ? 2 : 0}
        />
      ))}
    </div>
  );
}
