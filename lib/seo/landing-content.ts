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
    description: "Add 1–15 photos from your driveway or garage.",
    image: "/what-you-get/upload.webp",
    imageMobile: "/what-you-get/upload-mobile.webp",
    alt: "Upload your car photos",
  },
  {
    title: "Pick Location",
    description: "Choose a background or keep the same—ocean, urban, marina, and more.",
    image: "/what-you-get/pick-location.webp",
    imageMobile: "/what-you-get/pick-location-mobile.webp",
    alt: "Pick location for your car",
  },
  {
    title: "Pick Lighting",
    description: "Day, sunrise, sunset, cloudy, or indoor—or keep your original light.",
    image: "/what-you-get/pick-lighting.webp",
    imageMobile: "/what-you-get/pick-lighting-mobile.webp",
    alt: "Pick lighting for your car photos",
  },
  {
    title: "Improved",
    description: "Pro background and lighting. Listing-ready—download or share when you’re done.",
    image: "/what-you-get/improved.webp",
    imageMobile: "/what-you-get/improved-mobile.webp",
    alt: "Improved car listing photo",
  },
];

export const LANDING_PAIN_COPY = {
  title: "Scheduling. Waiting. Rescheduling.",
  body:
    "Every new car, every scratch repair, every season-you book a photographer again. Wait days or weeks. Reschedule when life happens. Plus $150-300 per session. Shoturo: upload now, done in minutes.",
};
