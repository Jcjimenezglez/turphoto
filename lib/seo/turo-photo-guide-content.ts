import type { MarketingStep, SeoFact, SeoLink } from "@/lib/seo/marketing-pages";

/** Official Turo listing photo angles — matches public/photo-guide/*.png */
export const TURO_LISTING_PHOTO_ANGLE_STEPS: MarketingStep[] = [
  {
    title: "Front (hero)",
    description:
      "Your search thumbnail and the first frame guests see. Turo crops uploaded images by about 20%, so step back and keep the full car inside the frame with empty space on every side.",
    bullets: [
      "Shoot landscape (horizontal) so the car fills the frame without vertical letterboxing.",
      "Center the vehicle and leave crop buffer around bumpers, wheels, and roofline.",
      "Use the same car, lighting, and location style you will use for the rest of the gallery.",
    ],
    image: "/photo-guide/front.png",
    imageMobile: "/photo-guide/front.png",
    alt: "Turo listing photo angle: front hero shot",
  },
  {
    title: "Front quarter",
    description:
      "Three-quarter front angle showing hood, grille, and one side. Turo's photography tips recommend lining body lines parallel to the frame instead of shooting at a skewed angle.",
    bullets: [
      "Stand slightly off-center so both front and passenger or driver side read clearly.",
      "Keep the full car visible—this angle is often cropped too tight on upload.",
      "Match distance and height to your other exterior shots for a consistent set.",
    ],
    image: "/photo-guide/front_3_4.png",
    imageMobile: "/photo-guide/front_3_4.png",
    alt: "Turo listing photo angle: front three-quarter",
  },
  {
    title: "Passenger side",
    description:
      "Full passenger-side profile. Guests use side shots to judge dents, paint, and overall condition before they book.",
    bullets: [
      "Shoot at eye level or slightly above—avoid extreme low angles that distort the body.",
      "Park on level ground so the car does not look tilted in the frame.",
      "Pick a background with minimal clutter so scratches and color read clearly.",
    ],
    image: "/photo-guide/passengerside.png",
    imageMobile: "/photo-guide/passengerside.png",
    alt: "Turo listing photo angle: passenger side",
  },
  {
    title: "Rear",
    description:
      "Straight rear view completing the 360° exterior walk-around. Include taillights, bumper, and any roof spoiler or rack your listing mentions.",
    bullets: [
      "Step back enough that the full rear—including lower bumper—stays inside the safe zone.",
      "Avoid shooting into direct sun that blows out taillight detail.",
      "If you have a hitch or tow hook, remember Turo restricts towing imagery in listing photos.",
    ],
    image: "/photo-guide/rear.png",
    imageMobile: "/photo-guide/rear.png",
    alt: "Turo listing photo angle: rear",
  },
  {
    title: "Rear quarter",
    description:
      "Three-quarter rear angle pairing with the front quarter. Together they show stance, wheels, and rear-quarter panel condition.",
    bullets: [
      "Mirror the front-quarter distance so both three-quarter shots feel like one session.",
      "Show both rear and one full side without cutting off the roof or wheels.",
      "Use softer morning or evening light to avoid harsh shadows under the rear bumper.",
    ],
    image: "/photo-guide/rear_3_4.png",
    imageMobile: "/photo-guide/rear_3_4.png",
    alt: "Turo listing photo angle: rear three-quarter",
  },
  {
    title: "Driver side",
    description:
      "Full driver-side profile. Many hosts mirror the passenger-side framing so guests can compare both sides for symmetry and wear.",
    bullets: [
      "Use the same background type as the passenger side when possible.",
      "Check for reflections in windows that hide interior detail.",
      "Capture door handles, mirrors, and wheel condition in sharp focus.",
    ],
    image: "/photo-guide/driverside.png",
    imageMobile: "/photo-guide/driverside.png",
    alt: "Turo listing photo angle: driver side",
  },
  {
    title: "From driver's door",
    description:
      "Interior entry view from the driver-side door. Sets expectations for cabin access, seat wear, and overall cleanliness before booking.",
    bullets: [
      "Open the door wide enough to show the sill and first step into the car.",
      "Remove personal items, trash, and loose cables from the footwell.",
      "Shoot in daylight or with interior lights on so fabric and plastics read clearly.",
    ],
    image: "/photo-guide/fromfrontdoor.png",
    imageMobile: "/photo-guide/fromfrontdoor.png",
    alt: "Turo listing photo angle: view from driver side door",
  },
  {
    title: "Dashboard close-up",
    description:
      "Clear dashboard and steering wheel. Guests look here for tech features, mileage presentation, and general upkeep.",
    bullets: [
      "Wipe dust off the dash and steering wheel before shooting.",
      "Avoid heavy windshield glare—shift angle slightly or shoot in open shade.",
      "Include infotainment and climate controls if they are selling points on your trim.",
    ],
    image: "/photo-guide/dashboardcloseup.png",
    imageMobile: "/photo-guide/dashboardcloseup.png",
    alt: "Turo listing photo angle: dashboard close-up",
  },
  {
    title: "Front seats",
    description:
      "Front seat area showing bolsters, material, and adjustment range. Answers common questions about comfort and wear early in the gallery.",
    bullets: [
      "Straighten seat backs and headrests for a tidy presentation.",
      "Photograph heated, ventilated, or leather surfaces if your listing highlights them.",
      "Use even interior light—mixed sun patches make wear look worse than it is.",
    ],
    image: "/photo-guide/frontseats.png",
    imageMobile: "/photo-guide/frontseats.png",
    alt: "Turo listing photo angle: front seats",
  },
  {
    title: "Dashboard from back seats",
    description:
      "Rear perspective toward the front cabin. Helps guests read layout, screen size, and front-seat legroom at a glance.",
    bullets: [
      "Shoot from the center of the rear bench for a balanced view.",
      "Include rear air vents or USB ports if your vehicle has them.",
      "Keep the same cleanliness standard as your other interior frames.",
    ],
    image: "/photo-guide/dashboardbackseat.png",
    imageMobile: "/photo-guide/dashboardbackseat.png",
    alt: "Turo listing photo angle: dashboard from back seats",
  },
  {
    title: "Back seats",
    description:
      "Rear seating area for families and luggage planning. Turo recommends interior coverage as part of the minimum 10-photo gallery.",
    bullets: [
      "Fold seats flat briefly if your listing mentions cargo flexibility—then shoot upright too.",
      "Show ISOFIX anchors or child-seat fit if you market to families.",
      "Match the lighting style used in front-seat and dashboard shots.",
    ],
    image: "/photo-guide/backseats.png",
    imageMobile: "/photo-guide/backseats.png",
    alt: "Turo listing photo angle: back seats",
  },
  {
    title: "Trunk",
    description:
      "Cargo area with the trunk or hatch open. Include separate Extras photos if your listing offers gear—Turo's guide calls this out explicitly.",
    bullets: [
      "Remove clutter so capacity is obvious; an empty trunk often reads larger.",
      "Photograph included accessories (roof box, stroller, camp kit) in their own frames.",
      "Note pre-existing scratches or stains honestly—transparency reduces trip disputes.",
    ],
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
    description: "Six practical tips, safe zone framing, and shooting basics.",
    external: true,
  },
  {
    href: "https://turo.com/us/en/car-rental/united-states/photographers",
    label: "Turo photographers program",
    description: "Professional photography option in many US markets.",
    external: true,
  },
  {
    href: "https://turo.com/blog/insights/6-ways-to-boost-your-turo-search-ranking/",
    label: "Turo blog: search ranking and photos",
    description: "Why photo quality and quantity affect search visibility.",
    external: true,
  },
];

export const TURO_LISTING_PHOTO_UPLOAD_STEPS = [
  "Open Vehicles in the Turo app or on the web and select the car you want to edit.",
  "Tap or click Photos, then choose Edit (app) or Add photos (web).",
  "Upload new images in the order you want guests to see them—hero first.",
  "Review the search thumbnail crop on your phone before publishing.",
  "Delete outdated angles only after replacements are live so the listing never sits at zero photos.",
];

export type TuroPhotoBestPractice = {
  title: string;
  body: string;
  tip?: string;
  showCropDiagram?: boolean;
};

export const TURO_PHOTO_BEST_PRACTICES: TuroPhotoBestPractice[] = [
  {
    title: "Take five steps back",
    body:
      "Turo automatically crops listing uploads by about 20%. Shooting too close means bumpers, wheels, or roof lines can disappear in search results even when the original file looked fine on your camera roll.",
    tip: "Apply the five-steps-back rule to every exterior angle—not only the hero.",
    showCropDiagram: true,
  },
  {
    title: "Take clear, well-lit photos",
    body:
      "Whether you use a phone or a dedicated camera, guests trust sharp photos with readable detail. Blur, heavy noise, or muddy shadows make a good car look poorly maintained before anyone reads your description.",
    tip: "Shoot in the morning or evening when light is softer and more even—Turo's Help Center recommends this over harsh midday sun.",
  },
  {
    title: "No stock or dealership photography",
    body:
      "Listing photos must show the actual vehicle guests will drive. Stock images, dealer renderings, and photos of a different trim or color violate Turo's terms and erode trust when the guest arrives.",
    tip: "If you refresh photos with editing tools, the car in the image must still be your real listing vehicle.",
  },
];

export type TuroCaptureTip = {
  title: string;
  body: string;
  avoid?: string;
  image?: string;
  imageAlt?: string;
  beforeImage?: string;
  afterImage?: string;
};

/** Mirrors the six tips on turo.com/us/en/photography — images are Shoturo reference frames, not Turo assets */
export const TURO_CAPTURE_TIPS: TuroCaptureTip[] = [
  {
    title: "Clear photos with an appealing background",
    body:
      "Choose a clean location where the car is the subject—open pavement, a quiet street, or uncluttered scenery. Guests should see your vehicle first, not trash bins, other cars, or busy signage.",
    avoid: "Cluttered driveways, dark garages, and busy parking lots that compete with the car.",
    beforeImage: "/demo/before.webp",
    afterImage: "/demo/after.webp",
  },
  {
    title: "Get the whole car in the frame",
    body:
      "Every exterior shot should include the full vehicle with breathing room on all sides. Turo's upload crop removes roughly 20% from the edges—tight framing is the most common reason heroes look cut off.",
    avoid: "Cropping bumpers, wheels, mirrors, or roof rails because you stood too close.",
    image: "/photo-guide/front.png",
    imageAlt: "Full-car front hero framing with crop buffer",
  },
  {
    title: "Shoot at a normal angle",
    body:
      "Turo's photography page recommends eye-level or slightly above—not extreme low angles that distort body lines and not high bird's-eye views that hide the car's stance.",
    avoid: "Dutch angles, ground-level wide distortion, or shooting down from balconies.",
    image: "/photo-guide/passengerside.png",
    imageAlt: "Passenger side profile at a normal angle",
  },
  {
    title: "Shoot when light is softer",
    body:
      "Morning and evening light reduces harsh shadows under the car and blown highlights on windshields. Consistent light across the gallery also makes the set feel intentional.",
    avoid: "Midday sun, mixed shade patches, and single-source garage lighting on half the body.",
    beforeImage: "/demo/before.webp",
    afterImage: "/demo/after.webp",
  },
  {
    title: "Capture the interior and Extras",
    body:
      "Guests evaluate cabin space, wear, and features from interior angles. Turo's guide also recommends separate photos for Extras you offer—child seats, camping gear, racks, or coolers.",
    image: "/photo-guide/dashboardcloseup.png",
    imageAlt: "Dashboard close-up interior angle",
  },
  {
    title: "Do not use stock or dealership pictures",
    body:
      "Only upload photos of the car on your listing. Dealer studio shots, manufacturer press photos, and AI-generated vehicle imagery can trigger restrictions and chargebacks in trust.",
    avoid: "Watermarked dealer photos, renderings, or images that do not match your exact vehicle.",
  },
];

export const TURO_PROHIBITED_LISTING_PHOTOS = [
  "AI-generated or AI-altered listing images",
  "Stock photography or photos of a different vehicle",
  "Inappropriate, hateful, or discriminatory symbolism",
  "Lewd or indecent content",
  "Markings and advertisements, including other car-sharing platforms",
  "Photos that feature towing (towing is prohibited on Turo trips)",
  "Text overlays or censorship black bars (license plates may be covered)",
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
  excludeHrefs?: string[];
}) {
  const pillar = {
    href: TURO_PILLAR_BLOG_PATH,
    label: "Turo photo guide",
    description: "Official angles, crop rules, gallery order, and refresh workflow.",
  };
  const links = [
    { href: "/platforms/turo", label: "Turo listing photos", description: "When to refresh real listing photos with Shoturo." },
    {
      href: "/blog/best-ai-photo-editing-software-for-turo-hosts-2026",
      label: "Best AI photo editors for Turo hosts",
      description: "Compare Shoturo, PhotoRoom, MotorCut, Autofox, and more for real listing photos.",
    },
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
  const combined = [...base, ...compareAlternatives];
  const exclude = new Set(options?.excludeHrefs ?? []);
  return exclude.size > 0 ? combined.filter((link) => !exclude.has(link.href)) : combined;
}
