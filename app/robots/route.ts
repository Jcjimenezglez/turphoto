import { NextResponse } from "next/server";

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://shoturo.com";

export async function GET() {
  const robots = `# https://www.robotstxt.org/robotstxt.html
User-agent: *
Allow: /

# App / account (not for organic landing)
Disallow: /home
Disallow: /history
Disallow: /billing
Disallow: /dashboard
Disallow: /create
Disallow: /settings

# Next.js build assets (old deploy chunks 404 after redeploy; not indexable)
Disallow: /_next/

# Programmatic & transactional
Disallow: /api/
Disallow: /auth/
Disallow: /checkout/
Disallow: /share/

# Sitemap for Google Search Console / Bing — submit: ${BASE_URL}/sitemap.xml
Sitemap: ${BASE_URL}/sitemap.xml
`;

  return new NextResponse(robots, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=300, s-maxage=900",
    },
  });
}
