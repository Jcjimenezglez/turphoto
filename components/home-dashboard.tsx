"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import { ArrowRight, Upload } from "lucide-react";
import { HomeRecentSessions } from "@/components/home-recent-sessions";
import {
  HOME_TOOL_CATALOG,
  HOME_TOOL_FILTERS,
  HOME_TOOL_SECTIONS,
  getHomeFeaturedTools,
  getHomeQuickActionTools,
  getHomeToolsByCategory,
  getHomeToolsByFilter,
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

  return (
    <button
      type="button"
      disabled={disabled}
      onClick={() => onSelect(tool.slug)}
      className={cn(
        "group relative flex flex-col text-left transition-colors",
        compact ? "gap-2" : "gap-2.5",
        disabled ? "cursor-not-allowed opacity-55" : "cursor-pointer"
      )}
    >
      <div
        className={cn(
          "relative overflow-hidden rounded-xl border bg-card",
          compact ? "aspect-square" : "aspect-[4/3]",
          disabled
            ? "border-border"
            : "border-border hover:border-foreground/25 hover:shadow-sm"
        )}
      >
        <Image
          src={tool.image}
          alt={tool.imageAlt}
          fill
          className={cn(
            "object-cover",
            !disabled && "transition-transform duration-300 group-hover:scale-[1.03]"
          )}
          sizes={compact ? "120px" : "(min-width: 768px) 220px, 45vw"}
        />
        {disabled ? (
          <span className="absolute left-2 top-2 rounded-full bg-background/90 px-2 py-0.5 text-[10px] font-medium text-muted-foreground shadow-sm backdrop-blur-sm">
            Coming soon
          </span>
        ) : null}
      </div>
      <div className="min-w-0 px-0.5">
        <p className={cn("font-medium text-foreground", compact ? "text-xs" : "text-sm")}>
          {tool.label}
        </p>
        {!compact ? (
          <p className="mt-0.5 line-clamp-2 text-xs leading-snug text-muted-foreground">
            {tool.description}
          </p>
        ) : null}
      </div>
    </button>
  );
}

function FeaturedCard({
  tool,
  onSelect,
}: {
  tool: HomeToolDefinition;
  onSelect: (slug: HomeToolSlug) => void;
}) {
  return (
    <button
      type="button"
      onClick={() => onSelect(tool.slug)}
      className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-card text-left transition-colors hover:border-foreground/20 hover:bg-muted/30"
    >
      <div className="relative aspect-[16/10] w-full bg-muted/40">
        <Image
          src={tool.image}
          alt={tool.imageAlt}
          fill
          className="object-cover transition-transform duration-300 group-hover:scale-[1.02]"
          sizes="(min-width: 768px) 360px, 100vw"
        />
      </div>
      <div className="flex items-center justify-between gap-3 px-4 py-3.5">
        <div className="min-w-0">
          <p className="font-medium text-foreground">{tool.label}</p>
          <p className="mt-0.5 text-sm text-muted-foreground">{tool.description}</p>
        </div>
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-border bg-background text-foreground transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
          <ArrowRight className="h-4 w-4" aria-hidden />
        </span>
      </div>
    </button>
  );
}

export function HomeDashboard({
  onAddPhotos,
  onSelectTool,
  exhaustedFreeTrial,
}: HomeDashboardProps) {
  const [activeFilter, setActiveFilter] = useState<HomeToolFilter>("all");
  const featuredTools = useMemo(() => getHomeFeaturedTools(), []);
  const quickActionTools = useMemo(() => getHomeQuickActionTools(), []);
  const filteredTools = useMemo(() => getHomeToolsByFilter(activeFilter), [activeFilter]);
  const showSectionedLayout = activeFilter === "all";

  return (
    <div className="flex-1 min-h-0 overflow-y-auto scrollbar-hide">
      <div className="mx-auto w-full max-w-6xl px-4 py-6 md:px-8 md:py-8">
        {/* Hero */}
        <section className="rounded-2xl border border-border bg-muted/30 p-5 md:p-8">
          <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
            <div className="max-w-xl">
              <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-muted-foreground">
                AI listing studio
              </p>
              <h1 className="mt-2 text-2xl font-semibold tracking-tight text-foreground md:text-3xl">
                Start from your photo
              </h1>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground md:text-base">
                Upload a real car photo, pick a workflow below, then export a listing-ready image for
                Turo, marketplaces, and private sales.
              </p>
              {exhaustedFreeTrial ? (
                <p className="mt-3 text-sm text-muted-foreground">
                  Your free photo is used.{" "}
                  <a
                    href="/billing"
                    className="font-medium text-foreground underline-offset-4 hover:underline"
                  >
                    Get credits
                  </a>{" "}
                  to keep editing.
                </p>
              ) : (
                <p className="mt-3 text-xs text-muted-foreground">
                  1 free photo on signup · no card required
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={onAddPhotos}
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90 md:px-8 md:py-3.5"
            >
              <Upload className="h-4 w-4" aria-hidden />
              Add photos
            </button>
          </div>
        </section>

        {/* Desktop quick actions — PhotoRoom-style top row */}
        <section className="mt-8 hidden md:block">
          <div className="mb-3">
            <h2 className="text-sm font-semibold text-foreground">Quick tools</h2>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Same editor—pick the workflow, then upload.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={onAddPhotos}
              className="inline-flex items-center gap-2 rounded-full border-2 border-primary bg-primary/5 px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-primary/10"
            >
              <Upload className="h-4 w-4 text-primary" aria-hidden />
              Start from photo
            </button>
            {quickActionTools.map((tool) => (
              <button
                key={tool.slug}
                type="button"
                onClick={() => onSelectTool(tool.slug)}
                className="inline-flex items-center rounded-full border border-border bg-card px-4 py-2 text-sm font-medium text-foreground transition-colors hover:border-foreground/20 hover:bg-muted/50"
              >
                {tool.label}
              </button>
            ))}
          </div>
        </section>

        {/* Get started — featured workflows */}
        <section className="mt-8 md:mt-10">
          <div className="mb-4">
            <h2 className="text-base font-semibold text-foreground md:text-lg">Get started</h2>
            <p className="mt-0.5 text-sm text-muted-foreground">
              Popular workflows for car listing photos.
            </p>
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            {featuredTools.map((tool) => (
              <FeaturedCard key={tool.slug} tool={tool} onSelect={onSelectTool} />
            ))}
          </div>
        </section>

        {/* Recently edited */}
        <div className="mt-10">
          <HomeRecentSessions />
        </div>

        {/* Mobile filter chips */}
        <section className="mt-10 md:mt-12">
          <div className="mb-4 flex items-end justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold text-foreground md:text-lg">All tools</h2>
              <p className="mt-0.5 text-sm text-muted-foreground">
                17 listing workflows—active tools open the editor with the right defaults.
              </p>
            </div>
          </div>

          <div className="mb-5 flex gap-2 overflow-x-auto pb-1 scrollbar-hide md:hidden">
            {HOME_TOOL_FILTERS.map((filter) => (
              <button
                key={filter.id}
                type="button"
                onClick={() => setActiveFilter(filter.id)}
                className={cn(
                  "shrink-0 rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors",
                  activeFilter === filter.id
                    ? "border-foreground bg-foreground text-background"
                    : "border-border bg-card text-muted-foreground hover:text-foreground"
                )}
              >
                {filter.label}
              </button>
            ))}
          </div>

          {/* Desktop: sectioned layout */}
          {showSectionedLayout ? (
            <div className="hidden space-y-10 md:block">
              {HOME_TOOL_SECTIONS.map((section) => {
                const tools = getHomeToolsByCategory(section.id);
                return (
                  <div key={section.id}>
                    <div className="mb-4">
                      <h3 className="text-sm font-semibold text-foreground">{section.title}</h3>
                      <p className="mt-0.5 text-xs text-muted-foreground">{section.subtitle}</p>
                    </div>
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

          {/* Mobile filtered grid + desktop when filter active */}
          {!showSectionedLayout ? (
            <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-5 md:gap-4">
              {filteredTools.map((tool) => (
                <ToolTile key={tool.slug} tool={tool} onSelect={onSelectTool} compact />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 md:hidden">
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