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
    "You already have the photo. The hard part is making it look clean, bright, and trustworthy before someone scrolls past.",
  socialProofTitle: "Sellers who fixed the photo first",
  socialProofLabel: "Trusted by Turo hosts and car sellers",
  examplesKicker: "The difference buyers notice",
};

export const HOME_HERO = {
  title: "Buyers decide on your photo before they read the listing.",
  description:
    "Most car photos fail on presentation—a messy background, flat lighting, or a rushed first image. Shoturo fixes that on your real upload in minutes, from $29.99.",
};

export const HOME_SECTIONS = {
  testimonials: {
    title: "They had the car. The photo was holding them back.",
    description:
      "Turo hosts and sellers who were losing clicks on listings that looked casual, dark, or cluttered—until they fixed the first image.",
  },
  painBand: {
    title: "The photo is usually fine. The presentation is not.",
    description:
      "You do not need another shoot. You need the listing to stop looking like it was snapped in a hurry. That is the gap buyers feel instantly.",
  },
  howItWorks: {
    kicker: "How it works",
    title: "Fix the part of the photo that makes people scroll past",
  },
  tools: {
    kicker: "Tools",
    title: "Start with the listing problems that cost clicks fastest",
  },
  useCases: {
    kicker: "Use cases",
    title: "Same photo problem, different places you publish",
  },
  platforms: {
    kicker: "Platforms",
    title: "Every marketplace punishes a weak first image",
  },
};

export const HUB_HERO_COPY = {
  tools: {
    kicker: "Tools",
    title: "Your listing photo has a problem. These tools fix it.",
    description:
      "Distracting backgrounds, flat lighting, and rushed hero shots make good cars look forgettable. Pick the fix that matches what is hurting your listing.",
  },
  platforms: {
    kicker: "Platforms",
    title: "Each platform shows your photo to buyers who judge in seconds",
    description:
      "Turo search, Marketplace feeds, and classified grids all punish the same thing: a listing that looks casual before anyone reads the details.",
  },
  useCases: {
    kicker: "Use cases",
    title: "Different listing goals, the same photo problem",
    description:
      "Whether you host on Turo, sell one car online, or post across marketplaces, buyers bounce when the first image does not feel trustworthy.",
  },
  compare: {
    title: "Still picking a tool while your listing photos look rushed?",
    description:
      "Most AI tools optimize for creativity. Car listings need trust on a real photo—cleaner background, better light, same vehicle. See how Shoturo compares.",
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
      "Shoturo fixes the part buyers judge first: messy backgrounds, flat lighting, and a hero image that does not feel trustworthy—without reshooting the car.",
  },
  productSteps: {
    kicker: "What you get",
    title: "Four steps to stop losing clicks on presentation",
  },
  pricing: {
    title: "Pay only when a weak listing photo is costing you clicks.",
    description:
      "No subscription trap. Buy credits when you need to fix Turo photos, a private sale, or marketplace listings—before buyers scroll to the next car.",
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
    kicker: "The problem",
    title: "Buyers scroll past when the background distracts from the car",
    description:
      "Messy driveways, cluttered lots, and busy streets make even a good car look like a rushed listing. Remove the noise so the vehicle is what people see first.",
    overviewTitle: "Why the background is costing you clicks",
    examplesTitle: "Listings hurt by distracting backgrounds",
  },
  "background-changer": {
    kicker: "The problem",
    title: "The scene makes your car look cheaper than it is",
    description:
      "A weak driveway or parking-lot backdrop signals a casual listing before anyone reads mileage or price. Swap the scene so the car feels intentional.",
    overviewTitle: "When the original scene undermines trust",
    examplesTitle: "Same car, weaker scene—buyers feel the difference",
  },
  "photo-enhancer": {
    kicker: "The problem",
    title: "Flat lighting makes buyers question the condition",
    description:
      "Dark, dull, or uneven light hides paint, shape, and detail. Buyers assume the worst when they cannot read the car clearly in the thumbnail.",
    overviewTitle: "Why lighting changes how trustworthy a listing feels",
    examplesTitle: "Photos that look rushed until the light is fixed",
  },
  "car-photo-background-removal": {
    kicker: "The problem",
    title: "Your hero shot is fighting the background for attention",
    description:
      "The first image should sell the car—not the clutter behind it. Clean isolation is often the fastest way to make a real photo feel listing-ready.",
    overviewTitle: "Why background removal is the fastest trust fix",
    examplesTitle: "Hero shots that lose when the scene is noisy",
  },
  "virtual-car-photo-studio": {
    kicker: "The problem",
    title: "Your photos look like snapshots, not listings",
    description:
      "Inconsistent angles, casual outdoor scenes, and uneven presentation make inventory feel amateur—even when the cars are not. One polished look changes that impression.",
    overviewTitle: "Why inconsistent photos make buyers hesitate",
    examplesTitle: "From driveway snapshot to listing-ready presentation",
  },
};

const PLATFORM_PROBLEM_BY_SLUG: Record<string, ProblemHeroFields> = {
  turo: {
    kicker: "Turo hosts",
    title: "Guests skip listings when the hero photo looks casual",
    description:
      "Search is visual. A cluttered driveway or flat lighting makes your car blend in—or look less cared for than the listing next to it.",
    overviewTitle: "Why Turo bookings start with the first image",
    examplesTitle: "Host photos that lose clicks in search",
  },
  "facebook-marketplace": {
    kicker: "Marketplace sellers",
    title: "Local buyers scroll past listings that look rushed",
    description:
      "Marketplace feeds move fast. A messy background or dull first photo signals low effort before anyone messages you about price.",
    overviewTitle: "Why the first Marketplace photo decides the conversation",
    examplesTitle: "Listings that lose in the feed before the price matters",
  },
  cargurus: {
    kicker: "Car sellers",
    title: "Buyers compare your photo to every other listing on CarGurus",
    description:
      "When your hero shot looks darker or messier than similar cars, shoppers assume something is off—even if the vehicle is fine.",
    overviewTitle: "Why presentation gaps hurt on comparison shopping sites",
    examplesTitle: "Photos that fall behind similar listings",
  },
  autotrader: {
    kicker: "Listings",
    title: "Autotrader shoppers judge trust from one thumbnail",
    description:
      "Competing listings sit side by side. Weak backgrounds and flat light make your car easy to skip before anyone opens the details.",
    overviewTitle: "Why Autotrader rewards cleaner first images",
    examplesTitle: "Thumbnails that lose the side-by-side comparison",
  },
  "craigslist-cars": {
    kicker: "Private sellers",
    title: "Craigslist buyers assume the worst on a sloppy first photo",
    description:
      "Low trust is the default. A dark, cluttered image makes serious buyers keep scrolling—even when the car and price are right.",
    overviewTitle: "Why Craigslist listings live or die on the hero shot",
    examplesTitle: "Photos that trigger skepticism before the first reply",
  },
  ebay: {
    kicker: "eBay sellers",
    title: "Remote buyers won't bid confidently on a messy listing photo",
    description:
      "They cannot kick the tires. If the first image looks rushed, they assume hidden issues and move on to a cleaner listing.",
    overviewTitle: "Why eBay car listings need extra visual trust",
    examplesTitle: "Photos that fail buyers who only have pixels to judge",
  },
  amazon: {
    kicker: "Amazon sellers",
    title: "Catalog photos that look inconsistent erode buyer confidence",
    description:
      "Shoppers expect clarity and consistency. Casual backgrounds and uneven lighting make even good inventory feel harder to trust.",
    overviewTitle: "Why Amazon-style listings punish weak presentation",
    examplesTitle: "Product shots that look off-brand next to competitors",
  },
  shopify: {
    kicker: "Shopify stores",
    title: "Your storefront looks amateur when product photos don't match",
    description:
      "Mixed backgrounds and uneven lighting break the premium feel of your store—before a buyer reads specs or price.",
    overviewTitle: "Why visual consistency matters on Shopify vehicle pages",
    examplesTitle: "Store photos that undermine trust at first glance",
  },
};

const USE_CASE_PROBLEM_BY_SLUG: Record<string, ProblemHeroFields> = {
  "sell-car-online": {
    kicker: "Private sellers",
    title: "Buyers ghost listings when the first photo looks careless",
    description:
      "You only get one chance in search results and message threads. A cluttered background or flat light makes people assume the sale is not serious.",
    overviewTitle: "Why online car sales stall on presentation",
    examplesTitle: "Private-sale photos that lose replies",
  },
  "marketplace-listings": {
    kicker: "Marketplace sellers",
    title: "Every feed punishes the listing that looks least trustworthy",
    description:
      "Facebook, eBay, and local marketplaces all work the same way: buyers pick the photo that looks cleanest next to yours.",
    overviewTitle: "Why marketplace listings need a stronger first image",
    examplesTitle: "Photos that lose the scroll before price is read",
  },
  "vehicle-listing-photos": {
    kicker: "Listings",
    title: "The car is real. The photo makes people hesitate.",
    description:
      "Listing trust breaks when backgrounds distract, lighting flattens detail, or the hero shot feels like a quick phone snap.",
    overviewTitle: "Why vehicle listings lose on the first image",
    examplesTitle: "Real cars, weak photos—buyers feel the gap",
  },
  "dealer-inventory-photos": {
    kicker: "Dealers",
    title: "Mixed lot photos make your whole inventory feel uneven",
    description:
      "One dark angle, one cluttered background, one rushed shot—and shoppers question the rest of the lot by association.",
    overviewTitle: "Why inconsistent inventory photos hurt conversion",
    examplesTitle: "Lot photos that make buyers doubt the whole store",
  },
  "ecommerce-product-photos": {
    kicker: "Ecommerce",
    title: "Shoppers bounce when product photos look inconsistent",
    description:
      "Uneven scenes and lighting break trust across a catalog—especially when buyers are comparing similar items side by side.",
    overviewTitle: "Why catalog presentation is a conversion problem",
    examplesTitle: "Product images that look cheaper than the price",
  },
  "carmax-sell-car-photos": {
    kicker: "CarMax sellers",
    title: "Your CarMax listing competes on photos before it competes on price",
    description:
      "Shoppers shortlist cars they can trust visually. A weak hero image puts you behind cleaner listings in the same search.",
    overviewTitle: "Why CarMax shoppers judge condition from one photo",
    examplesTitle: "Photos that fall behind in a comparison grid",
  },
  "carvana-sell-car-photos": {
    kicker: "Carvana sellers",
    title: "Online-only buyers decide from photos—they cannot walk the lot",
    description:
      "If your first image looks dark or cluttered, buyers assume risk and click the next listing with a cleaner presentation.",
    overviewTitle: "Why Carvana-style listings need extra visual proof",
    examplesTitle: "Photos that fail when buyers only have the screen",
  },
};

const BLOG_PROBLEM_BY_SLUG: Record<string, ProblemHeroFields> = {
  "best-ai-car-photo-editor-for-vehicle-listings-2026": {
    kicker: "Editorial guide",
    title: "Most listing photos fail before the buyer reads a single detail",
    description:
      "The best AI editor is not the most creative one—it is the one that fixes trust on a real car photo when backgrounds and lighting are the bottleneck.",
    overviewTitle: "Why listing trust beats creative tricks in 2026",
  },
  "shoturo-vs-spyne-private-seller-vs-dealership": {
    kicker: "Editorial guide",
    title: "Paying for platform breadth when you only need a cleaner photo?",
    description:
      "Private sellers and small teams often lose weeks comparing dealer stacks when the real problem is a rushed listing image.",
    overviewTitle: "Match the tool to the job you actually have today",
  },
  "how-to-remove-backgrounds-from-car-photos-for-turo-and-marketplace": {
    kicker: "Editorial guide",
    title: "The background is stealing attention from your car",
    description:
      "Hosts and sellers lose clicks when driveways, streets, and parking lots dominate the frame. Here is how to fix it without reshooting.",
    overviewTitle: "Why background cleanup is the fastest listing upgrade",
  },
  "car-photo-editor-pricing-private-seller-vs-dealership": {
    kicker: "Editorial guide",
    title: "You should not need a subscription to fix one weak listing photo",
    description:
      "Pricing only matters once you feel the cost of a photo that makes buyers scroll past—whether you sell one car or fifty.",
    overviewTitle: "Pay for the workflow size you actually have",
  },
  "turo-listing-photo-checklist-for-hosts": {
    kicker: "Editorial guide",
    title: "Guests book the listing that looks cared for—not the casual snapshot",
    description:
      "Most Turo photo mistakes are presentation problems: cluttered scenes, flat light, and a hero shot that does not survive search.",
    overviewTitle: "The checklist hosts use before publishing",
  },
  "turo-listing-photos-click-through-and-bookings": {
    kicker: "Editorial guide",
    title: "More search views mean nothing if guests skip your hero photo",
    description:
      "Click-through breaks when your car looks darker, messier, or less intentional than the listing beside it.",
    overviewTitle: "Why CTR is really a presentation problem",
  },
  "turo-listing-photo-mistakes-that-cost-clicks": {
    kicker: "Editorial guide",
    title: "Small photo mistakes that make guests scroll to the next car",
    description:
      "You do not need a new camera. You need to stop publishing backgrounds and lighting that signal low effort.",
    overviewTitle: "Mistakes hosts feel in search—even when the car is great",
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
    title: "Pay for photo fixes when clicks are on the line—not dealer software you do not need yet",
    description:
      "One weak hero image can cost more than a credit pack. Match spend to Turo refreshes, a single online sale, or a marketplace batch—without signing up for inventory-scale pricing first.",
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
    stepsTitle: problem.stepsTitle ?? sectionDefaults.stepsTitle,
    stepsDescription: problem.stepsDescription ?? sectionDefaults.stepsDescription,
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
    kicker: "The problem",
    title: `Your ${modelDisplay} listing is competing on a photo that looks rushed`,
    description: `Buyers compare your ${modelDisplay} to every cleaner thumbnail in the feed. Messy backgrounds and flat lighting make a good car easy to skip—before price or mileage get read.`,
    overviewTitle: `Why ${modelDisplay} listings lose on presentation first`,
    examplesTitle: `${modelDisplay} photos that hurt trust in search`,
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
      title: "Flat light makes buyers misread your car's condition",
      heroDescription: `${label} helps when the original photo looks dull, uneven, or too casual for a listing thumbnail—without changing the vehicle itself.`,
      overviewTitle: `When ${label.toLowerCase()} fixes what buyers feel in the first second`,
      examplesTitle: "Scenes where better light changes trust",
      examplesKicker: "The trust gap",
    });
  }

  if (level === "spot" && page.name && page.cityName) {
    return applyLocationFields(page, {
      title: `${page.name} is iconic—but a messy photo still kills trust`,
      heroDescription: `Shooting near ${page.name} in ${page.cityName} does not help if the listing still looks like a quick phone snap. Buyers judge the car, not the landmark behind it.`,
      overviewTitle: `Why ${page.name} photos fail when presentation looks rushed`,
      examplesTitle: "Spot-level shots where the first image still decides clicks",
      examplesKicker: "Sound familiar?",
    });
  }

  if (level === "neighborhood" && page.name && page.cityName) {
    return applyLocationFields(page, {
      title: `${page.name} listings lose when the background looks casual`,
      heroDescription: `Most ${page.cityName} car photos are taken on the street, in a lot, or in a driveway. Buyers feel low effort before they feel excitement about the car.`,
      overviewTitle: `Why ${page.name} sellers lose clicks on presentation`,
      examplesTitle: `${page.cityName} photos where the scene hurts the listing`,
      examplesKicker: "The first-image problem",
    });
  }

  if (level === "city" && page.name && page.cityName) {
    return applyLocationFields(page, {
      title: `${page.cityName} listings lose when the photo looks like a quick snap`,
      heroDescription: `Driveways, parking lots, and street scenes are everywhere in ${page.cityName}. Buyers decide on trust from one thumbnail—before they compare price or mileage.`,
      overviewTitle: `Why ${page.cityName} sellers feel the presentation gap first`,
      examplesTitle: `${page.cityName} listing photos that cost clicks`,
      examplesKicker: "The first-image problem",
    });
  }

  if (level === "country" && page.name) {
    return applyLocationFields(page, {
      title: `${page.name} buyers scroll past listings that look rushed`,
      heroDescription: `The car might be right. The photo often is not—cluttered backgrounds and flat light make ${page.name} listings blend into the feed instead of earning the click.`,
      overviewTitle: `Why ${page.name} listings lose on the first image`,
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
    title: `Is ${competitorName} fixing your listing photo—or adding another tool to learn?`,
    introLead:
      "Buyers decide on trust before features. If your car photo still looks rushed, the comparison that matters is presentation—not prompt quality.",
  };
}

export function getCompareHubHero() {
  return HUB_HERO_COPY.compare;
}
