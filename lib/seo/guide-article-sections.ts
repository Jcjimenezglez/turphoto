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
        "Try one photo free, then pay per finished edit when you refresh a full gallery.",
      ],
    },
  ],
  "turo-photos": [
    {
      type: "prose",
      id: "turo-capture-first",
      title: "Capture first, presentation second",
      paragraphs: [
        "Follow Turo's official angle list and leave crop buffer on the hero before spending credits on edits.",
        "Editing helps when the car is sharp but the driveway, fence, or flat light costs the click.",
        "Shoturo is one tool in the stack — pricing, availability, and reviews still drive bookings.",
      ],
    },
  ],
};

export function getGuideArticleSections(slug: string): ArticleSection[] {
  return GUIDE_ARTICLE_SECTIONS[slug] ?? [];
}
