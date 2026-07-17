/** Homepage before/after examples — real listing-style pairs (Marc Lou: show the product, don’t read like a paper). */
export type LandingExample = {
  id: string;
  label: string;
  beforeSrc: string;
  afterSrc: string;
  caption: string;
};

export const LANDING_EXAMPLES: LandingExample[] = [
  {
    id: "hero-driveway",
    label: "Driveway → listing hero",
    beforeSrc: "/demo/before.webp",
    afterSrc: "/demo/after.webp",
    caption: "Cluttered residential background swapped for a cleaner city scene.",
  },
  {
    id: "miami-beach",
    label: "Flat lot → beach listing",
    beforeSrc: "/locations/miami-beach-original.webp",
    afterSrc: "/locations/miami-beach-improved.webp",
    caption: "Same vehicle, brighter presentation buyers notice in search.",
  },
  {
    id: "wynwood",
    label: "Street noise → polished scene",
    beforeSrc: "/locations/wynwood-original.webp",
    afterSrc: "/locations/wynwood-improved.webp",
    caption: "Busy street context cleaned up so the car stays the focus.",
  },
];
