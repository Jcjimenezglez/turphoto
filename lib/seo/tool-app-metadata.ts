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
  title: "Edit History | Automotive Photo Editor | Shoturo",
  description:
    "Your improved car listing photos from the last 7 days. Change backgrounds and fix lighting on real uploads.",
  path: "/photos?tab=history",
  indexable: false,
});

export const TOOL_PHOTOS_PAGE_METADATA = buildPageMetadata({
  title: "Photos | Automotive Photo Editor | Shoturo",
  description:
    "Garage folders you keep, plus History from the last 7 days. Saved listing photos stay with the car.",
  path: "/photos",
  indexable: false,
});

export const TOOL_GARAGE_PAGE_METADATA = buildPageMetadata({
  title: "Garage | Automotive Photo Editor | Shoturo",
  description:
    "Cars you keep in Shoturo. Saved listing photos stay with the car and are not deleted with 7-day History.",
  path: "/photos",
  indexable: false,
});
