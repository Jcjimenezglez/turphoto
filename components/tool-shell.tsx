"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import { X, ChevronLeft, Share, Pencil } from "lucide-react";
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
              <MobileTopBar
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

function MobileTopBar({
  headerState,
  desktopSidebarOpen,
  onOpenSidebar,
}: {
  headerState: Exclude<ToolHeaderState, { type: "default" }>;
  desktopSidebarOpen: boolean;
  onOpenSidebar: () => void;
}) {
  const isResultsView = headerState.type === "results";
  const title = ("title" in headerState ? headerState.title?.trim() : null) || "Untitled";
  const canEditTitle =
    headerState.type === "edition" && "onEditTitle" in headerState && Boolean(headerState.onEditTitle);
  const editTitleDisabled = headerState.type === "edition" && Boolean(headerState.editTitleDisabled);
  const canShare = headerState.type === "results" && "onShare" in headerState && Boolean(headerState.onShare);

  return (
    <div className="flex w-full items-center gap-2">
      {!desktopSidebarOpen ? (
        <ToolSidebarToggle className="hidden md:inline-flex" onOpen={onOpenSidebar} />
      ) : null}
      <Tooltip label={isResultsView ? "Close" : "Back"}>
        <Button
          variant="ghost"
          size="icon"
          className="size-8 shrink-0 touch-manipulation text-foreground"
          aria-label={isResultsView ? "Close" : "Back"}
          onClick={() => {
            if (headerState.type === "edition") headerState.onClose();
            if (headerState.type === "loading") headerState.onStop();
            if (headerState.type === "results") headerState.onClose();
          }}
        >
          {isResultsView ? <X className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
        </Button>
      </Tooltip>

      <div className="min-w-0 flex-1 text-left">
        <p className="truncate text-[13px] font-medium text-foreground">{title}</p>
      </div>

      {canEditTitle ? (
        <Tooltip label="Edit vehicle details">
          <Button
            variant="ghost"
            size="icon"
            className="size-8 shrink-0 touch-manipulation text-foreground"
            aria-label="Edit vehicle details"
            disabled={editTitleDisabled}
            onClick={headerState.type === "edition" ? headerState.onEditTitle : undefined}
          >
            <Pencil className="h-4 w-4" />
          </Button>
        </Tooltip>
      ) : canShare ? (
        <Tooltip label="Share">
          <Button
            variant="ghost"
            size="icon"
            className="size-8 shrink-0 touch-manipulation text-foreground"
            aria-label="Share"
            onClick={headerState.type === "results" ? headerState.onShare : undefined}
          >
            <Share className="h-4 w-4" />
          </Button>
        </Tooltip>
      ) : null}
    </div>
  );
}
