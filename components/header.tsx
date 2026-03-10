"use client";

import { Show, SignInButton, SignUpButton, UserButton } from "@clerk/nextjs";
import Link from "next/link";
import { Menu } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent } from "@/components/ui/sheet";

export function Header() {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-14 items-center justify-between px-4 md:px-6">
        <Link href="/" className="font-semibold text-lg">
          Supervideo
        </Link>

        {/* Desktop nav */}
        <nav className="hidden md:flex items-center gap-4">
          <Link href="/pricing" className="text-sm text-muted-foreground hover:text-foreground">
            Pricing
          </Link>
          <Show when="signed-out">
            <SignInButton mode="modal">
              <Button variant="ghost" size="sm">Sign In</Button>
            </SignInButton>
            <SignUpButton mode="modal">
              <Button size="sm">Get Started</Button>
            </SignUpButton>
          </Show>
          <Show when="signed-in">
            <Link href="/dashboard">
              <Button variant="ghost" size="sm">Dashboard</Button>
            </Link>
            <Link href="/settings">
              <Button variant="ghost" size="sm">Settings</Button>
            </Link>
            <UserButton />
          </Show>
        </nav>

        {/* Mobile nav */}
        <div className="flex md:hidden items-center gap-2">
          <Show when="signed-in">
            <UserButton />
          </Show>
          <Button
              variant="ghost"
              size="icon"
              onClick={() => setOpen(true)}
            >
              <Menu className="h-5 w-5" />
            </Button>
            <Sheet open={open} onOpenChange={setOpen}>
            <SheetContent side="right" className="w-[280px]">
              <nav className="flex flex-col gap-4 mt-8">
                <Link href="/pricing" onClick={() => setOpen(false)}>
                  Pricing
                </Link>
                <Show when="signed-out">
                  <SignInButton mode="modal">
                    <Button variant="outline" className="w-full justify-start">Sign In</Button>
                  </SignInButton>
                  <SignUpButton mode="modal">
                    <Button className="w-full justify-start">Get Started</Button>
                  </SignUpButton>
                </Show>
                <Show when="signed-in">
                  <Link href="/dashboard" onClick={() => setOpen(false)}>
                    <Button variant="outline" className="w-full justify-start">Dashboard</Button>
                  </Link>
                  <Link href="/settings" onClick={() => setOpen(false)}>
                    <Button variant="outline" className="w-full justify-start">Settings</Button>
                  </Link>
                </Show>
              </nav>
            </SheetContent>
          
            </Sheet>
        </div>
      </div>
    </header>
  );
}
