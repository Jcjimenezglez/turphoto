import type { MarketingSeoPage, MarketingStep } from "@/lib/seo/marketing-pages";
import { applyProblemHeroToMarketingPage } from "@/lib/seo/problem-hero-copy";
import { deriveOgImage } from "@/lib/seo/page-metadata";
import { PAGE_PRIMARY_KEYWORDS } from "@/lib/seo/keyword-map";
import { getHubExamples } from "@/lib/seo/page-visuals";
import { getSiteUrl } from "@/lib/site-url";
import {
  TURO_OFFICIAL_FACTS,
  TURO_OFFICIAL_RESOURCE_LINKS,
} from "@/lib/seo/turo-photo-guide-content";

export const GUIDE_PAGES_LAST_UPDATED = "2026-08-13";

const REDIRECTED_BLOG_SLUGS = new Set([
 "turo-listing-photo-checklist-for-hosts",
 "turo-listing-photos-click-through-and-bookings",
 "turo-listing-photo-mistakes-that-cost-clicks",
 "turo-listing-photos-complete-guide-2026",
 "turo-listing-photo-size-and-crop-safe-zone",
 "turo-photos-more-bookings-less-editing",
 "best-ai-photo-editing-software-for-turo-hosts-2026",
 "turo-damage-claim-90-plan-lessons",
 "how-to-remove-backgrounds-from-car-photos-for-turo-and-marketplace",
 "remove-background-from-car-photo-guide",
 "car-photo-background-changer-guide",
 "best-ai-car-photo-editor-for-vehicle-listings-2026",
 "car-photo-editor-pricing-private-seller-vs-dealership",
]);

function articleSchema(title: string, path: string) {
 const base = getSiteUrl();
 return {
 "@context": "https://schema.org",
 "@type": "Article",
 headline: title,
 url: `${base}${path}`,
 author: { "@type": "Organization", name: "Shoturo" },
 publisher: { "@type": "Organization", name: "Shoturo" },
 };
}

const TURO_HOST_GUIDE_STEPS: MarketingStep[] = [
 {
 title: "Capture Turo's suggested angles",
 description:
 "Walk around the vehicle and take at least 10 clear interior and exterior photos. Turo's listing photos guide shows the frames hosts should cover, including extras you offer.",
 image: "/photo-guide/front.png",
 imageMobile: "/photo-guide/front.png",
 alt: "Turo listing photo angle: front hero with crop buffer",
 bullets: [
 "Shoot landscape so the full car reads in search.",
 "Photograph extras such as child seats or gear in their own frames.",
 ],
 },
 {
 title: "Leave crop buffer on every exterior",
 description:
 "Turo crops listing uploads by about 20%. Take five steps back so bumpers, wheels, and the roofline stay inside the frame after upload.",
 image: "/photo-guide/front_3_4.png",
 imageMobile: "/photo-guide/front_3_4.png",
 alt: "Front three-quarter listing photo with space around the car",
 bullets: [
 "Preview the hero at phone thumbnail size before you publish.",
 "A tight original cannot be uncropped later.",
 ],
 },
 {
 title: "Decide: reshoot, edit, or leave it",
 description:
 "Reshoot blur, missing angles, or a car that has changed. Leave a complete, honest gallery alone. Treat presentation cleanup as a separate choice.",
 image: "/photo-guide/passengerside.png",
 imageMobile: "/photo-guide/passengerside.png",
 alt: "Passenger-side listing photo used to judge condition",
 bullets: [
 "Trip and damage photos stay factual — they are not listing marketing.",
 "Turo may restrict AI-generated and AI-altered listing images.",
 ],
 },
 {
 title: "Upload only accurate photos of this car",
 description:
 "Listing photos must show the vehicle guests will drive. No stock, no other car, and no overlays Turo lists as prohibited.",
 image: "/photo-guide/dashboardcloseup.png",
 imageMobile: "/photo-guide/dashboardcloseup.png",
 alt: "Dashboard close-up interior listing photo",
 bullets: [
 "Confirm the current Help Center list before you publish edits.",
 "Marketplace or private-sale photos of the same car are not Turo uploads.",
 ],
 },
];

const GUIDE_PAGES_RAW: MarketingSeoPage[] = [
 {
 slug: "car-photography",
 path: "/guides/car-photography",
 kicker: "Guide",
 title: "Car photography for listings: capture and edit",
 description:
 "Car photography basics for sellers and hosts — what buyers notice first, how to shoot on a phone, and when to fix backgrounds and light instead of reshooting.",
 metaTitle: "Car Photography Guide for Listings | Shoturo",
 metaDescription:
 "Car photography for online listings. Shooting tips, lighting, and when to use a car background changer on real uploads.",
 overviewTitle: "Good listing photography is two jobs: capture and presentation",
 overviewBody: [
 "Car photography searches mix enthusiasts and sellers. For listings, the goal is not art — it is trust at thumbnail size.",
 "Shoot in daylight when you can, leave crop buffer around the vehicle, and capture hero plus 3/4 angles before you worry about editing.",
 "When the capture is usable but the scene is weak, change the background and fix the light on the photo you already have.",
 ],
 highlightItems: [
 "Hero image decides the click",
 "Phone photos are enough for most listings",
 "Edit presentation, not the vehicle itself",
 "Pair guides with Shoturo's paid plans",
 ],
 examplesTitle: "Listing photography in practice",
 examples: getHubExamples("/guides/car-photography") ?? [],
 internalLinks: [
 { href: "/guides/car-photography-tips", label: "Car photography tips", description: "Quick checklist." },
 { href: "/guides/how-to-take-car-photos-for-sale", label: "Photos for sale", description: "Private seller angles." },
 { href: "/car-background", label: "Car background hub", description: "Edit backgrounds after the shoot." },
 { href: "/sell-car-photos", label: "Sell my car online", description: "Seller workflow." },
 ],
 faqItems: [
 {
 question: "Do I need a DSLR for car listing photos?",
 answer: "No. Modern phone photos work when light is even and the car is in focus. Editing fixes scene and exposure gaps.",
 },
 {
 question: "What is the most important car listing photo?",
 answer: "The hero — front 3/4 or straight-on exterior that reads clearly in search thumbnails.",
 },
 ],
 structuredData: [articleSchema("Car photography for listings", "/guides/car-photography")],
 lastUpdated: GUIDE_PAGES_LAST_UPDATED,
 },
 {
 slug: "how-to-take-car-photos-for-sale",
 path: "/guides/how-to-take-car-photos-for-sale",
 kicker: "Guide",
 title: "How to take car photos for sale",
 description:
 "How to photograph a car for sale with a phone: hero shot, angles buyers expect, and when to edit backgrounds after the shoot.",
 metaTitle: "How to Take Car Photos for Sale | Shoturo",
 metaDescription:
 "How to take car photos for sale and private listings. Phone shooting checklist plus background and lighting fixes on Shoturo.",
 overviewTitle: "Shoot for trust, then clean up the scene",
 overviewBody: [
 "Private buyers scroll past dark, cluttered, or rushed photos. You do not need a studio — you need a clear hero and honest angles.",
 "Wash the car, shoot in open shade or golden hour, and capture exterior, interior, wheels, and odometer.",
 "If the driveway hurts the hero, use a car background changer on the upload instead of rescheduling the shoot.",
 ],
 highlightItems: ["8–12 photos minimum for most channels", "Hero first, details second", "Edit backgrounds same day"],
 examplesTitle: "Sale listing photo examples",
 examples: getHubExamples("/guides/how-to-take-car-photos-for-sale") ?? [],
 internalLinks: [
 { href: "/sell-car-photos", label: "Sell car photos workflow", description: "Edit and publish." },
 { href: "/platforms/facebook-marketplace", label: "Facebook Marketplace", description: "Feed-specific tips." },
 { href: "/tools/white-background", label: "White background", description: "Classified heroes." },
 ],
 faqItems: [
 {
 question: "How many photos should I post when selling a car?",
 answer: "Aim for 10–15: hero, four corners, interior, dash, trunk, wheels, and any flaws.",
 },
 ],
 structuredData: [articleSchema("How to take car photos for sale", "/guides/how-to-take-car-photos-for-sale")],
 lastUpdated: GUIDE_PAGES_LAST_UPDATED,
 },
 {
 slug: "car-photography-tips",
 path: "/guides/car-photography-tips",
 kicker: "Guide",
 title: "Car photography tips for listing photos",
 description:
 "Car photography tips that matter for listings: light, angle, crop buffer, and when editing beats another shoot.",
 metaTitle: "Car Photography Tips for Listings | Shoturo",
 metaDescription:
 "Car photography tips for online listings. Practical advice for sellers, hosts, and indie lots — plus AI background and lighting fixes.",
 overviewTitle: "Tips that change clicks, not just aesthetics",
 overviewBody: [
 "Skip reflections on busy streets when you can. Level the horizon. Step back so platforms do not crop the roofline.",
 "Consistency across a gallery signals care — mixed driveways make a fleet or lot look accidental.",
 "When tips are not enough, batch the same background direction across angles in one editing session.",
 ],
 highlightItems: ["Thumbnail test on your phone", "Match gallery lighting", "Batch for lots and fleets"],
 examplesTitle: "Before and after listing tips",
 examples: getHubExamples("/guides/car-photography-tips") ?? [],
 internalLinks: [
 { href: "/guides/car-photography", label: "Car photography hub", description: "Full guide." },
 { href: "/for-dealers", label: "Dealer merchandising", description: "Lot consistency." },
 ],
 faqItems: [
 {
 question: "What time of day is best for car photos?",
 answer: "Open shade or golden hour. Midday sun creates harsh hood reflections on dark paint.",
 },
 ],
 structuredData: [articleSchema("Car photography tips", "/guides/car-photography-tips")],
 lastUpdated: GUIDE_PAGES_LAST_UPDATED,
 },
 {
 slug: "edit-car-photos-without-photoshop",
 path: "/guides/edit-car-photos-without-photoshop",
 kicker: "Guide",
 title: "Car Photoshop: edit listing photos without learning layers",
 description:
 "Car Photoshop searches usually mean you want listing-ready stills without compositing. Change backgrounds and lighting on real uploads in minutes.",
 metaTitle: "Car Photoshop Alternative for Listing Photos | Shoturo",
 metaDescription:
 "Car Photoshop for listings without layers or masking. Replace backgrounds and fix light on real car uploads—pay per photo, not an Adobe subscription.",
 overviewTitle: "Most car Photoshop jobs are listing edits, not compositing",
 overviewBody: [
 "People searching car Photoshop usually want professional listing photos without learning compositing.",
 "Shoturo is built for that job: upload, pick a scene, improve light, download. The same car stays in frame.",
 "Use Photoshop when you need pixel-level retouching. Use Shoturo when you need listing-ready stills today.",
 ],
 highlightItems: ["No layers or masking", "Listing-focused presets", "Pay per photo, not Adobe subscription"],
 examplesTitle: "Listing edits without Photoshop",
 examples: getHubExamples("/guides/edit-car-photos-without-photoshop") ?? [],
 internalLinks: [
 { href: "/compare/shoturo-vs-photoroom", label: "PhotoRoom alternative", description: "Compare cutout tools." },
 { href: "/tools/photo-enhancer", label: "Professional car photos", description: "Enhance light and clarity." },
 ],
 faqItems: [
 {
 question: "Can Shoturo replace Photoshop for dealers?",
 answer:
 "For background and lighting on listing photos, often yes. For brand compositing, damage retouching, or ad layouts, keep a desktop editor.",
 },
 ],
 structuredData: [articleSchema("Car Photoshop: edit listing photos without learning layers", "/guides/edit-car-photos-without-photoshop")],
 lastUpdated: GUIDE_PAGES_LAST_UPDATED,
 },
 {
 slug: "turo-photos",
 path: "/guides/turo-photos",
 kicker: "Turo hosts",
 title: "Turo listing photos: angles, crop, and what Turo bans",
 description:
 "Turo's Help Center asks hosts to shoot at least 10 real photos, step back for a ~20% upload crop, and skip stock or AI-altered images. Use this guide to capture the suggested angles and decide when to reshoot, edit, or leave a usable shot.",
 metaTitle: "Turo Listing Photos Guide: Angles & Crop | Shoturo",
 metaDescription:
 "Turo listing photos for hosts: the suggested angles, ~20% crop, and what Turo bans. When to reshoot, edit, or leave the gallery. Packs from $29.99.",
 overviewTitle: "Start with Turo's listing photos guide, then decide what to do with each shot",
 overviewBody: [
 "Turo's public listing photos article is the source of truth: walk around your vehicle, take at least 10 clear interior and exterior photos, step back because uploads are cropped by about 20%, and do not use stock photography.",
 "The same Help Center article lists the angles Turo suggests and the photo types that can restrict a listing, including AI-generated and AI-altered images.",
 "This page restates those rules for hosts, then adds a practical call: reshoot when the original cannot prove the real car, leave a complete gallery alone, and treat presentation cleanup as a separate choice that still has to follow Turo's current rules.",
 "Shoturo is a capture-second tool. Use Turo's suggested angles first. If you still want scene or light cleanup, review Turo's current listing-photo rules before you upload. Shoturo is also used for Marketplace and private-sale photos of the same car — those platforms are not Turo.",
 ],
 highlightItems: [
 "At least 10 photos covering interior and exterior",
 "~20% crop buffer on every exterior frame",
 "No stock, AI-generated, or AI-altered listing images",
 "Reshoot, edit, or leave it — decide before you spend credits",
 ],
 examplesKicker: "Presentation vs capture",
 examplesTitle: "What a usable photo still has to prove",
 examples: [
 {
 title: "Same car, weaker first impression",
 description:
 "A real vehicle can still lose the thumbnail when the driveway or flat light is the first thing guests see. Presentation cleanup does not replace crop buffer or missing angles — and Turo may restrict AI-altered listing images.",
 beforeImage: "/demo/before.webp",
 afterImage: "/demo/after.webp",
 alt: "Real car listing photo before and after presentation cleanup",
 },
 ],
 stepsTitle: "Host order of operations",
 stepsDescription:
 "Capture Turo's suggested set first. Editing cannot recover a bumper you never framed or an angle you skipped.",
 stepItems: TURO_HOST_GUIDE_STEPS,
 resourceLinksTitle: "Official Turo sources",
 resourceLinks: TURO_OFFICIAL_RESOURCE_LINKS,
 factsTitle: "What Turo publishes about listing photos",
 facts: TURO_OFFICIAL_FACTS,
 internalLinksTitle: "Related Shoturo pages",
 internalLinks: [
 {
 href: "/platforms/turo",
 label: "Turo listing photos workflow",
 description: "When to refresh real uploads, crop buffer, and the gallery checklist.",
 },
 {
 href: "/use-cases/marketplace-listings",
 label: "Marketplace listings",
 description: "Same-car photos for Facebook Marketplace — not Turo.",
 },
 {
 href: "/sell-car-photos",
 label: "Private-sale photos",
 description: "Listing photos when you sell the car yourself.",
 },
 {
 href: "/guides/car-photography",
 label: "Car photography basics",
 description: "Capture and presentation for any listing channel.",
 },
 {
 href: "/pricing",
 label: "Pricing",
 description: "One-time credit packs from $29.99. No free trial.",
 },
 ],
 faqItems: [
 {
 question: "How many Turo listing photos do I need?",
 answer:
 "Turo requires at least one listing photo. Their listing photos guide asks you to walk around the vehicle and take at least 10 photos covering interior and exterior. Turo's search-ranking article notes you can add up to 20 listing photos.",
 },
 {
 question: "What is the Turo photo crop rule?",
 answer:
 "Turo's Help Center says listing uploads are cropped by about 20%. Take five steps back so bumpers, wheels, and the roofline stay visible after upload.",
 },
 {
 question: "Does Turo allow AI-edited listing photos?",
 answer:
 "Turo's listing photos guide says listings may be restricted for AI-generated and AI-altered images, plus stock photos, text overlays, and other prohibited types. That is a Turo rule, not a Shoturo feature. Review the current Help Center article before you upload any edited photo.",
 },
 {
 question: "Are Shoturo-edited photos allowed on Turo?",
 answer:
 "Do not assume they are. Turo prohibits AI-generated and AI-altered listing images in its public guide. Shoturo does not make an edited photo allowed on Turo. If you still want presentation cleanup, follow Turo's current rules and only upload images that accurately show your actual vehicle.",
 },
 {
 question: "When should I reshoot vs edit vs leave the gallery?",
 answer:
 "Reshoot when the photo is blurry, cropped too tight, missing an angle Turo lists, or the car has changed. Leave it when the gallery is already complete, bright, and honest. Presentation cleanup is only a third option when the original still shows the real car — and only if Turo's current rules allow what you upload.",
 },
 {
 question: "Is there a free trial of Shoturo?",
 answer:
 "No. There is no free tier. Buy a one-time credit pack to edit listing photos. Plans start at $29.99.",
 },
 {
 question: "Can I use Shoturo for Marketplace or a private sale of the same car?",
 answer:
 "Yes. Marketplace and private-sale listings are not Turo. Shoturo is built for real car photos on those channels too. Turo's AI-altered listing-photo rule applies to Turo uploads, not to every other platform.",
 },
 {
 question: "Do better Turo photos get more bookings?",
 answer:
 "A clearer hero and a complete gallery can help guests open the listing. Bookings still depend on price, location, availability, reviews, and the car itself.",
 },
 ],
 structuredData: [articleSchema("Turo listing photos: angles, crop, and what Turo bans", "/guides/turo-photos")],
 lastUpdated: "2026-08-21",
 ctaTitle: "Credit packs start at $29.99",
 ctaDescription:
 "No free trial. One-time plans for real car photos. Confirm Turo's current listing-photo rules before you upload any edited image.",
 },
];

function enrichGuide(page: MarketingSeoPage): MarketingSeoPage {
 const primary = PAGE_PRIMARY_KEYWORDS[page.path];
 return {
...applyProblemHeroToMarketingPage(page),
 primaryKeyword: primary ?? page.primaryKeyword,
 ogImage: page.ogImage ?? deriveOgImage(getHubExamples(page.path)?.map((e) => e.afterImage) ?? []),
 };
}

export const GUIDES_HUB = applyProblemHeroToMarketingPage({
 slug: "guides",
 path: "/guides",
 kicker: "Guides",
 title: "Car photography and listing photo guides",
 description:
 "Car photography guides for sellers, hosts, and dealers — shooting checklists, editing without Photoshop, and when to change car backgrounds.",
 metaTitle: "Car Photography Guides | Shoturo",
 metaDescription:
 "Car photography guides for listing photos. How to shoot, edit backgrounds, and sell your car online with stronger images.",
 overviewTitle: "Educational guides that funnel to the editor",
 overviewBody: [
 "These guides target real search intent — car photography, photos for sale, tips, and Photoshop alternatives — then point to Shoturo when editing is the next step.",
 ],
 highlightItems: ["Capture and edit workflows", "Private sellers and hosts", ""],
 examplesTitle: "Guide topics",
 examples: getHubExamples("/guides") ?? [],
 internalLinks: GUIDE_PAGES_RAW.slice(0, 4).map((p) => ({
 href: p.path,
 label: p.title,
 description: p.description.slice(0, 100),
 })),
 faqItems: [],
 lastUpdated: GUIDE_PAGES_LAST_UPDATED,
 primaryKeyword: PAGE_PRIMARY_KEYWORDS["/guides"],
});

export function getGuidePages(): MarketingSeoPage[] {
 return GUIDE_PAGES_RAW.map(enrichGuide);
}

export function getGuidePageBySlug(slug: string) {
 if (slug === "guides") return enrichGuide(GUIDES_HUB);
 return getGuidePages().find((p) => p.slug === slug) ?? null;
}

export function getGuideSlugs(): string[] {
 return getGuidePages().map((p) => p.slug);
}

export function getGuideSitePaths(): string[] {
 return ["/guides",...getGuidePages().map((p) => p.path)];
}

export function isRedirectedBlogSlug(slug: string): boolean {
 return REDIRECTED_BLOG_SLUGS.has(slug);
}
