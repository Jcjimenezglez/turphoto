"use client";

import type { ReactNode } from "react";
import { useState } from "react";
import { usePathname } from "next/navigation";
import { Share, Pencil, Download, Sparkles, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipProvider } from "@/components/ui/tooltip";
import { useToolHeader, type ToolHeaderState } from "@/contexts/tool-header-context";
import {
  ToolDesktopSidebar,
  ToolNavDrawer,
  ToolNewButton,
  ToolSidebarToggle,
  useDesktopSidebarOpen,
} from "@/components/tool-nav-drawer";
import { RESIZE_PRESETS, type ResizePresetId } from "@/lib/resize-presets";
import { toolListHeaderTitle } from "@/lib/tool-chrome";

export function ToolShell({
  children,
  mobileCredits,
  mobileMenu,
  desktopCredits,
  desktopMenu,
}: {
  children: ReactNode;
  mobileCredits?: ReactNode;
  mobileMenu?: ReactNode;
  desktopCredits?: ReactNode;
  desktopMenu?: ReactNode;
}) {
  const pathname = usePathname();
  const toolHeader = useToolHeader();
  const headerState = toolHeader?.headerState ?? { type: "default" as const };
  const listTitle = toolListHeaderTitle(pathname);
  const showTopBar =
    headerState.type === "edition" ||
    headerState.type === "loading" ||
    headerState.type === "results";
  const { desktopSidebarOpen, setDesktopSidebarOpen } = useDesktopSidebarOpen(showTopBar);
  const credits = desktopCredits ?? mobileCredits;
  const menu = desktopMenu ?? mobileMenu;

  return (
    <TooltipProvider>
      <div className="flex h-dvh sm:h-screen bg-background">
        <ToolDesktopSidebar
          open={desktopSidebarOpen}
          onClose={() => setDesktopSidebarOpen(false)}
          desktopCredits={credits}
          desktopMenu={menu}
        />
        <div className="flex min-h-0 min-w-0 flex-1 flex-col">
          <header className="flex h-12 min-h-12 w-full shrink-0 items-center border-b border-border bg-background px-3 pt-[env(safe-area-inset-top)]">
            {showTopBar ? (
              <SessionTopBar
                headerState={headerState as Exclude<ToolHeaderState, { type: "default" }>}
                desktopSidebarOpen={desktopSidebarOpen}
                onOpenSidebar={() => setDesktopSidebarOpen(true)}
                credits={credits}
                menu={menu}
              />
            ) : (
              <div className="flex w-full items-center gap-2">
                <ToolNavDrawer desktopCredits={credits} desktopMenu={menu} />
                {!desktopSidebarOpen ? (
                  <ToolSidebarToggle
                    className="hidden md:inline-flex"
                    onOpen={() => setDesktopSidebarOpen(true)}
                  />
                ) : null}
                {listTitle ? (
                  <h1 className="min-w-0 truncate text-left text-[17px] font-semibold tracking-tight text-foreground md:hidden">
                    {listTitle}
                  </h1>
                ) : null}
                <div className="min-w-0 flex-1" />
                <ToolNewButton />
              </div>
            )}
          </header>

          <main
            id="main-content"
            className="relative flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden"
            role="main"
          >
            {children}
          </main>
        </div>
      </div>
    </TooltipProvider>
  );
}

function SessionTopBar({
  headerState,
  desktopSidebarOpen,
  onOpenSidebar,
  credits,
  menu,
}: {
  headerState: Exclude<ToolHeaderState, { type: "default" }>;
  desktopSidebarOpen: boolean;
  onOpenSidebar: () => void;
  credits?: ReactNode;
  menu?: ReactNode;
}) {
  const title = ("title" in headerState ? headerState.title?.trim() : null) || "Untitled";
  const canEditTitle =
    headerState.type === "edition" && "onEditTitle" in headerState && Boolean(headerState.onEditTitle);
  const editTitleDisabled = headerState.type === "edition" && Boolean(headerState.editTitleDisabled);
  const canShare = headerState.type === "results" && Boolean(headerState.onShare);
  const canDownload = headerState.type === "results" && Boolean(headerState.onDownload);
  const downloadDisabled = headerState.type === "results" && Boolean(headerState.downloadDisabled);
  const canImprove = headerState.type === "edition" && Boolean(headerState.onImprove);
  const improveDisabled = headerState.type === "edition" && Boolean(headerState.improveDisabled);
  const improveLabel =
    headerState.type === "edition" ? headerState.improveLabel?.trim() || "Improve" : "Improve";
  const [resizePresetId, setResizePresetId] = useState<ResizePresetId>("turo");

  return (
    <div className="flex w-full items-center gap-2">
      <ToolNavDrawer desktopCredits={credits} desktopMenu={menu} />
      {!desktopSidebarOpen ? (
        <ToolSidebarToggle className="hidden md:inline-flex" onOpen={onOpenSidebar} />
      ) : (
        <div className="hidden size-8 shrink-0 md:block" aria-hidden />
      )}

      <div className="flex min-w-0 flex-1 items-center justify-start gap-1">
        <p className="truncate text-left text-[13px] font-medium text-foreground">{title}</p>
        {canEditTitle ? (
          <Tooltip label="Edit vehicle details">
            <Button
              variant="ghost"
              size="icon"
              className="size-7 shrink-0 touch-manipulation text-foreground"
              aria-label="Edit vehicle details"
              disabled={editTitleDisabled}
              onClick={headerState.type === "edition" ? headerState.onEditTitle : undefined}
            >
              <Pencil className="h-3.5 w-3.5" />
            </Button>
          </Tooltip>
        ) : null}
      </div>

      {canShare ? (
        <Tooltip label="Share">
          <Button
            variant="ghost"
            size="icon"
            className="size-8 shrink-0 touch-manipulation text-foreground"
            aria-label="Share"
            onClick={headerState.onShare}
          >
            <Share className="h-4 w-4" />
          </Button>
        </Tooltip>
      ) : null}

      {canDownload ? (
        <div className="flex shrink-0 items-center gap-1.5">
          <select
            value={resizePresetId}
            onChange={(event) => setResizePresetId(event.target.value as ResizePresetId)}
            aria-label="Download size"
            className="h-8 max-w-[9.5rem] rounded-full border border-border bg-background px-2 text-[12px] text-foreground"
          >
            {RESIZE_PRESETS.map((preset) => (
              <option key={preset.id} value={preset.id}>
                {preset.label}
              </option>
            ))}
          </select>
          <Button
            variant="default"
            size="sm"
            className="h-8 shrink-0 gap-1.5 rounded-full bg-foreground px-3 text-[13px] font-medium text-background hover:bg-foreground/90"
            aria-label="Download"
            disabled={downloadDisabled}
            onClick={() => headerState.onDownload?.(resizePresetId)}
          >
            <Download className="h-3.5 w-3.5" />
            Download
          </Button>
        </div>
      ) : null}

      {canImprove ? (
        <Button
          variant="default"
          size="sm"
          className="h-8 shrink-0 gap-1.5 rounded-full bg-foreground px-3 text-[13px] font-medium text-background hover:bg-foreground/90"
          aria-label={improveLabel}
          disabled={improveDisabled}
          onClick={headerState.onImprove}
        >
          {improveDisabled && improveLabel === "Analyzing..." ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <Sparkles className="h-3.5 w-3.5" />
          )}
          {improveLabel}
        </Button>
      ) : null}
    </div>
  );
}
