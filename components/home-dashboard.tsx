"use client";

import Image from "next/image";
import {
  Aperture,
  Crop,
  Eraser,
  Grid3x3,
  ImagePlus,
  Layers,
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
import type { ComponentType } from "react";
import { HomeRecentSessions } from "@/components/home-recent-sessions";
import {
  HOME_TOOL_CATALOG,
  getHomeToolsByCategory,
  type HomeToolCategory,
  type HomeToolDefinition,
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
  "transparent-background": Grid3x3,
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

function StartFromPhotoTile({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="group flex w-full max-w-xs flex-col text-left"
    >
      <div className="relative flex aspect-[4/3] items-center justify-center overflow-hidden rounded-xl border-2 border-primary bg-primary/5 transition-colors hover:bg-primary/10">
        <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
          <Upload className="h-6 w-6" aria-hidden />
        </span>
      </div>
      <p className="mt-2 text-sm font-medium text-foreground">Start from photo</p>
    </button>
  );
}

function ToolTile({
  tool,
  onSelect,
}: {
  tool: HomeToolDefinition;
  onSelect: (slug: HomeToolSlug) => void;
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
        disabled ? "cursor-not-allowed opacity-55" : "cursor-pointer"
      )}
    >
      <div
        className={cn(
          "relative aspect-[4/3] overflow-hidden rounded-xl border bg-card",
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
          sizes="(min-width: 768px) 220px, 45vw"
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
      <p className="mt-2 text-sm font-medium text-foreground">{tool.label}</p>
    </button>
  );
}

export function HomeDashboard({ onAddPhotos, onSelectTool }: HomeDashboardProps) {
  return (
    <div className="flex-1 min-h-0 overflow-y-auto scrollbar-hide">
      <div className="mx-auto w-full max-w-6xl px-4 py-5 md:px-8 md:py-6">
        <h1 className="text-xl font-semibold tracking-tight text-foreground md:text-2xl">Home</h1>

        <section className="mt-6">
          <h2 className="text-sm font-semibold text-foreground md:text-base">Tools</h2>

          <div className="mt-4">
            <StartFromPhotoTile onClick={onAddPhotos} />
          </div>

          <div className="mt-8 space-y-8">
            {CATEGORY_ORDER.map((category) => {
              const tools = getHomeToolsByCategory(category);
              return (
                <div key={category}>
                  <h3 className="mb-3 text-sm font-medium text-foreground">
                    {CATEGORY_LABELS[category]}
                  </h3>
                  <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
                    {tools.map((tool) => (
                      <ToolTile key={tool.slug} tool={tool} onSelect={onSelectTool} />
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <div className="mt-10">
          <HomeRecentSessions />
        </div>
      </div>
    </div>
  );
}
