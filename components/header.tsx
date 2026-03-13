"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Show, UserButton, useUser } from "@clerk/nextjs";
import { buttonVariants } from "@/lib/button-variants";
import { ThemeToggle } from "@/components/theme-toggle";

export function Header() {
  const { isLoaded, isSignedIn } = useUser();
  const [hasToolAccess, setHasToolAccess] = useState(false);

  useEffect(() => {
    if (!isLoaded) return;
    if (!isSignedIn) {
      setHasToolAccess(false);
      return;
    }

    let cancelled = false;
    const loadAccess = async () => {
      try {
        const res = await fetch("/api/me", { cache: "no-store" });
        const data = (await res.json()) as { user?: { hasAccess?: boolean } | null };
        if (!cancelled) {
          setHasToolAccess(Boolean(data.user?.hasAccess));
        }
      } catch {
        if (!cancelled) setHasToolAccess(false);
      }
    };

    void loadAccess();
    return () => {
      cancelled = true;
    };
  }, [isLoaded, isSignedIn]);

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/60 bg-background/80 backdrop-blur-xl supports-[backdrop-filter]:bg-background/70">
      <div className="container flex h-16 items-center justify-between px-4 md:px-6">
        <Link
          href="/"
          className="flex items-center gap-2 text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background rounded-[12px]"
          aria-label="Shoturo - Home"
        >
          <Image
            src="/isotipo.png"
            alt=""
            width={44}
            height={44}
            className="h-11 w-11 object-contain"
            priority
          />
          <span className="text-[20px] font-bold tracking-tight">Shoturo</span>
        </Link>
        <nav className="hidden items-center gap-6 md:flex" aria-label="Main navigation">
          <Link href="/pricing" className="text-sm text-muted-foreground transition-colors hover:text-foreground focus:text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 rounded-[12px] px-2 py-1">
            Pricing
          </Link>
          <Show when="signed-in">
            {hasToolAccess ? (
              <>
                <Link href="/history" className="text-sm text-muted-foreground transition-colors hover:text-foreground focus:text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 rounded-[12px] px-2 py-1">
                  History
                </Link>
                <Link href="/create" className="text-sm text-muted-foreground transition-colors hover:text-foreground focus:text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 rounded-[12px] px-2 py-1">
                  Upload photos
                </Link>
              </>
            ) : null}
          </Show>
        </nav>
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <Show when="signed-in">
            <UserButton />
          </Show>
          <Show when="signed-out">
            <Link href="/sign-in" className="text-sm text-muted-foreground transition-colors hover:text-foreground focus:text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 rounded-[12px] px-2 py-1">
              Login
            </Link>
            <Link href="/sign-up" className={`${buttonVariants({ size: "sm" })} px-4`} aria-label="Get started">
              Get Started
            </Link>
          </Show>
        </div>
      </div>
    </header>
  );
}
