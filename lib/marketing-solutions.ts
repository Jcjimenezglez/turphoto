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
    id: "turo-hosts",
    label: "Turo hosts",
    navDescription: "Cleaner hero shots that win the click",
    href: "/platforms/turo",
    body: "Guests decide from the search thumbnail. Refresh your angles on the photos you already have so listings look intentional, without waiting on a photographer.",
    pricingBody:
      "Good for hosts refreshing hero angles, testing multiple looks, and upgrading listing photos without scheduling another shoot.",
    pricingLinkLabel: "See Turo workflow",
    image: "/locations/use-case-turo-ocean-drive.webp",
    imageAlt: "Listing photo improved for a Turo host on Ocean Drive",
    icon: "car",
  },
  {
    id: "sell-car-online",
    label: "Sell a car online",
    navDescription: "Private-sale photos that look trustworthy",
    href: "/use-cases/sell-car-online",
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
    navDescription: "Facebook, eBay, and feed-ready images",
    href: "/use-cases/marketplace-listings",
    body: "Weak first photos get skipped in the feed. Clean up background and light for Facebook Marketplace, eBay, and other places where buyers scroll past before they message.",
    pricingBody:
      "Useful when you want faster cleanup for Facebook Marketplace, eBay, and other channels where the first image gets the tap.",
    pricingLinkLabel: "See marketplace workflow",
    image: "/locations/wynwood-improved.webp",
    imageAlt: "Car photo improved for marketplace listings",
    icon: "grid",
  },
  {
    id: "indie-used-car-lots",
    label: "Indie used-car lots",
    navDescription: "Consistent inventory photos without a studio pipeline",
    href: "/use-cases/indie-used-car-lots",
    body: "Uneven lot photos make the whole inventory look weaker. Unify backgrounds and light on the shots you already have.",
    pricingBody:
      "Good when you refresh inventory in waves and need every unit to look consistent without a studio pipeline.",
    pricingLinkLabel: "See indie lot workflow",
    image: "/locations/chevy-silverado-improved.webp",
    imageAlt: "Truck photo improved for an indie used-car lot listing",
    icon: "lot",
  },
  {
    id: "side-hustle-hosts",
    label: "Side-hustle hosts",
    navDescription: "1–3 cars: heroes that win the booking click",
    href: "/use-cases/side-hustle-hosts",
    body: "With one to three cars, every weak thumbnail hurts. Refresh heroes on the photos you already shot.",
    pricingBody:
      "Best for hosts with one to three cars who need hero and gallery refreshes without a photographer.",
    pricingLinkLabel: "See side-hustle workflow",
    image: "/locations/model-y-waterfront-improved.webp",
    imageAlt: "Car photo improved for a side-hustle host listing",
    icon: "host",
  },
  {
    id: "car-flippers-wholesale",
    label: "Flippers & wholesale",
    navDescription: "List faster from the photos you already shot",
    href: "/use-cases/car-flippers-wholesale",
    body: "Turn rate beats studio polish. Clean the first photo fast, list, and move to the next car.",
    pricingBody:
      "Useful when turn rate matters and you need usable first photos from rushed lot or curb shots.",
    pricingLinkLabel: "See flipper workflow",
    image: "/locations/use-case-hummer-trees.webp",
    imageAlt: "Car photo improved for a flipper listing",
    icon: "flip",
  },
  {
    id: "dealership-dms",
    label: "Dealerships & DMS",
    navDescription: "When credits beat a merchandising contract",
    href: "/use-cases/dealership-dms",
    body: "If the gap is lot clutter and flat light on real uploads, pilot credit-based cleanup before buying a full imaging stack.",
    pricingBody:
      "Fit for desks and lots that need listing-ready stills from real photos without locking into a year-long merchandising platform first.",
    pricingLinkLabel: "See dealership workflow",
    image: "/locations/classic-street-improved.webp",
    imageAlt: "Car photo improved for a dealership listing",
    icon: "dealer",
  },
  {
    id: "automotive-photographers",
    label: "Photographers & studios",
    navDescription: "Finish listing galleries faster for clients",
    href: "/use-cases/automotive-photographers",
    body: "Keep the shoot. Speed up the last mile so hosts and dealers get listing-ready stills without another session.",
    pricingBody:
      "Useful as a post-shoot cleanup lane or client add-on when listing delivery is the bottleneck after capture.",
    pricingLinkLabel: "See studio workflow",
    image: "/locations/use-case-model-y-trees.webp",
    imageAlt: "Car photo improved for a studio client listing",
    icon: "camera",
  },
];

export const MARKETING_SOLUTIONS_HUB = {
  label: "All use cases",
  description: "Where Shoturo fits your listing workflow",
  href: "/use-cases",
} as const;
