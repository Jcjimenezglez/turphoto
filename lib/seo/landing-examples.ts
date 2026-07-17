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
    caption:
      "Cluttered residential background swapped for a cleaner scene so the car earns the click in search.",
  },
  {
    id: "miami-beach",
    label: "Flat lot → beach listing",
    beforeSrc: "/locations/miami-beach-original.webp",
    afterSrc: "/locations/miami-beach-improved.webp",
    caption:
      "Same vehicle, brighter presentation—the kind of lift hosts notice when listing views pick up.",
  },
  {
    id: "wynwood",
    label: "Street noise → polished scene",
    beforeSrc: "/locations/wynwood-original.webp",
    afterSrc: "/locations/wynwood-improved.webp",
    caption:
      "Busy street context cleaned up so buyers see the car first, not the noise behind it.",
  },
];
