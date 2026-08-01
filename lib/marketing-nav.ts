/**
 * Marketing header/mobile nav — PhotoRoom-style IA without Enterprise.
 * Single source of truth for desktop dropdowns and mobile sections.
 */

import {
  MARKETING_SOLUTIONS,
  MARKETING_SOLUTIONS_HUB,
} from "@/lib/marketing-solutions";

export type MarketingNavItem = {
  label: string;
  description: string;
  href: string;
};

export type MarketingNavGroup = {
  id: "product" | "solutions" | "resources";
  label: string;
  items: MarketingNavItem[];
};

export const MARKETING_NAV_GROUPS: MarketingNavGroup[] = [
  {
    id: "product",
    label: "Product",
    items: [
      {
        label: "Background remover",
        description: "Isolate the car from cluttered scenes",
        href: "/tools/background-remover",
      },
      {
        label: "Photo enhancer",
        description: "Fix flat lighting for stronger thumbnails",
        href: "/tools/photo-enhancer",
      },
      {
        label: "Batch editor",
        description: "Edit a full car gallery in one upload",
        href: "/batch",
      },
      {
        label: "Background library",
        description: "Studio, outdoor, and lighting scenes",
        href: "/background-library",
      },
      {
        label: "Virtual studio",
        description: "Consistent listing look without a reshoot",
        href: "/tools/virtual-car-photo-studio",
      },
      {
        label: "Background editing",
        description: "Remove, replace, and customize listing scenes",
        href: "/tools/category/background-editing",
      },
      {
        label: "Photo enhancement",
        description: "Brighten, beautify, and polish real uploads",
        href: "/tools/category/photo-enhancement",
      },
      {
        label: "Batch editing",
        description: "Fleet and inventory gallery workflows",
        href: "/tools/category/batch-editing",
      },
      {
        label: "Resize & export",
        description: "Platform-ready dimensions and bulk exports",
        href: "/tools/category/resize-export",
      },
      {
        label: "See all tools",
        description: "Full tool hub for car listing photos",
        href: "/tools",
      },
    ],
  },
  {
    id: "solutions",
    label: "Solutions",
    items: [
      ...MARKETING_SOLUTIONS.map((solution) => ({
        label: solution.label,
        description: solution.navDescription,
        href: solution.href,
      })),
      {
        label: MARKETING_SOLUTIONS_HUB.label,
        description: MARKETING_SOLUTIONS_HUB.description,
        href: MARKETING_SOLUTIONS_HUB.href,
      },
    ],
  },
  {
    id: "resources",
    label: "Resources",
    items: [
      {
        label: "Glossary",
        description: "Car listing photo terms and definitions",
        href: "/glossary",
      },
      {
        label: "Customer stories",
        description: "Real Turo hosts who fixed the first image",
        href: "/customer-stories",
      },
      {
        label: "Blog",
        description: "Guides for listing photo problems that cost clicks",
        href: "/blog",
      },
      {
        label: "Compare",
        description: "Shoturo vs PhotoRoom, Spyne, Autofox, and more",
        href: "/compare",
      },
      {
        label: "Testimonials",
        description: "Hosts and sellers who fixed the first image",
        href: "/testimonials",
      },
      {
        label: "Product overview",
        description: "How the editor works end to end",
        href: "/product",
      },
    ],
  },
];

export const MARKETING_NAV_PRICING = {
  label: "Pricing",
  href: "/pricing",
} as const;
