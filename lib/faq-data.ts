export type FaqItem = {
  question: string;
  answer: string;
};

export const LANDING_FAQ_ITEMS: FaqItem[] = [
  {
    question: "How does Shoturo work?",
    answer:
      "Shoturo is an AI photo editor for product and listing photos. Upload a real photo, improve the background, adjust the lighting, and export a cleaner image that is ready for a storefront, marketplace, or listing page.",
  },
  {
    question: "What kind of photos is Shoturo best for?",
    answer:
      "Shoturo is best for product and listing photos where the goal is a cleaner, more professional image. It is especially relevant for ecommerce products, marketplace listings, and car listings.",
  },
  {
    question: "Is Shoturo a background remover?",
    answer:
      "Yes. Background cleanup and replacement are core parts of the workflow. Shoturo is not just for removing the background, though. It also helps improve lighting so the result looks ready to publish.",
  },
  {
    question: "Do I need a photographer or studio setup?",
    answer:
      "No. Shoturo is designed for situations where you already have a usable photo and want to improve the presentation without scheduling another shoot or learning a complex editor.",
  },
  {
    question: "Can I use photos taken with my phone?",
    answer:
      "Yes. Clear phone photos work well. The best inputs are images where the subject is visible and the photo is not too blurry or heavily cropped.",
  },
  {
    question: "Is Shoturo a generic design editor?",
    answer:
      "No. Shoturo is not positioned as a Photoshop replacement. It is focused on practical listing-photo improvements: background cleanup, background replacement, lighting improvement, and cleaner presentation.",
  },
  {
    question: "Can I use Shoturo for cars?",
    answer:
      "Yes. Cars remain one of Shoturo's strongest use cases, especially for Turo, resale, and dealership-style listing photos. The pivot broadens the brand without removing that strength.",
  },
  {
    question: "How long does each photo take?",
    answer:
      "Usually around a minute or less per photo, depending on the image and workflow. The goal is to get from ordinary upload to cleaner listing image quickly.",
  },
  {
    question: "How many photos can I process?",
    answer:
      "Each package includes a set number of photos. One photo = one finished edit. You can add more anytime, and your remaining photos do not expire.",
  },
  {
    question: "Can I try different backgrounds for the same photo?",
    answer:
      "Yes. Each retry with a new background or lighting uses one photo. You can experiment until the image fits the listing or storefront better.",
  },
  {
    question: "Why does Shoturo focus on listing photos?",
    answer:
      "Because cleaner listing photos are one of the fastest ways to improve trust and conversion. The product is built around that practical outcome, not around broad creative editing.",
  },
  {
    question: "Can I use Shoturo for online selling?",
    answer:
      "Yes. Shoturo is a strong fit for ecommerce product photos, marketplace listings, and car-selling workflows where the image needs to look cleaner and more professional before it is published.",
  },
  {
    question: "Will the site still support Turo and car-listing content?",
    answer:
      "Yes. Turo and car listings stay as one strong vertical inside the new information architecture, with dedicated use-case and platform pages.",
  },
  {
    question: "Is there a free tier?",
    answer:
      "The marketing CTA now says Start for free in anticipation of a freemium path, but the current product is still sold through photo packages and credits.",
  },
  {
    question: "What if I'm not happy with the result?",
    answer:
      "You can retry different backgrounds and lighting for the same photo. If you have issues, reach out to our support and we'll help you get the best results.",
  },
];

export const PRODUCT_FAQ_ITEMS: FaqItem[] = [
  {
    question: "Does Shoturo remove and replace backgrounds automatically?",
    answer:
      "Yes. Shoturo handles background cleanup and replacement in the same flow, so you can move from an ordinary upload to a cleaner listing image without manual masking.",
  },
  {
    question: "What is Shoturo best at?",
    answer:
      "Shoturo is strongest when you need a practical AI workflow for product and listing photos: clean background, better scene, better lighting, and a result that is ready to publish faster.",
  },
  {
    question: "Do I need a photographer or equipment?",
    answer:
      "No. The product is designed for people who already have a usable photo and want to improve it without a studio, photographer, or heavier editing stack.",
  },
  {
    question: "Can I keep the same subject while changing the scene?",
    answer:
      "Yes. That is the core idea behind the product: keep the real subject, then improve the background and lighting so the final image looks more professional.",
  },
  {
    question: "Does Shoturo generate brand-new images from prompts?",
    answer:
      "No. Shoturo is positioned as an editor for real uploaded photos, not as a broad prompt-first image generator.",
  },
  {
    question: "What's the export format?",
    answer:
      "Export is designed to be ready for listings, product pages, inventory uploads, and other web publishing use cases. The goal is a polished image with minimal extra work.",
  },
];

export const PRICING_FAQ_ITEMS: FaqItem[] = [
  {
    question: "How do packages work?",
    answer:
      "One paid photo = one finished edit. When you buy a package, it adds a set number of photos to your account. Use them whenever you need. Each new edit or retry uses one photo.",
  },
  {
    question: "Is Shoturo free?",
    answer:
      "Shoturo currently uses paid packages of credits. One finished photo uses one credit. The site messaging anticipates a freemium path, but the live billing model today is still package-based.",
  },
  {
    question: "Why use Shoturo instead of a generic photo editor?",
    answer:
      "Shoturo is faster when the job is simple and commercial: improve a real product or listing photo so it looks cleaner and more professional. A generic editor gives you more freedom, but usually more work too.",
  },
  {
    question: "Do my photos expire?",
    answer:
      "No. Your remaining photos stay on your account until you use them.",
  },
  {
    question: "Can I buy more photos later?",
    answer:
      "Yes. If you run out, just add more photos. You keep access to your account, history, and previous edits even at 0.",
  },
  {
    question: "Is this a subscription?",
    answer:
      "No. No monthly fee, no auto-renewal, and no subscription pressure.",
  },
  {
    question: "What payment methods do you accept?",
    answer:
      "We use Stripe for secure checkout. All major credit and debit cards (Visa, Mastercard, Amex) are accepted.",
  },
  {
    question: "Which package is best for a small project?",
    answer:
      "The smallest package is usually enough for a single listing or a small batch of experiments. If you expect retries, alternate looks, or multiple items, the next tier is safer.",
  },
  {
    question: "Can I use credits across different kinds of listings?",
    answer:
      "Yes. Credits live on your account and can be used across the workflows you run inside the product.",
  },
  {
    question: "Is there a refund policy?",
    answer:
      "We focus on making sure you get great results. If you have technical issues or aren't satisfied, reach out to support—we'll work with you to fix it.",
  },
  {
    question: "Why can Shoturo be cheaper than a reshoot?",
    answer:
      "Because you start from a photo you already have. That removes a lot of the cost and delay that comes with arranging another shoot just to improve the presentation.",
  },
  {
    question: "Can I use my credits across multiple items or listings?",
    answer:
      "Yes. Your remaining photos live on your account, so you can spread them across multiple listings or projects over time.",
  },
];

export const TESTIMONIALS_FAQ_ITEMS: FaqItem[] = [
  {
    question: "Are these real customers?",
    answer:
      "Yes. The current testimonial proof is strongest in the Turo vertical, and each quote links back to a real public host profile.",
  },
  {
    question: "Why are so many testimonials from Turo hosts?",
    answer:
      "Because cars and Turo listings are the strongest validated use case Shoturo has today. The pivot broadens the brand, but keeps that proof instead of throwing it away.",
  },
  {
    question: "What do customers say about the results?",
    answer:
      "They consistently talk about speed, convenience, and getting a cleaner, more professional listing image without booking another shoot.",
  },
  {
    question: "Can I see before and after examples?",
    answer:
      "Yes. Visit our Product page for galleries and location examples. You can slide between original and improved to see the transformation.",
  },
  {
    question: "Does the testimonial page still matter after the pivot?",
    answer:
      "Yes. It anchors the brand in real-world proof while the rest of the site expands into broader product and listing photo positioning.",
  },
];

function mergeFaqItemsUnique(...groups: FaqItem[][]): FaqItem[] {
  const seen = new Set<string>();
  const out: FaqItem[] = [];
  for (const group of groups) {
    for (const item of group) {
      if (seen.has(item.question)) continue;
      seen.add(item.question);
      out.push(item);
    }
  }
  return out;
}

/** All site FAQs in one list for `/faq` and FAQPage structured data (deduped by question). */
export const FAQ_PAGE_ITEMS: FaqItem[] = mergeFaqItemsUnique(
  LANDING_FAQ_ITEMS,
  PRODUCT_FAQ_ITEMS,
  PRICING_FAQ_ITEMS,
  TESTIMONIALS_FAQ_ITEMS,
);
