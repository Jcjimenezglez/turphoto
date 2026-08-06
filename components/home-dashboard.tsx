"use client";

import { useMemo, useRef, useState, type ComponentType } from "react";
import Image from "next/image";
import {
  Aperture,
  Crop,
  Eraser,
  Grid3x3,
  ImagePlus,
  Layers,
  LayoutGrid,
  Paintbrush,
  Palette,
  Sparkles,
  Square,
  Sun,
  SunDim,
  Upload,
  Wand2,
  type LucideProps,
} from "lucide-react";
import { HomeRecentSessions } from "@/components/home-recent-sessions";
import {
  HOME_TOOL_CATALOG,
  HOME_TOOL_FILTERS,
  getHomeQuickActionTools,
  getHomeToolsByCategory,
  getHomeToolsByFilter,
  type HomeToolCategory,
  type HomeToolDefinition,
  type HomeToolFilter,
  type HomeToolSlug,
} from "@/lib/home-tool-catalog";
import { cn } from "@/lib/utils";

type HomeDashboardProps = {
  onAddPhotos: () => void;
  onSelectTool: (slug: HomeToolSlug) => void;
  exhaustedFreeTrial?: boolean;
};

const TOOL_ICONS: Record<HomeToolSlug, ComponentType<LucideProps>> = {
  "background-remover": Eraser,
  "add-background": ImagePlus,
  "customize-background": Palette,
  "change-background-color": Paintbrush,
  "blur-background": Aperture,
  "transparent-background": LayoutGrid,
  "white-background": Square,
  "black-background": Square,
  "virtual-car-photo-studio": ImagePlus,
  "instant-shadows": SunDim,
  "photo-enhancer": Sparkles,
  "image-brightener": Sun,
  "car-photo-beautifier": Wand2,
  "edit-with-ai": Sparkles,
  "batch-mode": Layers,
  "image-resizer": Crop,
  "bulk-resize-images": Grid3x3,
};

const CATEGORY_LABELS: Record<HomeToolCategory, string> = {
  background: "Background",
  studio: "Studio",
  enhance: "Enhance",
  export: "Export",
};

const CATEGORY_ORDER: HomeToolCategory[] = ["background", "studio", "enhance", "export"];

function QuickToolButton({
  icon: Icon,
  label,
  onClick,
  primary = false,
  disabled = false,
}: {
  icon: ComponentType<LucideProps>;
  label: string;
  onClick: () => void;
  primary?: boolean;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className={cn(
        "flex min-h-[52px] items-center gap-2.5 rounded-xl border px-3 py-2.5 text-left text-sm font-medium transition-colors",
        disabled && "cursor-not-allowed opacity-50",
        primary
          ? "border-primary bg-primary/5 text-foreground hover:bg-primary/10"
          : "border-border bg-card text-foreground hover:border-foreground/20 hover:bg-muted/40"
      )}
    >
      <span
        className={cn(
          "flex h-8 w-8 shrink-0 items-center justify-center rounded-lg",
          primary ? "bg-primary/10 text-primary" : "bg-muted text-foreground"
        )}
      >
        <Icon className="h-4 w-4" aria-hidden />
      </span>
      <span className="min-w-0 leading-tight">{label}</span>
    </button>
  );
}

function ToolTile({
  tool,
  onSelect,
  compact = false,
}: {
  tool: HomeToolDefinition;
  onSelect: (slug: HomeToolSlug) => void;
  compact?: boolean;
}) {
  const disabled = !tool.enabled;
  const Icon = TOOL_ICONS[tool.slug];

  return (
    <button
      type="button"
      disabled={disabled}
      onClick={() => onSelect(tool.slug)}
      className={cn(
        "group relative flex flex-col text-left transition-colors",
        compact ? "gap-1.5" : "gap-2",
        disabled ? "cursor-not-allowed opacity-55" : "cursor-pointer"
      )}
    >
      <div
        className={cn(
          "relative overflow-hidden rounded-xl border bg-card",
          compact ? "aspect-square" : "aspect-[4/3]",
          !disabled && "hover:border-foreground/25 hover:shadow-sm"
        )}
      >
        <Image
          src={tool.image}
          alt=""
          fill
          className={cn(
            "object-cover",
            !disabled && "transition-transform duration-300 group-hover:scale-[1.03]"
          )}
          sizes={compact ? "120px" : "(min-width: 768px) 220px, 45vw"}
        />
        <span className="absolute left-2 top-2 flex h-7 w-7 items-center justify-center rounded-lg bg-background/90 text-foreground shadow-sm backdrop-blur-sm">
          <Icon className="h-3.5 w-3.5" aria-hidden />
        </span>
        {disabled ? (
          <span className="absolute right-2 top-2 rounded-full bg-background/90 px-2 py-0.5 text-[10px] font-medium text-muted-foreground shadow-sm backdrop-blur-sm">
            Soon
          </span>
        ) : null}
      </div>
      <p className={cn("font-medium text-foreground", compact ? "text-xs" : "text-sm")}>
        {tool.label}
      </p>
    </button>
  );
}

export function HomeDashboard({ onAddPhotos, onSelectTool }: HomeDashboardProps) {
  const [activeFilter, setActiveFilter] = useState<HomeToolFilter>("all");
  const toolsRef = useRef<HTMLDivElement>(null);
  const quickActionTools = useMemo(() => getHomeQuickActionTools(), []);
  const filteredTools = useMemo(() => getHomeToolsByFilter(activeFilter), [activeFilter]);
  const showSectionedLayout = activeFilter === "all";

  const scrollToTools = () => {
    toolsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div className="flex-1 min-h-0 overflow-y-auto scrollbar-hide">
      <div className="mx-auto w-full max-w-6xl px-4 py-5 md:px-8 md:py-6">
        <h1 className="text-xl font-semibold tracking-tight text-foreground md:text-2xl">Home</h1>

        <section className="mt-5">
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
            <QuickToolButton
              icon={Upload}
              label="Start from photo"
              onClick={onAddPhotos}
              primary
            />
            {quickActionTools.map((tool) => {
              const Icon = TOOL_ICONS[tool.slug];
              return (
                <QuickToolButton
                  key={tool.slug}
                  icon={Icon}
                  label={tool.label}
                  onClick={() => onSelectTool(tool.slug)}
                />
              );
            })}
            <QuickToolButton icon={LayoutGrid} label="See all tools" onClick={scrollToTools} />
          </div>
        </section>

        <div className="mt-8">
          <HomeRecentSessions />
        </div>

        <section ref={toolsRef} className="mt-8 scroll-mt-4 md:mt-10">
          <h2 className="text-sm font-semibold text-foreground md:text-base">Tools</h2>

          <div className="mt-3 flex gap-2 overflow-x-auto pb-1 scrollbar-hide md:hidden">
            {HOME_TOOL_FILTERS.map((filter) => (
              <button
                key={filter.id}
                type="button"
                onClick={() => setActiveFilter(filter.id)}
                className={cn(
                  "shrink-0 rounded-full border px-3 py-1 text-sm font-medium transition-colors",
                  activeFilter === filter.id
                    ? "border-foreground bg-foreground text-background"
                    : "border-border bg-card text-muted-foreground hover:text-foreground"
                )}
              >
                {filter.label}
              </button>
            ))}
          </div>

          {showSectionedLayout ? (
            <div className="mt-4 hidden space-y-8 md:block">
              {CATEGORY_ORDER.map((category) => {
                const tools = getHomeToolsByCategory(category);
                return (
                  <div key={category}>
                    <h3 className="mb-3 text-sm font-medium text-foreground">
                      {CATEGORY_LABELS[category]}
                    </h3>
                    <div className="grid grid-cols-2 gap-4 lg:grid-cols-4 xl:grid-cols-5">
                      {tools.map((tool) => (
                        <ToolTile key={tool.slug} tool={tool} onSelect={onSelectTool} />
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : null}

          {!showSectionedLayout ? (
            <div className="mt-4 grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-5 md:gap-4">
              {filteredTools.map((tool) => (
                <ToolTile key={tool.slug} tool={tool} onSelect={onSelectTool} compact />
              ))}
            </div>
          ) : (
            <div className="mt-4 grid grid-cols-3 gap-3 sm:grid-cols-4 md:hidden">
              {HOME_TOOL_CATALOG.map((tool) => (
                <ToolTile key={tool.slug} tool={tool} onSelect={onSelectTool} compact />
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
