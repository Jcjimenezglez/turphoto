/**
 * Best-effort geo / client IP from edge or Node request headers (Vercel, proxies).
 * Used for analytics enrichment only.
 */

export function getClientIpFromRequest(request: Request): string | null {
  const xff = request.headers.get("x-forwarded-for");
  if (xff) {
    const first = xff.split(",")[0]?.trim();
    if (first) return first;
  }
  const realIp = request.headers.get("x-real-ip")?.trim();
  if (realIp) return realIp;
  return null;
}

/**
 * Vercel injects ISO 3166-1 alpha-2 when available.
 * @see https://vercel.com/docs/edge-network/headers#x-vercel-ip-country
 */
export function getVercelCountryCode(request: Request): string | null {
  const raw = request.headers.get("x-vercel-ip-country")?.trim();
  if (!raw) return null;
  const upper = raw.toUpperCase();
  if (upper.length === 2 && /^[A-Z]{2}$/.test(upper)) {
    return upper;
  }
  return null;
}
