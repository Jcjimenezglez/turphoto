"use client";

import { useEffect } from "react";
import { createPortal } from "react-dom";
import { cn } from "@/lib/utils";

/**
 * Bottom sheet frame that keeps actions (including Cancel) above the dim overlay
 * and above the tool bottom nav. Portal + z-index + pointer-events.
 */
export function PhotosSheetFrame({
  open,
  onClose,
  label,
  labelledBy,
  zClassName = "z-[80]",
  panelClassName,
  children,
}: {
  open: boolean;
  onClose: () => void;
  label?: string;
  labelledBy?: string;
  zClassName?: string;
  panelClassName?: string;
  children: React.ReactNode;
}) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open || typeof document === "undefined") return null;

  return createPortal(
    <div
      className={cn("fixed inset-0 flex flex-col justify-end", zClassName)}
      role="dialog"
      aria-modal="true"
      aria-label={labelledBy ? undefined : label}
      aria-labelledby={labelledBy}
    >
      <button
        type="button"
        className="min-h-0 min-w-0 flex-1 cursor-default bg-black/40"
        aria-label="Dismiss"
        onClick={onClose}
      />
      <div
        className={cn(
          "relative z-10 shrink-0 rounded-t-[20px] bg-background shadow-lg",
          "pb-[max(0.75rem,env(safe-area-inset-bottom))]",
          panelClassName
        )}
        onPointerDown={(event) => event.stopPropagation()}
        onClick={(event) => event.stopPropagation()}
      >
        <div className="mx-auto mt-2 h-1 w-10 rounded-full bg-muted-foreground/30" aria-hidden />
        {children}
      </div>
    </div>,
    document.body
  );
}
