export type LandingStep = {
  title: string;
  description: string;
  image: string;
  imageMobile: string;
  alt: string;
};

export const LANDING_CORE_STEPS: LandingStep[] = [
  {
    title: "Shoot once (or use what you have)",
    description:
      "Skip hiring a photographer for a gallery refresh. Use daylight phone or camera shots of the real car—the same vehicle buyers will see.",
    image: "/what-you-get/upload.webp",
    imageMobile: "/what-you-get/upload-mobile.webp",
    alt: "Start with a real car listing photo—no photographer required",
  },
  {
    title: "Upload",
    description:
      "Drop the photo into Shoturo. Try 1 edit free on signup, then use credits when you need more.",
    image: "/what-you-get/upload.webp",
    imageMobile: "/what-you-get/upload-mobile.webp",
    alt: "Upload a real car listing photo in Shoturo",
  },
  {
    title: "Change background",
    description:
      "Replace a weak driveway, parking lot, or street scene so guests focus on the car.",
    image: "/what-you-get/pick-location.webp",
    imageMobile: "/what-you-get/pick-location-mobile.webp",
    alt: "Pick a listing background location in Shoturo",
  },
  {
    title: "Improve lighting",
    description:
      "Brighten flat light and even out exposure so the car reads cleaner in listing thumbnails.",
    image: "/what-you-get/pick-lighting.webp",
    imageMobile: "/what-you-get/pick-lighting-mobile.webp",
    alt: "Pick lighting for a car listing photo in Shoturo",
  },
  {
    title: "Download",
    description:
      "Export a listing-ready image for Turo, Marketplace, or a private-sale post the same day.",
    image: "/what-you-get/improved.webp",
    imageMobile: "/what-you-get/improved-mobile.webp",
    alt: "Compare and download an improved car listing photo",
  },
];

export const LANDING_PAIN_COPY = {
  title: "A better photo is often the fastest conversion win.",
  body:
    "Most sellers already have a usable photo. The problem is the background, the lighting, or the overall presentation. Shoturo turns that ordinary upload into a cleaner listing image so buyers open the listing.",
};
