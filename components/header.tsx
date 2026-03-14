"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Show, useUser } from "@clerk/nextjs";
import { UserMenu } from "@/components/user-menu";
import { buttonVariants } from "@/lib/button-variants";

export function Header() {
  const { isLoaded, isSignedIn } = useUser();
  const [hasToolAccess, setHasToolAccess] = useState(false);

  useEffect(() => {
    if (!isLoaded || !isSignedIn) {
      setHasToolAccess(false);
      return;
    }
    let cancelled = false;
    fetch("/api/me", { cache: "no-store" })
      .then((res) => res.json())
      .then((data: { user?: { hasAccess?: boolean } | null }) => {
        if (!cancelled) setHasToolAccess(Boolean(data.user?.hasAccess));
      })
      .catch(() => {
        if (!cancelled) setHasToolAccess(false);
      });
    return () => { cancelled = true; };
  }, [isLoaded, isSignedIn]);

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/60 bg-background/80 backdrop-blur-xl supports-[backdrop-filter]:bg-background/70">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-4 md:grid md:grid-cols-3 md:justify-between md:gap-4 md:px-8 lg:max-w-7xl">
        <div className="flex items-center">
          <Link
            href="/"
            className="flex items-center text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background rounded-[12px]"
            aria-label="Shoturo - Home"
          >
            <Image
              src="/logotipo.png?v=3"
              alt="Shoturo"
              width={110}
              height={35}
              className="h-[35px] w-[110px] object-contain object-left"
              priority
            />
          </Link>
        </div>
        <nav className="hidden items-center justify-center gap-6 md:flex lg:gap-8" aria-label="Main navigation">
          <Link href="/pricing" className="text-sm text-muted-foreground transition-colors hover:text-foreground focus:text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 rounded-[12px] px-2 py-1">
            Pricing
          </Link>
          <Link href="/#product" className="text-sm text-muted-foreground transition-colors hover:text-foreground focus:text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 rounded-[12px] px-2 py-1">
            Product
          </Link>
          <Link href="/#use-cases" className="text-sm text-muted-foreground transition-colors hover:text-foreground focus:text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 rounded-[12px] px-2 py-1">
            Use Cases
          </Link>
          <Link href="/#resources" className="text-sm text-muted-foreground transition-colors hover:text-foreground focus:text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 rounded-[12px] px-2 py-1">
            Resources
          </Link>
        </nav>
        <div className="flex items-center justify-end gap-2 min-w-0 shrink-0">
          <Show when="signed-in">
            {hasToolAccess && (
              <Link
                href="/home"
                className={buttonVariants({ variant: "default", size: "sm" })}
              >
                Dashboard
              </Link>
            )}
            <UserMenu avatarClassName="h-9 w-9" />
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
