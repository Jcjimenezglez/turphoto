/**
 * FAQ items derived from tool long-tail keywords in keyword-map.
 * Merged into tool page faqItems so variants appear in visible on-page copy.
 */
export type ToolFaqItem = { question: string; answer: string };

export const TOOL_KEYWORD_FAQS: Record<string, ToolFaqItem[]> = {
  "background-remover": [
    {
      question: "What is the best car background remover for listing photos?",
      answer:
        "The best car background remover keeps your real vehicle intact while isolating it on a clean white studio background. Shoturo is built for Turo and marketplace listing photos—not generic product cutouts.",
    },
    {
      question: "How do I remove a car background for instant listing export?",
      answer:
        "Upload your real exterior photo, remove the driveway or lot clutter, and export a white-studio cutout with a soft ground shadow—often the same day you shot the car.",
    },
    {
      question: "Does Shoturo work for automotive background removal?",
      answer:
        "Yes. Shoturo removes weak lot and street backgrounds on real car uploads while keeping paint, glass, and wheels believable for classified and Turo heroes.",
    },
  ],
  "white-background": [
    {
      question: "How do I get a white background car photo for selling online?",
      answer:
        "Upload your real exterior photo and place the vehicle on a clean white studio background with matched lighting—no physical studio rental required.",
    },
    {
      question: "Is a white background car photo good for classified listings?",
      answer:
        "Yes. Many buyers expect a clean white hero on Craigslist, CarGurus, and Facebook Marketplace. White backgrounds help dark paint read at thumbnail size.",
    },
  ],
  "transparent-background": [
    {
      question: "When do I need a transparent background car photo?",
      answer:
        "Use a PNG cutout for ads, composites, and design layouts. For Turo and Marketplace heroes, a full listing scene usually converts better—but cutouts power your marketing stack.",
    },
    {
      question: "Can I export a car PNG cutout from a listing photo?",
      answer:
        "Yes. Isolate the vehicle on white, then export a transparent PNG for overlays, dealer ads, or multi-channel creative.",
    },
  ],
  "black-background": [
    {
      question: "When should I use a black background car photo?",
      answer:
        "Black studio backgrounds work well for light paint, sports cars, and premium private-sale heroes where high contrast helps the silhouette win the thumbnail click.",
    },
    {
      question: "Can I get a black background car photo without a studio?",
      answer:
        "Yes. Upload the driveway or lot photo you already have and place the car on a pure black studio background with soft rim light and ground shadow.",
    },
  ],
  "change-background-color": [
    {
      question: "How do I use a car photo background changer for listings?",
      answer:
        "Upload your real vehicle photo, swap the weak driveway or lot for a deliberate listing scene, relight the car, and export a gallery-ready image without reshooting.",
    },
    {
      question: "Is changing car background color the same as background removal?",
      answer:
        "Removal isolates the subject. Changing background color or scene replaces the environment—what most hosts need when the car is fine but the driveway tone fights the gallery.",
    },
  ],
  "add-background": [
    {
      question: "How do I add a background to a car photo?",
      answer:
        "Upload your real vehicle photo and place it in a listing-ready scene with matched light—not just a cutout on white. Shoturo adds the environment on the photo you already have.",
    },
    {
      question: "What is the difference between adding and removing a car background?",
      answer:
        "Removal isolates the car. Adding a background places it in a full listing scene with believable lighting—what most sellers need for marketplace trust.",
    },
  ],
  "customize-background": [
    {
      question: "Can I customize car photo backgrounds for a mixed fleet?",
      answer:
        "Yes. Pick a scene tone that fits your brand, then apply it across SUVs, sedans, and trucks on real uploads so search results look intentional.",
    },
    {
      question: "How do I match listing backgrounds to my brand?",
      answer:
        "Choose urban, coastal, or studio tones that match your host or lot identity, then customize backgrounds across hero and 3/4 angles in one session.",
    },
  ],
  "virtual-car-photo-studio": [
    {
      question: "What is a virtual car photo studio?",
      answer:
        "It is a workflow that places your real vehicle in a consistent studio-style or location scene across gallery angles—without a physical bay or reshoot.",
    },
    {
      question: "Who uses a virtual car photo studio for Turo listings?",
      answer:
        "Hosts with multiple vehicles and hosts in competitive markets who need gallery consistency to win the thumbnail click.",
    },
  ],
  "instant-shadows": [
    {
      question: "Why do car listing photos need shadows after background replacement?",
      answer:
        "Matched ground shadows make composite photos look photographed—not pasted—which improves buyer trust on heroes and 3/4 shots.",
    },
    {
      question: "Can Shoturo add a ground shadow to a car cutout?",
      answer:
        "Yes. Instant shadows anchor the vehicle in the new listing scene with believable tire contact so the car does not look like it is floating.",
    },
  ],
  "photo-enhancer": [
    {
      question: "What is the best car image enhancer for listing thumbnails?",
      answer:
        "The best car image enhancer keeps the same background and location while lifting flat light and clarity on the real vehicle—so paint and trim read at phone thumbnail size.",
    },
    {
      question: "Can I enhance car listing photos without changing the background?",
      answer:
        "Yes. Photo enhancer improves exposure and clarity on the photo you already have. Pair with background replacement when clutter is the bigger problem.",
    },
  ],
  "image-brightener": [
    {
      question: "How do I brighten a dark car photo for a listing?",
      answer:
        "Upload the dark original, lift exposure while watching hood highlights, and preview at phone thumbnail size before export for Turo or Marketplace.",
    },
    {
      question: "Will brightening blow out highlights on the hood?",
      answer:
        "Shoturo lifts underexposed shadows on paint and trim while keeping the same location—review at thumbnail size before you publish.",
    },
  ],
  "car-photo-beautifier": [
    {
      question: "What does car photo beautify mean for listings?",
      answer:
        "It means improving overall presentation—background, lighting, and clarity—while keeping the real vehicle buyers will receive.",
    },
    {
      question: "Is beautify different from background removal alone?",
      answer:
        "Yes. Beautify combines scene cleanup, light balance, and clarity in one pass when you need a faster single-step refresh on a real upload.",
    },
  ],
  "edit-with-ai": [
    {
      question: "Is Shoturo an AI car photo editor for listings?",
      answer:
        "Yes. Shoturo uses AI to improve background and lighting on photos you upload—built for Turo, marketplaces, and private sales, not synthetic vehicle generation.",
    },
    {
      question: "Can I edit car listing photos with AI in one workflow?",
      answer:
        "Yes. Fix weak scenes and flat lighting on the same real upload without a manual cutout and enhancement stack.",
    },
  ],
  "batch-mode": [
    {
      question: "Can I batch edit car photos for Turo listings?",
      answer:
        "Yes. Upload multiple angles, apply consistent background and lighting direction, and export listing-ready images in one session.",
    },
    {
      question: "How is batch mode different from editing one photo at a time?",
      answer:
        "Batch mode applies the same scene direction across heroes, 3/4 shots, and profile angles so a full gallery publishes the same day.",
    },
  ],
  "blur-background": [
    {
      question: "Should I blur or replace a cluttered car photo background?",
      answer:
        "Blur when the scene is almost fine. Replace when signs, other cars, or lot clutter steal attention from your hero.",
    },
    {
      question: "How do I blur a car photo background for listings?",
      answer:
        "Keep the car sharp while softening distracting driveways, bushes, or waterfront clutter behind it—natural depth-of-field for marketplace thumbnails.",
    },
  ],
  "image-resizer": [
    {
      question: "What size should car listing photos be for Turo?",
      answer:
        "See the Turo photo size guide in our blog for crop-safe zones; resize exports after your scene and light edits are final.",
    },
    {
      question: "Can I resize car photos for Facebook Marketplace and classifieds?",
      answer:
        "Yes. Resize after background and lighting fixes so you export one master edit to multiple platform aspect ratios.",
    },
  ],
  "bulk-resize-images": [
    {
      question: "Can I bulk resize a full Turo gallery?",
      answer:
        "Yes. Process multiple angles to consistent dimensions after background and lighting edits—see /batch for related batch workflows.",
    },
    {
      question: "Should I resize before or after editing car listing photos?",
      answer:
        "Edit presentation first—background, light, clarity—then bulk resize every angle to the same output spec for upload.",
    },
  ],
};

export function getToolKeywordFaqs(slug: string): ToolFaqItem[] {
  return TOOL_KEYWORD_FAQS[slug] ?? [];
}
