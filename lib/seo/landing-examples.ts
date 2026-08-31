/** Homepage before/after examples — real listing-style pairs. */
export type LandingExample = {
  id: string;
  label: string;
  beforeSrc: string;
  afterSrc: string;
  caption: string;
  beforeAlt: string;
  afterAlt: string;
};

export const LANDING_EXAMPLES: LandingExample[] = [
  {
    id: "model-y-waterfront",
    label: "Curb shot → listing hero",
    beforeSrc: "/locations/model-y-waterfront-original.webp",
    afterSrc: "/locations/model-y-waterfront-improved.webp",
    caption:
      "Swap a busy residential backdrop for a cleaner waterfront scene so the car stands out in search.",
    beforeAlt:
      "Before: Tesla Model Y, front three-quarter view, parked on a busy residential waterfront driveway",
    afterAlt:
      "After: the same Tesla Model Y, same front three-quarter view, on a cleaner waterfront listing scene",
  },
  {
    id: "chevy-silverado",
    label: "Tree shade → coastal light",
    beforeSrc: "/locations/chevy-silverado-original.webp",
    afterSrc: "/locations/chevy-silverado-improved.webp",
    caption:
      "Same Silverado with cleaner light and a brighter coastal scene so the truck reads clearer in search.",
    beforeAlt:
      "Before: Chevrolet Silverado, front three-quarter view, in tree shade by the water",
    afterAlt:
      "After: the same Chevrolet Silverado, same front three-quarter view, with brighter coastal listing light",
  },
  {
    id: "classic-street",
    label: "Hedge curb → classic street",
    beforeSrc: "/locations/classic-street-original.webp",
    afterSrc: "/locations/classic-street-improved.webp",
    caption:
      "Keep the same classic convertible and swap a plain residential backdrop for a listing-ready street scene.",
    beforeAlt:
      "Before: classic convertible, front three-quarter view, parked against a residential hedge",
    afterAlt:
      "After: the same classic convertible, same front three-quarter view, on a listing-ready street scene",
  },
];
