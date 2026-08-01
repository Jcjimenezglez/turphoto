import { JsonLd } from "@/components/json-ld";
import { normalizeSeoDate } from "@/lib/seo/freshness";
import type { SeoFaqItem } from "@/lib/seo/marketing-pages";
import { buildFaqPageSchema } from "@/lib/seo/schema";
import { getSiteUrl } from "@/lib/site-url";
import { MARKETING_SHELL_WIDE } from "@/lib/marketing-section";

type SolutionFaqSectionProps = {
  items: SeoFaqItem[];
  path: string;
  lastUpdated?: string;
  title?: string;
  description?: string;
};

export function SolutionFaqSection({
  items,
  path,
  lastUpdated,
  title = "Frequently asked questions",
  description,
}: SolutionFaqSectionProps) {
  if (!items.length) return null;

  const siteUrl = getSiteUrl();
  const faqUrl = `${siteUrl}${path}`;
  const faqJsonLd = buildFaqPageSchema(items, {
    url: faqUrl,
    id: `${faqUrl}#faqpage`,
    ...(lastUpdated ? { dateModified: normalizeSeoDate(lastUpdated) } : {}),
  });

  return (
    <section id="faqs" className="w-full py-16 md:py-20">
      <JsonLd data={faqJsonLd} />
      <div className={MARKETING_SHELL_WIDE}>
        <div className="grid gap-10 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-16">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-muted-foreground">
              FAQs
            </p>
            <h2 className="mt-3 text-[1.75rem] font-medium tracking-tight text-foreground md:text-[2.125rem]">
              {title}
            </h2>
            {description ? (
              <p className="mt-4 text-base leading-relaxed text-muted-foreground">
                {description}
              </p>
            ) : null}
          </div>
          <div className="space-y-2">
            {items.map((item) => (
              <details
                key={item.question}
                className="group rounded-xl border border-black/[0.08] bg-card px-5 py-4 text-left"
              >
                <summary className="cursor-pointer list-none font-medium text-foreground">
                  {item.question}
                </summary>
                <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
                  {item.answer}
                </p>
              </details>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
