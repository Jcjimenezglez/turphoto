export type SeoFaqItem = {
  question: string;
  answer: string;
};

export type SeoLink = {
  href: string;
  label: string;
  description?: string;
  external?: boolean;
};

export type SeoExample = {
  title: string;
  description: string;
  href?: string;
  beforeImage?: string;
  afterImage?: string;
  alt?: string;
};

export type MarketingStep = {
  title: string;
  description: string;
  image: string;
  imageMobile: string;
  alt: string;
};

export type MarketingSeoPage = {
  slug: string;
  path: string;
  kicker: string;
  title: string;
  description: string;
  metaTitle: string;
  metaDescription: string;
  overviewTitle: string;
  overviewBody: string[];
  highlightItems: string[];
  examplesKicker?: string;
  examplesTitle: string;
  examples: SeoExample[];
  internalLinksTitle?: string;
  internalLinks: SeoLink[];
  resourceLinksTitle?: string;
  resourceLinks?: SeoLink[];
  faqItems: SeoFaqItem[];
  structuredData?: Record<string, unknown>[];
};

const DEFAULT_STEPS: MarketingStep[] = [
  {
    title: "Upload",
    description: "Upload a product or listing photo from your phone or camera.",
    image: "/what-you-get/upload.webp",
    imageMobile: "/what-you-get/upload-mobile.webp",
    alt: "Upload a product or listing photo to Shoturo",
  },
  {
    title: "Change background",
    description: "Replace the background, clean it up, or keep the same scene if it already works.",
    image: "/what-you-get/pick-location.webp",
    imageMobile: "/what-you-get/pick-location-mobile.webp",
    alt: "Choose a background for a listing photo",
  },
  {
    title: "Improve lighting",
    description: "Adjust lighting so the subject looks brighter, cleaner, and more professional.",
    image: "/what-you-get/pick-lighting.webp",
    imageMobile: "/what-you-get/pick-lighting-mobile.webp",
    alt: "Adjust lighting for a product or listing photo",
  },
  {
    title: "Download",
    description: "Export a polished image that is ready for your listing, storefront, or marketplace post.",
    image: "/what-you-get/improved.webp",
    imageMobile: "/what-you-get/improved-mobile.webp",
    alt: "Download an improved listing photo",
  },
];

function breadcrumbSchema(title: string, path: string) {
  return {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: `Shoturo ${title}`,
    applicationCategory: "PhotoEditingApplication",
    operatingSystem: "Web",
    url: `https://shoturo.com${path}`,
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
      availability: "https://schema.org/InStock",
    },
  };
}

const TOOL_PAGES: MarketingSeoPage[] = [
  {
    slug: "background-remover",
    path: "/tools/background-remover",
    kicker: "AI photo editing tool",
    title: "AI Background Remover for product and listing photos",
    description:
      "Remove distracting backgrounds from listing photos, then replace them with a cleaner scene or leave the subject isolated for a more professional look.",
    metaTitle: "AI Background Remover | Shoturo",
    metaDescription:
      "Remove backgrounds from product and listing photos in seconds. Clean up images, replace the scene, and export polished results with Shoturo.",
    overviewTitle: "Why a background remover matters for listings",
    overviewBody: [
      "Most listing photos fail before anyone reads the price. A busy driveway, uneven wall, cluttered room, or low-quality scene makes the item look less trustworthy even when the product itself is good. A fast background remover fixes that first impression.",
      "Shoturo is designed for real listing workflows: upload your image, isolate the subject, swap the scene if needed, and improve the lighting in the same flow. That makes it useful for marketplace sellers, ecommerce teams, and car listings that need a cleaner presentation without a full reshoot.",
      "This page targets people looking for a background remover, but the real advantage is not just cutting out a subject. It is getting a result that looks ready to publish, not half-edited.",
    ],
    highlightItems: [
      "Best fit for product and listing photos",
      "Background cleanup and replacement in one flow",
      "Works well when you need a faster alternative to a reshoot",
      "Useful for marketplaces, storefronts, and car listings",
    ],
    examplesKicker: "Use cases",
    examplesTitle: "Where background removal helps the most",
    examples: [
      {
        title: "Marketplace photos",
        description: "Clean up a distracting room, driveway, or parking-lot background before posting on a resale platform.",
        beforeImage: "/demo/before.webp",
        afterImage: "/demo/after.webp",
        alt: "Before and after example for Shoturo background removal",
      },
      {
        title: "White-background listings",
        description: "Start with a real photo, remove the original scene, and move toward a cleaner ecommerce-ready look.",
        afterImage: "/what-you-get/improved.webp",
        alt: "Clean listing image created with Shoturo",
      },
      {
        title: "Car listing upgrades",
        description: "Turn a driveway or lot shot into a cleaner listing image without changing the vehicle itself.",
        beforeImage: "/locations/miami-beach-original.webp",
        afterImage: "/locations/miami-beach-improved.webp",
        alt: "Car listing photo with improved background",
      },
    ],
    internalLinksTitle: "Related pages",
    internalLinks: [
      {
        href: "/tools/background-changer",
        label: "AI Background Changer",
        description: "Go from removing the scene to replacing it with a better one.",
      },
      {
        href: "/platforms/amazon",
        label: "Amazon listing photos",
        description: "See how clean backgrounds support marketplace compliance and trust.",
      },
      {
        href: "/use-cases/marketplace-listings",
        label: "Marketplace listing photos",
        description: "Use Shoturo for faster, cleaner listing images across resale platforms.",
      },
    ],
    faqItems: [
      {
        question: "Is Shoturo only a background remover?",
        answer:
          "No. Background removal is one of the main jobs, but Shoturo also lets you replace the scene and improve the lighting so the result looks ready to publish.",
      },
      {
        question: "Does Shoturo work for products and listings?",
        answer:
          "Yes. Shoturo is best suited to product and listing photos where the goal is to present a real subject more cleanly, not to create a heavily stylized design.",
      },
      {
        question: "Can I remove a background and keep the same subject?",
        answer:
          "Yes. The workflow is built around keeping the original subject while improving the surroundings and overall presentation.",
      },
      {
        question: "Is this useful for car listings too?",
        answer:
          "Yes. Cars remain one of Shoturo's strongest use cases, especially when you want to replace a distracting driveway or parking-lot background with something more polished.",
      },
    ],
    structuredData: [breadcrumbSchema("AI Background Remover", "/tools/background-remover")],
  },
  {
    slug: "background-changer",
    path: "/tools/background-changer",
    kicker: "AI photo editing tool",
    title: "AI Background Changer for cleaner listing photos",
    description:
      "Replace a weak background with a cleaner, more on-brand, or more professional setting without rebuilding the whole image from scratch.",
    metaTitle: "AI Background Changer | Shoturo",
    metaDescription:
      "Change the background of any product or listing photo with AI. Create cleaner, more professional images for marketplaces and storefronts.",
    overviewTitle: "Why changing the background often beats a full reshoot",
    overviewBody: [
      "A background changer is valuable when the subject photo is already usable but the environment is not. That is common in online selling: the item is fine, but the room, lot, driveway, or surrounding objects make it look less premium than it really is.",
      "Shoturo turns that into a quick editing workflow. Instead of manually masking the subject in a design tool, you upload the photo, choose the new direction for the scene, and improve the lighting so the final image feels consistent.",
      "This is especially useful for sellers who want to keep their real product or vehicle photo while making the listing look more intentional and more competitive.",
    ],
    highlightItems: [
      "Keep the original subject photo and improve the scene around it",
      "Useful for sellers who want cleaner, more intentional listing images",
      "Pairs background changes with lighting improvements",
      "Works well for marketplaces, ecommerce, and car listings",
    ],
    examplesKicker: "Examples",
    examplesTitle: "What a better background can do",
    examples: [
      {
        title: "From casual to listing-ready",
        description: "Swap a distracting original scene for one that makes the subject look more premium and easier to trust.",
        beforeImage: "/demo/before.webp",
        afterImage: "/demo/after.webp",
        alt: "Before and after listing photo with changed background",
      },
      {
        title: "Scene consistency",
        description: "Use a cleaner environment so your image looks more deliberate across a storefront or marketplace profile.",
        afterImage: "/what-you-get/pick-location.webp",
        alt: "Shoturo background selection interface",
      },
      {
        title: "Automotive listings",
        description: "Cars are a strong fit when the original lot or driveway hurts the perceived quality of the listing.",
        beforeImage: "/locations/rickenbacker-original.webp",
        afterImage: "/locations/rickenbacker-improved.webp",
        alt: "Car listing photo with changed background in Shoturo",
      },
    ],
    internalLinksTitle: "Related pages",
    internalLinks: [
      {
        href: "/tools/background-remover",
        label: "AI Background Remover",
        description: "Start with isolation, then move into scene replacement.",
      },
      {
        href: "/platforms/shopify",
        label: "Shopify product photos",
        description: "Use cleaner product scenes to support storefront conversion.",
      },
      {
        href: "/use-cases/ecommerce-product-photos",
        label: "E-commerce product photos",
        description: "See how better scenes support product pages and catalogs.",
      },
    ],
    faqItems: [
      {
        question: "What is the difference between background removal and background changing?",
        answer:
          "Background removal isolates the subject. Background changing goes one step further by replacing the original scene with a cleaner or more useful one.",
      },
      {
        question: "Can I use Shoturo to make listing photos look more professional?",
        answer:
          "Yes. That is one of the main reasons to use it: keep the real subject, improve the scene, adjust the lighting, and export a listing-ready image.",
      },
      {
        question: "Does this work for marketplaces and ecommerce?",
        answer:
          "Yes. The workflow is especially relevant when you sell online and need faster, more polished imagery without a studio shoot.",
      },
      {
        question: "Can I still use Shoturo for cars and Turo listings?",
        answer:
          "Yes. Cars remain a strong vertical for Shoturo, but the same background-changing workflow also fits broader listing-photo use cases.",
      },
    ],
    structuredData: [breadcrumbSchema("AI Background Changer", "/tools/background-changer")],
  },
  {
    slug: "photo-enhancer",
    path: "/tools/photo-enhancer",
    kicker: "AI photo editing tool",
    title: "AI Photo Enhancer for product and listing images",
    description:
      "Improve lighting and overall presentation so your listing photos feel cleaner, brighter, and more trustworthy without a manual editing workflow.",
    metaTitle: "AI Photo Enhancer | Shoturo",
    metaDescription:
      "Enhance product and listing photos with better lighting and cleaner presentation. Use Shoturo to upgrade images before you publish.",
    overviewTitle: "Why lighting fixes matter as much as background changes",
    overviewBody: [
      "Many listing images do not fail because the product is bad. They fail because the lighting makes the image feel dull, uneven, or low quality. A photo enhancer helps you recover those images without throwing them away.",
      "Shoturo focuses on practical listing improvements: cleaner light, better subject presentation, and a finished image that feels more ready for publishing. It works especially well when you already have a usable photo but want it to look more professional before you post it.",
      "For sellers, hosts, and ecommerce operators, that means less reshooting and faster movement from phone photo to publishable asset.",
    ],
    highlightItems: [
      "Lighting enhancement built into the same editing flow",
      "Best suited to practical selling and listing use cases",
      "Useful when the original photo is usable but underwhelming",
      "Can be paired with background cleanup for stronger results",
    ],
    examplesKicker: "Examples",
    examplesTitle: "How enhancement improves listing quality",
    examples: [
      {
        title: "Brighter first impression",
        description: "Improve the overall lighting so the subject feels clearer, more premium, and easier to trust.",
        beforeImage: "/demo/before.webp",
        afterImage: "/demo/after.webp",
        alt: "Listing photo improved with Shoturo lighting enhancement",
      },
      {
        title: "Product-photo workflow",
        description: "Enhance the image after adjusting the scene so the result looks coherent rather than half-finished.",
        afterImage: "/what-you-get/pick-lighting.webp",
        alt: "Shoturo lighting selection step",
      },
      {
        title: "Car listing polish",
        description: "Enhance a real vehicle photo so it looks more like a professional listing image without changing the subject itself.",
        beforeImage: "/locations/old-cutler-original.webp",
        afterImage: "/locations/old-cutler-improved.webp",
        alt: "Car photo enhanced with improved lighting",
      },
    ],
    internalLinksTitle: "Related pages",
    internalLinks: [
      {
        href: "/tools/background-remover",
        label: "AI Background Remover",
        description: "Combine lighting upgrades with cleaner backgrounds.",
      },
      {
        href: "/platforms/facebook-marketplace",
        label: "Facebook Marketplace photos",
        description: "Use better lighting to make casual listing photos look stronger.",
      },
      {
        href: "/use-cases/sell-car-online",
        label: "Sell a car online",
        description: "See how Shoturo keeps its strongest automotive use case while broadening the brand.",
      },
    ],
    faqItems: [
      {
        question: "What does Shoturo enhance in a photo?",
        answer:
          "Shoturo is focused on practical improvements for listing photos, especially lighting and overall presentation, often alongside background cleanup or replacement.",
      },
      {
        question: "Is Shoturo meant for heavily stylized editing?",
        answer:
          "No. The product is best positioned for product and listing photos where the goal is a cleaner, more professional result rather than a complex creative composition.",
      },
      {
        question: "Can I use the enhancer without changing the background?",
        answer:
          "Yes. If the scene already works, you can keep the same background and still improve the lighting and presentation.",
      },
      {
        question: "Does the photo enhancer work for cars too?",
        answer:
          "Yes. Vehicle photos remain a strong fit, especially when the goal is a cleaner listing image for Turo, resale, or dealership inventory.",
      },
    ],
    structuredData: [breadcrumbSchema("AI Photo Enhancer", "/tools/photo-enhancer")],
  },
];

const PLATFORM_PAGES: MarketingSeoPage[] = [
  {
    slug: "shopify",
    path: "/platforms/shopify",
    kicker: "Platform guide",
    title: "AI photo editor for Shopify sellers",
    description:
      "Use Shoturo to clean up product images before they reach your Shopify storefront so they look clearer, more professional, and more consistent.",
    metaTitle: "AI Photo Editor for Shopify | Shoturo",
    metaDescription:
      "Create cleaner Shopify product photos with AI background replacement and lighting enhancement. Upgrade storefront images with Shoturo.",
    overviewTitle: "Why Shopify sellers need cleaner product photos",
    overviewBody: [
      "On Shopify, the image does a big part of the selling. Product photos that look dark, cluttered, or inconsistent can lower perceived quality before the customer reads the product title or price.",
      "Shoturo helps by turning a simple upload into a cleaner storefront image. You can improve the background, clean up the scene, and adjust lighting without a heavier manual editing workflow.",
      "That makes it a good fit for founders and small ecommerce teams that need faster image upgrades without building a full studio process.",
    ],
    highlightItems: [
      "Useful for founders and small ecommerce teams",
      "Supports cleaner storefront imagery without a studio shoot",
      "Background and lighting improvements in one workflow",
      "Pairs well with product-detail pages and collection grids",
    ],
    examplesTitle: "Where Shopify sellers benefit most",
    examples: [
      {
        title: "Product page upgrades",
        description: "Improve hero images so your storefront feels cleaner and more trustworthy.",
        beforeImage: "/demo/before.webp",
        afterImage: "/demo/after.webp",
      },
      {
        title: "Collection consistency",
        description: "Use a more controlled visual style so collections feel less mixed and more intentional.",
        afterImage: "/what-you-get/improved.webp",
      },
    ],
    internalLinks: [
      { href: "/tools/background-remover", label: "Background Remover", description: "Start by cleaning up messy product scenes." },
      { href: "/tools/photo-enhancer", label: "Photo Enhancer", description: "Improve lighting before publishing to your storefront." },
      { href: "/use-cases/ecommerce-product-photos", label: "E-commerce use case", description: "See the broader ecommerce workflow." },
    ],
    faqItems: [
      {
        question: "Is Shoturo a good fit for Shopify product photos?",
        answer:
          "Yes. It is a good fit when you want cleaner, more professional storefront images without building a full studio process.",
      },
      {
        question: "Can I use Shoturo for simple product-photo cleanup?",
        answer:
          "Yes. Background cleanup and lighting improvement are both relevant for Shopify sellers who already have usable photos but want stronger presentation.",
      },
    ],
    structuredData: [breadcrumbSchema("Shopify listing photos", "/platforms/shopify")],
  },
  {
    slug: "amazon",
    path: "/platforms/amazon",
    kicker: "Platform guide",
    title: "AI photo editor for Amazon listing photos",
    description:
      "Use Shoturo to move toward cleaner, brighter product images for Amazon listings, especially when you need a fast workflow for improving presentation.",
    metaTitle: "Amazon Listing Photo Editor | Shoturo",
    metaDescription:
      "Improve Amazon listing photos with AI background cleanup and lighting enhancement. Create cleaner product images with Shoturo.",
    overviewTitle: "Why Amazon images need a cleaner standard",
    overviewBody: [
      "Amazon shoppers compare products quickly, so image quality directly affects trust and click behavior. If the photo feels dark, cluttered, or casual, the listing can lose momentum before the product copy has a chance to work.",
      "Shoturo helps when you need to clean up a product image and improve how it reads at a glance. It is especially useful when the original photo is real and usable but needs a stronger, more professional finish.",
      "For Amazon-focused teams, the real value is speed: getting from an ordinary upload to a cleaner listing image without an overcomplicated editing workflow.",
    ],
    highlightItems: [
      "Useful when image quality affects trust and clicks",
      "Good fit for cleaner product presentation workflows",
      "Helps reduce the gap between a real photo and a publishable listing image",
      "Strong companion to white-background and cleanup workflows",
    ],
    examplesTitle: "Amazon-oriented image improvements",
    examples: [
      {
        title: "Cleaner product presentation",
        description: "Use background cleanup and lighting improvements to make the image easier to scan in search results.",
        beforeImage: "/demo/before.webp",
        afterImage: "/demo/after.webp",
      },
      {
        title: "More consistent catalog visuals",
        description: "Create a cleaner visual standard across listings without rebuilding the whole process.",
        afterImage: "/what-you-get/improved.webp",
      },
    ],
    internalLinks: [
      { href: "/tools/background-remover", label: "Background Remover", description: "Useful when your main problem is a distracting product scene." },
      { href: "/tools/background-changer", label: "Background Changer", description: "Replace weak scenes with cleaner listing-ready environments." },
      { href: "/use-cases/ecommerce-product-photos", label: "E-commerce use case", description: "See the broader online-store workflow." },
    ],
    faqItems: [
      {
        question: "Can Shoturo help with Amazon listing images?",
        answer:
          "Yes. It is useful when you want a faster way to clean up product photos and improve overall presentation before publishing.",
      },
      {
        question: "Is Shoturo only for cars?",
        answer:
          "No. Cars remain one strong vertical, but the positioning for this pivot is broader: product and listing photos across ecommerce and marketplaces.",
      },
    ],
    structuredData: [breadcrumbSchema("Amazon listing photos", "/platforms/amazon")],
  },
  {
    slug: "ebay",
    path: "/platforms/ebay",
    kicker: "Platform guide",
    title: "AI photo editor for eBay sellers",
    description:
      "Upgrade eBay listing photos with cleaner backgrounds and better lighting so they look more intentional and easier to trust.",
    metaTitle: "AI Photo Editor for eBay | Shoturo",
    metaDescription:
      "Create cleaner eBay listing photos with AI background replacement and lighting enhancement. Publish stronger resale images with Shoturo.",
    overviewTitle: "Why eBay photos often need a quick upgrade",
    overviewBody: [
      "A lot of eBay inventory starts with phone photos taken in a rush. That is normal, but it means many listings look casual even when the item itself is valuable. The fix is usually not a complex redesign. It is better cleanup, better scene control, and better light.",
      "Shoturo is well suited to that exact job. It helps turn a usable real photo into a stronger listing image without pushing the seller into a heavy editing workflow.",
      "That makes it useful for sellers who want to move faster while still improving how trustworthy and polished the listing looks.",
    ],
    highlightItems: [
      "Good fit for resale workflows and one-off inventory",
      "Turns casual phone photos into cleaner listings",
      "Useful when speed matters more than a full studio process",
      "Helps sellers present inventory more consistently",
    ],
    examplesTitle: "Typical eBay image improvements",
    examples: [
      {
        title: "Phone photo cleanup",
        description: "Improve the scene and lighting so casual images feel more trustworthy in a listing context.",
        beforeImage: "/demo/before.webp",
        afterImage: "/demo/after.webp",
      },
      {
        title: "Resale presentation",
        description: "Make secondhand items feel cleaner and easier to evaluate at a glance.",
        afterImage: "/what-you-get/improved.webp",
      },
    ],
    internalLinks: [
      { href: "/tools/background-remover", label: "Background Remover", description: "Quickly isolate the subject from a distracting room or surface." },
      { href: "/tools/photo-enhancer", label: "Photo Enhancer", description: "Improve light and clarity before publishing." },
      { href: "/use-cases/marketplace-listings", label: "Marketplace use case", description: "See the broader selling-online workflow." },
    ],
    faqItems: [
      {
        question: "Is Shoturo useful for eBay sellers?",
        answer:
          "Yes. It is a strong fit when you want to clean up real listing photos quickly and make them look more professional before publishing.",
      },
      {
        question: "Do I need professional product photography first?",
        answer:
          "No. The product is especially useful when you already have a usable photo and want a faster path to a better-looking listing image.",
      },
    ],
    structuredData: [breadcrumbSchema("eBay listing photos", "/platforms/ebay")],
  },
  {
    slug: "facebook-marketplace",
    path: "/platforms/facebook-marketplace",
    kicker: "Platform guide",
    title: "AI photo editor for Facebook Marketplace listings",
    description:
      "Turn casual Marketplace photos into cleaner, more professional listing images with AI background and lighting improvements.",
    metaTitle: "Facebook Marketplace Photo Editor | Shoturo",
    metaDescription:
      "Improve Facebook Marketplace listing photos with AI background cleanup and lighting enhancement. Create cleaner selling images with Shoturo.",
    overviewTitle: "Why Marketplace photos need speed and clarity",
    overviewBody: [
      "Facebook Marketplace is full of listings that live or die on the first image. The winning listings are usually not the most artistic ones. They are the ones that feel clean, trustworthy, and easy to understand immediately.",
      "Shoturo is a good fit here because it helps sellers start from a normal phone photo and quickly turn it into something cleaner. You can improve the scene, adjust the lighting, and keep the workflow simple.",
      "That is especially valuable when you are selling secondhand items, local inventory, or car listings and need a faster path from capture to publish.",
    ],
    highlightItems: [
      "Strong fit for fast-selling marketplace workflows",
      "Useful for secondhand items and local inventory",
      "Lets sellers improve presentation without heavy editing",
      "Also supports car-listing use cases inside the same brand",
    ],
    examplesTitle: "How Marketplace sellers can use Shoturo",
    examples: [
      {
        title: "Selling-item photos",
        description: "Make casual item photos feel more trustworthy and easier to scan at first glance.",
        beforeImage: "/demo/before.webp",
        afterImage: "/demo/after.webp",
      },
      {
        title: "Car listings on Marketplace",
        description: "Keep Shoturo's strongest automotive use case while broadening the brand around online selling.",
        beforeImage: "/locations/design-district-original.webp",
        afterImage: "/locations/design-district-improved.webp",
      },
    ],
    internalLinks: [
      { href: "/tools/background-changer", label: "Background Changer", description: "Replace weak scenes with cleaner listing backgrounds." },
      { href: "/tools/photo-enhancer", label: "Photo Enhancer", description: "Improve lighting so listings feel more polished." },
      { href: "/use-cases/marketplace-listings", label: "Marketplace use case", description: "See the broader cross-platform selling angle." },
    ],
    faqItems: [
      {
        question: "Can Shoturo help with Facebook Marketplace photos?",
        answer:
          "Yes. It is a strong fit for sellers who want to make casual listing photos look cleaner and more professional without a complex editor.",
      },
      {
        question: "Is this useful for selling cars too?",
        answer:
          "Yes. Cars remain one of the strongest use cases, and Marketplace is one of the places where that can translate directly into better-looking listings.",
      },
    ],
    structuredData: [breadcrumbSchema("Facebook Marketplace photos", "/platforms/facebook-marketplace")],
  },
  {
    slug: "turo",
    path: "/platforms/turo",
    kicker: "Platform guide",
    title: "AI photo editor for Turo hosts",
    description:
      "Use Shoturo to create cleaner Turo listing photos with better backgrounds and lighting while keeping the car itself consistent.",
    metaTitle: "AI Photo Editor for Turo | Shoturo",
    metaDescription:
      "Improve Turo listing photos with AI background replacement and lighting enhancement. Create cleaner vehicle images with Shoturo.",
    overviewTitle: "Turo stays a core Shoturo vertical",
    overviewBody: [
      "Turo is still one of Shoturo's clearest and strongest use cases. Hosts need listing photos that look professional, feel trustworthy, and stand out against the typical driveway or parking-lot shot.",
      "The SEO pivot does not remove that strength. It reframes it. Instead of making Turo the entire identity of the brand, Shoturo keeps Turo as one high-value vertical inside a broader product and listing photo editor.",
      "That means Turo hosts still get a purpose-built story for car listings while the rest of the site expands to serve ecommerce and marketplace sellers too.",
    ],
    highlightItems: [
      "Keeps Turo as a strong vertical, not the whole brand",
      "Focused on cleaner car listings and better presentation",
      "Useful for hosts who want to avoid repeated photo shoots",
      "Preserves existing testimonial and trust equity",
    ],
    examplesTitle: "How Turo hosts use Shoturo",
    examples: [
      {
        title: "Driveway to listing-ready",
        description: "Upgrade a real vehicle photo with a cleaner scene and stronger light while keeping the car consistent.",
        beforeImage: "/locations/miami-beach-original.webp",
        afterImage: "/locations/miami-beach-improved.webp",
      },
      {
        title: "More polished hero angles",
        description: "Use a faster editing workflow when you need your listing images to stand out without scheduling another shoot.",
        beforeImage: "/locations/rickenbacker-original.webp",
        afterImage: "/locations/rickenbacker-improved.webp",
      },
    ],
    internalLinks: [
      { href: "/use-cases/sell-car-online", label: "Sell a car online", description: "Extend the same visual logic beyond Turo into resale listings." },
      { href: "/tools/background-changer", label: "Background Changer", description: "One of the core workflows behind cleaner car listings." },
      { href: "/tools/photo-enhancer", label: "Photo Enhancer", description: "Improve light and presentation for real vehicle uploads." },
    ],
    faqItems: [
      {
        question: "Is Shoturo still built for Turo hosts?",
        answer:
          "Yes. Turo remains one of the strongest use cases. The pivot changes the site architecture and positioning, not the fact that Shoturo is useful for cleaner car listings.",
      },
      {
        question: "Why keep a Turo page if the brand is broadening?",
        answer:
          "Because it protects the existing credibility of the product while letting the rest of the site grow into broader product and listing photo intent.",
      },
    ],
    structuredData: [breadcrumbSchema("Turo listing photos", "/platforms/turo")],
  },
];

const USE_CASE_PAGES: MarketingSeoPage[] = [
  {
    slug: "ecommerce-product-photos",
    path: "/use-cases/ecommerce-product-photos",
    kicker: "Use case",
    title: "Professional product photos for e-commerce",
    description:
      "Use Shoturo to turn ordinary product photos into cleaner ecommerce images with better backgrounds and lighting.",
    metaTitle: "E-commerce Product Photos | Shoturo",
    metaDescription:
      "Create cleaner ecommerce product photos with AI background replacement and lighting enhancement. Upgrade store images with Shoturo.",
    overviewTitle: "Why ecommerce photos need clarity more than complexity",
    overviewBody: [
      "E-commerce images have one core job: help the shopper trust the product fast. If the photo feels dark, cluttered, or inconsistent, the product can look lower quality even when it is not.",
      "Shoturo helps with the practical side of that problem. You start with a real product image, improve the background, adjust the lighting, and end with something that feels much closer to a storefront-ready asset.",
      "For smaller teams, the advantage is that you do not need a complex editing pipeline to close the quality gap. You need a faster workflow that makes ordinary images easier to publish confidently.",
    ],
    highlightItems: [
      "Designed for practical ecommerce image cleanup",
      "Faster than a full manual editing workflow",
      "Useful for storefronts, catalogs, and product pages",
      "Good fit when you want cleaner images without a reshoot",
    ],
    examplesTitle: "Where ecommerce sellers use Shoturo",
    examples: [
      {
        title: "Storefront-ready product images",
        description: "Improve the first impression of your product pages with cleaner scenes and better light.",
        beforeImage: "/demo/before.webp",
        afterImage: "/demo/after.webp",
      },
      {
        title: "Catalog consistency",
        description: "Create a more controlled visual standard across your product lineup.",
        afterImage: "/what-you-get/improved.webp",
      },
    ],
    internalLinks: [
      { href: "/tools/background-remover", label: "Background Remover", description: "Clean up cluttered product scenes." },
      { href: "/platforms/shopify", label: "Shopify", description: "See how the workflow fits storefront selling." },
      { href: "/platforms/amazon", label: "Amazon", description: "Use the same visual cleanup logic for marketplace listings." },
    ],
    faqItems: [
      {
        question: "Is Shoturo a fit for ecommerce product photos?",
        answer:
          "Yes. The repositioning for this pivot is specifically about product and listing photos, with ecommerce as one of the main use cases.",
      },
      {
        question: "What does Shoturo improve in ecommerce images?",
        answer:
          "It is strongest when the image needs cleaner background control, better lighting, and a more professional first impression before publishing.",
      },
    ],
    structuredData: [breadcrumbSchema("E-commerce product photos", "/use-cases/ecommerce-product-photos")],
  },
  {
    slug: "marketplace-listings",
    path: "/use-cases/marketplace-listings",
    kicker: "Use case",
    title: "Better listing photos for online marketplaces",
    description:
      "Use Shoturo to improve listing photos for online marketplaces so they look cleaner, more trustworthy, and more likely to convert.",
    metaTitle: "Marketplace Listing Photos | Shoturo",
    metaDescription:
      "Create cleaner listing photos for online marketplaces with AI background replacement and lighting enhancement. Upgrade selling images with Shoturo.",
    overviewTitle: "Why marketplace photos win or lose so quickly",
    overviewBody: [
      "Marketplace buyers scan fast. A cluttered background or weak lighting can make a listing feel lower quality before anyone reads the description. That is why small visual improvements often matter disproportionately in resale and marketplace environments.",
      "Shoturo is designed to help sellers move faster from ordinary photos to stronger listing assets. It keeps the workflow simple: upload, improve the scene, improve the light, and export.",
      "This makes it a strong umbrella use case for Facebook Marketplace, eBay, local listings, and the broader online-selling intent visible in your keyword set.",
    ],
    highlightItems: [
      "Built around faster image upgrades for online selling",
      "Useful across resale and marketplace platforms",
      "Helps make casual photos look more intentional",
      "Connects broad keyword intent to a clear buyer outcome",
    ],
    examplesTitle: "Marketplace listing improvements",
    examples: [
      {
        title: "Everyday item listings",
        description: "Clean up ordinary phone photos so they look more trustworthy and easier to evaluate.",
        beforeImage: "/demo/before.webp",
        afterImage: "/demo/after.webp",
      },
      {
        title: "Vehicle resale and host listings",
        description: "Keep cars as a strong subcategory while broadening the site around online selling.",
        beforeImage: "/locations/design-district-original.webp",
        afterImage: "/locations/design-district-improved.webp",
      },
    ],
    internalLinks: [
      { href: "/tools/background-changer", label: "Background Changer", description: "Replace weak scenes with cleaner listing environments." },
      { href: "/platforms/facebook-marketplace", label: "Facebook Marketplace", description: "See a concrete platform-specific version of this use case." },
      { href: "/platforms/ebay", label: "eBay", description: "Apply the same listing-photo logic to resale inventory." },
    ],
    faqItems: [
      {
        question: "Who is this use case for?",
        answer:
          "It is for sellers who post products, secondhand items, or vehicles on online marketplaces and want better-looking listing images without a complex editing process.",
      },
      {
        question: "Does Shoturo work across multiple marketplaces?",
        answer:
          "Yes. The same background and lighting workflow can support different selling platforms because the core need is similar: cleaner, more trustworthy listing photos.",
      },
    ],
    structuredData: [breadcrumbSchema("Marketplace listing photos", "/use-cases/marketplace-listings")],
  },
  {
    slug: "sell-car-online",
    path: "/use-cases/sell-car-online",
    kicker: "Use case",
    title: "Professional car photos to sell a car online",
    description:
      "Use Shoturo to create cleaner car listing photos for resale marketplaces, classifieds, and inventory pages without another full photo shoot.",
    metaTitle: "Sell Car Online Photos | Shoturo",
    metaDescription:
      "Create professional car listing photos with AI background replacement and lighting enhancement. Use Shoturo to sell a car online with stronger images.",
    overviewTitle: "Why this page matters to the pivot",
    overviewBody: [
      "Selling a car online remains one of the clearest commercial use cases in the whole business. It already aligns with the product, the testimonials, and the strongest real proof the site has today.",
      "This page is where the old identity keeps its strongest equity. Instead of making cars the whole brand, it keeps automotive listing photos as one focused use case inside a broader product and listing photo editor.",
      "That lets Shoturo preserve what is working while opening the rest of the information architecture to bigger keyword opportunities in ecommerce, marketplaces, and listing-photo tools.",
    ],
    highlightItems: [
      "Protects the strongest existing car-photo equity",
      "Bridges old Turo/car positioning to the broader brand",
      "Works for resale marketplaces, classifieds, and inventory pages",
      "Natural redirect target for much of the old `/usa/*` cluster",
    ],
    examplesTitle: "Why Shoturo already works well for car listings",
    examples: [
      {
        title: "Driveway to resale listing",
        description: "Turn an ordinary lot or driveway image into a cleaner listing photo that feels more deliberate and more premium.",
        beforeImage: "/locations/miami-beach-original.webp",
        afterImage: "/locations/miami-beach-improved.webp",
      },
      {
        title: "Consistent hero angles",
        description: "Use the same workflow across multiple vehicle photos when you want a more coherent listing presentation.",
        beforeImage: "/locations/rickenbacker-original.webp",
        afterImage: "/locations/rickenbacker-improved.webp",
      },
    ],
    internalLinks: [
      { href: "/platforms/turo", label: "Turo", description: "Keep Shoturo's strongest host-specific page live and relevant." },
      { href: "/tools/photo-enhancer", label: "Photo Enhancer", description: "Improve lighting for stronger vehicle presentation." },
      { href: "/tools/background-changer", label: "Background Changer", description: "Replace distracting lots and driveways with cleaner scenes." },
    ],
    faqItems: [
      {
        question: "Why keep a car-selling use case in a broader SEO pivot?",
        answer:
          "Because it preserves the strongest existing proof and ranking angle while letting the broader site expand into bigger product and listing photo terms.",
      },
      {
        question: "Is this only for private sellers?",
        answer:
          "No. The same workflow can help private sellers, hosts, and dealership-style inventory pages that need cleaner listing images.",
      },
    ],
    structuredData: [breadcrumbSchema("Sell a car online", "/use-cases/sell-car-online")],
  },
];

function bySlug<T extends MarketingSeoPage>(pages: T[], slug: string) {
  return pages.find((page) => page.slug === slug) ?? null;
}

export function getDefaultMarketingSteps() {
  return DEFAULT_STEPS;
}

export function getToolPages() {
  return TOOL_PAGES;
}

export function getPlatformPages() {
  return PLATFORM_PAGES;
}

export function getUseCasePages() {
  return USE_CASE_PAGES;
}

export function getToolPageBySlug(slug: string) {
  return bySlug(TOOL_PAGES, slug);
}

export function getPlatformPageBySlug(slug: string) {
  return bySlug(PLATFORM_PAGES, slug);
}

export function getUseCasePageBySlug(slug: string) {
  return bySlug(USE_CASE_PAGES, slug);
}

export function getToolSlugs() {
  return TOOL_PAGES.map((page) => page.slug);
}

export function getPlatformSlugs() {
  return PLATFORM_PAGES.map((page) => page.slug);
}

export function getUseCaseSlugs() {
  return USE_CASE_PAGES.map((page) => page.slug);
}

export function getAllMarketingSeoPaths() {
  return [
    "/tools",
    "/platforms",
    "/use-cases",
    ...TOOL_PAGES.map((page) => page.path),
    ...PLATFORM_PAGES.map((page) => page.path),
    ...USE_CASE_PAGES.map((page) => page.path),
    "/blog",
  ];
}

export function getFooterToolLinks(): SeoLink[] {
  return TOOL_PAGES.map((page) => ({ href: page.path, label: page.title.replace(/^AI /, "") }));
}

export function getFooterPlatformLinks(): SeoLink[] {
  return PLATFORM_PAGES.map((page) => ({ href: page.path, label: page.title.replace(/^AI photo editor for /i, "").replace(/^AI photo editor /i, "") }));
}

export function getFooterUseCaseLinks(): SeoLink[] {
  return USE_CASE_PAGES.map((page) => ({ href: page.path, label: page.title }));
}
