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
    description: "Add a real car photo from your phone or camera.",
    image: "/what-you-get/upload.webp",
    imageMobile: "/what-you-get/upload-mobile.webp",
    alt: "Upload a real car listing photo",
  },
  {
    title: "Change background",
    description: "Replace a weak driveway, parking-lot, or street scene while keeping the vehicle believable.",
    image: "/what-you-get/pick-location.webp",
    imageMobile: "/what-you-get/pick-location-mobile.webp",
    alt: "Choose a better background for a car listing photo",
  },
  {
    title: "Improve lighting",
    description: "Adjust lighting so the car reads cleaner, brighter, and more professional in listing thumbnails.",
    image: "/what-you-get/pick-lighting.webp",
    imageMobile: "/what-you-get/pick-lighting-mobile.webp",
    alt: "Improve lighting for a car listing photo",
  },
  {
    title: "Download",
    description: "Export a polished image that is ready for your Turo listing, marketplace post, or vehicle page.",
    image: "/what-you-get/improved.webp",
    imageMobile: "/what-you-get/improved-mobile.webp",
    alt: "Improved car listing photo",
  },
];

export const LANDING_PAIN_COPY = {
  title: "A better photo is often the fastest conversion win.",
  body:
    "Most sellers already have a usable photo. The problem is the background, the lighting, or the overall presentation. Shoturo turns that ordinary upload into a cleaner, more professional listing image in minutes.",
};
