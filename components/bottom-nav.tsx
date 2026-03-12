"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { UserButton } from "@clerk/nextjs";
import { Plus, History, Home, Settings } from "lucide-react";
import { useAddPhotos } from "@/contexts/add-photos-context";
import { useToolHeader } from "@/contexts/tool-header-context";
import { cn } from "@/lib/utils";

export function BottomNav() {
  const pathname = usePathname();
  const router = useRouter();
  const addPhotos = useAddPhotos();
  const toolHeader = useToolHeader();
  const isCreate = pathname === "/create";

  const hideNav =
    toolHeader?.headerState?.type === "edition" ||
    toolHeader?.headerState?.type === "loading" ||
    toolHeader?.headerState?.type === "results";

  const handleAddPhoto = () => {
    if (isCreate) {
      addPhotos?.invokeAddPhotos();
    } else {
      router.push("/create?add=1");
    }
  };

  if (hideNav) return null;

  return (
    <nav
      className="flex shrink-0 items-center justify-around h-16 px-4 pb-[env(safe-area-inset-bottom)] bg-background border-t border-border"
      aria-label="Main navigation"
    >
      <Link
        href="/create"
        className={cn(
          "flex flex-col items-center justify-center gap-1 min-w-[64px] min-h-[48px] rounded-[12px] touch-manipulation transition-colors",
          "text-muted-foreground hover:text-foreground hover:bg-muted/50",
          pathname === "/create" && "text-foreground"
        )}
        aria-label="Home"
      >
        <Home className="h-6 w-6" />
        <span className="text-[10px] font-medium">Home</span>
      </Link>

      <Link
        href="/history"
        className={cn(
          "flex flex-col items-center justify-center gap-1 min-w-[64px] min-h-[48px] rounded-[12px] touch-manipulation transition-colors",
          "text-muted-foreground hover:text-foreground hover:bg-muted/50",
          pathname === "/history" && "text-foreground"
        )}
        aria-label="History"
      >
        <History className="h-6 w-6" />
        <span className="text-[10px] font-medium">History</span>
      </Link>

      <button
        type="button"
        onClick={handleAddPhoto}
        className="flex items-center justify-center min-w-[56px] min-h-[56px] -mt-4 rounded-2xl touch-manipulation bg-primary text-primary-foreground hover:opacity-90 transition-opacity shadow-lg"
        aria-label="Add Photo"
      >
        <Plus className="h-7 w-7" />
      </button>

      <Link
        href="/settings"
        className={cn(
          "flex flex-col items-center justify-center gap-1 min-w-[64px] min-h-[48px] rounded-[12px] touch-manipulation transition-colors",
          "text-muted-foreground hover:text-foreground hover:bg-muted/50",
          pathname === "/settings" && "text-foreground"
        )}
        aria-label="Settings"
      >
        <Settings className="h-6 w-6" />
        <span className="text-[10px] font-medium">Settings</span>
      </Link>

      <div className="flex flex-col items-center justify-center min-w-[64px] min-h-[48px]">
        <UserButton
          appearance={{
            elements: {
              avatarBox: "h-10 w-10",
            },
          }}
        />
        <span className="text-[10px] font-medium text-muted-foreground mt-0.5">Avatar</span>
      </div>
    </nav>
  );
}
