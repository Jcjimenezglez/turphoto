"use client";

import Link from "next/link";
import * as VisuallyHidden from "@radix-ui/react-visually-hidden";

export function SkipLink() {
  return (
    <Link
      href="#main-content"
      className="fixed left-4 top-4 z-[100] -translate-y-24 rounded-[12px] border border-border bg-background px-4 py-3 text-sm font-medium text-foreground shadow-lg transition-transform focus:translate-y-0 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 focus:ring-offset-background"
    >
      <VisuallyHidden.Root>
        Skip past navigation and go directly to main page content
      </VisuallyHidden.Root>
      <span aria-hidden="true">Skip to main content</span>
    </Link>
  );
}
