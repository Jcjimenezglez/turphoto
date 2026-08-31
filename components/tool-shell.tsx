"use client";

import type { ReactNode } from "react";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { X, ChevronLeft, Share, Pencil } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToolHeader, type ToolHeaderState } from "@/contexts/tool-header-context";
import { ToolNavDrawer, ToolNewButton } from "@/components/tool-nav-drawer";
import { isToolHomePath, toolListHeaderTitle } from "@/lib/tool-chrome";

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
  const showHomeLogo = isToolHomePath(pathname);

  const showTopBar =
    headerState.type === "edition" ||
    headerState.type === "loading" ||
    headerState.type === "results";

  return (
    <div className="flex h-dvh sm:h-screen flex-col bg-background">
      <header className="flex h-12 min-h-12 w-full shrink-0 items-center border-b border-border bg-background px-3 pt-[env(safe-area-inset-top)]">
        {showTopBar ? (
          <MobileTopBar headerState={headerState as Exclude<ToolHeaderState, { type: "default" }>} />
        ) : (
          <div className="flex w-full items-center gap-2">
            <ToolNavDrawer
              desktopCredits={desktopCredits ?? mobileCredits}
              desktopMenu={desktopMenu ?? mobileMenu}
            />
            {showHomeLogo ? (
              <Image
                src="/logotipo.png?v=3"
                alt="Shoturo"
                width={110}
                height={35}
                className="h-8 w-auto object-contain object-left"
                priority
              />
            ) : listTitle ? (
              <h1 className="min-w-0 flex-1 truncate text-left text-[17px] font-semibold tracking-tight text-foreground md:hidden">
                {listTitle}
              </h1>
            ) : (
              <div className="min-w-0 flex-1" />
            )}
            {showHomeLogo ? <div className="min-w-0 flex-1" /> : null}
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
  );
}

function MobileTopBar({ headerState }: { headerState: Exclude<ToolHeaderState, { type: "default" }> }) {
  const isResultsView = headerState.type === "results";
  const title = ("title" in headerState ? headerState.title?.trim() : null) || "Untitled";
  const canEditTitle =
    headerState.type === "edition" && "onEditTitle" in headerState && Boolean(headerState.onEditTitle);
  const editTitleDisabled = headerState.type === "edition" && Boolean(headerState.editTitleDisabled);
  const canShare = headerState.type === "results" && "onShare" in headerState && Boolean(headerState.onShare);

  return (
    <div className="flex w-full items-center gap-2">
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

      <div className="min-w-0 flex-1 text-left">
        <p className="truncate text-[13px] font-medium text-foreground">{title}</p>
      </div>

      {canEditTitle ? (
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
      ) : canShare ? (
        <Button
          variant="ghost"
          size="icon"
          className="size-8 shrink-0 touch-manipulation text-foreground"
          aria-label="Share"
          onClick={headerState.type === "results" ? headerState.onShare : undefined}
        >
          <Share className="h-4 w-4" />
        </Button>
      ) : null}
    </div>
  );
}

