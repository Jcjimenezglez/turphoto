import type { MarketingStep, SeoFact, SeoLink } from "@/lib/seo/marketing-pages";

/** Official Turo listing photo angles — matches public/photo-guide/*.png */
export const TURO_LISTING_PHOTO_ANGLE_STEPS: MarketingStep[] = [
  {
    title: "Front (hero)",
    description:
      "Your search thumbnail. Turo crops uploaded images by about 20%, so step back and keep the full car inside the frame with empty space around it.",
    image: "/photo-guide/front.png",
    imageMobile: "/photo-guide/front.png",
    alt: "Turo listing photo angle: front hero shot",
  },
  {
    title: "Front quarter",
    description: "Three-quarter front angle. Line up the car edges parallel to the frame, as Turo's photography tips recommend.",
    image: "/photo-guide/front_3_4.png",
    imageMobile: "/photo-guide/front_3_4.png",
    alt: "Turo listing photo angle: front three-quarter",
  },
  {
    title: "Passenger side",
    description: "Full passenger-side profile. Shoot at a normal angle—not extreme low or high views that distort the body lines.",
    image: "/photo-guide/passengerside.png",
    imageMobile: "/photo-guide/passengerside.png",
    alt: "Turo listing photo angle: passenger side",
  },
  {
    title: "Rear",
    description: "Straight rear view. Keep the whole vehicle visible with crop buffer on all sides.",
    image: "/photo-guide/rear.png",
    imageMobile: "/photo-guide/rear.png",
    alt: "Turo listing photo angle: rear",
  },
  {
    title: "Rear quarter",
    description: "Three-quarter rear angle to complete the exterior walk-around set guests expect.",
    image: "/photo-guide/rear_3_4.png",
    imageMobile: "/photo-guide/rear_3_4.png",
    alt: "Turo listing photo angle: rear three-quarter",
  },
  {
    title: "Driver side",
    description: "Full driver-side profile. Match lighting and distance to your other exterior shots when possible.",
    image: "/photo-guide/driverside.png",
    imageMobile: "/photo-guide/driverside.png",
    alt: "Turo listing photo angle: driver side",
  },
  {
    title: "From driver's door",
    description: "Interior entry view. Shows cabin access and sets expectations before the guest books.",
    image: "/photo-guide/fromfrontdoor.png",
    imageMobile: "/photo-guide/fromfrontdoor.png",
    alt: "Turo listing photo angle: view from driver side door",
  },
  {
    title: "Dashboard close-up",
    description: "Clear dashboard and controls. Avoid blur, heavy glare, or crops that hide the steering wheel.",
    image: "/photo-guide/dashboardcloseup.png",
    imageMobile: "/photo-guide/dashboardcloseup.png",
    alt: "Turo listing photo angle: dashboard close-up",
  },
  {
    title: "Front seats",
    description: "Front seat area. Answer common questions about space and condition early in the gallery.",
    image: "/photo-guide/frontseats.png",
    imageMobile: "/photo-guide/frontseats.png",
    alt: "Turo listing photo angle: front seats",
  },
  {
    title: "Dashboard from back seats",
    description: "Rear perspective toward the front. Helps guests read cabin layout at a glance.",
    image: "/photo-guide/dashboardbackseat.png",
    imageMobile: "/photo-guide/dashboardbackseat.png",
    alt: "Turo listing photo angle: dashboard from back seats",
  },
  {
    title: "Back seats",
    description: "Rear seating area. Keep the same vehicle and lighting style as your exterior set.",
    image: "/photo-guide/backseats.png",
    imageMobile: "/photo-guide/backseats.png",
    alt: "Turo listing photo angle: back seats",
  },
  {
    title: "Trunk",
    description: "Cargo area. Include Extras in separate shots if your listing offers gear (Turo's guide recommends this).",
    image: "/photo-guide/trunk.png",
    imageMobile: "/photo-guide/trunk.png",
    alt: "Turo listing photo angle: trunk",
  },
];

export const TURO_PILLAR_BLOG_PATH = "/blog/turo-listing-photos-complete-guide-2026";

/** Prominent link when a page defers the full angle guide to the pillar post */
export const TURO_PILLAR_GUIDE_LINK: SeoLink = {
  href: TURO_PILLAR_BLOG_PATH,
  label: "Complete Turo listing photos guide (2026)",
  description:
    "All 12 official angles, the 20% crop rule, gallery order, lighting tips, and when to refresh photos—kept in one place so this page can focus on the Shoturo workflow.",
};

export const TURO_OFFICIAL_RESOURCE_LINKS: SeoLink[] = [
  {
    href: "https://help.turo.com/listing-photos-guide-rJBHuRQSh",
    label: "Turo listing photos guide (Help Center)",
    description: "Official angles, crop guidance, and prohibited photo types.",
    external: true,
  },
  {
    href: "https://turo.com/us/en/photography",
    label: "Turo car photography tips",
    description: "Safe zone framing, parallel lines, and shooting basics.",
    external: true,
  },
  {
    href: "https://turo.com/blog/insights/6-ways-to-boost-your-turo-search-ranking/",
    label: "Turo blog: search ranking and photos",
    description: "Why photo quality and quantity affect search visibility.",
    external: true,
  },
];

export const TURO_OFFICIAL_FACTS: SeoFact[] = [
  {
    label: "Minimum gallery",
    value: "At least 10 photos",
    detail: "Turo recommends walking around the vehicle and capturing interior and exterior angles.",
  },
  {
    label: "Upload crop",
    value: "About 20% cropped",
    detail: "Take five steps back so bumpers and wheels stay visible after upload.",
  },
  {
    label: "Best light",
    value: "Morning or evening",
    detail: "Turo suggests softer light instead of harsh midday shadows.",
  },
  {
    label: "Prohibited",
    value: "Stock & AI-generated",
    detail: "Turo's guide restricts stock photography and AI-generated or AI-altered listing images.",
  },
];

/** Internal links shared across the Turo blog cluster */
export function getTuroClusterInternalLinks(options?: {
  includePillarFirst?: boolean;
  includeCompareAlternatives?: boolean;
}) {
  const pillar = {
    href: TURO_PILLAR_BLOG_PATH,
    label: "Turo photo guide",
    description: "Official angles, crop rules, gallery order, and refresh workflow.",
  };
  const links = [
    { href: "/platforms/turo", label: "Turo listing photos", description: "When to refresh real listing photos with Shoturo." },
    {
      href: "/blog/turo-listing-photo-checklist-for-hosts",
      label: "Turo listing photo checklist",
      description: "Step-by-step capture checklist before you edit.",
    },
    {
      href: "/blog/turo-listing-photos-click-through-and-bookings",
      label: "Click-through and bookings",
      description: "Why thumbnail clarity affects listing opens.",
    },
    {
      href: "/blog/turo-listing-photo-mistakes-that-cost-clicks",
      label: "Photo mistakes that cost clicks",
      description: "Common presentation issues hosts fix first.",
    },
    {
      href: "/blog/how-to-remove-backgrounds-from-car-photos-for-turo-and-marketplace",
      label: "Background cleanup for Turo",
      description: "When to improve scene and light on real photos.",
    },
    {
      href: "/tools/car-photo-background-removal",
      label: "Car background remover",
      description: "Remove or replace weak backgrounds on real vehicle uploads.",
    },
    {
      href: "/blog/turo-listing-photo-size-and-crop-safe-zone",
      label: "Turo photo size",
      description: "Turo's 20% upload crop and hero framing test.",
    },
    {
      href: "/blog/turo-photos-more-bookings-less-editing",
      label: "Best photos for Turo bookings",
      description: "Capture-first workflow before editing.",
    },
    {
      href: "/blog/autofox-alternative-for-turo-hosts",
      label: "Autofox alternative for hosts",
      description: "Single-vehicle Turo workflow vs dealer stacks.",
    },
    {
      href: "/lead-magnets/turo-listing-photo-checklist.pdf",
      label: "Free PDF checklist",
      description: "Downloadable 12-point host checklist.",
    },
  ];
  const compareAlternatives = options?.includeCompareAlternatives
    ? [
        {
          href: "/compare/shoturo-vs-autofox",
          label: "Autofox alternative",
          description: "Compare pay-as-you-go listing edits vs dealer merchandising stacks.",
        },
        {
          href: "/compare/shoturo-vs-motorcut",
          label: "MotorCut alternative",
          description: "Compare automotive cleanup tools for Turo and resale listings.",
        },
      ]
    : [];
  const base = options?.includePillarFirst ? [pillar, ...links] : links;
  return [...base, ...compareAlternatives];
}
