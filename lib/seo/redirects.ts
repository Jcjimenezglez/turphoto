/**
 * Central SEO redirect registry.
 * Add a 301 here whenever a public marketing slug changes in lib/seo/*.
 */
export type SeoRedirect = {
  source: string;
  destination: string;
  permanent: boolean;
};

export const SEO_REDIRECTS: SeoRedirect[] = [
  { source: "/dashboard", destination: "/home", permanent: true },
  { source: "/create", destination: "/home", permanent: true },
  { source: "/settings", destination: "/home", permanent: true },
  {
    source: "/compare/shoturo-vs-aragon",
    destination: "/compare",
    permanent: true,
  },
  {
    source: "/compare/shoturo-vs-civitai",
    destination: "/compare",
    permanent: true,
  },
  {
    source: "/compare/shoturo-vs-tensor-art",
    destination: "/compare",
    permanent: true,
  },
  {
    source: "/compare/shoturo-vs-flux",
    destination: "/compare",
    permanent: true,
  },
  { source: "/usa/turo-photo-checklist", destination: "/platforms/turo", permanent: true },
  { source: "/usa/turo-photo-locations", destination: "/use-cases/sell-car-online", permanent: true },
  { source: "/usa/turo-photo-lighting", destination: "/background-library/golden-hour", permanent: true },
  { source: "/montreal", destination: "/canada/montreal", permanent: true },
  { source: "/usa/lighting/:lighting", destination: "/background-library/:lighting", permanent: true },
  { source: "/lighting/:lighting", destination: "/background-library/:lighting", permanent: true },
  { source: "/lighting/day", destination: "/background-library/overcast-backgrounds", permanent: true },
  { source: "/lighting/sunrise", destination: "/background-library/golden-hour", permanent: true },
  { source: "/lighting/sunset", destination: "/background-library/sunset-backgrounds", permanent: true },
  { source: "/tools/car-photo-background-removal", destination: "/tools/background-remover", permanent: true },
  { source: "/tools/background-changer", destination: "/tools/change-background-color", permanent: true },

  // Pruned compare pages → hub
  { source: "/compare/shoturo-vs-midjourney", destination: "/compare", permanent: true },
  { source: "/compare/shoturo-vs-chatgpt", destination: "/compare", permanent: true },
  { source: "/compare/shoturo-vs-gemini", destination: "/compare", permanent: true },
  { source: "/compare/shoturo-vs-headshot-pro", destination: "/compare", permanent: true },
  { source: "/compare/shoturo-vs-runway", destination: "/compare", permanent: true },
  { source: "/compare/shoturo-vs-kling-ai", destination: "/compare", permanent: true },
  { source: "/compare/shoturo-vs-luma", destination: "/compare", permanent: true },
  { source: "/compare/shoturo-vs-pika", destination: "/compare", permanent: true },
  { source: "/compare/shoturo-vs-higgsfield", destination: "/compare", permanent: true },
  { source: "/compare/shoturo-vs-freepik", destination: "/compare", permanent: true },
  { source: "/compare/shoturo-vs-krea", destination: "/compare", permanent: true },
  { source: "/compare/shoturo-vs-leonardo-ai", destination: "/compare", permanent: true },
  { source: "/compare/shoturo-vs-ideogram", destination: "/compare", permanent: true },
  { source: "/compare/shoturo-vs-stable-diffusion", destination: "/compare", permanent: true },
  { source: "/compare/shoturo-vs-magnific", destination: "/compare", permanent: true },
  { source: "/compare/shoturo-vs-adobe-firefly", destination: "/compare", permanent: true },
  { source: "/compare/shoturo-vs-claude", destination: "/compare", permanent: true },
  { source: "/compare/shoturo-vs-fal", destination: "/compare", permanent: true },
  { source: "/compare/shoturo-vs-replicate", destination: "/compare", permanent: true },
  { source: "/compare/shoturo-vs-getimg", destination: "/compare", permanent: true },
  { source: "/compare/shoturo-vs-bing-image-creator", destination: "/compare", permanent: true },
  { source: "/compare/shoturo-vs-openart", destination: "/compare", permanent: true },
  { source: "/compare/shoturo-vs-meta-ai", destination: "/compare", permanent: true },
  { source: "/compare/shoturo-vs-car-photo-booth", destination: "/compare", permanent: true },
  { source: "/compare/shoturo-vs-remini", destination: "/compare", permanent: true },
  { source: "/compare/shoturo-vs-lensa", destination: "/compare", permanent: true },

  // SEO reset — alternatives & use-cases
  { source: "/alternatives/photoroom", destination: "/compare/shoturo-vs-photoroom", permanent: true },
  { source: "/use-cases/side-hustle-hosts", destination: "/sell-car-photos", permanent: true },
  { source: "/use-cases/vehicle-listing-photos", destination: "/sell-car-photos", permanent: true },
  { source: "/use-cases/ecommerce-product-photos", destination: "/sell-car-photos", permanent: true },
  { source: "/use-cases/carmax-sell-car-photos", destination: "/sell-car-photos", permanent: true },
  { source: "/use-cases/carvana-sell-car-photos", destination: "/sell-car-photos", permanent: true },
  { source: "/use-cases/dealership-dms", destination: "/for-dealers", permanent: true },
  { source: "/use-cases/automotive-photographers", destination: "/for-dealers", permanent: true },
  { source: "/use-cases/dealer-inventory-photos", destination: "/for-dealers", permanent: true },

  // SEO reset — platforms
  { source: "/platforms/ebay", destination: "/sell-car-photos", permanent: true },
  { source: "/platforms/shopify", destination: "/sell-car-photos", permanent: true },
  { source: "/platforms/amazon", destination: "/sell-car-photos", permanent: true },
  { source: "/platforms/cars-com", destination: "/sell-car-photos", permanent: true },

  // SEO reset — cars hub & make/model pages
  { source: "/cars", destination: "/sell-car-photos", permanent: true },
  { source: "/cars/:make/:model", destination: "/sell-car-photos", permanent: true },

  // SEO reset — Turo-only blog posts → guides hub
  {
    source: "/blog/turo-listing-photo-checklist-for-hosts",
    destination: "/guides/turo-photos",
    permanent: true,
  },
  {
    source: "/blog/turo-listing-photos-click-through-and-bookings",
    destination: "/guides/turo-photos",
    permanent: true,
  },
  {
    source: "/blog/turo-listing-photo-mistakes-that-cost-clicks",
    destination: "/guides/turo-photos",
    permanent: true,
  },
  {
    source: "/blog/turo-listing-photos-complete-guide-2026",
    destination: "/guides/turo-photos",
    permanent: true,
  },
  {
    source: "/blog/turo-listing-photo-size-and-crop-safe-zone",
    destination: "/guides/turo-photos",
    permanent: true,
  },
  {
    source: "/blog/turo-photos-more-bookings-less-editing",
    destination: "/guides/turo-photos",
    permanent: true,
  },
  {
    source: "/blog/best-ai-photo-editing-software-for-turo-hosts-2026",
    destination: "/guides/turo-photos",
    permanent: true,
  },
  {
    source: "/blog/turo-damage-claim-90-plan-lessons",
    destination: "/guides/turo-photos",
    permanent: true,
  },
  {
    source: "/blog/how-to-remove-backgrounds-from-car-photos-for-turo-and-marketplace",
    destination: "/guides/turo-photos",
    permanent: true,
  },
  {
    source: "/blog/remove-background-from-car-photo-guide",
    destination: "/blog/car-background-removal-for-listings",
    permanent: true,
  },
  {
    source: "/blog/car-photo-background-changer-guide",
    destination: "/blog/car-background-removal-for-listings",
    permanent: true,
  },
  {
    source: "/blog/best-ai-car-photo-editor-for-vehicle-listings-2026",
    destination: "/blog/best-ai-photo-editor-for-car-photos-2026",
    permanent: true,
  },
  {
    source: "/blog/car-photo-editor-pricing-private-seller-vs-dealership",
    destination: "/pricing",
    permanent: true,
  },

  // Pruned customer stories → hub
  { source: "/customer-stories/shaddai-car-rental", destination: "/customer-stories", permanent: true },
  { source: "/customer-stories/yainery-miami-host", destination: "/customer-stories", permanent: true },
  { source: "/customer-stories/a-miami-host", destination: "/customer-stories", permanent: true },
  { source: "/customer-stories/yadira-miami-host", destination: "/customer-stories", permanent: true },
  { source: "/customer-stories/dariana-miami-host", destination: "/customer-stories", permanent: true },
  { source: "/customer-stories/julio-miami-model-y", destination: "/customer-stories", permanent: true },
];
