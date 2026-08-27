"use client";

import {
  PRIMARY_HOME_CANVAS_PRESET_IDS,
  formatResizePresetDimensions,
  getHomeCanvasPresets,
  getHomeCanvasTileLabel,
  type HomeCanvasPresetId,
} from "@/lib/resize-presets";
import { cn } from "@/lib/utils";

export function HomeSizeTiles({
  selectedId,
  onSelect,
  onClear,
}: {
  selectedId: HomeCanvasPresetId | null;
  onSelect: (id: HomeCanvasPresetId) => void;
  onClear?: () => void;
}) {
  const presets = getHomeCanvasPresets();
  const primary = presets.filter((preset) =>
    PRIMARY_HOME_CANVAS_PRESET_IDS.includes(preset.id as HomeCanvasPresetId)
  );
  const secondary = presets.filter(
    (preset) => !PRIMARY_HOME_CANVAS_PRESET_IDS.includes(preset.id as HomeCanvasPresetId)
  );

  return (
    <section className="w-full" aria-labelledby="home-size-tiles-title">
      <div className="mx-auto max-w-2xl text-center">
        <h2 id="home-size-tiles-title" className="text-xl font-semibold tracking-tight text-foreground md:text-2xl">
          Start at listing size
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          Tap Turo or Marketplace to edit at that canvas. Skip to keep your photo&apos;s original size.
        </p>
      </div>
      <div className="mt-4 grid grid-cols-2 gap-2.5 md:mt-5">
        {primary.map((preset) => {
          const selected = selectedId === preset.id;
          const dims = formatResizePresetDimensions(preset);
          return (
            <button
              key={preset.id}
              type="button"
              onClick={() => onSelect(preset.id as HomeCanvasPresetId)}
              aria-pressed={selected}
              className={cn(
                "flex min-h-[88px] flex-col items-stretch gap-2 rounded-2xl border px-3 py-3 text-left touch-manipulation transition-colors",
                selected
                  ? "border-foreground bg-foreground text-background"
                  : "border-border bg-background hover:bg-muted/40"
              )}
            >
              <div
                className={cn(
                  "mx-auto w-full max-w-[140px] rounded-md",
                  selected ? "bg-background/20" : "bg-muted"
                )}
                style={{
                  aspectRatio: `${preset.width ?? 3} / ${preset.height ?? 2}`,
                }}
                aria-hidden
              />
              <div>
                <p className="text-sm font-semibold leading-tight">{getHomeCanvasTileLabel(preset)}</p>
                {dims ? (
                  <p className={cn("mt-0.5 text-xs", selected ? "text-background/80" : "text-muted-foreground")}>
                    {dims}
                  </p>
                ) : null}
              </div>
            </button>
          );
        })}
      </div>
      {secondary.length > 0 ? (
        <div className="mt-2.5 grid grid-cols-2 gap-2.5">
          {secondary.map((preset) => {
            const selected = selectedId === preset.id;
            const dims = formatResizePresetDimensions(preset);
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => onSelect(preset.id as HomeCanvasPresetId)}
                aria-pressed={selected}
                className={cn(
                  "flex min-h-[64px] items-center gap-3 rounded-2xl border px-3 py-2.5 text-left touch-manipulation transition-colors",
                  selected
                    ? "border-foreground bg-foreground text-background"
                    : "border-border bg-background hover:bg-muted/40"
                )}
              >
                <div
                  className={cn(
                    "h-10 shrink-0 rounded-sm",
                    selected ? "bg-background/20" : "bg-muted"
                  )}
                  style={{
                    aspectRatio: `${preset.width ?? 1} / ${preset.height ?? 1}`,
                  }}
                  aria-hidden
                />
                <div className="min-w-0">
                  <p className="text-sm font-medium leading-tight">{getHomeCanvasTileLabel(preset)}</p>
                  {dims ? (
                    <p className={cn("text-[11px]", selected ? "text-background/80" : "text-muted-foreground")}>
                      {dims}
                    </p>
                  ) : null}
                </div>
              </button>
            );
          })}
        </div>
      ) : null}
      {selectedId && onClear ? (
        <p className="mt-3 text-center">
          <button
            type="button"
            onClick={onClear}
            className="text-xs text-muted-foreground underline underline-offset-2 touch-manipulation"
          >
            Use original size instead
          </button>
        </p>
      ) : null}
    </section>
  );
}
