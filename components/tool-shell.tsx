"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { UserButton } from "@clerk/nextjs";
import { Upload, History, Settings, CreditCard } from "lucide-react";
import { ThemeToggle } from "@/components/theme-toggle";
import { cn } from "@/lib/utils";

const SIDEBAR_LINKS = [
  { href: "/history", label: "My sessions", icon: History },
  { href: "/settings", label: "Settings", icon: Settings },
  { href: "/pricing", label: "Pricing", icon: CreditCard },
];

export function ToolShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="flex h-dvh sm:h-screen bg-background">
      {/* Sidebar - mobile: 12 (48px), tablet/desktop: 14; touch targets min 48px */}
      <aside className="w-12 sm:w-14 shrink-0 flex flex-col border-r border-border bg-muted/30">
        <Link
          href="/"
          className="flex h-14 shrink-0 items-center justify-center border-b border-border min-h-[48px]"
          aria-label="Home"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-foreground text-background text-sm font-bold">
            T
          </span>
        </Link>
        <nav className="flex flex-col items-center gap-1 py-2">
          <Link
            href="/create"
            className={cn(
              "flex items-center justify-center min-w-[48px] min-h-[48px] w-10 h-10 sm:w-10 sm:h-10 rounded-lg text-muted-foreground transition-colors border border-border",
              "hover:bg-muted hover:text-foreground active:bg-muted/80 touch-manipulation",
              pathname === "/create" && "bg-muted text-foreground"
            )}
            aria-label="Upload photos"
            title="Upload photos"
          >
            <Upload className="h-5 w-5" />
          </Link>
        </nav>
        <nav className="flex-1 flex flex-col items-center gap-1 py-2">
          {SIDEBAR_LINKS.map((link) => {
            const isActive = pathname.startsWith(link.href);
            const Icon = link.icon;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "flex items-center justify-center min-w-[48px] min-h-[48px] w-10 h-10 rounded-lg text-muted-foreground transition-colors touch-manipulation",
                  "hover:bg-muted hover:text-foreground active:bg-muted/80",
                  isActive && "bg-muted text-foreground"
                )}
                aria-label={link.label}
                title={link.label}
              >
                <Icon className="h-5 w-5" />
              </Link>
            );
          })}
        </nav>
        <div className="border-t border-border p-2 flex flex-col items-center gap-1">
          <ThemeToggle className="min-w-[48px] min-h-[48px] w-10 h-10 flex items-center justify-center" />
          <UserButton />
        </div>
      </aside>

      {/* Main content - mobile-first */}
      <main className="flex-1 flex flex-col min-h-0 min-w-0 overflow-hidden">
        {children}
      </main>
    </div>
  );
}
