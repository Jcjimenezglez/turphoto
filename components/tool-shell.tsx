"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import { X, Share, Pencil, Download } from "lucide-react";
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
}: {
  headerState: Exclude<ToolHeaderState, { type: "default" }>;
  desktopSidebarOpen: boolean;
  onOpenSidebar: () => void;
}) {
  const title = ("title" in headerState ? headerState.title?.trim() : null) || "Untitled";
  const canEditTitle =
    headerState.type === "edition" && "onEditTitle" in headerState && Boolean(headerState.onEditTitle);
  const editTitleDisabled = headerState.type === "edition" && Boolean(headerState.editTitleDisabled);
  const canShare = "onShare" in headerState && Boolean(headerState.onShare);
  const canDownload = "onDownload" in headerState && Boolean(headerState.onDownload);
  const downloadDisabled = "downloadDisabled" in headerState && Boolean(headerState.downloadDisabled);

  return (
    <div className="flex w-full items-center gap-2">
      {!desktopSidebarOpen ? (
        <ToolSidebarToggle className="hidden md:inline-flex" onOpen={onOpenSidebar} />
      ) : null}
      <Tooltip label="Close">
        <Button
          variant="ghost"
          size="icon"
          className="size-8 shrink-0 touch-manipulation text-foreground"
          aria-label="Close"
          onClick={() => {
            if (headerState.type === "edition") headerState.onClose();
            if (headerState.type === "loading") headerState.onClose();
            if (headerState.type === "results") headerState.onClose();
          }}
        >
          <X className="h-4 w-4" />
        </Button>
      </Tooltip>

      <div className="flex min-w-0 flex-1 items-center justify-center gap-1">
        <p className="truncate text-[13px] font-medium text-foreground">{title}</p>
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
        <Button
          variant="default"
          size="sm"
          className="h-8 shrink-0 gap-1.5 rounded-full bg-foreground px-3 text-[13px] font-medium text-background hover:bg-foreground/90"
          aria-label="Download"
          disabled={downloadDisabled}
          onClick={headerState.onDownload}
        >
          <Download className="h-3.5 w-3.5" />
          Download
        </Button>
      ) : null}
    </div>
  );
}
