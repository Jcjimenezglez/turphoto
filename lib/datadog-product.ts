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

export function trackSignedIn(params: {
  clerkUserId: string;
  snapshot: FirstTouchAttribution | null;
}): void {
  if (typeof window === "undefined") return;
  datadogRum.setUser({ id: params.clerkUserId });
  applyFirstTouchContext(params.snapshot);
  datadogRum.addAction("signed_in", contextFromFirstTouch(params.snapshot));
}

export function trackBeginCheckout(params: { priceId: string }): void {
  if (typeof window === "undefined") return;
  datadogRum.addAction("begin_checkout", { price_id: params.priceId });
}

export function trackPurchase(params: { sessionId: string }): void {
  if (typeof window === "undefined") return;
  datadogRum.addAction("purchase", { stripe_session_id: params.sessionId });
}
