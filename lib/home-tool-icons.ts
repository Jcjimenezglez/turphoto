import {
  Aperture,
  Crop,
  Eraser,
  Grid3x3,
  ImagePlus,
  Layers,
  Layers2,
  Paintbrush,
  Palette,
  Scan,
  Sparkles,
  Square,
  Sun,
  SunDim,
  Wand2,
  type LucideIcon,
} from "lucide-react";
import type { HomeToolSlug } from "@/lib/home-tool-catalog";

export type HomeToolIconStyle = {
  icon: LucideIcon;
  /** Tailwind classes for the icon tile background */
  tileClass: string;
  /** Tailwind classes for the icon stroke/fill */
  iconClass: string;
};

/** Cohesive icon family for home actions — tinted tiles, distinct glyphs per workflow. */
export const HOME_TOOL_ICON_STYLES: Record<HomeToolSlug, HomeToolIconStyle> = {
  "background-remover": {
    icon: Eraser,
    tileClass: "bg-sky-100 dark:bg-sky-950/50",
    iconClass: "text-sky-700 dark:text-sky-300",
  },
  "add-background": {
    icon: ImagePlus,
    tileClass: "bg-emerald-100 dark:bg-emerald-950/50",
    iconClass: "text-emerald-700 dark:text-emerald-300",
  },
  "customize-background": {
    icon: Palette,
    tileClass: "bg-violet-100 dark:bg-violet-950/50",
    iconClass: "text-violet-700 dark:text-violet-300",
  },
  "change-background-color": {
    icon: Paintbrush,
    tileClass: "bg-fuchsia-100 dark:bg-fuchsia-950/50",
    iconClass: "text-fuchsia-700 dark:text-fuchsia-300",
  },
  "blur-background": {
    icon: Aperture,
    tileClass: "bg-slate-100 dark:bg-slate-800/50",
    iconClass: "text-slate-600 dark:text-slate-300",
  },
  "transparent-background": {
    icon: Scan,
    tileClass: "bg-cyan-100 dark:bg-cyan-950/50",
    iconClass: "text-cyan-700 dark:text-cyan-300",
  },
  "white-background": {
    icon: Square,
    tileClass: "bg-zinc-100 ring-1 ring-inset ring-zinc-200 dark:bg-zinc-800 dark:ring-zinc-700",
    iconClass: "text-zinc-500 dark:text-zinc-300",
  },
  "black-background": {
    icon: Square,
    tileClass: "bg-zinc-900 dark:bg-zinc-950",
    iconClass: "text-zinc-100",
  },
  "virtual-car-photo-studio": {
    icon: Layers2,
    tileClass: "bg-amber-100 dark:bg-amber-950/50",
    iconClass: "text-amber-800 dark:text-amber-300",
  },
  "instant-shadows": {
    icon: SunDim,
    tileClass: "bg-orange-100 dark:bg-orange-950/50",
    iconClass: "text-orange-700 dark:text-orange-300",
  },
  "photo-enhancer": {
    icon: Sparkles,
    tileClass: "bg-indigo-100 dark:bg-indigo-950/50",
    iconClass: "text-indigo-700 dark:text-indigo-300",
  },
  "image-brightener": {
    icon: Sun,
    tileClass: "bg-yellow-100 dark:bg-yellow-950/50",
    iconClass: "text-yellow-800 dark:text-yellow-300",
  },
  "car-photo-beautifier": {
    icon: Wand2,
    tileClass: "bg-rose-100 dark:bg-rose-950/50",
    iconClass: "text-rose-700 dark:text-rose-300",
  },
  "edit-with-ai": {
    icon: Sparkles,
    tileClass: "bg-purple-100 dark:bg-purple-950/50",
    iconClass: "text-purple-700 dark:text-purple-300",
  },
  "batch-mode": {
    icon: Layers,
    tileClass: "bg-teal-100 dark:bg-teal-950/50",
    iconClass: "text-teal-700 dark:text-teal-300",
  },
  "image-resizer": {
    icon: Crop,
    tileClass: "bg-blue-100 dark:bg-blue-950/50",
    iconClass: "text-blue-700 dark:text-blue-300",
  },
  "bulk-resize-images": {
    icon: Grid3x3,
    tileClass: "bg-slate-100 dark:bg-slate-800/50",
    iconClass: "text-slate-600 dark:text-slate-300",
  },
};
