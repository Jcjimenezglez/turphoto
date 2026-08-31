import { buildPageMetadata } from "@/lib/seo/page-metadata";
import { HOME_HERO } from "@/lib/seo/problem-hero-copy";

/** Authenticated app routes — noindex, keyword-aligned titles for browser tabs. */
export const TOOL_HOME_PAGE_METADATA = buildPageMetadata({
  title: "Automotive Photo Editor | Shoturo",
  description: HOME_HERO.description,
  path: "/home",
  indexable: false,
});

export const TOOL_HISTORY_PAGE_METADATA = buildPageMetadata({
  title: "Uploads | Automotive Photo Editor | Shoturo",
  description:
    "Photos you uploaded in the last 7 days. Open one to keep editing backgrounds and lighting.",
  path: "/history",
  indexable: false,
});

export const TOOL_UPLOADS_PAGE_METADATA = buildPageMetadata({
  title: "Uploads | Automotive Photo Editor | Shoturo",
  description:
    "Photos you uploaded in the last 7 days. Open one to keep editing backgrounds and lighting.",
  path: "/uploads",
  indexable: false,
});

export const TOOL_LOCATIONS_PAGE_METADATA = buildPageMetadata({
  title: "Locations | Automotive Photo Editor | Shoturo",
  description: "Place the car in listing-ready locations, grouped by city.",
  path: "/locations",
  indexable: false,
});

export const TOOL_STUDIO_PAGE_METADATA = buildPageMetadata({
  title: "Studio | Automotive Photo Editor | Shoturo",
  description: "Remove the background, keep the original scene, or switch to white, black, and solid studio colors.",
  path: "/studio",
  indexable: false,
});

export const TOOL_LIGHTING_PAGE_METADATA = buildPageMetadata({
  title: "Lighting | Automotive Photo Editor | Shoturo",
  description: "Keep the original light, or switch to sunrise, day, sunset, golden hour, or night.",
  path: "/lighting",
  indexable: false,
});

export const TOOL_EXAMPLES_PAGE_METADATA = buildPageMetadata({
  title: "Examples | Automotive Photo Editor | Shoturo",
  description: "Edited car listing photos you can use as a starting point.",
  path: "/examples",
  indexable: false,
});

export const TOOL_PHOTOS_PAGE_METADATA = buildPageMetadata({
  title: "Garage | Automotive Photo Editor | Shoturo",
  description:
    "Garage folders you keep, plus Uploads from the last 7 days. Saved listing photos stay with the car.",
  path: "/garage",
  indexable: false,
});

export const TOOL_GARAGE_PAGE_METADATA = buildPageMetadata({
  title: "Garage | Automotive Photo Editor | Shoturo",
  description:
    "Cars you keep in Shoturo. Saved listing photos stay with the car and are not deleted with 7-day Uploads.",
  path: "/garage",
  indexable: false,
});
