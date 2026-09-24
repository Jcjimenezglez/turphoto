"use client";

import type { ReactNode } from "react";
import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { GalleryHorizontal, Home, Images, LayoutGrid, MapPin, PanelLeft, Sun, Upload, Warehouse } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetTitle,
} from "@/components/ui/sheet";
import { CreditsBadge } from "@/components/credits-badge";
import { UserMenu } from "@/components/user-menu";
import { Tooltip } from "@/components/ui/tooltip";
import { useAddPhotos } from "@/contexts/add-photos-context";
import { isGarageNavPath, isHistoryListPath } from "@/lib/photos-nav";
import { HISTORY_RETENTION_DAYS } from "@/lib/history-photos";
import { PHOTO_SETS_CHANGED_EVENT } from "@/lib/photo-set-list-events";
import { isGenericSetTitle } from "@/lib/photo-set-title";
import { isSessionPath, sessionIdFromPath, sessionPath } from "@/lib/session-url";
import { toolNavItemClassName } from "@/lib/tool-chrome";
import { cn } from "@/lib/utils";

const SIDEBAR_STORAGE_KEY = "shoturo-desktop-sidebar";
/** Narrower than the previous 280px overlay; close to ChatGPT’s desktop rail. */
export const TOOL_DESKTOP_SIDEBAR_WIDTH_CLASS = "w-56";

function readStoredSidebarOpen() {
  try {
    const stored = localStorage.getItem(SIDEBAR_STORAGE_KEY);
    if (stored === "0") return false;
    if (stored === "1") return true;
  } catch {
    // ignore
  }
  return true;
}

export function useDesktopSidebarOpen() {
  const [open, setOpen] = useState(true);

  useEffect(() => {
    setOpen(readStoredSidebarOpen());
  }, []);

  const setDesktopSidebarOpen = (next: boolean) => {
    setOpen(next);
    try {
      localStorage.setItem(SIDEBAR_STORAGE_KEY, next ? "1" : "0");
    } catch {
      // ignore
    }
  };

  return { desktopSidebarOpen: open, setDesktopSidebarOpen };
}

const SIDEBAR_LINKS: {
  href: string;
  label: string;
  icon: typeof Home;
  isActive: (pathname: string | null) => boolean;
}[] = [
  { href: "/home", label: "Home", icon: Home, isActive: (path) => path === "/home" },
  { href: "/garage", label: "Garage", icon: Warehouse, isActive: isGarageNavPath },
  { href: "/uploads", label: "Uploads", icon: Images, isActive: isHistoryListPath },
  { href: "/locations", label: "Locations", icon: MapPin, isActive: (path) => path === "/locations" },
  { href: "/studio", label: "Studio", icon: LayoutGrid, isActive: (path) => path === "/studio" },
  { href: "/lighting", label: "Lighting", icon: Sun, isActive: (path) => path === "/lighting" },
  { href: "/examples", label: "Examples", icon: GalleryHorizontal, isActive: (path) => path === "/examples" },
];

type SidebarRecentSet = { id: string; title: string | null };

const RECENTS_CACHE_KEY = "shoturo-sidebar-recents-v1";
let recentsMemory: SidebarRecentSet[] | null = null;
let recentsInflight: Promise<SidebarRecentSet[]> | null = null;

function readCachedRecents(): SidebarRecentSet[] {
  if (recentsMemory) return recentsMemory;
  if (typeof window === "undefined") return [];
  try {
    const raw = sessionStorage.getItem(RECENTS_CACHE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    recentsMemory = parsed.flatMap((item) => {
      if (!item || typeof item !== "object") return [];
      const id = "id" in item && typeof item.id === "string" ? item.id : "";
      if (!id) return [];
      const title =
        "title" in item && typeof item.title === "string" ? item.title : null;
      return [{ id, title }];
    });
    return recentsMemory;
  } catch {
    return [];
  }
}

function writeCachedRecents(sets: SidebarRecentSet[]) {
  recentsMemory = sets;
  try {
    sessionStorage.setItem(RECENTS_CACHE_KEY, JSON.stringify(sets));
  } catch {
    // ignore
  }
}

export function prefetchSidebarRecents() {
  if (recentsInflight) return recentsInflight;
  recentsInflight = fetch(`/api/photo-sets?days=${HISTORY_RETENTION_DAYS}`, { cache: "no-store" })
    .then((res) => (res.ok ? res.json() : null))
    .then((data: { sets?: Array<{ id: string; title?: string | null }> } | null) => {
      const sets = Array.isArray(data?.sets)
        ? data.sets.map((set) => ({ id: set.id, title: set.title ?? null }))
        : readCachedRecents();
      writeCachedRecents(sets);
      return sets;
    })
    .catch(() => readCachedRecents())
    .finally(() => {
      recentsInflight = null;
    });
  return recentsInflight;
}

function SidebarRecents({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  const activeId = sessionIdFromPath(pathname);
  const [sets, setSets] = useState<SidebarRecentSet[]>([]);

  useEffect(() => {
    let cancelled = false;
    setSets(readCachedRecents());
    const apply = (next: SidebarRecentSet[]) => {
      if (!cancelled) setSets(next);
    };
    void prefetchSidebarRecents().then(apply);
    const reload = () => {
      recentsInflight = null;
      void prefetchSidebarRecents().then(apply);
    };
    window.addEventListener(PHOTO_SETS_CHANGED_EVENT, reload);
    return () => {
      cancelled = true;
      window.removeEventListener(PHOTO_SETS_CHANGED_EVENT, reload);
    };
  }, []);

  if (sets.length === 0) return null;

  return (
    <div className="mt-3 flex min-h-0 flex-1 flex-col">
      <p className="px-2 pb-1 text-[11px] font-medium text-muted-foreground">Recents</p>
      <div className="min-h-0 flex-1 overflow-y-auto scrollbar-hide">
        {sets.map((set) => {
          const active = activeId === set.id;
          return (
            <Link
              key={set.id}
              href={sessionPath(set.id)}
              onClick={onNavigate}
              className={cn(
                "block truncate rounded-lg px-2 py-1.5 text-[13px] transition-colors",
                toolNavItemClassName(active)
              )}
              aria-current={active ? "page" : undefined}
            >
              {isGenericSetTitle(set.title) ? "Untitled" : set.title?.trim()}
            </Link>
          );
        })}
      </div>
    </div>
  );
}

function SidebarNav({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  const addPhotos = useAddPhotos();
  const editActive = isSessionPath(pathname);

  const startNew = () => {
    onNavigate?.();
    addPhotos?.invokeAddPhotos?.();
  };

  return (
    <nav className="flex min-h-0 flex-1 flex-col px-2" aria-label="Tool navigation">
      <div className="flex shrink-0 flex-col gap-0.5">
        <button
          type="button"
          onClick={startNew}
          className={cn(
            "inline-flex h-9 w-full items-center gap-2 rounded-lg px-2 text-[13px] transition-colors",
            toolNavItemClassName(editActive)
          )}
          aria-label="Upload photos"
          aria-current={editActive ? "page" : undefined}
        >
          <Upload className="h-4 w-4" />
          Upload
        </button>
        {SIDEBAR_LINKS.map((item) => {
          const active = item.isActive(pathname);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onNavigate}
              className={cn(
                "flex items-center gap-2.5 rounded-lg px-2 py-1.5 text-[13px] transition-colors",
                toolNavItemClassName(active)
              )}
              aria-current={active ? "page" : undefined}
            >
              <Icon className="h-4 w-4 shrink-0" strokeWidth={active ? 2.25 : 2} />
              {item.label}
            </Link>
          );
        })}
      </div>
      <SidebarRecents onNavigate={onNavigate} />
    </nav>
  );
}

function SidebarFooter({
  desktopCredits,
  desktopMenu,
}: {
  desktopCredits?: ReactNode;
  desktopMenu?: ReactNode;
}) {
  return (
    <div className="mt-auto flex items-center gap-1 border-t border-sidebar-border px-2 py-2">
      <div className="min-w-0 flex-1">
        {desktopMenu ?? <UserMenu variant="sidebar" avatarClassName="h-7 w-7" />}
      </div>
      {desktopCredits ?? <CreditsBadge compact />}
    </div>
  );
}

function SidebarBrand({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <button
      type="button"
      onClick={() => {
        onNavigate?.();
        window.location.reload();
      }}
      className="flex min-w-0 items-center gap-2 px-1"
      aria-label="Reload page"
    >
      <Image
        src="/icon.png?v=3"
        alt=""
        width={20}
        height={20}
        className="h-5 w-5 rounded-md object-contain"
      />
    </button>
  );
}

export function ToolDesktopSidebar({
  open,
  onClose,
  desktopCredits,
  desktopMenu,
}: {
  open: boolean;
  onClose: () => void;
  desktopCredits?: ReactNode;
  desktopMenu?: ReactNode;
}) {
  if (!open) return null;
  return (
    <aside
      className={cn(
        "hidden h-full shrink-0 flex-col border-r border-sidebar-border bg-sidebar md:flex",
        TOOL_DESKTOP_SIDEBAR_WIDTH_CLASS
      )}
    >
      <div className="flex h-12 shrink-0 items-center justify-between px-2">
        <SidebarBrand />
        <Tooltip label="Close sidebar">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="size-8 shrink-0 text-foreground"
            aria-label="Close sidebar"
            onClick={onClose}
          >
            <PanelLeft className="h-5 w-5" strokeWidth={1.75} />
          </Button>
        </Tooltip>
      </div>
      <SidebarNav />
      <SidebarFooter desktopCredits={desktopCredits} desktopMenu={desktopMenu} />
    </aside>
  );
}

export function ToolNavDrawer({
  desktopCredits,
  desktopMenu,
}: {
  desktopCredits?: ReactNode;
  desktopMenu?: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <Tooltip label="Open sidebar">
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="size-8 shrink-0 text-foreground md:hidden"
          aria-label="Open sidebar"
          onClick={() => setOpen(true)}
        >
          <PanelLeft className="h-5 w-5" strokeWidth={1.75} />
        </Button>
      </Tooltip>

      <SheetContent
        side="left"
        showCloseButton={false}
        className="w-56 max-w-[85vw] gap-0 bg-sidebar p-0 sm:max-w-56"
      >
        <SheetTitle className="sr-only">Menu</SheetTitle>
        <div className="flex h-12 shrink-0 items-center justify-between px-2">
          <SidebarBrand onNavigate={close} />
          <Tooltip label="Close sidebar">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="size-8 text-foreground"
              aria-label="Close sidebar"
              onClick={close}
            >
              <PanelLeft className="h-5 w-5" strokeWidth={1.75} />
            </Button>
          </Tooltip>
        </div>
        <SidebarNav onNavigate={close} />
        <SidebarFooter desktopCredits={desktopCredits} desktopMenu={desktopMenu} />
      </SheetContent>
    </Sheet>
  );
}

export function ToolSidebarToggle({
  onOpen,
  className,
}: {
  onOpen: () => void;
  className?: string;
}) {
  return (
    <Tooltip label="Open sidebar">
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className={cn("size-8 shrink-0 text-foreground", className)}
        aria-label="Open sidebar"
        onClick={onOpen}
      >
        <PanelLeft className="h-5 w-5" strokeWidth={1.75} />
      </Button>
    </Tooltip>
  );
}

export function ToolNewButton() {
  const addPhotos = useAddPhotos();
  return (
    <Tooltip label="Upload photos">
      <Button
        type="button"
        variant="default"
        className="ml-auto h-8 shrink-0 gap-1.5 rounded-full bg-foreground px-3 text-[13px] font-medium text-background hover:bg-foreground/90"
        aria-label="Upload photos"
        onClick={() => addPhotos?.invokeAddPhotos?.()}
      >
        <Upload className="h-4 w-4" />
        Upload
      </Button>
    </Tooltip>
  );
}
