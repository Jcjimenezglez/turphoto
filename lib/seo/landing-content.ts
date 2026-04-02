export type LandingStep = {
  title: string;
  description: string;
  image: string;
  imageMobile: string;
  alt: string;
};

export const LANDING_CORE_STEPS: LandingStep[] = [
  {
    title: "Upload",
    description: "Add a real product or listing photo from your phone or camera.",
    image: "/what-you-get/upload.webp",
    imageMobile: "/what-you-get/upload-mobile.webp",
    alt: "Upload a product or listing photo",
  },
  {
    title: "Change background",
    description: "Replace the scene or keep the same background if the original photo already works.",
    image: "/what-you-get/pick-location.webp",
    imageMobile: "/what-you-get/pick-location-mobile.webp",
    alt: "Choose a better background for a listing photo",
  },
  {
    title: "Improve lighting",
    description: "Adjust the lighting so the subject looks cleaner, brighter, and more professional.",
    image: "/what-you-get/pick-lighting.webp",
    imageMobile: "/what-you-get/pick-lighting-mobile.webp",
    alt: "Improve lighting for a product or listing photo",
  },
  {
    title: "Download",
    description: "Export a polished image that is ready for your storefront, marketplace, or listing page.",
    image: "/what-you-get/improved.webp",
    imageMobile: "/what-you-get/improved-mobile.webp",
    alt: "Improved product or listing photo",
  },
];

export const LANDING_PAIN_COPY = {
  title: "A better photo is often the fastest conversion win.",
  body:
    "Most sellers already have a usable photo. The problem is the background, the lighting, or the overall presentation. Shoturo turns that ordinary upload into a cleaner, more professional listing image in minutes.",
};
