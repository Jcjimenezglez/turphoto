export function getSiteUrl() {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  return configured || "https://shoturo.com";
}

export function toSiteUrl(path: string) {
  return new URL(path, getSiteUrl()).toString();
}
