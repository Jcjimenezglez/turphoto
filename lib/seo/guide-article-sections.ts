import type { ArticleSection } from "@/lib/seo/article-sections";

const GUIDE_ARTICLE_SECTIONS: Record<string, ArticleSection[]> = {
  "car-photography": [
    {
      type: "prose",
      id: "listing-vs-art",
      title: "Listing photography is not enthusiast photography",
      paragraphs: [
        "Car photography searches mix art and commerce. For listings, the job is trust at thumbnail size — buyers need to believe the photo shows the car they will receive.",
        "Shoot in even light when you can, leave crop buffer around the vehicle, and capture a hero plus 3/4 angles before editing.",
        "When capture is usable but the scene is weak, change the background and fix light on the upload instead of rescheduling the shoot.",
      ],
    },
  ],
  "how-to-take-car-photos-for-sale": [
    {
      type: "prose",
      id: "sale-checklist",
      title: "Minimum photo set for private sales",
      paragraphs: [
        "Start with a clean hero — front 3/4 or straight-on exterior. Add four corners, interior, dash, trunk, wheels, and any flaws buyers will ask about.",
        "Wash the car and shoot in open shade or golden hour. Phone photos are enough when focus and exposure are even.",
        "If the driveway hurts the hero, use a car background changer on the upload before you post to Facebook Marketplace, Craigslist, or classifieds.",
      ],
    },
  ],
  "car-photography-tips": [
    {
      type: "prose",
      id: "tips-that-matter",
      title: "Tips that change clicks",
      paragraphs: [
        "Level the horizon and step back so platforms do not crop the roofline. Skip busy reflections when you can.",
        "Consistency across a gallery signals care — mixed driveways make a lot look accidental.",
        "Test the hero at phone thumbnail size before you spend credits on the full gallery.",
      ],
    },
  ],
  "edit-car-photos-without-photoshop": [
    {
      type: "prose",
      id: "no-photoshop",
      title: "When you do not need layers",
      paragraphs: [
        "Most listing edits are scene and light — not pixel-level retouching. Shoturo handles background replacement and lighting on real uploads without masking.",
        "Keep Photoshop for brand compositing or damage retouching. Use listing-focused tools when you need publishable stills today.",
        "Start with the $29.99 pack, then use credits per finished edit when you refresh a full gallery.",
      ],
    },
  ],
  "turo-photos": [
    {
      type: "prose",
      id: "how-to-use",
      title: "How to use this Turo listing photos guide",
      paragraphs: [
        "Read Turo's listing photos Help Center article first, then use this page as a host checklist. The rules below come from that article and from Shoturo's Turo platform page — not from invented extras.",
        "Work in this order: upload workflow, crop buffer, the angles Turo lists, prohibited photo types, then the reshoot-versus-edit call. Confirm help.turo.com before you publish. Turo can change crop behavior, prohibited types, and photography-program availability.",
        "This is not a promise that an edited photo is allowed on Turo. Turo's public guide says listings may be restricted for AI-generated and AI-altered images.",
      ],
    },
    {
      type: "callout",
      variant: "warning",
      title: "Turo prohibits AI-generated and AI-altered listing images",
      body: "Turo's listing photos guide says a listing may be restricted for AI-generated images, AI-altered images, stock photography, text overlays, competing-platform markings, towing imagery, and other prohibited content. Shoturo does not override that rule. If you still want presentation cleanup, follow Turo's current rules and only upload photos that accurately show your actual vehicle.",
    },
    {
      type: "stats",
      title: "What Turo's listing photos guide actually says",
      description: "Pulled from Turo's public Help Center article hosts use when they add or replace listing photos.",
      items: [
        {
          label: "Listing minimum",
          value: "1 photo",
          detail: "A listing must have at least one photo. To replace a single photo, upload a second image first, then delete the original.",
        },
        {
          label: "Suggested coverage",
          value: "10+ photos",
          detail: "Walk around the vehicle and capture interior and exterior angles. Photograph extras you offer in separate frames.",
        },
        {
          label: "Upload crop",
          value: "~20%",
          detail: "Turo crops listing uploads by about 20%. Take five steps back so the subject stays fully visible.",
        },
        {
          label: "Not allowed",
          value: "Stock & AI-altered",
          detail: "Stock photography is against Turo's terms. AI-generated and AI-altered images can restrict the listing.",
        },
      ],
    },
    {
      type: "steps",
      title: "When to reshoot, edit, or leave the photo",
      description: "Use this before you spend time or credits on a gallery refresh.",
      items: [
        {
          title: "Reshoot",
          body: "The photo is blurry, too dark to read, cropped so tight that Turo's ~20% cut will clip the car, missing an angle Turo lists, or the vehicle has changed (wrap, wheels, damage, repair).",
        },
        {
          title: "Leave it",
          body: "The gallery already covers Turo's suggested set, the hero survives a phone-thumbnail crop test, light is consistent, and the car looks like the car guests will get. A complete honest gallery does not need a tool.",
        },
        {
          title: "Presentation cleanup — only as a separate choice",
          body: "The original is sharp and complete, but a driveway, fence, or flat light is the first thing guests see. This is optional. Turo may restrict AI-altered listing images, so review current rules before you upload an edited file to Turo.",
        },
      ],
    },
    {
      type: "checklist",
      title: "Turo gallery checklist before you publish",
      description: "The same coverage Shoturo's Turo platform page uses. Check this before you decide to edit a whole set.",
      items: [
        "Front, front-quarter, side, rear, and rear-quarter exterior coverage",
        "Interior proof: dashboard, front seats, back seats, trunk, and key features",
        "A hero with the whole car visible after Turo's ~20% crop",
        "Consistent lighting across the gallery so the listing feels intentional",
        "No stock images, fake cars, text overlays, or misleading edits",
        "Separate factual trip and damage photos from marketing listing photos",
        "Extras you sell (seats, racks, gear) photographed in their own frames",
      ],
    },
    {
      type: "comparison",
      title: "Mistakes that weaken Turo listing photos",
      description: "These show up at thumbnail size before anyone reads your daily price.",
      goodTitle: "Fix these first",
      badTitle: "Do not do this",
      good: [
        "Step back so the full car stays in the ~20% crop safe zone",
        "Cover the interior and exterior angles Turo lists, not only a hero",
        "Shoot in the morning or evening when Turo says light is softer",
        "Keep trip, condition, and damage photos factual and separate",
      ],
      bad: [
        "Stand so close that bumpers or wheels sit on the frame edge",
        "Upload stock, dealer studio shots, or a photo of a different car",
        "Assume an AI edit is allowed on Turo because the car is still yours",
        "Polish one hero and leave a mismatched, dark gallery behind it",
      ],
    },
    {
      type: "prose",
      id: "shoturo-fit",
      title: "Where Shoturo fits — and where it does not",
      paragraphs: [
        "Shoturo is built for real car photos: cleaner backgrounds and light on the vehicle you already shot. Capture Turo's suggested angles first. Do not start in an editor hoping software will invent missing bumpers or skipped interior shots.",
        "If you still want presentation cleanup for a Turo listing, that upload has to follow Turo's current rules. Turo's public guide prohibits AI-generated and AI-altered listing images. Shoturo does not change that. We do not claim Shoturo-edited photos are allowed on Turo.",
        "The same photos of this car can also go to Facebook Marketplace or a private sale. Those channels are not Turo. Shoturo credit packs start at $29.99 — there is no free trial.",
      ],
    },
  ],
};

export function getGuideArticleSections(slug: string): ArticleSection[] {
  return GUIDE_ARTICLE_SECTIONS[slug] ?? [];
}
