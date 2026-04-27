/**
 * First-touch marketing attribution (URLs, UTMs, gclid).
 * Used client-side for capture and server-side for validation / Mixpanel.
 */

export type AcquisitionChannel =
  | "google_ads"
  | "paid_search_other"
  | "paid_social"
  | "organic_search"
  | "organic_social"
  | "referral"
  | "email"
  | "direct"
  | "other";

export type FirstTouchAttribution = {
  landingPath: string;
  landingUrl: string;
  referrer: string | null;
  utmSource: string | null;
  utmMedium: string | null;
  utmCampaign: string | null;
  utmContent: string | null;
  utmTerm: string | null;
  gclid: string | null;
  gbraid: string | null;
  wbraid: string | null;
  msclkid: string | null;
  fbclid: string | null;
  capturedAt: string;
  userAgent: string;
  language: string;
};

function pickParam(
  params: URLSearchParams,
  key: string
): string | null {
  const v = params.get(key);
  if (!v?.trim()) return null;
  return v.trim().slice(0, 512);
}

/**
 * Build first-touch snapshot from the current browser context.
 * Call only on the client.
 */
export function captureFirstTouchFromWindow(): FirstTouchAttribution {
  if (typeof window === "undefined") {
    throw new Error("captureFirstTouchFromWindow is client-only");
  }
  const loc = window.location;
  const params = new URLSearchParams(loc.search);
  return {
    landingPath: `${loc.pathname}${loc.search}${loc.hash}`.slice(0, 2048),
    landingUrl: loc.href.slice(0, 2048),
    referrer: document.referrer?.trim() ? document.referrer.slice(0, 2048) : null,
    utmSource: pickParam(params, "utm_source"),
    utmMedium: pickParam(params, "utm_medium"),
    utmCampaign: pickParam(params, "utm_campaign"),
    utmContent: pickParam(params, "utm_content"),
    utmTerm: pickParam(params, "utm_term"),
    gclid: pickParam(params, "gclid"),
    gbraid: pickParam(params, "gbraid"),
    wbraid: pickParam(params, "wbraid"),
    msclkid: pickParam(params, "msclkid"),
    fbclid: pickParam(params, "fbclid"),
    capturedAt: new Date().toISOString(),
    userAgent:
      typeof navigator !== "undefined"
        ? navigator.userAgent.slice(0, 512)
        : "",
    language:
      typeof navigator !== "undefined"
        ? (navigator.language || "").slice(0, 32)
        : "",
  };
}

function hostFromUrl(url: string | null): string | null {
  if (!url) return null;
  try {
    return new URL(url).hostname.toLowerCase();
  } catch {
    return null;
  }
}

/**
 * Coarse device / form factor label from user agent (best-effort, no heavy parsing).
 */
export function inferDeviceCategory(
  userAgent: string | null | undefined
): "mobile" | "tablet" | "desktop" | "unknown" {
  if (!userAgent?.trim()) return "unknown";
  const ua = userAgent.toLowerCase();
  if (/(tablet|ipad|playbook|silk)|(android(?!.*mobi))/i.test(ua)) {
    return "tablet";
  }
  if (
    /Mobile|iP(hone|od)|IEMobile|WPDesktop|BlackBerry|Opera Mini|webOS/i.test(ua)
  ) {
    return "mobile";
  }
  return "desktop";
}

/**
 * Rule-based acquisition channel from first-touch fields.
 */
export function inferAcquisitionChannel(
  a: FirstTouchAttribution
): AcquisitionChannel {
  const utmMedium = a.utmMedium?.toLowerCase() ?? "";
  const utmSource = a.utmSource?.toLowerCase() ?? "";

  if (a.gclid || a.gbraid || a.wbraid) {
    return "google_ads";
  }

  if (
    utmMedium === "cpc" ||
    utmMedium === "ppc" ||
    utmMedium === "paid" ||
    utmMedium === "paidsearch"
  ) {
    if (utmSource.includes("google")) return "google_ads";
    return "paid_search_other";
  }

  if (
    utmMedium === "paid" ||
    utmMedium === "paidsocial" ||
    utmMedium === "paid_social"
  ) {
    return "paid_social";
  }

  if (a.fbclid) {
    return "paid_social";
  }

  if (a.msclkid) {
    return "paid_search_other";
  }

  if (utmMedium === "email" || utmMedium === "newsletter") {
    return "email";
  }

  if (utmMedium === "organic" && utmSource.includes("google")) {
    return "organic_search";
  }

  const refHost = hostFromUrl(a.referrer);
  if (refHost) {
    if (
      refHost === "www.google.com" ||
      refHost === "google.com" ||
      refHost.endsWith(".google.com")
    ) {
      return "organic_search";
    }
    if (
      refHost.includes("bing.com") ||
      refHost.includes("yahoo.com") ||
      refHost.includes("duckduckgo.com")
    ) {
      return "organic_search";
    }
    if (
      refHost.includes("facebook.") ||
      refHost.includes("instagram.") ||
      refHost.includes("t.co") ||
      refHost.includes("twitter.") ||
      refHost.includes("linkedin.") ||
      refHost.includes("tiktok.")
    ) {
      return "organic_social";
    }
    return "referral";
  }

  if (!a.referrer && !a.utmSource && !a.utmMedium) {
    return "direct";
  }

  return "other";
}

export const ATTRIBUTION_STORAGE_KEY = "shoturo_first_touch_v1" as const;
export const ATTRIBUTION_SYNCED_USER_KEY =
  "shoturo_mp_attribution_synced_user" as const;
