import type { ArticleSection } from "@/lib/seo/article-sections";
import type { SeoExample } from "@/lib/seo/marketing-pages";

/** Shared before image for real-upload workflow demos. */
export const BLOG_DEMO_BEFORE = "/demo/before.webp";

/** Default suburban → skyline enhancement pair. */
export const BLOG_DEMO_AFTER = "/demo/after.webp";

/** Tesla listing refresh (flat light → golden hour). */
export const BLOG_TURO_HERO_BEFORE =
  "/blog/turo-damage-claim-90-plan-lessons/listing-hero-flat-light.png";
export const BLOG_TURO_HERO_AFTER =
  "/blog/turo-damage-claim-90-plan-lessons/listing-hero-golden-hour-ocean-drive.png";

const GALLERY_AFTER = {
  miamiSkyline: "/gallery/ju_front_3_4-e43a1093-01cb-4a52-91a9-8829d055da07.png",
  brickell: "/gallery/ju_front_3_4-09196378-9198-4b77-b466-69b539dfe67e.png",
  cybertruck: "/gallery/ju_rear_3_4-8198bbc5-425c-4a63-b0a4-1198c67d5163.png",
  oceanDrive: "/gallery/ju_front-4cd9012f-3137-4015-aca1-c0b7978f05b8.png",
  nightCity: "/gallery/ju_front_3_4-02941ee2-920d-4ca6-8cd8-1b9b74ee2ed3.png",
  wideHero: "/gallery/ju_front_3_4-d7cce60d-313d-4a1e-a2bd-06494d9d490d.png",
  palmRow: "/gallery/ju_front_3_4-790d63e0-3d75-4d42-b4e8-3728616ce480.png",
  studioLot: "/gallery/ju_front-ed6de990-3f4b-49a5-89c5-8cb7f12c52c6.png",
} as const;

function sliderExample(
  title: string,
  description: string,
  afterImage: string,
  alt: string
): SeoExample {
  return {
    title,
    description,
    beforeImage: BLOG_DEMO_BEFORE,
    afterImage,
    alt,
  };
}

function figure(src: string, alt: string, caption: string): ArticleSection {
  return { type: "figure", src, alt, caption };
}

/** Unique footer examples per blog slug (used for OG + optional display). */
export const BLOG_EXAMPLES_BY_SLUG: Record<string, SeoExample[]> = {
  "best-ai-car-photo-editor-for-vehicle-listings-2026": [
    sliderExample(
      "Cleaner hero image",
      "Trust starts when the first listing photo reads clearly at phone size.",
      GALLERY_AFTER.miamiSkyline,
      "Enhanced vehicle listing hero photo"
    ),
    sliderExample(
      "More trustworthy lighting",
      "Balanced light helps buyers read paint and body lines faster.",
      GALLERY_AFTER.brickell,
      "Vehicle photo with improved listing lighting"
    ),
  ],
  "shoturo-vs-spyne-private-seller-vs-dealership": [
    sliderExample(
      "One-car private listing",
      "Flexible real-photo edits without a full dealer platform contract.",
      GALLERY_AFTER.oceanDrive,
      "Private seller listing photo workflow"
    ),
    sliderExample(
      "Small inventory refresh",
      "Repeatable presentation cleanup across a few vehicles—not a rooftop pipeline.",
      GALLERY_AFTER.nightCity,
      "Small dealer inventory photo refresh"
    ),
  ],
  "how-to-remove-backgrounds-from-car-photos-for-turo-and-marketplace": [
    sliderExample(
      "Driveway → clean scene",
      "Same car, less visual noise in the background.",
      BLOG_DEMO_AFTER,
      "Background cleanup on a real car photo"
    ),
    sliderExample(
      "Marketplace thumbnail",
      "A calmer scene reads faster when guests scroll a grid.",
      GALLERY_AFTER.wideHero,
      "Marketplace-ready car photo background"
    ),
  ],
  "car-photo-editor-pricing-private-seller-vs-dealership": [
    sliderExample(
      "Private-sale listing",
      "One vehicle, a handful of hero retries—pay per edit instead of a standing subscription.",
      GALLERY_AFTER.palmRow,
      "Private sale listing photo example"
    ),
    sliderExample(
      "Inventory batch",
      "Multiple units benefit from credits you buy only when a batch needs refresh.",
      GALLERY_AFTER.studioLot,
      "Dealer inventory batch photo example"
    ),
  ],
  "turo-listing-photo-checklist-for-hosts": [
    {
      title: "Hero angle (front ¾)",
      description: "Turo's walk-around list starts with a clear front three-quarter exterior.",
      afterImage: "/photo-guide/front_3_4.png",
      alt: "Turo front three-quarter listing angle",
    },
    {
      title: "Dashboard close-up",
      description: "Interior proof guests expect before they book.",
      afterImage: "/photo-guide/dashboardcloseup.png",
      alt: "Turo dashboard close-up angle",
    },
  ],
  "turo-listing-photos-click-through-and-bookings": [
    sliderExample(
      "Search thumbnail clarity",
      "Guests decide whether to open your listing from a cropped hero.",
      BLOG_TURO_HERO_AFTER,
      "Turo search thumbnail hero photo"
    ),
    sliderExample(
      "Gallery consistency",
      "Similar scene language across angles feels intentional—not accidental.",
      GALLERY_AFTER.miamiSkyline,
      "Consistent Turo listing gallery presentation"
    ),
  ],
  "turo-listing-photo-mistakes-that-cost-clicks": [
    sliderExample(
      "Flat light on dark paint",
      "A common thumbnail mistake before guests ever read your price.",
      BLOG_TURO_HERO_BEFORE,
      "Flat Turo listing photo example"
    ),
    sliderExample(
      "Fixed hero presentation",
      "Better light and a recognizable background improve first impression.",
      BLOG_TURO_HERO_AFTER,
      "Improved Turo hero photo example"
    ),
  ],
  "turo-listing-photos-complete-guide-2026": [
    {
      title: "Front ¾ exterior",
      description: "Official Turo angle—start the walk-around here.",
      afterImage: "/photo-guide/front_3_4.png",
      alt: "Turo front three-quarter photo",
    },
    {
      title: "Driver side profile",
      description: "Show body lines guests scan for damage and trim.",
      afterImage: "/photo-guide/driverside.png",
      alt: "Turo driver side listing photo",
    },
  ],
  "turo-listing-photo-size-and-crop-safe-zone": [
    {
      title: "Tight frame risk",
      description: "Bumpers and wheels sit too close to the edge before Turo's upload crop.",
      afterImage: "/photo-guide/front.png",
      alt: "Tight Turo hero framing example",
    },
    sliderExample(
      "Crop-safe hero",
      "Extra margin around the car survives Turo's ~20% upload crop better.",
      GALLERY_AFTER.wideHero,
      "Crop-safe Turo hero photo"
    ),
  ],
  "turo-photos-more-bookings-less-editing": [
    sliderExample(
      "Capture-first hero",
      "Fix framing and light in the field before spending credits on edits.",
      BLOG_TURO_HERO_BEFORE,
      "Turo hero before presentation cleanup"
    ),
    sliderExample(
      "Presentation polish",
      "Edit only after the gallery coverage and crop buffer are solid.",
      BLOG_TURO_HERO_AFTER,
      "Turo hero after presentation cleanup"
    ),
  ],
  "autofox-alternative-for-turo-hosts": [
    sliderExample(
      "One-car Turo host",
      "Pay-as-you-go edits on real uploads—no dealer merchandising contract.",
      GALLERY_AFTER.oceanDrive,
      "Turo host single-car photo workflow"
    ),
    sliderExample(
      "Hero retry",
      "Test a cleaner background without reshooting the whole set.",
      GALLERY_AFTER.cybertruck,
      "Turo host hero photo retry"
    ),
  ],
  "best-ai-photo-editing-software-for-turo-hosts-2026": [
    sliderExample(
      "Turo hero cleanup",
      "Background and lighting on the photo you already have.",
      GALLERY_AFTER.miamiSkyline,
      "Turo listing photo AI cleanup"
    ),
    sliderExample(
      "Gallery match",
      "Keep the same vehicle believable across angles.",
      GALLERY_AFTER.brickell,
      "Turo gallery consistency example"
    ),
  ],
  "best-ai-photo-editor-for-car-photos-2026": [
    sliderExample(
      "Phone photo → listing ready",
      "Real upload in, trustworthy vehicle out.",
      GALLERY_AFTER.nightCity,
      "AI car photo editor listing result"
    ),
    sliderExample(
      "Thumbnail test",
      "If the car does not read instantly small, fix capture before buying software.",
      GALLERY_AFTER.wideHero,
      "Car listing thumbnail readability example"
    ),
  ],
};

/** Extra in-article figures keyed by slug (merged into article body). */
export const BLOG_ARTICLE_FIGURES: Record<string, ArticleSection[]> = {
  "best-ai-car-photo-editor-for-vehicle-listings-2026": [
    figure(
      GALLERY_AFTER.miamiSkyline,
      "Listing-ready vehicle photo with cleaner background and light",
      "Buyers judge trust from the hero first—presentation cleanup should keep the real car obvious."
    ),
  ],
  "how-to-remove-backgrounds-from-car-photos-for-turo-and-marketplace": [
    figure(
      BLOG_DEMO_BEFORE,
      "Original car photo before background cleanup",
      "Start from a real upload. The goal is a cleaner scene—not a different vehicle."
    ),
    figure(
      BLOG_DEMO_AFTER,
      "Same car photo after background and lighting cleanup",
      "Background and light work together so the listing feels intentional at thumbnail size."
    ),
  ],
  "car-photo-editor-pricing-private-seller-vs-dealership": [
    figure(
      GALLERY_AFTER.palmRow,
      "Single private-sale listing photo refresh",
      "One-car sellers usually need a small credit pack—not a monthly subscription shaped for rooftops."
    ),
    figure(
      GALLERY_AFTER.studioLot,
      "Multi-unit inventory presentation",
      "Higher volume justifies larger packs when you refresh several listings in one batch."
    ),
  ],
  "turo-listing-photo-size-and-crop-safe-zone": [
    figure(
      "/blog/shared/turo-crop-safe-zone-diagram.png",
      "Diagram of Turo upload crop and interior safe zone",
      "Turo crops roughly 20% from the edges—keep the car inside the safe zone, not flush against the frame."
    ),
    figure(
      BLOG_TURO_HERO_BEFORE,
      "Turo hero photo with tight framing",
      "Tight heroes often lose bumpers in search after upload processing."
    ),
  ],
  "turo-listing-photo-mistakes-that-cost-clicks": [
    figure(
      BLOG_TURO_HERO_BEFORE,
      "Flat listing photo that is hard to read in search",
      "Dark paint plus flat light is a common click-killer at thumbnail size."
    ),
    figure(
      BLOG_TURO_HERO_AFTER,
      "Same vehicle with better light and background",
      "Guests picture the trip faster when the hero reads clearly on a phone."
    ),
  ],
  "turo-listing-photos-click-through-and-bookings": [
    figure(
      BLOG_TURO_HERO_AFTER,
      "Recognizable Miami hero photo for a Turo listing",
      "Search thumbnails reward contrast and a scene guests can place mentally."
    ),
  ],
  "turo-listing-photo-checklist-for-hosts": [
    figure(
      "/photo-guide/front_3_4.png",
      "Official Turo front three-quarter exterior angle",
      "Turo's guide starts with exteriors—this angle anchors the gallery."
    ),
    figure(
      "/photo-guide/dashboardcloseup.png",
      "Turo dashboard close-up interior angle",
      "Interior proof reduces guest anxiety before they book."
    ),
  ],
  "turo-photos-more-bookings-less-editing": [
    figure(
      BLOG_TURO_HERO_BEFORE,
      "Listing photo before capture and presentation fixes",
      "Editing cannot fix a clipped hero or a five-angle gallery—capture first."
    ),
    figure(
      BLOG_TURO_HERO_AFTER,
      "Listing photo after better light and scene choice",
      "Presentation polish comes after framing, coverage, and crop buffer are correct."
    ),
  ],
  "autofox-alternative-for-turo-hosts": [
    figure(
      GALLERY_AFTER.oceanDrive,
      "Turo host listing photo with premium presentation",
      "Single-vehicle hosts need flexible real-photo edits—not inventory merchandising automation."
    ),
  ],
  "best-ai-photo-editing-software-for-turo-hosts-2026": [
    figure(
      GALLERY_AFTER.brickell,
      "Turo listing photo after AI presentation cleanup",
      "Compare tools on your real hero at phone thumbnail size—not a stock demo."
    ),
  ],
};

export function resolveBlogExamples(slug: string, fallback: SeoExample[]): SeoExample[] {
  return BLOG_EXAMPLES_BY_SLUG[slug] ?? fallback;
}

export function mergeBlogArticleFigures(slug: string, sections: ArticleSection[]): ArticleSection[] {
  const extras = BLOG_ARTICLE_FIGURES[slug];
  if (!extras?.length) return sections;
  if (sections.length < 2) return [...sections, ...extras];
  const insertAt = Math.min(2, sections.length);
  return [...sections.slice(0, insertAt), ...extras, ...sections.slice(insertAt)];
}
