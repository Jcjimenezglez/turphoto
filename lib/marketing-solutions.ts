/**
 * Shared Solutions audiences — nav, pricing, home, footer, and hubs.
 * Keep in sync with dedicated `/platforms/*` and `/use-cases/*` pages.
 */

export type MarketingSolutionIcon =
  | "car"
  | "store"
  | "grid"
  | "lot"
  | "host"
  | "flip"
  | "dealer"
  | "camera";

export type MarketingSolution = {
  id: string;
  label: string;
  /** One-line for Solutions dropdown */
  navDescription: string;
  href: string;
  /** Card body for home / product-style grids */
  body: string;
  /** Pricing-oriented description */
  pricingBody: string;
  pricingLinkLabel: string;
  image: string;
  imageAlt: string;
  icon: MarketingSolutionIcon;
};

export const MARKETING_SOLUTIONS: MarketingSolution[] = [
  {
    id: "sell-car-online",
    label: "Sell a car online",
    navDescription: "Private-sale photos that look trustworthy",
    href: "/sell-car-photos",
    body: "Turn driveway or parking-lot photos into cleaner listing images. Buyers open listings that look cared for before they compare price or mileage.",
    pricingBody:
      "Best when you need enough credits for a full listing gallery, a few retries, and a cleaner hero image before you publish to classifieds or resale sites.",
    pricingLinkLabel: "See online selling workflow",
    image: "/locations/miami-beach-improved.webp",
    imageAlt: "Car photo improved for selling a car online",
    icon: "store",
  },
  {
    id: "marketplace-listings",
    label: "Marketplace listings",
    navDescription: "Facebook Marketplace and feed-ready images",
    href: "/use-cases/marketplace-listings",
    body: "Weak first photos get skipped in the feed. Clean up background and light for Facebook Marketplace, Craigslist, and classified grids.",
    pricingBody:
      "Useful when you want faster cleanup for Facebook Marketplace and other channels where the first image gets the tap.",
    pricingLinkLabel: "See marketplace workflow",
    image: "/locations/wynwood-improved.webp",
    imageAlt: "Car photo improved for marketplace listings",
    icon: "grid",
  },
  {
    id: "for-dealers",
    label: "Dealers & indie lots",
    navDescription: "Car merchandising without a full studio pipeline",
    href: "/for-dealers",
    body: "Uneven lot photos make the whole inventory look weaker. Unify backgrounds and light on the shots you already have — pay per photo, not enterprise contracts.",
    pricingBody:
      "Good when you refresh inventory in waves and need every unit to look consistent without Spyne-scale merchandising pricing.",
    pricingLinkLabel: "See dealer workflow",
    image: "/locations/chevy-silverado-improved.webp",
    imageAlt: "Truck photo improved for dealer inventory",
    icon: "lot",
  },
  {
    id: "turo-hosts",
    label: "Rental hosts",
    navDescription: "Turo photos when capture is solid but the scene is not",
    href: "/platforms/turo",
    body: "Guests decide from the search thumbnail. Refresh backgrounds and light on the photos you already have when the car is sharp but the driveway costs the click.",
    pricingBody:
      "Good for hosts refreshing hero angles and gallery presentation without scheduling another shoot.",
    pricingLinkLabel: "See Turo workflow",
    image: "/locations/use-case-turo-ocean-drive.webp",
    imageAlt: "Listing photo improved for a Turo host",
    icon: "host",
  },
];

export const MARKETING_SOLUTIONS_HUB = {
  label: "All use cases",
  description: "Where Shoturo fits your listing workflow",
  href: "/use-cases",
} as const;
