/** Homepage before/after examples — real listing-style pairs. */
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
    label: "Curb shot → listing hero",
    beforeSrc: "/demo/before.webp",
    afterSrc: "/demo/after.webp",
    caption:
      "Swap a busy residential backdrop for a cleaner waterfront scene so the car stands out in search.",
  },
  {
    id: "miami-beach",
    label: "Flat lot → beach listing",
    beforeSrc: "/locations/miami-beach-original.webp",
    afterSrc: "/locations/miami-beach-improved.webp",
    caption:
      "Same vehicle with brighter light and a cleaner scene. Hosts notice this when listing views pick up.",
  },
  {
    id: "classic-street",
    label: "Hedge curb → classic street",
    beforeSrc: "/locations/classic-street-original.webp",
    afterSrc: "/locations/classic-street-improved.webp",
    caption:
      "Keep the same classic convertible and swap a plain residential backdrop for a listing-ready street scene.",
  },
];
