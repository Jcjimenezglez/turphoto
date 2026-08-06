"use client";

import { Upload } from "lucide-react";
import { HomeRecentSessions } from "@/components/home-recent-sessions";
import { HOME_TOOL_CATALOG, type HomeToolDefinition, type HomeToolSlug } from "@/lib/home-tool-catalog";
import { HOME_TOOL_ICON_STYLES } from "@/lib/home-tool-icons";
import { cn } from "@/lib/utils";

type HomeDashboardProps = {
  onAddPhotos: () => void;
  onSelectTool: (slug: HomeToolSlug) => void;
  exhaustedFreeTrial?: boolean;
};

function StartFromPhotoAction({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex w-[148px] shrink-0 flex-col items-center gap-2 text-center sm:w-[156px]"
    >
      <span className="flex h-14 w-14 items-center justify-center rounded-2xl border-2 border-primary bg-primary/5 text-primary transition-colors hover:bg-primary/10 sm:h-16 sm:w-16">
        <Upload className="h-6 w-6 sm:h-7 sm:w-7" aria-hidden />
      </span>
      <span className="max-w-[9rem] text-xs font-medium leading-tight text-foreground sm:text-sm">
        Start from photo
      </span>
    </button>
  );
}

function ToolAction({
  tool,
  onSelect,
}: {
  tool: HomeToolDefinition;
  onSelect: (slug: HomeToolSlug) => void;
}) {
  const disabled = !tool.enabled;
  const style = HOME_TOOL_ICON_STYLES[tool.slug];
  const Icon = style.icon;

  return (
    <button
      type="button"
      disabled={disabled}
      onClick={() => onSelect(tool.slug)}
      className={cn(
        "relative flex w-[88px] shrink-0 flex-col items-center gap-2 text-center sm:w-[96px]",
        disabled ? "cursor-not-allowed opacity-50" : "cursor-pointer"
      )}
    >
      <span
        className={cn(
          "flex h-14 w-14 items-center justify-center rounded-2xl transition-transform sm:h-16 sm:w-16",
          !disabled && "hover:scale-[1.03]",
          style.tileClass
        )}
      >
        <Icon className={cn("h-6 w-6 sm:h-7 sm:w-7", style.iconClass)} aria-hidden />
      </span>
      <span className="max-w-[5.5rem] text-xs font-medium leading-tight text-foreground">
        {tool.label}
      </span>
      {disabled ? (
        <span className="absolute -right-0.5 top-0 rounded-full bg-muted px-1.5 py-0.5 text-[9px] font-medium text-muted-foreground">
          Soon
        </span>
      ) : null}
    </button>
  );
}

export function HomeDashboard({ onAddPhotos, onSelectTool }: HomeDashboardProps) {
  return (
    <div className="flex-1 min-h-0 overflow-y-auto scrollbar-hide">
      <div className="mx-auto w-full max-w-6xl px-4 py-5 md:px-8 md:py-6">
        <h1 className="text-xl font-semibold tracking-tight text-foreground md:text-2xl">Home</h1>

        <section className="mt-6 flex items-start gap-3 sm:gap-4">
          <StartFromPhotoAction onClick={onAddPhotos} />

          <div className="min-w-0 flex-1 overflow-x-auto pb-1 scrollbar-hide">
            <div className="flex w-max items-start gap-3 pr-1 sm:gap-4">
              {HOME_TOOL_CATALOG.map((tool) => (
                <ToolAction key={tool.slug} tool={tool} onSelect={onSelectTool} />
              ))}
            </div>
          </div>
        </section>

        <div className="mt-10">
          <HomeRecentSessions />
        </div>
      </div>
    </div>
  );
}
