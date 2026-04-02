import { NextResponse } from "next/server";
import { getSiteUrl } from "@/lib/site-url";

export async function GET() {
  const base = getSiteUrl();
  const body = `# Shoturo

> Shoturo is an AI photo editor for product and listing photos. Upload a real photo, improve the background and lighting, and export a cleaner image for ecommerce, marketplaces, and car listings.

## Contact

- Use the contact or support paths linked from [${base}/](${base}/), [${base}/privacy](${base}/privacy), and [${base}/terms](${base}/terms). Authenticated customers can reach support through the in-app experience after sign-in.

## Key pages

- [Home](${base}/): Product promise, before/after examples, and primary CTA.
- [Product](${base}/product): How the AI editor works and what to expect from outputs.
- [Packages / pricing](${base}/pricing): One-time photo packages (credits per edit); not a subscription.
- [FAQs](${base}/faq): Canonical FAQ content for models and search (also available as JSON-LD FAQPage on that URL).
- [Testimonials](${base}/testimonials): Real customer proof, currently strongest in the Turo / car-listing workflow.
- [Compare](${base}/compare): Side-by-side guides for **product and listing photo workflows** against general AI image tools.
- [Tools](${base}/tools): Tool pages for background removal, background changing, and photo enhancement.
- [Platforms](${base}/platforms): Platform-specific listing photo guides (Shopify, Amazon, eBay, Facebook Marketplace, Turo).
- [Use cases](${base}/use-cases): Use-case pages for ecommerce product photos, marketplace listings, and selling cars online.
- [Blog](${base}/blog): Placeholder route for future editorial content.
- [Privacy policy](${base}/privacy)
- [Terms of service](${base}/terms)

## Services

- AI background replacement and lighting enhancement optimized for **product and listing photos**.
- Strongest validated use case today: **car listings and Turo-host workflows** inside the broader listing-photo positioning.

## What Shoturo is not

- Not a Photoshop-style general creative suite for arbitrary design work.
- Not Turo or any rental marketplace; Shoturo is a **photo editing** product.
- Not a source of legal, tax, or insurance advice.

## Crawling and discovery

- Sitemap: [${base}/sitemap.xml](${base}/sitemap.xml) — includes marketing pages, compare guides, and the current \`tools\`, \`platforms\`, \`use-cases\`, and \`blog\` routes.
- \`robots.txt\`: [${base}/robots.txt](${base}/robots.txt) — disallows \`/api/\`, authenticated app routes, \`/checkout/\`, \`/share/\`, etc.

## Optional

- App-only routes (e.g. \`/home\`, \`/history\`, \`/billing\`) require authentication and are not primary marketing documentation for LLM summarization.
`;

  return new NextResponse(body, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=300, s-maxage=900",
    },
  });
}
