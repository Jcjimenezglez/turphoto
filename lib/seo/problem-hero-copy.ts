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
  stepsTitle: "Clean up listing photos before you publish",
  stepsDescription:
    "You already have the photo. Make it look clean and bright before someone scrolls past, so buyers open the listing.",
  socialProofTitle: "Sellers who fixed the photo first",
  socialProofLabel: "Trusted by private sellers, dealers, and hosts",
  examplesKicker: "Before and after",
};

/** Keyword-first home framing — automotive photo editor for listing photos. */
export const HOME_HERO = {
  title: "Change the background. Fix the light. Same car, listing-ready.",
  subtitle:
    "Automotive photo editor for sellers, marketplaces, and dealers — not wallpapers.",
  description:
    "Messy backgrounds and flat lighting make good cars look forgettable. Shoturo fixes both on your upload. Plans from $29.99.",
};

/** Post-hero tool discovery — PhotoRoom /tools category pattern for car photography. */
export const HOME_TOOL_PICKER = {
  kicker: "Automotive photo editor",
  title: "What do you need to fix?",
  description:
    "Car background changer, white studio, lighting, and batch tools — pick a job before you upload.",
  columns: [
    {
      title: "Background",
      items: [
        { label: "Background remover", href: "/tools/background-remover", description: "Isolate the car from cluttered scenes" },
        { label: "Change background color", href: "/tools/change-background-color", description: "Swap driveway and lot scenes" },
        { label: "White background", href: "/tools/white-background", description: "Clean marketplace heroes" },
        { label: "Blur background", href: "/tools/blur-background", description: "Soft focus behind the vehicle" },
      ],
    },
    {
      title: "Enhancement",
      items: [
        { label: "Photo enhancer", href: "/tools/photo-enhancer", description: "Fix flat lot light" },
        { label: "Image brightener", href: "/tools/image-brightener", description: "Lift dark driveway shots" },
        { label: "Edit with AI", href: "/tools/edit-with-ai", description: "Guided cleanup on real uploads" },
        { label: "Instant shadows", href: "/tools/instant-shadows", description: "Natural ground shadows" },
      ],
    },
    {
      title: "Studio & scale",
      items: [
        { label: "Virtual studio", href: "/tools/virtual-car-photo-studio", description: "Consistent gallery look" },
        { label: "Batch photo editor", href: "/tools/batch-mode", description: "Edit a full gallery at once" },
        { label: "Image resizer", href: "/tools/image-resizer", description: "Platform-ready crops" },
        { label: "See all tools", href: "/tools", description: "Full AI photo editor hub" },
      ],
    },
  ],
} as const;

export const HOME_SECTIONS = {
  testimonials: {
    title: "Hosts who stopped losing clicks to weak listing photos",
    description:
      "Sellers whose listings looked casual, dark, or cluttered until they cleaned up the first photo buyers see.",
  },
  painBand: {
    title: "Driveway clutter and flat light cost you the click",
    description:
      "You usually already have a usable shot. What loses the click is driveway clutter, a flat lot, or a first photo that looks rushed next to every other car in the feed. You do not need another shoot.",
  },
  examples: {
    kicker: "Examples",
    title: "Same cars, cleaned up for listings",
    description:
      "Background and lighting fixed on the photo you shot, so buyers see the car instead of the driveway.",
  },
  howItWorks: {
    kicker: "How it works",
    title: "Clean up the parts of the photo that make people scroll past",
  },
  tools: {
    kicker: "Tools",
    title: "Fix the listing problems that lose clicks first",
    description:
      "Distracting backgrounds and flat light make good cars look forgettable in search. Start with background, lighting, or a full gallery refresh.",
  },
  useCases: {
    kicker: "Use cases",
    title: "Sell online, marketplaces, indie lots, and flippers",
    description:
      "Private sellers, marketplace listings, indie lots, and wholesale flippers all lose when the first photo looks careless. Cleaner listing photos help the same car get more opens.",
  },
  platforms: {
    kicker: "Platforms",
    title: "Weak first photos get skipped on every marketplace",
    description:
      "Facebook Marketplace, Craigslist, Autotrader, CarGurus, and Turo show your first photo before anyone reads the details. Fix that photo once, then publish where you sell.",
  },
  pricing: {
    kicker: "Pricing",
    title: "Plans that match how many cars you edit",
    description:
      "One-time credit packs from $29.99 (~$0.86/edit on Casual host). No subscription. Credits cover Turo, private sales, marketplaces, indie lots, flippers, dealership desks, and studio delivery.",
  },
  compare: {
    kicker: "Compare",
    title: "Still comparing tools while your listing photos look rushed?",
    description:
      "Car listings need a believable photo: cleaner background, better light, same vehicle. Shoturo is built for that, not creative cutouts.",
  },
};

export const HUB_HERO_COPY = {
  tools: {
    kicker: "Edit car photos",
    title: "Tools to edit car photos for listings",
    description:
      "Car on white background, background remover, batch photo editor, and lighting fixes — built for real vehicle uploads.",
  },
  platforms: {
    kicker: "Platforms",
    title: "Buyers judge your first photo in seconds on every platform",
    description:
      "Turo search, Marketplace feeds, and classified grids show your first photo before anyone reads the details. Buy credits, then publish where you sell.",
  },
  useCases: {
    kicker: "Use cases",
    title: "Different listing goals, same photo fix",
    description:
      "On Turo, private sales, marketplaces, indie lots, and more—buyers leave when the first photo looks careless. Same cleanup, different workflow.",
  },
  compare: {
    title: "Still comparing tools while your listing photos look rushed?",
    description:
      "Car listings need a believable photo: cleaner background, better light, same vehicle. See how Shoturo compares.",
  },
  blog: {
    kicker: "Blog",
    title: "Guides for listing photo problems that cost clicks",
    description:
      "Background clutter, weak lighting, and platform-specific mistakes for sellers who already photographed the car.",
  },
  guides: {
    kicker: "Guides",
    title: "Car photography and listing photo guides",
    description:
      "Car photography, photos for sale, editing without Photoshop, and when to change car backgrounds on real uploads.",
  },
  cars: {
    title: "Give your model a first photo that holds up in search",
    description:
      "Buyers compare your listing to every other photo in the feed. Pick your make and model, then clean up the scene and light before you publish.",
  },
};

export const STATIC_PAGE_HERO = {
  product: {
    title: "Your listing still looks rushed with the photos you have",
    description:
      "Shoturo is an AI photo editor for car listings. Fix messy backgrounds and flat lighting on the photo you already have—no photographer required.",
  },
  productSteps: {
    kicker: "What you get",
    title: "Five steps from a phone photo to a cleaner listing—without a photographer",
  },
  pricing: {
    title: "Plans that match how many cars you edit",
    description:
      "One-time credit packs from $29.99 (~$0.86/edit on Casual host). No subscription. Credits cover Turo, private sales, marketplaces, indie lots, flippers, dealership desks, and studio delivery.",
  },
  faq: {
    kicker: "FAQs",
    title: "Questions sellers ask when the photo is the bottleneck",
    description:
      "Backgrounds, lighting, exports, pricing, and where Shoturo fits when you already have a usable photo that still looks weak in search.",
  },
  testimonials: {
    title: "Hosts who stopped losing clicks to weak listing photos",
    description:
      "Turo hosts and car sellers who cleaned up backgrounds and lighting on the photos they already had.",
  },
};

const TOOL_PROBLEM_BY_SLUG: Record<string, ProblemHeroFields> = {
  "background-remover": {
    kicker: "Car photo background",
    title: "Car photo background cleanup for listing photos",
    description:
      "Remove cluttered driveways and lots from real car uploads so buyers see the vehicle first — for marketplaces, classifieds, and dealer inventory.",
    overviewTitle: "Car photo background problems that cost listing clicks",
    examplesTitle: "Car photo background remover on real uploads",
  },
  "white-background": {
    kicker: "White background",
    title: "Car on white background for classified and marketplace heroes",
    description:
      "Place your real vehicle on a clean white studio scene that reads clearly in search thumbnails and private-sale galleries.",
    overviewTitle: "Car on white background without renting a bay",
    examplesTitle: "Driveway to car on white background",
  },
  "transparent-background": {
    kicker: "Transparent background",
    title: "Transparent background car photos for flexible listing layouts",
    description:
      "Export PNG cutouts from real uploads when you need overlays, ads, or multi-channel listing layouts.",
    overviewTitle: "When a cutout beats a full scene for marketing",
    examplesTitle: "Cutout base for PNG export and overlays",
  },
  "black-background": {
    kicker: "Black background",
    title: "Black background car photos for premium listing presentation",
    description:
      "Give hero shots a darker, more premium frame on the real photo you already have.",
    overviewTitle: "When black studio backgrounds win the thumbnail",
    examplesTitle: "Premium black studio heroes from real uploads",
  },
  "change-background-color": {
    kicker: "Car background changer",
    title: "Car background changer for listing photos",
    description:
      "Swap weak driveways and lots for cleaner scenes, relight the vehicle, and export gallery photos without a reshoot.",
    overviewTitle: "Car background changer when capture is good but the scene is not",
    examplesTitle: "Driveway to deliberate listing scene",
  },
  "add-background": {
    kicker: "Add background",
    title: "Add backgrounds to car listing photos from real uploads",
    description:
      "Replace empty or weak scenes with listing-ready environments on the photo you already have.",
    overviewTitle: "Adding a scene when removal alone is not enough",
    examplesTitle: "Weak lot to listing-ready scene",
  },
  "customize-background": {
    kicker: "Customize background",
    title: "Customize car photo backgrounds for listing-ready scenes",
    description:
      "Pick scenes and tones that match your brand or marketplace without reshooting the vehicle.",
    overviewTitle: "Brand-matched scenes across a mixed fleet",
    examplesTitle: "Brand-matched listing scenes on real photos",
  },
  "virtual-car-photo-studio": {
    kicker: "Automotive photo editing",
    title: "Automotive photo editing for consistent listing galleries",
    description:
      "Unify backgrounds, fix lighting, and give every angle a consistent look without reshooting the fleet.",
    overviewTitle: "Why inconsistent gallery photos cost trust",
    examplesTitle: "Casual capture to consistent listing gallery",
  },
  "instant-shadows": {
    kicker: "Instant shadows",
    title: "Add realistic shadows to car listing photos",
    description:
      "Ground the vehicle in the new scene so composite listing photos look like one believable shot.",
    overviewTitle: "Why floating cars hurt marketplace trust",
    examplesTitle: "Grounded listing scenes with contact shadows",
  },
  "photo-enhancer": {
    kicker: "Professional car photos",
    title: "Professional car photos from the shots you already have",
    description:
      "Brighten flat light, improve clarity, and make your vehicle readable in marketplace thumbnails on the photo you already have.",
    overviewTitle: "Why professional car photos start with better light, not filters",
    examplesTitle: "Same location, professional car photo light on real uploads",
  },
  "image-brightener": {
    kicker: "Image brightener",
    title: "Brighten dark car listing photos without blowing highlights",
    description:
      "Lift flat or underexposed listing shots so paint and trim read clearly in search.",
    overviewTitle: "When dark driveway light costs the click",
    examplesTitle: "Dark driveway to readable listing light",
  },
  "car-photo-beautifier": {
    kicker: "Car photo beautifier",
    title: "Beautify car listing photos for Turo and marketplace galleries",
    description:
      "Polish presentation—background, light, and clarity—on real uploads without changing the vehicle.",
    overviewTitle: "One-pass polish when you need speed",
    examplesTitle: "Scene and light polish in one pass",
  },
  "edit-with-ai": {
    kicker: "Edit with AI",
    title: "Edit car listing photos with AI—background and lighting in one flow",
    description:
      "Improve background, light, and presentation on real vehicle uploads without a manual editing stack.",
    overviewTitle: "AI editing built for listing photos, not synthetic cars",
    examplesTitle: "One AI pass: scene and light on real uploads",
  },
  "batch-mode": {
    kicker: "Batch photo editor",
    title: "Batch photo editor for car listing galleries",
    description:
      "Apply the same background and lighting direction across multiple real uploads in one session — built for lots and multi-angle refreshes.",
    overviewTitle: "When one hero is easy but a full gallery is a weekend",
    examplesTitle: "Batch photo editor across a full gallery",
  },
  "blur-background": {
    kicker: "Blur background",
    title: "Blur car photo backgrounds to keep focus on the vehicle",
    description:
      "Soften distracting driveways and lots while keeping the car sharp in hero thumbnails.",
    overviewTitle: "Blur vs replace when the scene is almost fine",
    examplesTitle: "Sharp car, soft background on real photos",
  },
};

const PLATFORM_PROBLEM_BY_SLUG: Record<string, ProblemHeroFields> = {
  turo: {
    kicker: "Turo hosts",
    title: "Turo listing photos: when to edit, reshoot, or leave",
    description:
      "Turo's Help Center is the source of truth. This page is the host workflow: recapture, leave a complete gallery, or treat presentation cleanup as a separate choice. Capture angles live in the Turo photos guide. Credit packs start at $29.99 — no free trial.",
    overviewTitle: "Decide what to do with each Turo listing photo",
    examplesTitle: "Where presentation is the problem — and where it is not",
  },
  "facebook-marketplace": {
    kicker: "Marketplace sellers",
    title: "Facebook Marketplace car photos that get the tap",
    description:
      "Feed buyers decide from the first car photo. Clean driveway clutter and flat light before you drop the price. Plans from $29.99.",
    overviewTitle: "Why the first Marketplace car photo decides the conversation",
    examplesTitle: "Car listings that lose in the feed before price matters",
  },
  cargurus: {
    kicker: "Car sellers",
    title: "CarGurus listing photos that hold up side by side",
    description:
      "Shoppers compare many cars fast. A weak thumbnail puts you behind cleaner listings. Fix scene and light on the photo you have.",
    overviewTitle: "Why presentation gaps hurt on CarGurus",
    examplesTitle: "Photos that fall behind similar listings",
  },
  autotrader: {
    kicker: "Listings",
    title: "Autotrader listing photos that win the thumbnail",
    description:
      "Autotrader search rewards a clear first image. Remove lot clutter and fix flat lighting so your car holds up next to others. Plans from $29.99.",
    overviewTitle: "Why Autotrader rewards cleaner first images",
    examplesTitle: "Thumbnails that lose the side-by-side comparison",
  },
  "craigslist-cars": {
    kicker: "Private sellers",
    title: "Craigslist car photos that earn the first reply",
    description:
      "Craigslist buyers decide from the hero shot. Clean the driveway and brighten dark phone photos before you post. Plans from $29.99.",
    overviewTitle: "Why Craigslist car listings live or die on the hero shot",
    examplesTitle: "Photos that trigger skepticism before the first reply",
  },
  ebay: {
    kicker: "eBay Motors",
    title: "eBay car listing pictures remote buyers can trust",
    description:
      "On eBay Motors, buyers only have your photos. Remove background noise and fix flat lighting without a reshoot. Plans from $29.99.",
    overviewTitle: "Why eBay Motors listings need extra visual trust",
    examplesTitle: "Photos that fail buyers who only have pixels to judge",
  },
  amazon: {
    kicker: "Amazon auto",
    title: "Amazon listing photos for auto inventory",
    description:
      "Unify backgrounds and lighting so auto listings look consistent in search.",
    overviewTitle: "Why Amazon-style auto listings lose sales on weak presentation",
    examplesTitle: "Product shots that look off-brand next to competitors",
  },
  shopify: {
    kicker: "Shopify stores",
    title: "Shopify vehicle photos that convert in the grid",
    description:
      "Match backgrounds and lighting so vehicle inventory looks consistent at first glance. Plans from $29.99.",
    overviewTitle: "Why visual consistency matters on Shopify vehicle pages",
    examplesTitle: "Store photos that undermine trust at first glance",
  },
};

const USE_CASE_PROBLEM_BY_SLUG: Record<string, ProblemHeroFields> = {
  "sell-car-online": {
    kicker: "Private sellers",
    title: "Are my listing photos costing me buyers online?",
    description:
      "A driveway shot that looks careless loses replies. Clean the background and light so the sale looks serious in search and message threads.",
    overviewTitle: "Why online car sales stall on presentation",
    examplesTitle: "Private-sale photos that might be costing replies",
  },
  "marketplace-listings": {
    kicker: "Marketplace sellers",
    title: "Are my marketplace photos costing me the click?",
    description:
      "Facebook, eBay, and local feeds reward a strong first photo. Clean the background and light before buyers scroll past.",
    overviewTitle: "Why marketplace listings need a stronger first image",
    examplesTitle: "Photos that lose the scroll before price is read",
  },
  "vehicle-listing-photos": {
    kicker: "Listings",
    title: "Are my vehicle photos costing me bookings or sales?",
    description:
      "Whether you host or sell, cluttered backgrounds and flat lighting lose on the first photo. Fix the scene on the shots you already have.",
    overviewTitle: "Why vehicle listings lose on the first image",
    examplesTitle: "Real cars, weak photos",
  },
  "dealer-inventory-photos": {
    kicker: "Dealers",
    title: "AI car photo editor for dealerships",
    description:
      "Unify backgrounds and lighting on real lot photos so every vehicle looks listing-ready—without a full merchandising platform.",
    overviewTitle: "Why inconsistent inventory photos hurt conversion",
    examplesTitle: "Lot photos that make buyers doubt the whole store",
  },
  "ecommerce-product-photos": {
    kicker: "Ecommerce",
    title: "Are inconsistent product photos costing me sales?",
    description:
      "Match backgrounds and lighting so your catalog holds up when buyers compare side by side.",
    overviewTitle: "Why catalog presentation is a conversion problem",
    examplesTitle: "Product images that look cheaper than the price",
  },
  "carmax-sell-car-photos": {
    kicker: "CarMax sellers",
    title: "Are my CarMax photos costing me shortlist clicks?",
    description:
      "Shoppers judge condition from one photo. Clean the background and light so you do not fall behind cleaner listings in the same search.",
    overviewTitle: "Why CarMax shoppers judge condition from one photo",
    examplesTitle: "Photos that fall behind in a comparison grid",
  },
  "carvana-sell-car-photos": {
    kicker: "Carvana sellers",
    title: "Are my Carvana photos costing me buyer confidence?",
    description:
      "Online-only buyers only have your photos. Remove background clutter and fix flat lighting for clearer visual proof.",
    overviewTitle: "Why Carvana-style listings need extra visual proof",
    examplesTitle: "Photos that fail when buyers only have the screen",
  },
  "indie-used-car-lots": {
    kicker: "Indie lots",
    title: "AI car photo editor for independent dealerships",
    description:
      "When every unit looks different, shoppers doubt the whole inventory. Unify backgrounds and light on the photos you already shot.",
    overviewTitle: "Why indie lots lose on inconsistent presentation",
    examplesTitle: "Lot photos that make the whole store look careless",
  },
  "side-hustle-hosts": {
    kicker: "Side-hustle hosts",
    title: "Are my 1–3 car photos costing me bookings?",
    description:
      "Small fleets feel every weak thumbnail. Clean the background and light on the photos you already have.",
    overviewTitle: "Why side-hustle hosts cannot afford a weak first photo",
    examplesTitle: "Host photos that lose the search click",
  },
  "car-flippers-wholesale": {
    kicker: "Flippers & wholesale",
    title: "Are slow photo edits costing me turn rate?",
    description:
      "Rushed curb shots still need a clean first image. Fix background and light in minutes, then list the next car.",
    overviewTitle: "Why flippers need usable photos faster than perfect ones",
    examplesTitle: "Flip photos that stall the list–sell loop",
  },
  "dealership-dms": {
    kicker: "Dealerships & DMS",
    title: "Am I buying a platform when photos are the real gap?",
    description:
      "If the problem is lot clutter and flat light on real uploads, start with credit-based cleanup—not a full DMS imaging stack.",
    overviewTitle: "When dealership photo tools are the wrong shape",
    examplesTitle: "Inventory photos that need cleanup, not another contract",
  },
  "automotive-photographers": {
    kicker: "Photographers & studios",
    title: "Is listing delivery the bottleneck after the shoot?",
    description:
      "Keep the shoot. Speed up the last mile: clean backgrounds and light so clients get listing-ready stills faster.",
    overviewTitle: "How studios finish listing galleries without another session",
    examplesTitle: "Client shoots that still need a listing pass",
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
    title: "Automotive photo editor: which tool actually fits car photos in 2026?",
    description:
      "Automotive photo editor shortlist for real vehicle uploads—background cleanup, lighting, and listing-ready output—not portrait apps or generic creative suites.",
    overviewTitle: "An automotive photo editor is a different job than a portrait or social editor",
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
    overviewTitle: "Turo photo size is a crop problem, not a pixel-dimension problem",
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
    title: "Autofox alternative for Turo hosts and one-car listings",
    description:
      "Autofox alternative for Turo hosts: pay-as-you-go editing on real photos, not another dealer merchandising stack. Compare Shoturo, MotorCut, and PhotoRoom.",
    overviewTitle: "Autofox alternative when you list one or two cars, not a rooftop",
  },
  "alternative-to-motorcut-for-car-listings": {
    kicker: "Car sellers",
    title: "MotorCut alternative for car listings and private sellers",
    description:
      "MotorCut alternative for car listing photos: pay-as-you-go editing on real uploads when you do not need a high-volume automotive subscription.",
    overviewTitle: "MotorCut alternative for one-car listings",
  },
  "spyne-and-car-studio-alternatives-for-sellers": {
    kicker: "Car sellers",
    title: "Spyne AI alternatives for car sellers (not dealer stacks)",
    description:
      "Spyne AI alternatives for private sellers and Turo hosts when dealer merchandising platforms are more than you need.",
    overviewTitle: "Spyne AI vs pay-as-you-go listing editors",
  },
  "best-ai-photo-editing-software-for-turo-hosts-2026": {
    kicker: "Turo hosts",
    title: "Which AI photo editor actually fits a Turo host workflow?",
    description:
      "Compare Shoturo, PhotoRoom, MotorCut, Autofox, and dealer stacks—by real uploads, pay-as-you-go pricing, and Turo listing rules—not feature hype.",
    overviewTitle: "The best Turo photo editor starts from your real car, not a synthetic render",
  },
  "car-background-removal-for-listings": {
    kicker: "How-to guide",
    title: "Car background removal for listings (remove or replace the scene)",
    description:
      "Car background removal for Turo and Marketplace: automotive cutouts, background changer workflow, relighting, and when a car background remover beats a reshoot.",
    overviewTitle: "Car background removal starts from a listing photo, not a blank canvas",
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
    title: "PhotoRoom alternative for car listings",
    description:
      "PhotoRoom alternative for car listings: pay-as-you-go automotive editing on real uploads vs a cutout subscription for Turo and Marketplace galleries.",
    overviewTitle: "PhotoRoom alternative when you edit cars, not product catalogs",
  },
  "tips-for-selling-a-car-on-facebook-marketplace": {
    kicker: "Marketplace sellers",
    title: "Tips for selling a car on Facebook Marketplace (photos first)",
    description:
      "Photo-first tips for selling a car on Facebook Marketplace: hero, gallery order, and lighting—not title or meetup advice.",
    overviewTitle: "Marketplace buyers decide from the photo before they read the price",
  },
  "how-to-enhance-car-listing-photos": {
    kicker: "How-to guide",
    title: "How to enhance car listing photos (without faking the car)",
    description:
      "Car image enhancer for listings: fix dark or flat driveway photos on the real upload—background and lighting together.",
    overviewTitle: "Enhance listing photos only after the car is already in focus",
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
      "Buy credits for Turo refreshes, private sales, marketplace batches, indie lots, flippers, dealership desks, or studio delivery—without dealer-scale pricing.",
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
    description: `Fix driveway clutter and flat lighting on your ${modelDisplay} photos so the car holds up in Turo search.`,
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
      title: `Car photography lighting in ${label}`,
      heroDescription: `Brighten dull photos and even out flat lighting so your listing reads in search. ${label} on the car photo you already have.`,
      overviewTitle: `When ${label.toLowerCase()} fixes what buyers feel in the first second`,
      examplesTitle: "Scenes where better light might save the click",
      examplesKicker: "Lighting",
    });
  }

  if (level === "spot" && page.name && page.cityName) {
    return applyLocationFields(page, {
      title: `Car photography near ${page.name}`,
      heroDescription: `Shoot near ${page.name} and still end up with a weak first photo. Clean the background and light for your ${page.cityName} listing.`,
      overviewTitle: `Why ${page.name} photos might still be costing clicks`,
      examplesTitle: "Spot-level shots where the first image still decides the click",
      examplesKicker: "Local spots",
    });
  }

  if (level === "neighborhood" && page.name && page.cityName) {
    return applyLocationFields(page, {
      title: `Car photography in ${page.name}`,
      heroDescription: `Driveway and lot photos in ${page.name} often look rushed in search. Remove street clutter and fix flat lighting.`,
      overviewTitle: `Why ${page.name} listings might be losing clicks on presentation`,
      examplesTitle: `${page.cityName} photos where the scene hurts the listing`,
      examplesKicker: "Neighborhood",
    });
  }

  if (level === "city" && page.name && page.cityName) {
    return applyLocationFields(page, {
      title: `Car photography in ${page.cityName}`,
      heroDescription: `Cluttered driveways and flat light lose opens in ${page.cityName}. Fix both on the photos you already shot — sell online or refresh listings.`,
      overviewTitle: `Why ${page.cityName} sellers feel the presentation gap first`,
      examplesTitle: `${page.cityName} listing photos that might be costing clicks`,
      examplesKicker: "City listings",
    });
  }

  if (level === "country" && page.name) {
    return applyLocationFields(page, {
      title: `Sell car online in ${page.name} — listing photos`,
      heroDescription: `Listings in ${page.name} blend into the feed when the first photo looks careless. Clean the background and light on your car photos.`,
      overviewTitle: `Why ${page.name} listings might be losing on the first image`,
      examplesTitle: `${page.name} scenes where presentation beats another shoot`,
      examplesKicker: "Country",
    });
  }

  return applyLocationFields(page, {
    examplesKicker: page.examplesKicker ?? MARKETING_SECTION_DEFAULTS.examplesKicker,
  });
}

export function getComparePageHero(competitorName: string) {
  return {
    kicker: "Compare",
    title: `Shoturo vs ${competitorName} for car listing photos`,
    introLead:
      "Fix cluttered backgrounds and flat lighting on the photo you already have. Same vehicle, cleaner listing stills for Turo and marketplaces.",
  };
}

export function getCompareHubHero() {
  return HUB_HERO_COPY.compare;
}
