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
    description:
      "Start with a real car photo from your phone or camera—the same vehicle buyers will see, not a stock demo.",
    image: "/what-you-get/upload.webp",
    imageMobile: "/what-you-get/upload-mobile.webp",
    alt: "Upload a real car listing photo",
  },
  {
    title: "Change background",
    description:
      "Replace a weak driveway, parking-lot, or street scene so guests focus on the car—not the clutter behind it.",
    image: "/what-you-get/pick-location.webp",
    imageMobile: "/what-you-get/pick-location-mobile.webp",
    alt: "Choose a better background for a car listing photo",
  },
  {
    title: "Improve lighting",
    description:
      "Brighten flat light and even out exposure so the car reads cleaner and more professional in listing thumbnails.",
    image: "/what-you-get/pick-lighting.webp",
    imageMobile: "/what-you-get/pick-lighting-mobile.webp",
    alt: "Improve lighting for a car listing photo",
  },
  {
    title: "Download",
    description:
      "Export a listing-ready image for Turo, Marketplace, or a private-sale post—ready to publish the same day.",
    image: "/what-you-get/improved.webp",
    imageMobile: "/what-you-get/improved-mobile.webp",
    alt: "Improved car listing photo",
  },
];

export const LANDING_PAIN_COPY = {
  title: "A better photo is often the fastest conversion win.",
  body:
    "Most sellers already have a usable photo. The problem is the background, the lighting, or the overall presentation. Shoturo turns that ordinary upload into a cleaner, more professional listing image—so the first image earns the open.",
};
