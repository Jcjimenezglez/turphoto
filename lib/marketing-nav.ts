/**
 * Marketing header/mobile nav — PhotoRoom-style IA without Enterprise.
 * Single source of truth for desktop dropdowns and mobile sections.
 */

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
        href: "/tools/car-photo-background-removal",
      },
      {
        label: "Background changer",
        description: "Swap driveway shots for listing-ready scenes",
        href: "/tools/background-changer",
      },
      {
        label: "Photo enhancer",
        description: "Fix flat lighting for stronger thumbnails",
        href: "/tools/photo-enhancer",
      },
      {
        label: "Virtual studio",
        description: "Consistent listing look without a reshoot",
        href: "/tools/virtual-car-photo-studio",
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
      {
        label: "Turo hosts",
        description: "Cleaner hero shots that win the click",
        href: "/platforms/turo",
      },
      {
        label: "Sell a car online",
        description: "Private-sale photos that look trustworthy",
        href: "/use-cases/sell-car-online",
      },
      {
        label: "Marketplace listings",
        description: "Facebook, eBay, and feed-ready images",
        href: "/use-cases/marketplace-listings",
      },
      {
        label: "Indie used-car lots",
        description: "Consistent inventory photos without a studio pipeline",
        href: "/use-cases/indie-used-car-lots",
      },
      {
        label: "Side-hustle hosts",
        description: "1–3 cars: heroes that win the booking click",
        href: "/use-cases/side-hustle-hosts",
      },
      {
        label: "Flippers & wholesale",
        description: "List faster from the photos you already shot",
        href: "/use-cases/car-flippers-wholesale",
      },
      {
        label: "Dealerships & DMS",
        description: "When credits beat a merchandising contract",
        href: "/use-cases/dealership-dms",
      },
      {
        label: "Photographers & studios",
        description: "Finish listing galleries faster for clients",
        href: "/use-cases/automotive-photographers",
      },
      {
        label: "All use cases",
        description: "Where Shoturo fits your listing workflow",
        href: "/use-cases",
      },
    ],
  },
  {
    id: "resources",
    label: "Resources",
    items: [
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
