/** Public inbox for product questions and support. */
export const CONTACT_EMAIL = "julio@shoturo.com" as const;

export function getContactMailto(): string {
  return `mailto:${CONTACT_EMAIL}`;
}

/** Canonical site origin for metadata and JSON-LD (no trailing slash). */
export function getSiteUrl(): string {
  return (process.env.NEXT_PUBLIC_SITE_URL ?? "https://shoturo.com").replace(/\/$/, "");
}
