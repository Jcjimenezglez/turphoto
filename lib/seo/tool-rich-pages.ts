import type { MarketingSeoPage } from "@/lib/seo/marketing-pages";
import {
  buildHowToSchema,
  buildSoftwareApplicationSchema,
} from "@/lib/seo/schema";
import { getDefaultProgrammaticSteps } from "@/lib/seo/programmatic-marketing-page";
import { getToolExamples } from "@/lib/seo/page-visuals";
import { getToolKeywordFaqs } from "@/lib/seo/tool-keyword-faqs";

function mergeToolFaqs(
  slug: string,
  base: { question: string; answer: string }[]
): { question: string; answer: string }[] {
  const keywordFaqs = getToolKeywordFaqs(slug);
  const seen = new Set(base.map((item) => item.question.toLowerCase()));
  const merged = [...base];
  for (const item of keywordFaqs) {
    if (seen.has(item.question.toLowerCase())) continue;
    merged.push(item);
    seen.add(item.question.toLowerCase());
  }
  return merged.slice(0, 6);
}

function richToolBase(
  slug: string,
  data: Omit<MarketingSeoPage, "slug" | "path" | "pageArchetype">
): MarketingSeoPage {
  const path = `/tools/${slug}`;
  const steps = data.stepItems ?? getDefaultProgrammaticSteps();
  const examples = data.examples.length ? data.examples : (getToolExamples(slug) ?? []);

  return {
    ...data,
    slug,
    path,
    pageArchetype: "tool-rich",
    kicker: data.kicker ?? "Tool",
    examples,
    structuredData: [
      buildSoftwareApplicationSchema({ name: `Shoturo ${slug}`, path }),
      buildHowToSchema(path, steps),
    ],
    stepItems: steps,
    lastUpdated: data.lastUpdated ?? "2026-08-01",
  };
}

export function buildPhotoEnhancerPage(): MarketingSeoPage {
  return richToolBase("photo-enhancer", {
    kicker: "Tool",
    title: "Enhance car listing photos that look flat in search",
    description:
      "Brighten flat light and improve clarity on real vehicle uploads so Turo and marketplace thumbnails earn the click.",
    metaTitle: "Image Enhancer / Photo Enhancer for Car Photos | Shoturo",
    metaDescription:
      "Photo enhancer for car photos on real uploads. Fix flat lot light and dull contrast—try 1 photo free, then plans from $29.99 with photo credits.",
    overviewTitle: "Car image enhancer for listing thumbnails—not portrait filters",
    overviewBody: [
      "Flat lot light and dull contrast make good cars look forgettable in Turo and Marketplace search. Buyers never open the listing to see your price or trim.",
      "A car image enhancer built for listings lifts exposure and clarity on the photo you already have—without generating a synthetic vehicle.",
      "Hosts refreshing a fleet need consistency: the same light direction across exterior angles so the gallery feels intentional, not shot on different days.",
      "Try 1 photo free on signup; then plans from $29.99 include credits for gallery edits across Turo, classifieds, and private-sale posts.",
    ],
    highlightItems: [
      "Exposure and clarity tuned for automotive paint and glass",
      "Works on real uploads from phone or camera",
      "Pairs with background replacement for full gallery refreshes",
      "Pay-as-you-go credits—no subscription",
    ],
    examplesTitle: "Same location, clearer light on real car photos",
    examples: [],
    outcomeBlocks: [
      {
        title: "Flat light costs the open",
        body: "Underexposed heroes hide paint depth at thumbnail size. Enhancement lifts clarity and exposure on the same lot or street—background stays, the car reads clearly.",
      },
      {
        title: "Faster than reshooting",
        body: "When framing is fine but light is weak, enhance the photo you already have in minutes—not another afternoon at the lot.",
      },
      {
        title: "Same scene, better presentation",
        body: "Photo enhancer keeps the original location and improves paint, glass, and trim readability—no scene swap required.",
      },
      {
        title: "Real vehicle fidelity",
        body: "Shoturo improves presentation on the car you will deliver. No invented badges, wheels, or damage repair.",
      },
    ],
    internalLinks: [
      { href: "/tools/background-remover", label: "Background remover", description: "Pair enhancement with scene cleanup." },
      { href: "/tools/batch-mode", label: "Batch mode", description: "Enhance multiple angles in one session." },
      { href: "/platforms/turo", label: "Turo listing photos", description: "Hero-shot workflow for hosts." },
      { href: "/pricing", label: "Pricing", description: "Try 1 photo free; credits from $29.99." },
    ],
    faqItems: mergeToolFaqs("photo-enhancer", [
      {
        question: "What is the best car image enhancer for Turo listing photos?",
        answer:
          "The best enhancer for Turo keeps your real vehicle intact while lifting flat light and clarity on the hero thumbnail. Shoturo is built for listing photos—not generic portrait or social filters.",
      },
      {
        question: "Can I enhance a dark driveway photo without blowing highlights?",
        answer:
          "Yes. Upload the original, improve exposure and clarity, and review at phone thumbnail size before exporting for Turo or Marketplace.",
      },
      {
        question: "Does enhancement replace background removal?",
        answer:
          "Often hosts use both: remove or replace a weak scene, then enhance light so paint and glass read clearly in search.",
      },
      {
        question: "How much does Shoturo cost for car photo enhancement?",
        answer:
          "Try 1 photo free on signup. Paid plans start at $29.99 with photo credits for listing edits.",
      },
    ]),
    examplesKicker: "Examples",
    internalLinksTitle: "Related pages",
  });
}

export function buildChangeBackgroundColorPage(): MarketingSeoPage {
  return richToolBase("change-background-color", {
    kicker: "Tool",
    title: "Change car photo background color for listing consistency",
    description:
      "Swap weak driveway or lot colors for a deliberate listing palette across your gallery—on the real photo you already have.",
    metaTitle: "Background Color Changer for Car Photos | Shoturo",
    metaDescription:
      "Change car photo background color for Turo and marketplace listings on real uploads. Gallery consistency without a reshoot—try 1 photo free.",
    overviewTitle: "Background color changes for car listings—not product cutouts",
    overviewBody: [
      "Inconsistent scene colors make a multi-angle gallery look like unrelated shoots. Buyers notice when every exterior photo has a different driveway tone.",
      "Changing background color on listing photos lets you standardize heroes and 3/4 shots without booking another lot session.",
      "Shoturo replaces weak scenes while keeping paint, glass, and wheel detail believable—critical for Turo trust and private-sale credibility.",
      "Built for hosts, sellers, and small inventory teams who need a cohesive feed presence. Try 1 photo free; then plans from $29.99 with credits.",
    ],
    highlightItems: [
      "Palette consistency across exterior angles",
      "Automotive relighting on real uploads",
      "Works with white, black, and custom scene tones",
      "Listing-ready exports for Turo and classifieds",
    ],
    examplesTitle: "Driveway to deliberate listing scene",
    examples: [],
    outcomeBlocks: [
      {
        title: "Gallery cohesion",
        body: "Swap weak driveway or lot colors for a deliberate listing scene so hero and profile shots share one color story.",
      },
      {
        title: "Marketplace trust",
        body: "Neutral or branded scene backgrounds read cleaner than random asphalt and lawn edges in Marketplace grids.",
      },
      {
        title: "Speed over reshoots",
        body: "Change the background scene on photos you already captured instead of waiting for matching weather and lot availability.",
      },
      {
        title: "Real car, new scene",
        body: "Replace the weak background while keeping paint, glass, and wheels believable—the vehicle buyers will receive.",
      },
    ],
    internalLinks: [
      { href: "/tools/background-remover", label: "Background remover", description: "Isolate the car first when clutter dominates." },
      { href: "/tools/white-background", label: "White background", description: "Classic classified hero presentation." },
      { href: "/background-library", label: "Background library", description: "Browse scene types for listing photos." },
      { href: "/pricing", label: "Pricing", description: "Credit packs from $29.99." },
    ],
    faqItems: mergeToolFaqs("change-background-color", [
      {
        question: "How do I change the background color of a car listing photo?",
        answer:
          "Upload your real vehicle photo, choose a cleaner background color or scene direction, relight for believable paint reflections, and export for Turo or Marketplace.",
      },
      {
        question: "Is background color change the same as background removal?",
        answer:
          "Removal isolates the subject. Color change replaces the scene tone—often what hosts need when the car is fine but the driveway color fights the gallery.",
      },
      {
        question: "Will the car still look like my actual vehicle?",
        answer:
          "Yes. Shoturo edits presentation on your upload—it does not generate a different car.",
      },
      {
        question: "Can I use this for a full Turo gallery?",
        answer:
          "Yes. Apply the same color direction across multiple angles; use batch mode when refreshing a fleet.",
      },
    ]),
    examplesKicker: "Examples",
    internalLinksTitle: "Related pages",
  });
}

export function buildWhiteBackgroundPage(): MarketingSeoPage {
  return richToolBase("white-background", {
    kicker: "Tool",
    title: "White background car photos for clean listing galleries",
    description:
      "Place your real vehicle on a clean white scene that reads clearly in classified and marketplace thumbnails.",
    metaTitle: "White Background for Car Photos | Shoturo",
    metaDescription:
      "White background car photos for listings on real uploads. Clean classified heroes without a studio shoot—try 1 photo free.",
    overviewTitle: "White background heroes for car listings",
    overviewBody: [
      "White-background vehicle heroes are a classified and marketplace convention—buyers associate them with intentional sellers.",
      "Shooting true white in a driveway is hard; uneven shade and lawn edges creep into phone captures. Replacement on the real upload is faster.",
      "Shoturo keeps body lines, paint, and glass believable on white—no floating cutout look that hurts trust.",
      "Ideal for private sellers, indie lots, and hosts who want one clean hero before lifestyle angles. Try 1 photo free; credits from $29.99.",
    ],
    highlightItems: [
      "Studio-style white scenes from real uploads",
      "Sharp vehicle edges at thumbnail size",
      "Pairs with enhancement for flat phone shots",
      "Export for classified and marketplace specs",
    ],
    examplesTitle: "White studio heroes from real driveway photos",
    examples: [],
    outcomeBlocks: [
      {
        title: "Classified convention",
        body: "Many buyers expect a clean white studio hero on Craigslist, CarGurus, and Facebook Marketplace.",
      },
      {
        title: "No studio rental",
        body: "Get a white-studio hero from the driveway or lot photo you already have—isolate the car on pure white.",
      },
      {
        title: "Contrast for dark paint",
        body: "White frames help black and dark grey vehicles read in small search thumbnails.",
      },
      {
        title: "Ground shadow included",
        body: "Soft ground shadow keeps the cutout from looking pasted—paint reflections stay believable.",
      },
    ],
    internalLinks: [
      { href: "/tools/background-remover", label: "Background remover", description: "Clean edges before white placement." },
      { href: "/background-library/white-backgrounds", label: "White backgrounds library", description: "Scene guidance for white heroes." },
      { href: "/use-cases/sell-car-online", label: "Sell car online", description: "Private-seller photo workflow." },
      { href: "/pricing", label: "Pricing", description: "Try 1 photo free." },
    ],
    faqItems: mergeToolFaqs("white-background", [
      {
        question: "How do I get a white background on a car photo for selling online?",
        answer:
          "Upload your real exterior photo, apply a white listing background with matched lighting, and export a hero sized for your marketplace.",
      },
      {
        question: "Does a white background work for Turo?",
        answer:
          "Turo galleries often mix lifestyle and exterior shots. White heroes work well for the first image when you want a clean, trustworthy thumbnail.",
      },
      {
        question: "Will edges look cut out or fake?",
        answer:
          "Shoturo relights the vehicle to match the white scene so paint reflections look photographed—not pasted.",
      },
      {
        question: "Can I batch white backgrounds for inventory?",
        answer:
          "Yes. Use batch workflows to apply the same white scene across multiple units.",
      },
    ]),
    examplesKicker: "Examples",
    internalLinksTitle: "Related pages",
  });
}

export function buildVirtualStudioPage(): MarketingSeoPage {
  return richToolBase("virtual-car-photo-studio", {
    kicker: "Tool",
    title: "Virtual car photo studio for consistent listing galleries",
    description:
      "Unify backgrounds and lighting across angles so every shot feels like one deliberate gallery—without a physical studio.",
    metaTitle: "Virtual Studio for Car Photos | Shoturo",
    metaDescription:
      "Virtual car photo studio for Turo and marketplace listings on real uploads. Consistent gallery presentation—try 1 photo free.",
    overviewTitle: "Virtual studio presentation for real listing photos",
    overviewBody: [
      "Dealer studios exist because consistency sells. Private sellers and Turo hosts rarely have a bay—but buyers still judge gallery cohesion.",
      "A virtual car photo studio workflow replaces weak outdoor scenes with matched environments while keeping the actual vehicle in frame.",
      "Shoturo is built for multi-angle galleries: same scene tone on hero, 3/4, and profile shots so the listing reads professional in search.",
      "Try 1 photo free; then plans from $29.99 with credits for fleet and inventory refreshes.",
    ],
    highlightItems: [
      "Scene consistency across exterior angles",
      "Location-style backgrounds without travel",
      "Automotive relighting on every upload",
      "Faster than scheduling a photographer per car",
    ],
    examplesTitle: "Casual capture to consistent listing gallery",
    examples: [],
    outcomeBlocks: [
      {
        title: "One gallery, one look",
        body: "Stop mixing random driveways and parking lots in the same Turo or classified gallery—unify to one listing scene.",
      },
      {
        title: "Location personality",
        body: "Pick urban, coastal, or studio tones that match your market without reshooting on site.",
      },
      {
        title: "Inventory at scale",
        body: "Indie lots and multi-car hosts refresh presentation across units with credits—not a DMS imaging contract.",
      },
      {
        title: "Real car guarantee",
        body: "Virtual studio means virtual scene—not a synthetic vehicle. Buyers see the car they will drive.",
      },
    ],
    internalLinks: [
      { href: "/background-library/studio-backgrounds", label: "Studio backgrounds", description: "Browse studio-style scenes." },
      { href: "/tools/background-remover", label: "Background remover", description: "Start from cluttered originals." },
      { href: "/platforms/turo", label: "Turo listing photos", description: "Host gallery best practices." },
      { href: "/pricing", label: "Pricing", description: "Credit packs for gallery sets." },
    ],
    faqItems: mergeToolFaqs("virtual-car-photo-studio", [
      {
        question: "What is a virtual photo studio for car listings?",
        answer:
          "It is a workflow that places your real vehicle in a consistent studio-style or location scene across gallery angles—without a physical bay or reshoot.",
      },
      {
        question: "Is this the same as AI-generated car photos?",
        answer:
          "No. Shoturo edits the photos you upload. It does not invent a different vehicle.",
      },
      {
        question: "Who uses virtual studio workflows on Turo?",
        answer:
          "Hosts with multiple vehicles and hosts in competitive markets who need gallery consistency to win the thumbnail click.",
      },
      {
        question: "Can I match backgrounds across a full gallery?",
        answer:
          "Yes. Apply the same scene direction to hero, 3/4, and profile uploads; use batch mode for speed.",
      },
    ]),
    examplesKicker: "Examples",
    internalLinksTitle: "Related pages",
  });
}

export function buildBatchModePage(): MarketingSeoPage {
  return richToolBase("batch-mode", {
    kicker: "Tool",
    title: "Batch edit car listing photos faster",
    description:
      "Apply the same background and lighting direction across multiple real uploads in one session—built for fleet and inventory refreshes.",
    metaTitle: "Batch Photo Editor for Car Photos | Shoturo",
    metaDescription:
      "Batch edit car listing photos: backgrounds, light, and export on real uploads. Turo fleets and inventory—try 1 photo free.",
    overviewTitle: "Batch editing for listing galleries—not one-off cutouts",
    overviewBody: [
      "Refreshing one hero is easy. Refreshing twelve exterior angles across five vehicles is where hosts and indie lots lose weekends.",
      "Batch mode applies the same background and lighting direction across multiple real uploads so galleries publish the same day.",
      "Shoturo batch workflows start from phone and lot photos—not studio captures—so you are not blocked waiting on a photographer.",
      "Try 1 photo free; then credit packs from $29.99 scale with how many angles you refresh.",
    ],
    highlightItems: [
      "Multi-photo sessions on real uploads",
      "Consistent scene direction across angles",
      "Faster than per-photo manual editing",
      "Built for Turo fleets and small inventory lots",
    ],
    examplesTitle: "Same scene direction across a full gallery",
    examples: [],
    outcomeBlocks: [
      {
        title: "Fleet weekends back",
        body: "Process a full vehicle set in one sitting with the same listing scene on every angle.",
      },
      {
        title: "Same look, every angle",
        body: "Hero, 3/4, and profile shots share one scene tone—what guests expect from professional hosts.",
      },
      {
        title: "Credits match volume",
        body: "Pay per finished edit, not a dealer merchandising platform you do not need.",
      },
      {
        title: "Consistent scene refresh",
        body: "Apply one background and light direction across multiple uploads so the gallery publishes the same day.",
      },
    ],
    internalLinks: [
      { href: "/batch", label: "Batch hub", description: "All batch listing-photo workflows." },
      { href: "/tools/background-remover", label: "Background remover", description: "Clean scenes before batch export." },
      { href: "/customer-stories/shaddai-car-rental", label: "Shaddai Car Rental story", description: "16-vehicle fleet consistency." },
      { href: "/pricing", label: "Pricing", description: "Credit packs for inventory volume." },
    ],
    faqItems: mergeToolFaqs("batch-mode", [
      {
        question: "Can I batch edit car photos for Turo listings?",
        answer:
          "Yes. Upload multiple angles, apply consistent background and lighting direction, and export listing-ready images in one session.",
      },
      {
        question: "How is batch mode different from the /batch pages?",
        answer:
          "Batch mode is the in-editor multi-photo flow. The /batch section documents specific batch jobs like resize and format conversion workflows.",
      },
      {
        question: "Do I need the same scene for every car in a fleet?",
        answer:
          "Not required—but consistent scene tone across a host fleet helps search results look intentional.",
      },
      {
        question: "How many photos can I process?",
        answer:
          "Use credits per finished edit. Plans from $29.99 include photo credits sized for gallery refreshes.",
      },
    ]),
    examplesKicker: "Examples",
    internalLinksTitle: "Related pages",
  });
}
