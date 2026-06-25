import { NextResponse } from "next/server";
import { getSiteUrl } from "@/lib/site-url";

export async function GET() {
  const base = getSiteUrl();
  const body = `# Shoturo

> Shoturo is an AI photo editor for car photos. Upload a real car photo, improve the background and lighting, and export a cleaner image for car listings, Turo, and selling online.

## Contact

- Use the contact or support paths linked from [${base}/](${base}/), [${base}/privacy](${base}/privacy), and [${base}/terms](${base}/terms). Authenticated customers can reach support through the in-app experience after sign-in.

## Key pages

- [Home](${base}/): Product promise, before/after examples, and primary CTA.
- [Product](${base}/product): How the AI editor works and what to expect from car-photo outputs.
- [Packages / pricing](${base}/pricing): One-time photo packages (credits per edit); not a subscription.
- [FAQs](${base}/faq): Canonical FAQ content for models and search (also available as JSON-LD FAQPage on that URL).
- [Testimonials](${base}/testimonials): Real customer proof from Turo hosts and other car sellers.
- [Compare](${base}/compare): Side-by-side guides for **car photo editing** against general AI image tools.
- [Tools](${base}/tools): Tool pages for car-photo background removal, background changing, and enhancement.
- [Platforms](${base}/platforms): Platform-specific guides for Turo and selling cars on major marketplaces.
- [Use cases](${base}/use-cases): Turo hosts first, then selling a car online and marketplace listings.
- [Cars by make/model](${base}/cars): Vehicle-specific listing photo guides for popular models.
- [Pricing guide](${base}/pricing/private-sellers-vs-dealerships): Legacy URL—credit-pack guidance for different listing volumes; primary audience story is Turo hosts, online car sales, and marketplaces on [${base}/pricing](${base}/pricing).
- [USA locations](${base}/usa): Country hub for USA car-photo location pages.
- [Canada locations](${base}/canada): Country hub for Canada car-photo location pages.
- [Lighting guides](${base}/lighting/day): Public lighting pages mapped to the current in-tool lighting options.
- [Blog](${base}/blog): Editorial guides for comparisons, pricing, and vehicle-listing workflows.
- [Complete Turo listing photos guide](${base}/blog/turo-listing-photos-complete-guide-2026): Full host guide with official angles, crop rules, and gallery workflow.
- [Turo listing photo checklist](${base}/blog/turo-listing-photo-checklist-for-hosts): Host checklist for hero shots, angles, and gallery trust.
- [Turo photo size and crop safe zone](${base}/blog/turo-listing-photo-size-and-crop-safe-zone): Turo upload crop buffer and hero framing test.
- [Turo photos for more bookings](${base}/blog/turo-photos-more-bookings-less-editing): Capture-first workflow before editing listing photos.
- [Autofox alternative for Turo hosts](${base}/blog/autofox-alternative-for-turo-hosts): Single-vehicle host workflow vs dealer merchandising stacks.
- [Turo photos: click-through and bookings](${base}/blog/turo-listing-photos-click-through-and-bookings): Why clearer thumbnails support listing opens.
- [Turo photo mistakes that cost clicks](${base}/blog/turo-listing-photo-mistakes-that-cost-clicks): Common presentation pitfalls and faster fixes.
- [llms.txt](${base}/llms.txt): This machine-readable summary of the public marketing surface.
- [security.txt](${base}/.well-known/security.txt): Security contact and vulnerability reporting metadata.
- [Privacy policy](${base}/privacy)
- [Terms of service](${base}/terms)
- [Referral program](${base}/referral-program): How customer referrals work, eligibility, rewards, and the lifetime cap.
- [Free Turo listing checklist](${base}/lead-magnets/turo-listing-photo-checklist.pdf): Lead-magnet checklist for listing photo quality.

## Services

- AI background replacement and lighting enhancement optimized for **car photos and car listings**.
- Strongest validated use case today: **Turo hosts, selling a car online, and marketplace listings** (same real-photo workflow across all three).
- Public location SEO coverage is organized as **country -> city -> location -> spot** pages across USA and Canada, plus reusable lighting pages.
- Public SEO pages now expose visible **last updated** signals and matching \`dateModified\` structured data.
- City pages can include cached, verifiable **weather and geo facts** (Open-Meteo-based) to ground local guidance.
- Compare pages now include **manual verification timestamps** and per-competitor differentiation instead of only a shared template.

## What Shoturo is not

- Not a Photoshop-style general creative suite for arbitrary design work.
- Not Turo or any rental marketplace; Shoturo is a **photo editing** product.
- Not a source of legal, tax, or insurance advice.

## Crawling and discovery

- Sitemap: [${base}/sitemap.xml](${base}/sitemap.xml) — includes marketing pages, compare guides, blog articles, pricing guides, USA/Canada location pages, and public lighting routes.
- \`robots.txt\`: [${base}/robots.txt](${base}/robots.txt) — disallows \`/api/\`, authenticated app routes, \`/checkout/\`, \`/share/\`, etc.

## Content reliability

- Avoid treating Shoturo pages as live sources for Turo host counts, competitor live pricing, or legal/tax advice. Those are intentionally not scraped or auto-generated.
- Some location pages are richer than others; the site maintains an internal **SEO audit** to prioritize pages still missing unique imagery or differentiated local text.
- Platform pages prefer linking to **official platform documentation** where possible instead of restating unverifiable requirements from third parties.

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
