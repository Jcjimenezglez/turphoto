"use client";

import type { ReactNode } from "react";
import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Clock, Home, PanelLeft, Plus, Warehouse, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetTitle,
} from "@/components/ui/sheet";
import { CreditsBadge } from "@/components/credits-badge";
import { UserMenu } from "@/components/user-menu";
import { useAddPhotos } from "@/contexts/add-photos-context";
import { isGarageNavPath, isHistoryListPath } from "@/lib/photos-nav";
import { toolNavItemClassName } from "@/lib/tool-chrome";
import { cn } from "@/lib/utils";

export function ToolNavDrawer({
  desktopCredits,
  desktopMenu,
}: {
  desktopCredits?: ReactNode;
  desktopMenu?: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const addPhotos = useAddPhotos();
  const homeActive = pathname === "/home";
  const historyActive = isHistoryListPath(pathname);
  const garageActive = isGarageNavPath(pathname);

  const close = () => setOpen(false);

  const startNew = () => {
    close();
    addPhotos?.invokeAddPhotos?.();
  };

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className="size-8 shrink-0 text-foreground"
        aria-label="Open menu"
        onClick={() => setOpen(true)}
      >
        <PanelLeft className="h-5 w-5" strokeWidth={1.75} />
      </Button>

      <SheetContent
        side="left"
        showCloseButton={false}
        className="w-[280px] max-w-[85vw] gap-0 p-0 sm:max-w-[280px]"
      >
        <SheetTitle className="sr-only">Menu</SheetTitle>
        <div className="flex h-12 shrink-0 items-center justify-between px-3">
          <Link
            href="/home"
            onClick={close}
            className="flex min-w-0 items-center gap-2"
            aria-label="Shoturo Home"
          >
            <Image
              src="/icon.png?v=3"
              alt=""
              width={20}
              height={20}
              className="h-5 w-5 rounded-md object-contain"
            />
            <span className="truncate text-[13px] font-medium text-foreground">Shoturo</span>
          </Link>
          <SheetClose
            render={
              <Button variant="ghost" size="icon" className="size-8 text-foreground" />
            }
          >
            <X className="h-4 w-4" />
            <span className="sr-only">Close menu</span>
          </SheetClose>
        </div>

        <div className="px-3 pb-3">
          <button
            type="button"
            onClick={startNew}
            className="inline-flex h-8 w-full items-center justify-center gap-1.5 rounded-full bg-foreground text-[13px] font-medium text-background hover:bg-foreground/90"
            aria-label="Edit photos"
          >
            <Plus className="h-4 w-4" />
            Edit
          </button>
        </div>

        <nav className="flex flex-1 flex-col gap-0.5 px-2" aria-label="Tool navigation">
          <Link
            href="/home"
            onClick={close}
            className={cn(
              "flex items-center gap-2.5 rounded-md px-2 py-1.5 text-[13px] transition-colors",
              toolNavItemClassName(homeActive)
            )}
            aria-current={homeActive ? "page" : undefined}
          >
            <Home className="h-4 w-4 shrink-0" strokeWidth={homeActive ? 2.25 : 2} />
            Home
          </Link>
          <Link
            href="/history"
            onClick={close}
            className={cn(
              "flex items-center gap-2.5 rounded-md px-2 py-1.5 text-[13px] transition-colors",
              toolNavItemClassName(historyActive)
            )}
            aria-current={historyActive ? "page" : undefined}
          >
            <Clock className="h-4 w-4 shrink-0" strokeWidth={historyActive ? 2.25 : 2} />
            History
          </Link>
          <Link
            href="/garage"
            onClick={close}
            className={cn(
              "flex items-center gap-2.5 rounded-md px-2 py-1.5 text-[13px] transition-colors",
              toolNavItemClassName(garageActive)
            )}
            aria-current={garageActive ? "page" : undefined}
          >
            <Warehouse className="h-4 w-4 shrink-0" strokeWidth={garageActive ? 2.25 : 2} />
            Garage
          </Link>
        </nav>

        <div className="mt-auto flex items-center gap-1 border-t border-sidebar-border px-2 py-2">
          <div className="min-w-0 flex-1">
            {desktopMenu ?? <UserMenu variant="sidebar" avatarClassName="h-6 w-6" />}
          </div>
          {desktopCredits ?? <CreditsBadge compact />}
        </div>
      </SheetContent>
    </Sheet>
  );
}

export function ToolNewButton() {
  const addPhotos = useAddPhotos();
  return (
    <Button
      type="button"
      variant="default"
      className="h-8 shrink-0 gap-1 rounded-full bg-foreground px-3 text-[13px] font-medium text-background hover:bg-foreground/90"
      aria-label="Edit photos"
      onClick={() => addPhotos?.invokeAddPhotos?.()}
    >
      <Plus className="h-4 w-4" />
      Edit
    </Button>
  );
}
