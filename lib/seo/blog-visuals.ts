import type { ArticleSection } from "@/lib/seo/article-sections";
import type { SeoExample } from "@/lib/seo/marketing-pages";

/** Shared before image for real-upload workflow demos. */
export const BLOG_DEMO_BEFORE = "/demo/before.webp";

/** Default suburban → skyline enhancement pair. */
export const BLOG_DEMO_AFTER = "/demo/after.webp";

/** Tesla listing refresh (flat light → golden hour). */
export const BLOG_TURO_HERO_BEFORE = "/blog/shared/turo-hero-flat-light.png";
export const BLOG_TURO_HERO_AFTER = "/blog/shared/turo-hero-golden-hour.png";

const BLOG_SHARED = {
  cropDiagram: "/blog/shared/turo-crop-safe-zone-diagram.png",
  thumbnailMistakes: "/blog/shared/turo-thumbnail-mistakes-diagram.png",
  essentialAngles: "/blog/shared/turo-essential-angles-diagram.png",
  sellerVsDealer: "/blog/shared/private-seller-vs-dealer-workflow.png",
  earningsPlans: "/blog/shared/turo-earnings-plans-2026.png",
  planBreakeven: "/blog/shared/turo-90-plan-breakeven.png",
  invoicePaid: "/blog/turo-damage-claim-90-plan-lessons/turo-damage-invoice-paid-500.png",
} as const;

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

const MATCHED_BLOG_PAIRS: Array<{ before: string; after: string }> = [
  { before: BLOG_DEMO_BEFORE, after: BLOG_DEMO_AFTER },
  { before: BLOG_TURO_HERO_BEFORE, after: BLOG_TURO_HERO_AFTER },
  { before: "/locations/chevy-silverado-original.webp", after: "/locations/chevy-silverado-improved.webp" },
  { before: "/locations/model-y-waterfront-original.webp", after: "/locations/model-y-waterfront-improved.webp" },
  { before: "/locations/classic-street-original.webp", after: "/locations/classic-street-improved.webp" },
  { before: "/seo-proof/sedan-miami-before.webp", after: "/seo-proof/sedan-miami-after.webp" },
  { before: "/seo-proof/cybertruck-before.webp", after: "/seo-proof/cybertruck-after.webp" },
  { before: "/seo-proof/silverado-before.webp", after: "/seo-proof/silverado-after.webp" },
  { before: "/seo-proof/classic-before.webp", after: "/seo-proof/classic-after.webp" },
];

let matchedBlogPairCursor = 0;

function sliderExample(
  title: string,
  description: string,
  _afterImage: string,
  alt: string
): SeoExample {
  const pair = MATCHED_BLOG_PAIRS[matchedBlogPairCursor % MATCHED_BLOG_PAIRS.length]!;
  matchedBlogPairCursor += 1;
  return {
    title,
    description,
    beforeImage: pair.before,
    afterImage: pair.after,
    alt,
    beforeAlt: `Before: ${alt}. Same vehicle and camera angle as the after photo.`,
    afterAlt: `After: ${alt}. Same vehicle and camera angle as the original photo.`,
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
      title: "Crop safe zone diagram",
      description: "Keep the full car inside the interior safe zone—not flush against the frame edge.",
      afterImage: "/blog/shared/turo-crop-safe-zone-diagram.png",
      alt: "Turo upload crop safe zone diagram",
    },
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
    {
      title: "Flat light → golden hour hero",
      description: "Compare Autofox alternatives on your real Turo search thumbnail—not a stock demo car.",
      beforeImage: BLOG_TURO_HERO_BEFORE,
      afterImage: BLOG_TURO_HERO_AFTER,
      alt: "Autofox alternative: Turo hero before and after presentation cleanup",
    },
    sliderExample(
      "One-car gallery refresh",
      "Pay-as-you-go edits on real uploads—no dealer merchandising contract.",
      GALLERY_AFTER.oceanDrive,
      "Turo host single-car photo workflow"
    ),
    sliderExample(
      "Hero retry, different scene",
      "Test a cleaner background before committing to a dealer-style platform.",
      GALLERY_AFTER.cybertruck,
      "Turo host hero photo retry"
    ),
  ],
  "alternative-to-motorcut-for-car-listings": [
    {
      title: "Flat light → cleaner hero",
      description: "Compare MotorCut alternatives on your real listing thumbnail—not a stock demo car.",
      beforeImage: BLOG_TURO_HERO_BEFORE,
      afterImage: BLOG_TURO_HERO_AFTER,
      alt: "MotorCut alternative: listing hero before and after presentation cleanup",
    },
    sliderExample(
      "One-car gallery refresh",
      "Pay-as-you-go edits on real uploads—no standing automotive subscription.",
      GALLERY_AFTER.oceanDrive,
      "Single vehicle listing photo workflow"
    ),
    sliderExample(
      "Front three-quarter angle",
      "Keep the same vehicle believable across the full walk-around set.",
      GALLERY_AFTER.palmRow,
      "Multi-angle listing gallery consistency"
    ),
  ],
  "spyne-and-car-studio-alternatives-for-sellers": [
    sliderExample(
      "Private seller hero cleanup",
      "Dealer platforms are built for rooftops—seller tools price per gallery refresh.",
      GALLERY_AFTER.miamiSkyline,
      "Private seller listing photo after cleanup"
    ),
    sliderExample(
      "Lot photo → listing scene",
      "Same real vehicle—cleaner background without a Spyne contract.",
      GALLERY_AFTER.brickell,
      "Car listing presentation after background cleanup"
    ),
    {
      title: "Seller vs dealer workflow",
      description: "Match software to how many vehicles you edit per month—not which brand dealers advertise.",
      afterImage: BLOG_SHARED.sellerVsDealer,
      alt: "Private seller workflow vs dealer inventory merchandising",
    },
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
  "car-background-removal-for-listings": [
    {
      title: "Driveway → cleaner listing scene",
      description: "Automotive background removal on a real capture—not a synthetic render.",
      beforeImage: BLOG_TURO_HERO_BEFORE,
      afterImage: BLOG_TURO_HERO_AFTER,
      alt: "Car background removal for listings before and after",
    },
    sliderExample(
      "Lot photo cleanup",
      "Car image background remover workflow on a real vehicle upload.",
      GALLERY_AFTER.oceanDrive,
      "Automotive background removal listing example"
    ),
    sliderExample(
      "Gallery consistency",
      "Apply the same scene language after the hero passes thumbnail test.",
      GALLERY_AFTER.palmRow,
      "Multi-angle car background removal consistency"
    ),
  ],
  "edit-car-photos-for-facebook-marketplace": [
    sliderExample(
      "Marketplace hero cleanup",
      "Edit the first image buyers see in the local feed scroll.",
      GALLERY_AFTER.miamiSkyline,
      "Facebook Marketplace car photo edit example"
    ),
    {
      title: "Flat light recovery",
      description: "Balance exposure so paint reads on phone screens.",
      beforeImage: "/demo/before.webp",
      afterImage: "/demo/after.webp",
      alt: "Marketplace car photo lighting edit",
    },
    {
      title: "Driver side angle",
      description: "Cover both profiles—buyers compare listings side by side.",
      afterImage: "/photo-guide/driverside.png",
      alt: "Driver side angle for Marketplace car listing",
    },
  ],
  "remove-background-from-car-photo-guide": [
    {
      title: "Remove background from car photo",
      description: "Same vehicle—isolate and replace the weak scene with matched lighting.",
      beforeImage: "/demo/before.webp",
      afterImage: "/demo/after.webp",
      alt: "Remove background from car photo before and after",
    },
    sliderExample(
      "Turo hero after removal",
      "Phone-test at thumbnail size before batching the gallery.",
      BLOG_TURO_HERO_AFTER,
      "Turo hero after background removal"
    ),
    sliderExample(
      "Cheapest one-gallery path",
      "Pay-as-you-go credits vs subscription cutout apps for one sale.",
      GALLERY_AFTER.cybertruck,
      "Single gallery background removal workflow"
    ),
  ],
  "photoroom-alternative-for-car-listings": [
    {
      title: "PhotoRoom alternative on real hero",
      description: "Trial car listing editors on your actual thumbnail—not stock demos.",
      beforeImage: BLOG_TURO_HERO_BEFORE,
      afterImage: BLOG_TURO_HERO_AFTER,
      alt: "PhotoRoom alternative car listing before and after",
    },
    sliderExample(
      "One-car credit refresh",
      "Pay-as-you-go beats subscription when you edit one gallery per season.",
      GALLERY_AFTER.oceanDrive,
      "PhotoRoom alternative pay-as-you-go workflow"
    ),
  ],
  "car-photo-background-changer-guide": [
    sliderExample(
      "Scene replacement",
      "Car photo background changer swaps the environment—not just the mask.",
      GALLERY_AFTER.studioLot,
      "Car background replacement listing example"
    ),
    {
      title: "Before and after scene swap",
      description: "Relight the vehicle so it belongs in the new background.",
      beforeImage: "/demo/before.webp",
      afterImage: "/demo/after.webp",
      alt: "Car photo background changer before and after",
    },
    {
      title: "Background selection",
      description: "Pick scenes that fit local buyer expectations.",
      afterImage: "/what-you-get/pick-location.webp",
      alt: "Shoturo background selection for car listings",
    },
  ],
  "turo-damage-claim-90-plan-lessons": [
    sliderExample(
      "Flat hero in search",
      "Presentation still matters when you are fixing plan economics.",
      BLOG_TURO_HERO_BEFORE,
      "Flat Turo listing hero photo"
    ),
    sliderExample(
      "Golden hour hero",
      "Better light and a recognizable spot improve first impression.",
      BLOG_TURO_HERO_AFTER,
      "Improved Turo listing hero photo"
    ),
  ],
};

/** Extra in-article figures keyed by slug (merged into article body). */
export const BLOG_ARTICLE_FIGURES: Record<string, ArticleSection[]> = {
  "best-ai-car-photo-editor-for-vehicle-listings-2026": [
    figure(
      BLOG_DEMO_BEFORE,
      "Original listing photo before presentation cleanup",
      "Listing trust starts with a real vehicle photo—not a synthetic render."
    ),
    figure(
      GALLERY_AFTER.miamiSkyline,
      "Same vehicle with cleaner background and light",
      "The hero should read clearly at phone thumbnail size before guests open the listing."
    ),
    figure(
      GALLERY_AFTER.brickell,
      "Gallery-style consistency across listing angles",
      "Apply similar scene language so the set feels like one intentional shoot."
    ),
  ],
  "best-ai-photo-editor-for-car-photos-2026": [
    figure(
      BLOG_SHARED.thumbnailMistakes,
      "Diagram of readable vs unreadable car listing thumbnails",
      "Car-photo editors matter only if the result still reads when cropped small in search."
    ),
    figure(
      BLOG_DEMO_BEFORE,
      "Phone capture before AI listing cleanup",
      "Start from your actual vehicle—do not prompt-generate a stand-in car."
    ),
    figure(
      GALLERY_AFTER.nightCity,
      "Listing-ready result after background and lighting cleanup",
      "Compare editors on this outcome, not on generic portrait or product demos."
    ),
  ],
  "shoturo-vs-spyne-private-seller-vs-dealership": [
    figure(
      BLOG_SHARED.sellerVsDealer,
      "Workflow comparison: one-car seller vs dealer inventory",
      "Spyne-shaped stacks fit rooftops; Shoturo-shaped edits fit one gallery you already photographed."
    ),
    figure(
      GALLERY_AFTER.oceanDrive,
      "Private seller or Turo host listing presentation",
      "Flexible real-photo cleanup without adopting dealer merchandising software."
    ),
    figure(
      GALLERY_AFTER.studioLot,
      "Small inventory batch presentation",
      "A few vehicles per month still benefit from credits—not necessarily a platform contract."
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
    figure(
      GALLERY_AFTER.wideHero,
      "Marketplace-style wide hero after scene cleanup",
      "Neutral scenes often outperform busy driveways in resale grids."
    ),
  ],
  "car-photo-editor-pricing-private-seller-vs-dealership": [
    figure(
      BLOG_SHARED.sellerVsDealer,
      "Private seller vs dealership pricing workflow",
      "Match pack size to how many vehicles you actually edit per month."
    ),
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
  "turo-listing-photo-checklist-for-hosts": [
    figure(
      BLOG_SHARED.essentialAngles,
      "Four Turo angles guests check first",
      "Cover front ¾, sides, rear, and at least one interior close-up before you worry about editing."
    ),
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
    figure(
      "/photo-guide/rear_3_4.png",
      "Rear three-quarter exterior for damage visibility",
      "Guests scan rear quarters for bumper and panel condition."
    ),
  ],
  "turo-listing-photos-click-through-and-bookings": [
    figure(
      BLOG_SHARED.thumbnailMistakes,
      "Search thumbnail readability comparison",
      "Opens and bookings start with whether guests can read your hero in the grid."
    ),
    figure(
      BLOG_TURO_HERO_BEFORE,
      "Hero photo that is hard to read at thumbnail size",
      "Low contrast heroes lose the open before price or reviews matter."
    ),
    figure(
      BLOG_TURO_HERO_AFTER,
      "Same vehicle with stronger thumbnail presentation",
      "Recognizable light and background help guests picture the trip."
    ),
  ],
  "turo-listing-photo-mistakes-that-cost-clicks": [
    figure(
      BLOG_SHARED.thumbnailMistakes,
      "Common Turo thumbnail mistakes at phone size",
      "Guests scroll past blobs—clarity beats creativity in search."
    ),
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
  "turo-listing-photos-complete-guide-2026": [
    figure(
      BLOG_SHARED.essentialAngles,
      "Essential Turo listing photo angles overview",
      "Turo asks for at least 10 photos—start with the angles guests actually swipe through."
    ),
    figure(
      "/photo-guide/front_3_4.png",
      "Front three-quarter exterior reference",
      "Lead the gallery with the angle that becomes your search thumbnail."
    ),
    figure(
      "/photo-guide/driverside.png",
      "Driver side profile reference",
      "Show straight body lines and wheel condition."
    ),
    figure(
      "/photo-guide/frontseats.png",
      "Front seats interior reference",
      "Prove upholstery condition—guests worry about surprises."
    ),
  ],
  "turo-listing-photo-size-and-crop-safe-zone": [
    figure(
      BLOG_SHARED.cropDiagram,
      "Diagram of Turo upload crop and interior safe zone",
      "Turo crops roughly 20% from the edges—keep the car inside the safe zone, not flush against the frame."
    ),
    figure(
      "/photo-guide/front.png",
      "Tight hero framing before crop buffer",
      "Bumpers near the frame edge are the first details Turo search can clip."
    ),
    figure(
      BLOG_TURO_HERO_AFTER,
      "Wider framing with recognizable background",
      "Step back, then improve presentation on the real capture."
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
    figure(
      "/photo-guide/trunk.png",
      "Trunk angle guests expect in a complete gallery",
      "Missing angles make an otherwise good hero feel incomplete."
    ),
  ],
  "autofox-alternative-for-turo-hosts": [
    figure(
      BLOG_SHARED.sellerVsDealer,
      "Private seller and Turo host workflow vs dealer inventory merchandising",
      "Autofox alternatives matter most when you are on the left side of this diagram—not running a rooftop pipeline."
    ),
    figure(
      BLOG_TURO_HERO_BEFORE,
      "Turo hero before presentation cleanup",
      "Trial every Autofox alternative on this real upload at phone thumbnail size."
    ),
    figure(
      BLOG_TURO_HERO_AFTER,
      "Turo hero after background and lighting cleanup",
      "Same vehicle—cleaner scene guests can read in search without a reshoot."
    ),
    figure(
      GALLERY_AFTER.oceanDrive,
      "Listing photo with premium presentation on a real capture",
      "Host-scale editing: one car, flexible credits, no merchandising contract."
    ),
    figure(
      "/photo-guide/front_3_4.png",
      "Front three-quarter angle from Turo's official walk-around list",
      "Fix capture and crop buffer before you pay for any dealer or host editor."
    ),
  ],
  "alternative-to-motorcut-for-car-listings": [
    figure(
      BLOG_TURO_HERO_BEFORE,
      "Listing hero before presentation cleanup",
      "Trial every MotorCut alternative on this real upload at phone thumbnail size."
    ),
    figure(
      BLOG_TURO_HERO_AFTER,
      "Listing hero after background and lighting cleanup",
      "Same vehicle—cleaner scene buyers can read in search without a reshoot."
    ),
    figure(
      GALLERY_AFTER.oceanDrive,
      "Listing photo with premium presentation on a real capture",
      "Seller-scale editing: one car, flexible credits, no automotive package."
    ),
    figure(
      "/photo-guide/front_3_4.png",
      "Front three-quarter angle for gallery completeness",
      "Fix capture and crop buffer before you pay for any listing editor."
    ),
  ],
  "spyne-and-car-studio-alternatives-for-sellers": [
    figure(
      BLOG_SHARED.sellerVsDealer,
      "Private seller workflow vs dealer inventory merchandising",
      "Spyne and Car Studio AI alternatives matter most when you are on the left—not running a rooftop pipeline."
    ),
    figure(
      GALLERY_AFTER.miamiSkyline,
      "Private seller hero after background and lighting cleanup",
      "Trial Spyne alternatives on your real hero at thumbnail size."
    ),
    figure(
      GALLERY_AFTER.brickell,
      "Consistent gallery presentation for one-car sellers",
      "Dealer platforms optimize for volume—you may only need one coherent gallery."
    ),
    figure(
      "/photo-guide/front_3_4.png",
      "Front three-quarter angle for listing trust",
      "Enterprise imaging is overkill if angle coverage and crop buffer are still weak."
    ),
  ],
  "best-ai-photo-editing-software-for-turo-hosts-2026": [
    figure(
      GALLERY_AFTER.miamiSkyline,
      "Turo hero after AI background and lighting cleanup",
      "Run every editor trial on your real hero at thumbnail size."
    ),
    figure(
      GALLERY_AFTER.brickell,
      "Consistent gallery presentation for Turo hosts",
      "The best Turo editor keeps the same believable car across angles."
    ),
    figure(
      "/photo-guide/passengerside.png",
      "Passenger side angle for gallery completeness",
      "Software comparisons should include multi-angle workflow—not only the hero."
    ),
  ],
  "car-background-removal-for-listings": [
    figure(
      BLOG_TURO_HERO_BEFORE,
      "Listing photo before automotive background removal",
      "Car background removal starts from a real capture—not a blank canvas."
    ),
    figure(
      BLOG_TURO_HERO_AFTER,
      "Same vehicle after car background removal and relighting",
      "Relight paint and glass so the car belongs in the new scene."
    ),
    figure(
      GALLERY_AFTER.oceanDrive,
      "Premium presentation on a real listing photo",
      "Car image background remover workflow for one gallery refresh."
    ),
  ],
  "edit-car-photos-for-facebook-marketplace": [
    figure(
      GALLERY_AFTER.miamiSkyline,
      "Marketplace hero after background and light cleanup",
      "Edit the first image buyers see in the local feed."
    ),
    figure(
      "/photo-guide/driverside.png",
      "Driver side angle for Marketplace listings",
      "Cover both profiles before buyers message you."
    ),
    figure(
      "/photo-guide/dashboardcloseup.png",
      "Dashboard proof shot for Marketplace trust",
      "Interior angles reduce back-and-forth before a test drive."
    ),
  ],
  "remove-background-from-car-photo-guide": [
    figure(
      BLOG_TURO_HERO_BEFORE,
      "Car photo before background removal",
      "Remove background from car photo only after crop buffer is correct."
    ),
    figure(
      BLOG_TURO_HERO_AFTER,
      "Same car after background removal and relighting",
      "Cheapest path: test the hero before batching ten angles."
    ),
    figure(
      GALLERY_AFTER.cybertruck,
      "Single-gallery background removal workflow",
      "Pay-as-you-go credits vs subscription for one listing refresh."
    ),
  ],
  "photoroom-alternative-for-car-listings": [
    figure(
      BLOG_SHARED.sellerVsDealer,
      "One-car seller vs subscription product catalog workflow",
      "PhotoRoom alternatives matter most when you edit one gallery—not daily SKUs."
    ),
    figure(
      BLOG_TURO_HERO_BEFORE,
      "Car listing hero before PhotoRoom alternative trial",
      "Compare editors on your real upload at thumbnail size."
    ),
    figure(
      BLOG_TURO_HERO_AFTER,
      "Same hero after listing-focused background cleanup",
      "Automotive relighting—not just cutout speed."
    ),
  ],
  "car-photo-background-changer-guide": [
    figure(
      GALLERY_AFTER.studioLot,
      "Car background replacement on a real listing photo",
      "Background changer swaps the scene and relights the vehicle."
    ),
    figure(
      "/what-you-get/pick-location.webp",
      "Background scene selection for car listings",
      "Pick one scene style and match it across exterior angles."
    ),
    figure(
      BLOG_TURO_HERO_AFTER,
      "Hero after car photo background change",
      "Phone-test at feed size before batching the gallery."
    ),
  ],
};

export function resolveBlogExamples(slug: string, fallback: SeoExample[]): SeoExample[] {
  return BLOG_EXAMPLES_BY_SLUG[slug] ?? fallback;
}

export function mergeBlogArticleFigures(slug: string, sections: ArticleSection[]): ArticleSection[] {
  const extras = BLOG_ARTICLE_FIGURES[slug];
  if (!extras?.length) return sections;
  if (sections.length <= 2) return [...sections, ...extras];

  const midpoint = Math.max(2, Math.floor(sections.length / 2));
  const split = Math.ceil(extras.length / 2);
  const headFigures = extras.slice(0, split);
  const tailFigures = extras.slice(split);

  return [
    ...sections.slice(0, 1),
    ...headFigures,
    ...sections.slice(1, midpoint),
    ...tailFigures,
    ...sections.slice(midpoint),
  ];
}
