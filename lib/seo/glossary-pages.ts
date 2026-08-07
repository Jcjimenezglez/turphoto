import type { MarketingSeoPage } from "@/lib/seo/marketing-pages";
import { PHOTOROOM_MIRROR_INVENTORY } from "@/lib/seo/photoroom-mirror-inventory";
import { buildProgrammaticMarketingPage } from "@/lib/seo/programmatic-marketing-page";
import { getHubExamples } from "@/lib/seo/page-visuals";

const INDEXABLE_GLOSSARY_SLUGS = new Set([
  "background-replacement",
  "batch-editing",
  "hero-image",
  "listing-photography",
  "visual-realism",
  "image-enhancement",
  "fidelity",
  "knockout",
  "exposure",
  "color-correction",
  "aspect-ratio",
  "cropping",
]);

const GLOSSARY_DEFINITIONS: Record<string, { term: string; definition: string; listingTip: string }> = {
  "background-replacement": {
    term: "Background replacement",
    definition: "Swapping the original scene behind a vehicle with a cleaner listing-ready environment while keeping the real car in frame.",
    listingTip: "Use when the driveway or lot hurts trust but framing and focus are already solid.",
  },
  "batch-editing": {
    term: "Batch editing",
    definition: "Applying the same background, lighting, or export settings across multiple listing photos in one session.",
    listingTip: "Helpful when refreshing a Turo fleet or lot inventory with consistent gallery standards.",
  },
  "image-enhancement": {
    term: "Image enhancement",
    definition: "Improving clarity, exposure, and presentation on a real photo without generating a synthetic subject.",
    listingTip: "Best when the car is sharp but flat light makes the hero thumbnail look low quality.",
  },
  "aspect-ratio": {
    term: "Aspect ratio",
    definition: "The proportional width and height of a listing image—platforms often crop thumbnails to fixed ratios.",
    listingTip: "Leave crop buffer around the vehicle so marketplace and Turo thumbnails do not clip the hood or wheels.",
  },
  "depth-of-field": {
    term: "Depth of field",
    definition: "How much of the scene stays in focus; shallow depth can blur backgrounds naturally or distract in listings.",
    listingTip: "If the background is busy, blur or replace it so the car stays the clear subject.",
  },
  "commercial-photography": {
    term: "Commercial photography",
    definition: "Professional still photography intended to sell or rent a product—in listings, that means trust at thumbnail size.",
    listingTip: "Shoturo complements phone captures when you cannot schedule a full commercial shoot.",
  },
  "photo-retouching": {
    term: "Photo retouching",
    definition: "Local adjustments to exposure, color, and scene cleanup while preserving the real vehicle.",
    listingTip: "Retouch presentation, not identity—buyers need to see the actual car they will drive.",
  },
  "image-resizing": {
    term: "Image resizing",
    definition: "Changing output dimensions to meet platform upload requirements without distorting the vehicle.",
    listingTip: "Resize after background and lighting fixes so exports match Turo or marketplace specs.",
  },
  watermarking: {
    term: "Watermarking",
    definition: "Adding a logo or text overlay to deter theft or brand inventory photos.",
    listingTip: "Keep watermarks subtle on hero images so they do not reduce click-through in search.",
  },
  fidelity: {
    term: "Fidelity",
    definition: "How faithfully an edited photo represents the real vehicle—paint, trim, and condition.",
    listingTip: "Listing edits should improve scene and light, not change the car buyers will receive.",
  },
  "visual-realism": {
    term: "Visual realism",
    definition: "How believable shadows, reflections, and lighting look after background or scene changes.",
    listingTip: "Matched shadows and exposure help composite listing photos feel like one shot.",
  },
  artifacting: {
    term: "Artifacting",
    definition: "Visible glitches—halos, jagged edges, or smeared detail—from aggressive automated edits.",
    listingTip: "Review hero thumbnails at phone size; artifacts show up first around glass and wheel wells.",
  },
  knockout: {
    term: "Knockout",
    definition: "Removing the background to isolate a subject, often exported as PNG with transparency.",
    listingTip: "Knockouts help overlays; most listing channels still need a deliberate background for trust.",
  },
  pixel: {
    term: "Pixel",
    definition: "The smallest unit of a digital image; total pixels determine resolution and zoom clarity.",
    listingTip: "Upload the highest-quality original you have—enhancement cannot invent detail from a tiny file.",
  },
  "digital-asset-management": {
    term: "Digital asset management",
    definition: "Organizing, naming, and versioning listing photos across channels and inventory refreshes.",
    listingTip: "Use consistent filenames per VIN or listing ID when batch-exporting gallery sets.",
  },
  "cross-platform-image-formatting": {
    term: "Cross-platform image formatting",
    definition: "Preparing the same listing gallery for different aspect ratios, file types, and size limits.",
    listingTip: "Export master edits once, then resize for Turo, Facebook Marketplace, and classifieds.",
  },
  hallucination: {
    term: "Hallucination",
    definition: "When generative AI invents details—badges, wheels, or damage—that were not in the original photo.",
    listingTip: "Prefer tools that edit real uploads instead of generating synthetic vehicles for listings.",
  },
  "brand-fidelity": {
    term: "Brand fidelity",
    definition: "Keeping logos, dealer branding, and visual standards consistent across inventory photos.",
    listingTip: "Apply the same background palette across a fleet so search results look intentional.",
  },
  realism: {
    term: "Realism",
    definition: "Whether a listing photo looks like a plausible photograph of the actual vehicle.",
    listingTip: "Relight the car to match the new background so paint reflections follow the scene.",
  },
  "listing-photography": {
    term: "Listing photography",
    definition: "Photos taken specifically to sell or rent a vehicle online—not casual snapshots.",
    listingTip: "Cover exterior angles, interior, and odometer; Shoturo focuses on exterior presentation cleanup.",
  },
  "hero-image": {
    term: "Hero image",
    definition: "The first photo shoppers see in search results—the highest-leverage shot in the gallery.",
    listingTip: "Spend the most edit time on the hero; it decides whether buyers open the listing.",
  },
  thumbnail: {
    term: "Thumbnail",
    definition: "The small preview image shown in search feeds before a user taps into the full gallery.",
    listingTip: "Check edits at phone thumbnail size—contrast and background clutter show up there first.",
  },
  "color-correction": {
    term: "Color correction",
    definition: "Adjusting white balance and color cast so paint and trim look accurate and neutral.",
    listingTip: "Fix orange streetlight or green shade casts before publishing night or lot photos.",
  },
  exposure: {
    term: "Exposure",
    definition: "Overall brightness of an image—underexposure hides detail; overexposure blows highlights on hoods.",
    listingTip: "Brighten dark heroes enough to read in search without washing out chrome or windshields.",
  },
  contrast: {
    term: "Contrast",
    definition: "The difference between dark and light areas—too little looks flat; too much looks harsh.",
    listingTip: "Moderate contrast helps sedans and dark paint read clearly in marketplace grids.",
  },
  reflection: {
    term: "Reflection",
    definition: "Light bounced off paint, glass, and chrome—should match the new scene after background swaps.",
    listingTip: "Watch windshield and hood reflections when replacing outdoor lots with studio-style backgrounds.",
  },
  shadow: {
    term: "Shadow",
    definition: "Dark areas cast by the vehicle—direction and softness should align with the listing background.",
    listingTip: "Ground shadows prevent floating-car composites that reduce listing trust.",
  },
  cutout: {
    term: "Cutout",
    definition: "A subject isolated from its original background, with or without transparency.",
    listingTip: "Cutouts are a step toward replacement—pair with relighting for believable listing photos.",
  },
  composite: {
    term: "Composite",
    definition: "An image built from separate layers—vehicle, background, and shadow combined into one export.",
    listingTip: "Good composites still show the real car; bad ones look pasted and hurt conversions.",
  },
  "file-format": {
    term: "File format",
    definition: "How image data is stored—JPEG for photos, PNG for transparency, WebP for efficient web delivery.",
    listingTip: "Use JPEG for most listing uploads; PNG when you need transparency for ads or overlays.",
  },
  jpeg: {
    term: "JPEG",
    definition: "A compressed photo format common on marketplaces and Turo—smaller files, slight quality loss.",
    listingTip: "Export high-quality JPEGs after edits; avoid re-saving the same JPEG many times.",
  },
  png: {
    term: "PNG",
    definition: "A lossless format that supports transparency—useful for cutouts and layered marketing assets.",
    listingTip: "Listing platforms often prefer JPEG heroes; reserve PNG for flexible marketing reuse.",
  },
  webp: {
    term: "WebP",
    definition: "A modern web image format with strong compression—supported on many browsers and apps.",
    listingTip: "Convert masters to WebP for fast gallery loads on your own site or landing pages.",
  },
  resolution: {
    term: "Resolution",
    definition: "Total pixel dimensions of an image—higher resolution preserves detail when buyers zoom.",
    listingTip: "Aim for sharp originals; if the hero is soft, reshoot beats upscaling alone.",
  },
  dpi: {
    term: "DPI",
    definition: "Dots per inch—mostly relevant for print; screen listings care about pixel dimensions instead.",
    listingTip: "For online listings, pixel width and height matter more than DPI metadata.",
  },
  metadata: {
    term: "Metadata",
    definition: "Embedded file data—camera settings, GPS, timestamps—sometimes stripped on export.",
    listingTip: "Strip sensitive location metadata if publishing private-sale photos from home driveways.",
  },
  compression: {
    term: "Compression",
    definition: "Reducing file size by discarding data—aggressive compression creates blocky artifacts.",
    listingTip: "Use moderate compression on exports so heroes stay crisp in marketplace zoom views.",
  },
  cropping: {
    term: "Cropping",
    definition: "Removing outer portions of a frame to improve composition or meet aspect ratios.",
    listingTip: "Crop before heavy background work so you do not clip the car after scene replacement.",
  },
  "white-balance": {
    term: "White balance",
    definition: "Neutralizing color temperature so whites look white and paint colors stay truthful.",
    listingTip: "Fix shade and sunset casts on lot photos before swapping backgrounds.",
  },
  hdr: {
    term: "HDR",
    definition: "High dynamic range—combining exposures to show detail in shadows and highlights.",
    listingTip: "Subtle HDR can help lot photos; extreme HDR looks unnatural on listing heroes.",
  },
  "noise-reduction": {
    term: "Noise reduction",
    definition: "Smoothing grain from low-light phone photos—too much softens fine detail on trim and badges.",
    listingTip: "Reduce noise on night driveway shots, then brighten for readable thumbnails.",
  },
};

const GLOSSARY_RELATED: Record<string, string[]> = {
  "background-replacement": ["cutout", "composite", "shadow", "reflection"],
  "batch-editing": ["digital-asset-management", "image-resizing", "file-format"],
  "image-enhancement": ["exposure", "contrast", "color-correction", "noise-reduction"],
  "hero-image": ["thumbnail", "aspect-ratio", "cropping", "listing-photography"],
  "cutout": ["background-replacement", "transparent-background", "knockout", "png"],
  shadow: ["reflection", "composite", "background-replacement", "visual-realism"],
  exposure: ["contrast", "hdr", "color-correction", "image-enhancement"],
  jpeg: ["png", "webp", "compression", "file-format"],
  png: ["jpeg", "webp", "cutout", "transparent-background"],
  webp: ["jpeg", "png", "compression", "cross-platform-image-formatting"],
};

const GLOSSARY_PLATFORM_NOTES: Record<string, string> = {
  "hero-image":
    "On Turo, the hero is the search thumbnail guests tap before reading trip rules. On Facebook Marketplace, it is the feed image that competes with every other local listing.",
  "batch-editing":
    "Turo hosts with multiple vehicles use batch editing to refresh fleets before peak season. Indie lots use it to standardize lot photos before pushing inventory to classifieds.",
  "background-replacement":
    "Marketplace buyers forgive imperfect paint photos less than Turo guests forgive lifestyle angles—but both audiences punish cluttered driveways in the first image.",
};

function titleCaseSlug(slug: string): string {
  return slug
    .split("-")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

function buildGlossaryPage(slug: string): MarketingSeoPage {
  const entry = GLOSSARY_DEFINITIONS[slug] ?? {
    term: titleCaseSlug(slug),
    definition: `A listing-photography concept related to ${titleCaseSlug(slug).toLowerCase()} for car sellers and Turo hosts.`,
    listingTip: "Apply this concept when improving real vehicle photos for search thumbnails.",
  };

  const related = GLOSSARY_RELATED[slug] ?? [];
  const platformNote = GLOSSARY_PLATFORM_NOTES[slug];

  return buildProgrammaticMarketingPage({
    slug,
    path: `/glossary/${slug}`,
    kind: "glossary",
    pageArchetype: "glossary-term",
    title: `${entry.term} for car listing photos`,
    description: `${entry.definition} See how ${entry.term.toLowerCase()} applies to Turo, marketplace, and private-sale galleries.`,
    metaTitle: `${entry.term} | Car Listing Photo Glossary | Shoturo`,
    metaDescription: `What is ${entry.term.toLowerCase()}? ${entry.definition} Practical tips for car listing photos with Shoturo.`,
    primaryKeyword: `${entry.term.toLowerCase()} car listing photos`,
    overviewTitle: `What ${entry.term.toLowerCase()} means for vehicle listings`,
    overviewBody: [
      entry.definition,
      entry.listingTip,
      platformNote ??
        "On Turo, this usually shows up in hero thumbnails and gallery trust. On Marketplace and classifieds, it affects whether buyers open the listing at all.",
      "Shoturo helps Turo hosts, private sellers, and marketplace posters improve real uploads—background, lighting, and presentation—without generating synthetic vehicles.",
    ],
    highlightItems: [
      entry.term,
      "Listing-photography glossary",
      platformNote ? "Turo and marketplace context" : "Practical seller context",
      "Related Shoturo tools for background and lighting",
    ],
    includeExamples: false,
    includeSteps: false,
    examplesTitle: `Why ${entry.term.toLowerCase()} matters in search`,
    internalLinks: [
      { href: "/glossary", label: "Glossary hub", description: "Browse all car listing photo terms." },
      ...related.map((rel) => ({
        href: `/glossary/${rel}`,
        label: GLOSSARY_DEFINITIONS[rel]?.term ?? titleCaseSlug(rel),
        description: GLOSSARY_DEFINITIONS[rel]?.listingTip?.slice(0, 100) ?? "Related listing photo term.",
      })),
      { href: "/tools/background-remover", label: "Background remover", description: "Clean up weak listing scenes on real uploads." },
      { href: "/blog", label: "Blog", description: "Guides for Turo hosts and online car sellers." },
    ],
    faqItems: [
      {
        question: `What is ${entry.term.toLowerCase()}?`,
        answer: entry.definition,
      },
      {
        question: `How does ${entry.term.toLowerCase()} affect car listing photos?`,
        answer: entry.listingTip,
      },
      {
        question: "Can Shoturo help with this workflow?",
        answer:
          "Shoturo improves background, lighting, and presentation on real vehicle uploads—useful when glossary concepts translate into cleaner heroes and galleries.",
      },
    ],
    structuredDataName: entry.term,
  });
}

export const GLOSSARY_PAGES: MarketingSeoPage[] = PHOTOROOM_MIRROR_INVENTORY.glossary
  .filter((slug) => INDEXABLE_GLOSSARY_SLUGS.has(slug))
  .map(buildGlossaryPage);

export const GLOSSARY_HUB_PAGE: MarketingSeoPage = buildProgrammaticMarketingPage({
  slug: "glossary",
  path: "/glossary",
  kind: "glossary",
  pageArchetype: "glossary-hub",
  title: "Car listing photo glossary",
  description:
    "Definitions and practical tips for background replacement, exposure, batch editing, and other listing-photo concepts—written for Turo hosts and online car sellers.",
  metaTitle: "Car Listing Photo Glossary | Shoturo",
  metaDescription:
    "Learn car listing photo terms—background replacement, hero images, batch editing, and more. Practical glossary for Turo hosts and marketplace sellers.",
  primaryKeyword: "car listing photo glossary",
  overviewTitle: "Listing-photo terms explained for sellers and hosts",
  overviewBody: [
    "Strong listings depend on vocabulary as much as software—knowing what hero images, fidelity, and background replacement mean helps you fix the right problem.",
    "This glossary translates common photo-editing terms into car listing context: Turo galleries, marketplace heroes, and private-sale trust.",
    "Each term links to related Shoturo tools when you are ready to improve real uploads.",
  ],
  examples: getHubExamples("/glossary"),
  examplesTitle: "Glossary concepts in practice",
  includeSteps: false,
  internalLinks: GLOSSARY_PAGES.slice(0, 8).map((page) => ({
    href: page.path,
    label: page.title.replace(" for car listing photos", ""),
    description: page.description.slice(0, 120),
  })),
  structuredDataName: "Glossary",
});

export function getGlossaryPages() {
  return [GLOSSARY_HUB_PAGE, ...GLOSSARY_PAGES];
}

export function getGlossaryPageBySlug(slug: string) {
  if (slug === "glossary") return GLOSSARY_HUB_PAGE;
  return GLOSSARY_PAGES.find((page) => page.slug === slug) ?? null;
}

export function getGlossarySlugs() {
  return GLOSSARY_PAGES.map((page) => page.slug);
}

export function getGlossarySitePaths() {
  return getGlossaryPages().map((page) => page.path);
}
