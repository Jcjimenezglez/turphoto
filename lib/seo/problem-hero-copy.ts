import type { MarketingSeoPage } from "@/lib/seo/marketing-pages";

export type ProblemHeroFields = {
  kicker?: string;
  title?: string;
  description?: string;
  overviewTitle?: string;
  examplesTitle?: string;
  examplesKicker?: string;
  stepsTitle?: string;
  stepsDescription?: string;
  socialProofTitle?: string;
  socialProofLabel?: string;
};

export const MARKETING_SECTION_DEFAULTS: Required<
  Pick<
    ProblemHeroFields,
    | "stepsTitle"
    | "stepsDescription"
    | "socialProofTitle"
    | "socialProofLabel"
    | "examplesKicker"
  >
> = {
  stepsTitle: "Stop publishing photos that look rushed",
  stepsDescription:
    "You already have the photo. The hard part is making it look clean, bright, and trustworthy before someone scrolls past—so the listing earns the open.",
  socialProofTitle: "Sellers who fixed the photo first",
  socialProofLabel: "Trusted by Turo hosts and car sellers",
  examplesKicker: "The difference buyers notice",
};

/** PhotoRoom-guided commercial home framing. Hero stays sparse: outcome H1 + one line. */
export const HOME_HERO = {
  title: "Buyers decide on your photo before they read the listing.",
  /** Category line under the H1 — keep to one sentence. */
  subtitle:
    "AI photo editor for car listings—fix background and lighting on your real upload.",
  /** Denser value line for lower-page CTAs / sections — not shown in the hero. */
  description:
    "Most car photos fail on presentation—a messy background, flat lighting, or a rushed first image. Shoturo fixes that on your real upload, with plans from $29.99.",
};

export const HOME_SECTIONS = {
  testimonials: {
    title: "They had the car. The photo was holding them back.",
    description:
      "Hosts and sellers who were losing clicks on listings that looked casual, dark, or cluttered—until they fixed the first image buyers see.",
  },
  painBand: {
    title: "The photo is usually fine. The presentation is not.",
    description:
      "You usually already have a usable shot. What costs the click is the scene and the light—driveway clutter, a flat lot, or a hero that looks rushed next to every other car in the feed. You do not need another shoot to fix that.",
  },
  examples: {
    kicker: "Examples",
    title: "Real uploads. Listing-ready results.",
    description:
      "Same car, cleaner presentation. Background and lighting fixed on the real upload so the first image earns the open—not a reshoot.",
  },
  howItWorks: {
    kicker: "How it works",
    title: "Fix the part of the photo that makes people scroll past",
  },
  tools: {
    kicker: "Tools",
    title: "Start with the listing problems that cost clicks fastest",
    description:
      "Distracting backgrounds and flat light make good cars look forgettable in search. Start with the fix that matches what is hurting your listing photo—background, lighting, or a full gallery refresh.",
  },
  useCases: {
    kicker: "Use cases",
    title: "Same photo problem, different places you publish",
    description:
      "Whether you host on Turo, sell one car online, or post across marketplaces, buyers bounce when the first image does not feel trustworthy. Cleaner listing photos help the same vehicle earn more opens wherever it appears.",
  },
  platforms: {
    kicker: "Platforms",
    title: "Every marketplace punishes a weak first image",
    description:
      "Turo search, Marketplace feeds, and classified grids all punish the same thing: a listing that looks casual before anyone reads the details. Fix the hero once, then publish where you sell.",
  },
  pricing: {
    kicker: "Pricing",
    title: "Plans that match how many cars you edit",
    description:
      "Choose a plan that matches your gallery volume—from $29.99. Every plan includes photo credits for listing-ready edits on real uploads.",
  },
  compare: {
    kicker: "Compare",
    title: "Still picking a tool while your listing photos look rushed?",
    description:
      "Most AI tools optimize for creative cutouts. Car listings need trust on a real photo—cleaner background, better light, same vehicle—so guests and buyers open the listing.",
  },
};

export const HUB_HERO_COPY = {
  tools: {
    kicker: "Tools",
    title: "Your listing photo has a problem. These tools fix it.",
    description:
      "Distracting backgrounds and flat light make good cars look forgettable in search. Pick the car listing fix that matches what is hurting the first image—then export and publish.",
  },
  platforms: {
    kicker: "Platforms",
    title: "Each platform shows your photo to buyers who judge in seconds",
    description:
      "Turo search, Marketplace feeds, and classified grids all punish the same thing: a listing that looks casual before anyone reads the details. Start with the platform you publish on most.",
  },
  useCases: {
    kicker: "Use cases",
    title: "Different listing goals, the same photo problem",
    description:
      "Whether you host on Turo, sell one car online, or post across marketplaces, buyers bounce when the first image does not feel trustworthy. Same fix, different places you publish.",
  },
  compare: {
    title: "Still picking a tool while your listing photos look rushed?",
    description:
      "Most AI tools optimize for creative cutouts. Car listings need trust on a real photo—cleaner background, better light, same vehicle. See how Shoturo compares.",
  },
  blog: {
    kicker: "Blog",
    title: "Guides for the listing photo problems that cost clicks",
    description:
      "Background clutter, weak lighting, pricing confusion, and platform-specific mistakes—practical fixes for sellers who already have the car photographed.",
  },
  cars: {
    title: "Your model deserves a first image that does not look rushed",
    description:
      "Buyers compare your listing to every other photo in the feed. Pick your make and model and fix the presentation problem before you publish.",
  },
};

export const STATIC_PAGE_HERO = {
  product: {
    title: "You have the photo. The listing still looks rushed.",
    description:
      "Shoturo is an AI photo editor for car listings that fixes what buyers judge first: messy backgrounds, flat lighting, and a hero image that does not feel trustworthy—on your real upload, without reshooting the car. Plans from $29.99.",
  },
  productSteps: {
    kicker: "What you get",
    title: "Four steps to stop losing clicks on presentation",
  },
  pricing: {
    title: "Plans that match how many cars you edit",
    description:
      "Choose a plan that matches your gallery volume—from $29.99. Every plan includes photo credits for listing-ready Turo, private-sale, and marketplace photos.",
  },
  faq: {
    kicker: "FAQs",
    title: "Questions sellers ask when the photo is the bottleneck",
    description:
      "Backgrounds, lighting, exports, pricing, and where Shoturo fits when your listing already has a usable photo—but not a trustworthy one.",
  },
  testimonials: {
    title: "They were losing clicks on photos that looked rushed",
    description:
      "Turo hosts and car sellers who fixed backgrounds and lighting on real uploads—because the car was fine and the presentation was not.",
  },
};

const TOOL_PROBLEM_BY_SLUG: Record<string, ProblemHeroFields> = {
  "background-remover": {
    kicker: "Background remover",
    title: "Remove car photo backgrounds that cost listing clicks",
    description:
      "Go from a driveway or lot photo to a listing-ready car image—so guests see your vehicle first, not the clutter behind it.",
    overviewTitle: "Why a weak background costs opens before anyone reads the listing",
    examplesTitle: "Listings where the background hurts the click",
  },
  "background-changer": {
    kicker: "Background changer",
    title: "Change car photo backgrounds for listing-ready galleries",
    description:
      "Swap weak driveways and lots for cleaner scenes, relight the vehicle, and export gallery-ready photos without a reshoot.",
    overviewTitle: "Car background replacement when the capture is good but the scene is not",
    examplesTitle: "Same car, cleaner scene—what car background replacement fixes",
  },
  "photo-enhancer": {
    kicker: "Photo enhancer",
    title: "Enhance car listing photos that look flat in search",
    description:
      "Brighten flat light, improve clarity, and make your vehicle readable in Turo search and marketplace thumbnails—on the real photo you already have.",
    overviewTitle: "Why a car image enhancer beats a generic photo filter",
    examplesTitle: "Photos that look rushed until the light is fixed",
  },
  "car-photo-background-removal": {
    kicker: "Background removal",
    title: "Remove car photo backgrounds that cost listing clicks",
    description:
      "Go from a driveway or lot photo to a listing-ready car image—isolate the vehicle, clean the hero, and keep the focus on the car.",
    overviewTitle: "Why background removal is the fastest listing-photo fix",
    examplesTitle: "Hero shots that lose when the scene is noisy",
  },
  "virtual-car-photo-studio": {
    kicker: "Virtual studio",
    title: "Make every car photo look like one consistent listing",
    description:
      "Unify backgrounds, fix lighting, and give every angle a consistent listing-ready look—without reshooting the fleet.",
    overviewTitle: "Why inconsistent gallery photos cost trust",
    examplesTitle: "From driveway snapshot to listing-ready presentation",
  },
};

const PLATFORM_PROBLEM_BY_SLUG: Record<string, ProblemHeroFields> = {
  turo: {
    kicker: "Turo hosts",
    title: "AI photo editor for Turo listing photos",
    description:
      "Refresh real Turo listing photos with cleaner backgrounds and light—paid plans with photo credits, no dealer contract. When to edit vs reshoot; full angle guide linked below.",
    overviewTitle: "Turo listing photos: when to refresh real uploads vs reshoot",
    examplesTitle: "Where Turo hosts improve listing photos first",
  },
  "facebook-marketplace": {
    kicker: "Marketplace sellers",
    title: "Are my Marketplace photos costing me buyers?",
    description:
      "Remove messy backgrounds, brighten flat lighting, upgrade your hero shot, and stop losing the scroll on Facebook Marketplace.",
    overviewTitle: "Why the first Marketplace photo decides the conversation",
    examplesTitle: "Listings that lose in the feed before price matters",
  },
  cargurus: {
    kicker: "Car sellers",
    title: "Are my CarGurus photos costing me inquiries?",
    description:
      "Clean up backgrounds, fix flat lighting, sharpen your hero shot, and stop falling behind cleaner listings in comparison search.",
    overviewTitle: "Why presentation gaps hurt on comparison shopping sites",
    examplesTitle: "Photos that fall behind similar listings",
  },
  autotrader: {
    kicker: "Listings",
    title: "Are my Autotrader photos costing me leads?",
    description:
      "Remove background clutter, fix flat lighting, upgrade your thumbnail, and stop losing the side-by-side comparison in Autotrader search.",
    overviewTitle: "Why Autotrader rewards cleaner first images",
    examplesTitle: "Thumbnails that lose the side-by-side comparison",
  },
  "craigslist-cars": {
    kicker: "Private sellers",
    title: "Are my Craigslist photos costing me replies?",
    description:
      "Clean up cluttered backgrounds, brighten dark photos, upgrade your hero shot, and earn trust before the first reply.",
    overviewTitle: "Why Craigslist listings live or die on the hero shot",
    examplesTitle: "Photos that trigger skepticism before the first reply",
  },
  ebay: {
    kicker: "eBay sellers",
    title: "Are my eBay photos costing me bids?",
    description:
      "Remove background noise, fix flat lighting, polish your hero shot, and give remote buyers confidence without a reshoot.",
    overviewTitle: "Why eBay car listings need extra visual trust",
    examplesTitle: "Photos that fail buyers who only have pixels to judge",
  },
  amazon: {
    kicker: "Amazon sellers",
    title: "Are inconsistent catalog photos costing me sales?",
    description:
      "Unify backgrounds, fix uneven lighting, clean up product shots, and make every listing look consistent in your catalog.",
    overviewTitle: "Why Amazon-style listings punish weak presentation",
    examplesTitle: "Product shots that look off-brand next to competitors",
  },
  shopify: {
    kicker: "Shopify stores",
    title: "Are mismatched product photos costing me conversions?",
    description:
      "Match backgrounds, fix uneven lighting, polish product shots, and keep your storefront looking premium at first glance.",
    overviewTitle: "Why visual consistency matters on Shopify vehicle pages",
    examplesTitle: "Store photos that undermine trust at first glance",
  },
};

const USE_CASE_PROBLEM_BY_SLUG: Record<string, ProblemHeroFields> = {
  "sell-car-online": {
    kicker: "Private sellers",
    title: "Are my listing photos costing me buyers online?",
    description:
      "Remove cluttered backgrounds, fix flat lighting, upgrade your hero shot, and make your sale look serious in search and message threads.",
    overviewTitle: "Why online car sales stall on presentation",
    examplesTitle: "Private-sale photos that might be costing replies",
  },
  "marketplace-listings": {
    kicker: "Marketplace sellers",
    title: "Are my marketplace photos costing me the click?",
    description:
      "Clean up backgrounds, fix flat lighting, polish hero shots, and win the scroll on Facebook, eBay, and local marketplace feeds.",
    overviewTitle: "Why marketplace listings need a stronger first image",
    examplesTitle: "Photos that lose the scroll before price is read",
  },
  "vehicle-listing-photos": {
    kicker: "Listings",
    title: "Are my vehicle photos costing me bookings or sales?",
    description:
      "Clean up cluttered backgrounds, fix flat lighting, upgrade hero shots, and make every listing look cared-for—whether you host or sell.",
    overviewTitle: "Why vehicle listings lose on the first image",
    examplesTitle: "Real cars, weak photos—guests and buyers feel the gap",
  },
  "dealer-inventory-photos": {
    kicker: "Dealers",
    title: "Are inconsistent lot photos costing us leads?",
    description:
      "Unify backgrounds, fix uneven lighting, polish hero shots, and make every vehicle on the lot look consistent at first glance.",
    overviewTitle: "Why inconsistent inventory photos hurt conversion",
    examplesTitle: "Lot photos that make buyers doubt the whole store",
  },
  "ecommerce-product-photos": {
    kicker: "Ecommerce",
    title: "Are inconsistent product photos costing me sales?",
    description:
      "Match backgrounds, fix uneven lighting, clean up product shots, and keep your catalog trustworthy when buyers compare side by side.",
    overviewTitle: "Why catalog presentation is a conversion problem",
    examplesTitle: "Product images that look cheaper than the price",
  },
  "carmax-sell-car-photos": {
    kicker: "CarMax sellers",
    title: "Are my CarMax photos costing me shortlist clicks?",
    description:
      "Clean up backgrounds, fix flat lighting, sharpen your hero shot, and stop falling behind cleaner listings in the same search.",
    overviewTitle: "Why CarMax shoppers judge condition from one photo",
    examplesTitle: "Photos that fall behind in a comparison grid",
  },
  "carvana-sell-car-photos": {
    kicker: "Carvana sellers",
    title: "Are my Carvana photos costing me buyer confidence?",
    description:
      "Remove background clutter, fix flat lighting, upgrade your hero shot, and give online-only buyers visual proof they can trust.",
    overviewTitle: "Why Carvana-style listings need extra visual proof",
    examplesTitle: "Photos that fail when buyers only have the screen",
  },
};

const BLOG_PROBLEM_BY_SLUG: Record<string, ProblemHeroFields> = {
  "best-ai-car-photo-editor-for-vehicle-listings-2026": {
    kicker: "Editorial guide",
    title: "Are weak listing photos costing Turo hosts bookings in 2026?",
    description:
      "Compare background cleanup, lighting fixes, hero-shot upgrades, and real-photo editing workflows—so you pick the tool that stops costing you bookings.",
    overviewTitle: "Why listing trust beats creative tricks in 2026",
  },
  "best-ai-photo-editor-for-car-photos-2026": {
    kicker: "Editorial guide",
    title: "Which AI photo editor in 2026 actually fits car photos?",
    description:
      "A 2026 ranked guide for real vehicle uploads—background cleanup, lighting, and listing-ready output—not portrait apps or generic creative suites.",
    overviewTitle: "Car photos need a different 2026 shortlist than portrait or social editors",
  },
  "shoturo-vs-spyne-private-seller-vs-dealership": {
    kicker: "Editorial guide",
    title: "Am I paying for dealer software when photos are the real problem?",
    description:
      "Compare credit-based fixes, subscription stacks, background removal, and listing-ready workflows—without paying for dealer tools you do not need.",
    overviewTitle: "Match the tool to the job you actually have today",
  },
  "how-to-remove-backgrounds-from-car-photos-for-turo-and-marketplace": {
    kicker: "Editorial guide",
    title: "Is my cluttered background costing me Turo bookings?",
    description:
      "Remove cluttered driveways, busy streets, parking-lot noise, and background distractions—on Turo and marketplace listings, without reshooting.",
    overviewTitle: "Why background cleanup is the fastest booking upgrade",
  },
  "car-photo-editor-pricing-private-seller-vs-dealership": {
    kicker: "Editorial guide",
    title: "Are weak photos costing me more than fixing them?",
    description:
      "Compare credit packs, subscription pricing, per-photo costs, and fleet workflows—so you pay for the listing problem you actually have.",
    overviewTitle: "Pay for the workflow size you actually have",
  },
  "turo-listing-photo-checklist-for-hosts": {
    kicker: "Turo hosts",
    title: "12-point Turo listing photo checklist for hosts",
    description:
      "Shoot 12 official Turo angles with crop buffer on the hero—free checklist with reference images and PDF before you spend time editing.",
    overviewTitle: "Follow Turo's official angles before you worry about editing",
  },
  "turo-listing-photos-click-through-and-bookings": {
    kicker: "Turo hosts",
    title: "Turo listing photos: click-through, search ranking, and bookings",
    description:
      "How Turo search thumbnails, photo quantity, and gallery consistency affect listing opens—and why bookings still depend on price, reviews, and availability.",
    overviewTitle: "Turo's algorithm starts with whether guests open your listing",
  },
  "turo-listing-photo-mistakes-that-cost-clicks": {
    kicker: "Turo hosts",
    title: "Turo listing photo mistakes that cost clicks (from Turo's own rules)",
    description:
      "Common Turo listing photo mistakes hosts fix first: tight crop, blur, inconsistent galleries, stock images, and ignoring Turo's official angle list.",
    overviewTitle: "These mistakes show up at thumbnail size before anyone reads your price",
  },
  "turo-listing-photos-complete-guide-2026": {
    kicker: "Turo hosts",
    title: "Turo photo guide for hosts (2026)",
    description:
      "The full Turo photo guide: official 12 angles, crop-safe hero shots, 10+ gallery coverage, photography tips, pro program vs DIY, and when to refresh real listing photos.",
    overviewTitle: "Start with Turo's official capture rules—picture guide, angles, and photography tips",
  },
  "turo-listing-photo-size-and-crop-safe-zone": {
    kicker: "Turo hosts",
    title: "Turo listing photo size and crop safe zone explained",
    description:
      "Turo photo size is a crop problem: ~20% upload crop, safe-zone diagram, five-steps-back rule, and a phone thumbnail test for your hero.",
    overviewTitle: "Turo photo size is really a crop problem—not pixel dimensions",
  },
  "turo-photos-more-bookings-less-editing": {
    kicker: "Turo hosts",
    title: "Best photos for Turo bookings: capture first, edit second",
    description:
      "Best photos for Turo bookings start with a readable hero and 10+ angles—then presentation cleanup on real uploads when capture is already solid.",
    overviewTitle: "Best photos for Turo bookings: hero, gallery, then trust",
  },
  "autofox-alternative-for-turo-hosts": {
    kicker: "Turo hosts",
    title: "What is the best Autofox alternative for Turo hosts?",
    description:
      "The best Autofox alternative for most Turo hosts is pay-as-you-go editing on real photos—not another dealer merchandising stack. Compare Shoturo, MotorCut, and PhotoRoom for one-car workflows.",
    overviewTitle: "What is the best Autofox alternative for Turo hosts?",
  },
  "alternative-to-motorcut-for-car-listings": {
    kicker: "Car sellers",
    title: "What is the best alternative to MotorCut for car listings?",
    description:
      "The best MotorCut alternative for most private sellers and Turo hosts is pay-as-you-go editing on real photos—not another subscription you barely use.",
    overviewTitle: "What is the best alternative to MotorCut for car listings?",
  },
  "spyne-and-car-studio-alternatives-for-sellers": {
    kicker: "Car sellers",
    title: "What are the best Spyne and Car Studio AI alternatives?",
    description:
      "Alternatives to Car Studio AI and Spyne for private sellers and Turo hosts when dealer merchandising stacks are more than you need.",
    overviewTitle: "What are the best alternatives to Car Studio AI and Spyne?",
  },
  "best-ai-photo-editing-software-for-turo-hosts-2026": {
    kicker: "Turo hosts",
    title: "Which AI photo editor actually fits a Turo host workflow?",
    description:
      "Compare Shoturo, PhotoRoom, MotorCut, Autofox, and dealer stacks—by real uploads, pay-as-you-go pricing, and Turo listing rules—not feature hype.",
    overviewTitle: "The best Turo photo editor starts from your real car—not a synthetic render",
  },
  "car-background-removal-for-listings": {
    kicker: "How-to guide",
    title: "Car background removal for listings: when cutouts are not enough",
    description:
      "Car background removal for Turo and Marketplace listings—automotive cutouts, scene replacement, relighting, and when to use a car background remover vs reshoot.",
    overviewTitle: "Car background removal starts from a real listing photo—not a blank canvas",
  },
  "edit-car-photos-for-facebook-marketplace": {
    kicker: "Marketplace sellers",
    title: "How to edit car photos for Facebook Marketplace",
    description:
      "Hero-first edit order for Facebook Marketplace car photos: background cleanup, lighting fixes, and gallery angles local buyers check before they message you.",
    overviewTitle: "Facebook Marketplace car photos live or die on the first image",
  },
  "remove-background-from-car-photo-guide": {
    kicker: "How-to guide",
    title: "How to remove background from a car photo for listings",
    description:
      "Remove background from car photo step-by-step: cheapest one-gallery path, relighting for believable results, and Turo policy checks before upload.",
    overviewTitle: "Remove background from a car photo—then make it look like one shot",
  },
  "photoroom-alternative-for-car-listings": {
    kicker: "Car sellers",
    title: "What is the best PhotoRoom alternative for car listings?",
    description:
      "PhotoRoom alternative for car listings: pay-as-you-go automotive editing on real uploads vs subscription cutouts for Turo and Marketplace galleries.",
    overviewTitle: "The best PhotoRoom alternative depends on how many cars you edit per month",
  },
  "car-photo-background-changer-guide": {
    kicker: "How-to guide",
    title: "Car photo background changer for listing photos",
    description:
      "Car photo background changer workflow: replace weak driveways and lots, relight the vehicle, and keep multi-angle galleries consistent on Turo and marketplaces.",
    overviewTitle: "A car photo background changer replaces the scene—not just the pixels behind the car",
  },
};

function mergeProblemFields<T extends ProblemHeroFields>(
  base: T,
  overrides: ProblemHeroFields | undefined
): T {
  if (!overrides) return base;
  return {
    ...base,
    ...(overrides.kicker ? { kicker: overrides.kicker } : {}),
    ...(overrides.title ? { title: overrides.title } : {}),
    ...(overrides.description ? { description: overrides.description } : {}),
    ...(overrides.overviewTitle ? { overviewTitle: overrides.overviewTitle } : {}),
    ...(overrides.examplesTitle ? { examplesTitle: overrides.examplesTitle } : {}),
    ...(overrides.examplesKicker ? { examplesKicker: overrides.examplesKicker } : {}),
    ...(overrides.stepsTitle ? { stepsTitle: overrides.stepsTitle } : {}),
    ...(overrides.stepsDescription ? { stepsDescription: overrides.stepsDescription } : {}),
    ...(overrides.socialProofTitle ? { socialProofTitle: overrides.socialProofTitle } : {}),
    ...(overrides.socialProofLabel ? { socialProofLabel: overrides.socialProofLabel } : {}),
  };
}

const PRICING_PROBLEM_BY_SLUG: Record<string, ProblemHeroFields> = {
  "private-sellers-vs-dealerships": {
    kicker: "Pricing",
    title: "Are weak photos costing me more than the credits to fix them?",
    description:
      "Buy credits for Turo refreshes, fix one weak hero shot, batch-update marketplace listings, or polish a private sale—without dealer-scale pricing.",
    overviewTitle: "Choose credits for the listing problem you have this week",
    examplesTitle: "Workflows where the wrong pricing model hurts more than bad photos",
  },
};

function getMarketingProblemFields(page: MarketingSeoPage): ProblemHeroFields {
  return (
    TOOL_PROBLEM_BY_SLUG[page.slug] ??
    PLATFORM_PROBLEM_BY_SLUG[page.slug] ??
    USE_CASE_PROBLEM_BY_SLUG[page.slug] ??
    BLOG_PROBLEM_BY_SLUG[page.slug] ??
    PRICING_PROBLEM_BY_SLUG[page.slug] ??
    {}
  );
}

export function applyProblemHeroToMarketingPage(page: MarketingSeoPage): MarketingSeoPage {
  const problem = getMarketingProblemFields(page);
  const sectionDefaults = MARKETING_SECTION_DEFAULTS;

  return {
    ...page,
    kicker: problem.kicker ?? page.kicker,
    title: problem.title ?? page.title,
    description: problem.description ?? page.description,
    overviewTitle: problem.overviewTitle ?? page.overviewTitle,
    examplesTitle: problem.examplesTitle ?? page.examplesTitle,
    examplesKicker: problem.examplesKicker ?? page.examplesKicker ?? sectionDefaults.examplesKicker,
    stepsTitle: page.stepsTitle ?? problem.stepsTitle ?? sectionDefaults.stepsTitle,
    stepsDescription: page.stepsDescription ?? problem.stepsDescription ?? sectionDefaults.stepsDescription,
    socialProofTitle: problem.socialProofTitle ?? sectionDefaults.socialProofTitle,
    socialProofLabel: problem.socialProofLabel ?? sectionDefaults.socialProofLabel,
  };
}

export function applyProblemHeroToVehiclePage<T extends MarketingSeoPage & { makeSlug: string; modelSlug: string }>(
  page: T
): T {
  const modelDisplay = page.title.replace(/^Best listing photos for /i, "").trim() || page.slug.replace(/-/g, " ");

  return {
    ...page,
    kicker: "Turo hosts",
    title: `Are my ${modelDisplay} photos costing me Turo bookings?`,
    description: `Clean up cluttered backgrounds, fix flat lighting, upgrade your hero shot, and make your ${modelDisplay} stand out in Turo search—all on your real photos, in minutes.`,
    overviewTitle: `Why ${modelDisplay} listings might be losing on presentation first`,
    examplesTitle: `${modelDisplay} photos that might be costing bookings`,
    ...MARKETING_SECTION_DEFAULTS,
  };
}

type LocationProblemPage = {
  title: string;
  heroDescription: string;
  overviewTitle: string;
  examplesTitle: string;
  examplesKicker?: string;
  name?: string;
  cityName?: string;
  countryName?: string;
  neighborhoodName?: string;
};

export type LocationProblemLevel = "country" | "city" | "neighborhood" | "spot" | "lighting";

function applyLocationFields<T extends LocationProblemPage>(
  page: T,
  fields: Partial<
    Pick<T, "title" | "heroDescription" | "overviewTitle" | "examplesTitle" | "examplesKicker">
  >
): T {
  return { ...page, ...fields };
}

export function applyLocationProblemHero<T extends LocationProblemPage>(
  page: T,
  level: LocationProblemLevel,
  lightingLabel?: string
): T {
  if (level === "lighting") {
    const label = lightingLabel ?? page.title.split(" lighting")[0] ?? "This lighting";
    return applyLocationFields(page, {
      title: "Is flat lighting costing me Turo bookings?",
      heroDescription: `Brighten dull photos, even out flat lighting, restore detail, and make your listing readable in search—${label.toLowerCase()} on your real car photo, without reshooting.`,
      overviewTitle: `When ${label.toLowerCase()} fixes what guests feel in the first second`,
      examplesTitle: "Scenes where better light might save the booking",
      examplesKicker: "The trust gap",
    });
  }

  if (level === "spot" && page.name && page.cityName) {
    return applyLocationFields(page, {
      title: `Are my Turo photos near ${page.name} costing me bookings?`,
      heroDescription: `Clean up cluttered backgrounds, fix flat lighting, upgrade your hero shot, and make your ${page.cityName} listing look cared-for—even when you shoot near ${page.name}.`,
      overviewTitle: `Why ${page.name} photos might still be costing bookings`,
      examplesTitle: "Spot-level shots where the first image still decides the click",
      examplesKicker: "Sound familiar?",
    });
  }

  if (level === "neighborhood" && page.name && page.cityName) {
    return applyLocationFields(page, {
      title: `Are my ${page.name} listing photos costing me bookings?`,
      heroDescription: `Remove street clutter, fix flat lighting, upgrade hero shots, and stop driveway and lot photos in ${page.name} from looking rushed in search.`,
      overviewTitle: `Why ${page.name} hosts might be losing clicks on presentation`,
      examplesTitle: `${page.cityName} photos where the scene hurts the listing`,
      examplesKicker: "The first-image problem",
    });
  }

  if (level === "city" && page.name && page.cityName) {
    return applyLocationFields(page, {
      title: `Are my ${page.cityName} Turo photos costing me bookings?`,
      heroDescription: `Clean up cluttered driveways, fix flat lighting, upgrade your hero shot, and make your ${page.cityName} listing stand out in search—all on your real photos, in minutes.`,
      overviewTitle: `Why ${page.cityName} hosts feel the presentation gap first`,
      examplesTitle: `${page.cityName} listing photos that might be costing bookings`,
      examplesKicker: "The first-image problem",
    });
  }

  if (level === "country" && page.name) {
    return applyLocationFields(page, {
      title: `Are my Turo photos in ${page.name} costing me bookings?`,
      heroDescription: `Clean up cluttered backgrounds, fix flat lighting, upgrade your hero shot, and stop ${page.name} listings from blending into the feed—all on your real car photos, in minutes.`,
      overviewTitle: `Why ${page.name} listings might be losing on the first image`,
      examplesTitle: `${page.name} scenes where presentation beats another shoot`,
      examplesKicker: "Before they bounce",
    });
  }

  return applyLocationFields(page, {
    examplesKicker: page.examplesKicker ?? MARKETING_SECTION_DEFAULTS.examplesKicker,
  });
}

export function getComparePageHero(competitorName: string) {
  return {
    kicker: "The real question",
    title: `Are my Turo photos still costing me bookings with ${competitorName}?`,
    introLead:
      "Clean up cluttered backgrounds, fix flat lighting, upgrade your hero shot, and get listing-ready results on a real photo—not just another creative AI workflow.",
  };
}

export function getCompareHubHero() {
  return HUB_HERO_COPY.compare;
}
