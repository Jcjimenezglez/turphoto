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
    description: "Add 1-15 photos from your driveway or garage. Set location and lighting.",
    image: "/what-you-get/upload.png",
    imageMobile: "/what-you-get/upload-mobile.png",
    alt: "Upload your car photos",
  },
  {
    title: "Pick Location",
    description: "Choose a background or use Pick for me. Ocean view, urban, marina, and more.",
    image: "/what-you-get/pick-location.png",
    imageMobile: "/what-you-get/pick-location-mobile.png",
    alt: "Pick location for your car",
  },
  {
    title: "Pick Lighting",
    description: "Day, sunrise, sunset, cloudy, or indoor. Or let us pick the best for your car.",
    image: "/what-you-get/pick-lighting.png",
    imageMobile: "/what-you-get/pick-lighting-mobile.png",
    alt: "Pick lighting for your car photos",
  },
  {
    title: "Export",
    description: "Turo-ready format in one click. Download or share.",
    image: "/what-you-get/export.png",
    imageMobile: "/what-you-get/export-mobile.png",
    alt: "Turo-ready export",
  },
];

export const LANDING_PAIN_COPY = {
  title: "Scheduling. Waiting. Rescheduling.",
  body:
    "Every new car, every scratch repair, every season-you book a photographer again. Wait days or weeks. Reschedule when life happens. Plus $150-300 per session. Shoturo: upload now, done in minutes.",
};
