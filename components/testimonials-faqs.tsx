import { ChevronDown } from "lucide-react";
import { TESTIMONIALS_FAQ_ITEMS } from "@/lib/faq-data";
import { MARKETING_SECTION, MARKETING_SHELL } from "@/lib/marketing-section";

export function TestimonialsFaqs() {
  return (
    <section id="faqs" className={MARKETING_SECTION.bandPlain}>
      <div className={MARKETING_SHELL}>
        <div className={MARKETING_SECTION.headerCenter}>
          <p className={MARKETING_SECTION.kicker}>FAQs</p>
          <h2 className={MARKETING_SECTION.title}>Frequently asked questions</h2>
        </div>
        <div className="mx-auto max-w-2xl space-y-2">
          {TESTIMONIALS_FAQ_ITEMS.map((item) => (
            <details
              key={item.question}
              className="group rounded-lg border border-border bg-card px-5 py-4 text-left"
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-2 font-medium text-foreground">
                {item.question}
                <ChevronDown className="h-4 w-4 shrink-0 transition-transform group-open:rotate-180" />
              </summary>
              <p className="mt-4 text-sm leading-relaxed text-muted-foreground">{item.answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
