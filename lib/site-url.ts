/** Canonical site origin for metadata and JSON-LD (no trailing slash). */
export function getSiteUrl(): string {
  return (process.env.NEXT_PUBLIC_SITE_URL ?? "https://shoturo.com").replace(/\/$/, "");
}
