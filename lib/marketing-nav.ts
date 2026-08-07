/**
 * Marketing header/mobile nav — PhotoRoom-style mega menus.
 * Single source of truth for desktop columns and mobile sections.
 */

import {
  MARKETING_SOLUTIONS,
  MARKETING_SOLUTIONS_HUB,
} from "@/lib/marketing-solutions";

export type MarketingNavIcon =
  | "eraser"
  | "sparkles"
  | "layers"
  | "image"
  | "studio"
  | "sun"
  | "wand"
  | "crop"
  | "shadow"
  | "batch"
  | "resize"
  | "grid"
  | "car"
  | "store"
  | "lot"
  | "host"
  | "flip"
  | "dealer"
  | "camera"
  | "platform"
  | "book"
  | "users"
  | "file"
  | "compare"
  | "product"
  | "arrow";

export type MarketingNavItem = {
  label: string;
  description?: string;
  href: string;
  icon?: MarketingNavIcon;
};

export type MarketingNavCta = {
  label: string;
  description?: string;
  href: string;
};

export type MarketingNavColumn = {
  title: string;
  items: MarketingNavItem[];
  /** Soft brand-tint footer link (PhotoRoom “See all tools” style) */
  cta?: MarketingNavCta;
};

export type MarketingNavFeatured = {
  kicker: string;
  title: string;
  href: string;
  image: string;
  imageAlt: string;
  ctaLabel: string;
};

export type MarketingNavGroup = {
  id: "product" | "solutions" | "resources";
  label: string;
  columns: MarketingNavColumn[];
  /** Right-rail featured panel (Resources) */
  featured?: MarketingNavFeatured;
};

function solutionItem(
  id: string,
  icon: MarketingNavIcon
): MarketingNavItem {
  const solution = MARKETING_SOLUTIONS.find((s) => s.id === id);
  if (!solution) {
    throw new Error(`Unknown marketing solution: ${id}`);
  }
  return {
    label: solution.label,
    description: solution.navDescription,
    href: solution.href,
    icon,
  };
}

export const MARKETING_NAV_GROUPS: MarketingNavGroup[] = [
  {
    id: "product",
    label: "Product",
    columns: [
      {
        title: "Create",
        items: [
          {
            label: "Background remover",
            description: "Isolate the car from cluttered scenes",
            href: "/tools/background-remover",
            icon: "eraser",
          },
          {
            label: "Virtual studio",
            description: "Consistent listing look without a reshoot",
            href: "/tools/virtual-car-photo-studio",
            icon: "studio",
          },
          {
            label: "White background",
            description: "Marketplace-ready clean cutouts",
            href: "/tools/white-background",
            icon: "image",
          },
          {
            label: "Instant shadows",
            description: "Natural ground shadows under the car",
            href: "/tools/instant-shadows",
            icon: "shadow",
          },
          {
            label: "Background library",
            description: "Studio, outdoor, and lighting scenes",
            href: "/background-library",
            icon: "layers",
          },
        ],
        cta: {
          label: "Background editing",
          description: "Remove, replace, and customize listing scenes",
          href: "/tools/category/background-editing",
        },
      },
      {
        title: "Edit",
        items: [
          {
            label: "Photo enhancer",
            description: "Fix flat lighting for stronger thumbnails",
            href: "/tools/photo-enhancer",
            icon: "sparkles",
          },
          {
            label: "Image brightener",
            description: "Lift dark driveway and lot shots",
            href: "/tools/image-brightener",
            icon: "sun",
          },
          {
            label: "Customize background",
            description: "Swap scenes for the look you need",
            href: "/tools/customize-background",
            icon: "wand",
          },
          {
            label: "Image resizer",
            description: "Crop and size for each platform",
            href: "/tools/image-resizer",
            icon: "crop",
          },
          {
            label: "Edit with AI",
            description: "Guided cleanup on photos you already shot",
            href: "/tools/edit-with-ai",
            icon: "wand",
          },
        ],
        cta: {
          label: "Photo enhancement",
          description: "Brighten, beautify, and polish real uploads",
          href: "/tools/category/photo-enhancement",
        },
      },
      {
        title: "Scale",
        items: [
          {
            label: "Batch editor",
            description: "Edit a full car gallery in one upload",
            href: "/batch",
            icon: "batch",
          },
          {
            label: "Batch editing",
            description: "Fleet and inventory gallery workflows",
            href: "/tools/category/batch-editing",
            icon: "grid",
          },
          {
            label: "Resize & export",
            description: "Platform-ready dimensions and bulk exports",
            href: "/tools/category/resize-export",
            icon: "resize",
          },
          {
            label: "Product overview",
            description: "How the editor works end to end",
            href: "/product",
            icon: "product",
          },
        ],
        cta: {
          label: "See all tools",
          description: "Full tool hub for car listing photos",
          href: "/tools",
        },
      },
    ],
  },
  {
    id: "solutions",
    label: "Solutions",
    columns: [
      {
        title: "By audience",
        items: [
          solutionItem("sell-car-online", "store"),
          solutionItem("marketplace-listings", "grid"),
          solutionItem("for-dealers", "lot"),
          solutionItem("turo-hosts", "host"),
        ],
        cta: {
          label: MARKETING_SOLUTIONS_HUB.label,
          description: MARKETING_SOLUTIONS_HUB.description,
          href: MARKETING_SOLUTIONS_HUB.href,
        },
      },
      {
        title: "Hubs",
        items: [
          {
            label: "Car background",
            description: "Listing-photo backgrounds — not wallpapers",
            href: "/car-background",
            icon: "layers",
          },
          {
            label: "Sell car photos",
            description: "Private-sale listing workflow",
            href: "/sell-car-photos",
            icon: "store",
          },
          {
            label: "For dealers",
            description: "Car merchandising for indie lots",
            href: "/for-dealers",
            icon: "dealer",
          },
          {
            label: "Guides",
            description: "Car photography and editing guides",
            href: "/guides",
            icon: "book",
          },
        ],
      },
      {
        title: "Platforms",
        items: [
          {
            label: "Turo",
            description: "Hero shots that win the booking click",
            href: "/platforms/turo",
            icon: "car",
          },
          {
            label: "Facebook Marketplace",
            description: "Feed-ready first images buyers tap",
            href: "/platforms/facebook-marketplace",
            icon: "platform",
          },
          {
            label: "Autotrader",
            description: "Cleaner classified inventory photos",
            href: "/platforms/autotrader",
            icon: "platform",
          },
          {
            label: "CarGurus",
            description: "Thumbnails that hold up in search",
            href: "/platforms/cargurus",
            icon: "platform",
          },
          {
            label: "Craigslist",
            description: "Trustworthy private-sale stills",
            href: "/platforms/craigslist-cars",
            icon: "platform",
          },
        ],
        cta: {
          label: "All platforms",
          description: "Facebook, Craigslist, Autotrader, and more",
          href: "/platforms",
        },
      },
    ],
  },
  {
    id: "resources",
    label: "Resources",
    columns: [
      {
        title: "Learn",
        items: [
          { label: "Guides", href: "/guides", icon: "book" },
          { label: "Blog", href: "/blog" },
          { label: "Glossary", href: "/glossary" },
          { label: "Customer stories", href: "/customer-stories" },
          { label: "Testimonials", href: "/testimonials" },
        ],
      },
      {
        title: "Compare",
        items: [
          { label: "Shoturo vs alternatives", href: "/compare" },
          { label: "Product overview", href: "/product" },
          { label: "Pricing", href: "/pricing" },
          { label: "FAQ", href: "/faq" },
        ],
      },
    ],
    featured: {
      kicker: "Guides",
      title: "Car photography and listing photos without a reshoot",
      href: "/guides/car-photography",
      image: "/locations/miami-beach-improved.webp",
      imageAlt: "Car listing photo improved for online sale",
      ctaLabel: "Read the guide",
    },
  },
];

/** Flat item list for mobile accordions and simple consumers */
export function getMarketingNavFlatItems(
  group: MarketingNavGroup
): MarketingNavItem[] {
  const items = group.columns.flatMap((column) => column.items);
  for (const column of group.columns) {
    if (column.cta) {
      items.push({
        label: column.cta.label,
        description: column.cta.description,
        href: column.cta.href,
        icon: "arrow",
      });
    }
  }
  if (group.featured) {
    items.push({
      label: group.featured.ctaLabel,
      description: group.featured.title,
      href: group.featured.href,
      icon: "arrow",
    });
  }
  return items;
}

export const MARKETING_NAV_PRICING = {
  label: "Pricing",
  href: "/pricing",
} as const;
