export type HomeGalleryMosaicSlot = "default" | "wide" | "tall" | "feature";

export const HOME_GALLERY_DISPLAY_COUNT = 14;

/** Repeating desktop mosaic — dense grid without manual pixel placement. */
export const HOME_GALLERY_DESKTOP_MOSAIC: HomeGalleryMosaicSlot[] = [
  "feature",
  "default",
  "tall",
  "default",
  "wide",
  "default",
  "default",
  "tall",
  "default",
  "wide",
  "default",
  "default",
  "default",
  "wide",
];

export const HOME_GALLERY_DESKTOP_SLOT_CLASS: Record<HomeGalleryMosaicSlot, string> = {
  default: "col-span-1 row-span-1",
  wide: "col-span-2 row-span-1",
  tall: "col-span-1 row-span-2",
  feature: "col-span-2 row-span-2",
};
