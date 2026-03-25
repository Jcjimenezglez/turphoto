import { NextResponse } from "next/server";
import { getSiteUrl } from "@/lib/site-url";

export async function GET() {
  const base = getSiteUrl();
  const body = `# Shoturo

> Shoturo is an AI car photo editor for Turo hosts, private sellers, and dealerships. Upload a phone or driveway photo, pick backgrounds and lighting, and export listing-ready vehicle images in minutes—without hiring a photographer.

## Contact

- Use the contact or support paths linked from [${base}/](${base}/), [${base}/privacy](${base}/privacy), and [${base}/terms](${base}/terms). Authenticated customers can reach support through the in-app experience after sign-in.

## Key pages

- [Home](${base}/): Product promise, before/after examples, and primary CTA.
- [Product](${base}/product): How the AI editor works and what to expect from outputs.
- [Packages / pricing](${base}/pricing): One-time photo packages (credits per edit); not a subscription.
- [FAQs](${base}/faq): Canonical FAQ content for models and search (also available as JSON-LD FAQPage on that URL).
- [Testimonials](${base}/testimonials): Host quotes with references to public Turo listings.
- [Compare](${base}/compare): Hub listing side-by-side guides (Shoturo vs ChatGPT, Midjourney, Car Photo Booth, and other AI image tools) for **car listing photos**—each guide is a dedicated URL under \`/compare/shoturo-vs-*\`.
- [USA guides](${base}/usa): Hub for US-focused location, lighting, and Turo checklist content.
- [Privacy policy](${base}/privacy)
- [Terms of service](${base}/terms)

## Services

- AI background replacement and lighting enhancement optimized for **vehicle listing photos**.
- Outputs intended for Turo and similar marketplaces (export-oriented workflow in the product).

## What Shoturo is not

- Not a generic AI image editor for arbitrary subjects—it is tuned for **cars and listing use cases**.
- Not Turo or any rental marketplace; Shoturo is a **photo editing** product.
- Not a source of legal, tax, or insurance advice.

## Crawling and discovery

- Sitemap: [${base}/sitemap.xml](${base}/sitemap.xml) — includes marketing pages, all \`/compare/*\` guides, and USA programmatic SEO URLs.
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
