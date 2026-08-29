/** Keep product-analytics helpers off first-paint graphs. The RUM SDK stays idle-only. */

const loadProduct = () =>
  import(
    /* webpackPrefetch: false, webpackPreload: false */ "@/lib/datadog-product"
  );

export function trackPhotosTabViewed(params: { tab: "garage" | "history" }) {
  void loadProduct().then((mod) => mod.trackPhotosTabViewed(params));
}

export function trackContinueEditStarted(params: {
  photo_count: number;
  sources: Array<"original" | "enhanced">;
}) {
  void loadProduct().then((mod) => mod.trackContinueEditStarted(params));
}

export function trackHistoryPhotoMoved(params: { photo_count: number; new_car: boolean }) {
  void loadProduct().then((mod) => mod.trackHistoryPhotoMoved(params));
}

export function trackHistoryPhotoDeleted(params: { photo_count: number }) {
  void loadProduct().then((mod) => mod.trackHistoryPhotoDeleted(params));
}

export function trackGarageFolderRenamed() {
  void loadProduct().then((mod) => mod.trackGarageFolderRenamed());
}

export function trackGarageFolderDeleted(params: { photo_count: number }) {
  void loadProduct().then((mod) => mod.trackGarageFolderDeleted(params));
}

export function trackGarageCoverSet() {
  void loadProduct().then((mod) => mod.trackGarageCoverSet());
}
