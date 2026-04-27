import type { FirstTouchAttribution } from "@/lib/attribution";

function str(v: unknown, max: number): string {
  if (typeof v !== "string") return "";
  return v.trim().slice(0, max);
}

function optStr(v: unknown, max: number): string | null {
  const s = str(v, max);
  return s ? s : null;
}

/**
 * Accepts JSON from localStorage or null; returns a safe object or null if unusable.
 */
export function parseStoredFirstTouch(input: unknown): FirstTouchAttribution | null {
  if (input == null) return null;
  if (typeof input !== "object" || Array.isArray(input)) return null;
  const o = input as Record<string, unknown>;
  const landingPath = str(o.landingPath, 2048);
  const landingUrl = str(o.landingUrl, 2048);
  if (!landingPath && !landingUrl) return null;
  return {
    landingPath: landingPath || "/",
    landingUrl: landingUrl || "/",
    referrer: optStr(o.referrer, 2048),
    utmSource: optStr(o.utmSource, 512),
    utmMedium: optStr(o.utmMedium, 512),
    utmCampaign: optStr(o.utmCampaign, 512),
    utmContent: optStr(o.utmContent, 512),
    utmTerm: optStr(o.utmTerm, 512),
    gclid: optStr(o.gclid, 512),
    gbraid: optStr(o.gbraid, 512),
    wbraid: optStr(o.wbraid, 512),
    msclkid: optStr(o.msclkid, 512),
    fbclid: optStr(o.fbclid, 512),
    capturedAt: str(o.capturedAt, 40) || new Date().toISOString(),
    userAgent: str(o.userAgent, 512),
    language: str(o.language, 32),
  };
}

export function firstTouchFromRequestHeaders(
  request: Request
): FirstTouchAttribution {
  const referer = request.headers.get("referer")?.trim() ?? "";
  let landingPath = "/";
  let landingUrl = "";
  try {
    if (referer) {
      const u = new URL(referer);
      landingPath = `${u.pathname}${u.search}`.slice(0, 2048);
      landingUrl = referer.slice(0, 2048);
    }
  } catch {
    // keep defaults
  }
  const ua = request.headers.get("user-agent")?.slice(0, 512) ?? "";
  const lang =
    request.headers.get("accept-language")?.split(",")[0]?.trim().slice(0, 32) ??
    "";
  return {
    landingPath,
    landingUrl,
    referrer: null,
    utmSource: null,
    utmMedium: null,
    utmCampaign: null,
    utmContent: null,
    utmTerm: null,
    gclid: null,
    gbraid: null,
    wbraid: null,
    msclkid: null,
    fbclid: null,
    capturedAt: new Date().toISOString(),
    userAgent: ua,
    language: lang,
  };
}
