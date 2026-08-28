import { datadogRum } from "@datadog/browser-rum";
import {
  inferAcquisitionChannel,
  inferDeviceCategory,
  type FirstTouchAttribution,
} from "@/lib/attribution";

function contextFromFirstTouch(snapshot: FirstTouchAttribution | null) {
  if (!snapshot) {
    return {};
  }
  return {
    acquisition_channel: inferAcquisitionChannel(snapshot),
    device_category: inferDeviceCategory(snapshot.userAgent),
    landing_path: snapshot.landingPath,
    referrer: snapshot.referrer,
    utm_source: snapshot.utmSource,
    utm_medium: snapshot.utmMedium,
    utm_campaign: snapshot.utmCampaign,
    utm_content: snapshot.utmContent,
    utm_term: snapshot.utmTerm,
    gclid: snapshot.gclid,
  };
}

export function applyFirstTouchContext(snapshot: FirstTouchAttribution | null): void {
  if (typeof window === "undefined") return;
  const ctx = contextFromFirstTouch(snapshot);
  for (const [key, value] of Object.entries(ctx)) {
    if (value == null || value === "") continue;
    datadogRum.setGlobalContextProperty(key, value);
  }
}

function addRumAction(name: string, context: Record<string, unknown> = {}): void {
  if (typeof window === "undefined") return;
  datadogRum.addAction(name, context);
}

export function trackSignedIn(params: {
  clerkUserId: string;
  snapshot: FirstTouchAttribution | null;
}): void {
  if (typeof window === "undefined") return;
  datadogRum.setUser({ id: params.clerkUserId });
  applyFirstTouchContext(params.snapshot);
  addRumAction("signed_in", contextFromFirstTouch(params.snapshot));
}

export function trackBeginCheckout(params: { priceId: string }): void {
  addRumAction("begin_checkout", { price_id: params.priceId });
}

export function trackPurchase(params: { sessionId: string }): void {
  addRumAction("purchase", { stripe_session_id: params.sessionId });
}

export function trackUploadStarted(params: { photo_count: number }): void {
  addRumAction("upload_started", params);
}

export function trackUploadSucceeded(params: { photo_count: number }): void {
  addRumAction("upload_succeeded", params);
}

export function trackUploadFailed(params: { photo_count: number; reason?: string }): void {
  addRumAction("upload_failed", params);
}

export function trackEnhanceStarted(params: {
  photo_count: number;
  background?: string | null;
  lighting?: string | null;
  enhance_mode?: string | null;
}): void {
  addRumAction("enhance_started", params);
}

export function trackEnhanceSucceeded(params: { photo_count: number }): void {
  addRumAction("enhance_succeeded", params);
}

export function trackEnhanceFailed(params: { photo_count: number; reason?: string }): void {
  addRumAction("enhance_failed", params);
}

export function trackResultDownloaded(params: {
  photo_count: number;
  resize_preset?: string;
}): void {
  addRumAction("result_downloaded", params);
}

export function trackContinueEditStarted(params: {
  photo_count: number;
  sources: Array<"original" | "enhanced">;
}): void {
  addRumAction("continue_edit_started", params);
}

export function trackGarageSaved(params: {
  photo_count: number;
  new_car: boolean;
}): void {
  addRumAction("garage_saved", params);
}

export function trackPhotosTabViewed(params: { tab: "garage" | "history" }): void {
  addRumAction("photos_tab_viewed", params);
}

export function trackHistoryPhotoMoved(params: { photo_count: number; new_car: boolean }): void {
  addRumAction("history_photo_moved", params);
}

export function trackHistoryPhotoDeleted(params: { photo_count: number }): void {
  addRumAction("history_photo_deleted", params);
}

export function trackGarageFolderRenamed(): void {
  addRumAction("garage_folder_renamed");
}

export function trackGarageFolderDeleted(params: { photo_count: number }): void {
  addRumAction("garage_folder_deleted", params);
}

export function trackGarageCoverSet(): void {
  addRumAction("garage_cover_set");
}

export function trackCreditsBlocked(params: { remaining_photos: number }): void {
  addRumAction("credits_blocked", params);
}
