import { ChevronDown } from "lucide-react";
import { LANDING_FAQ_ITEMS } from "@/lib/faq-data";
import { MARKETING_SECTION, MARKETING_SHELL } from "@/lib/marketing-section";

export function LandingFaqs() {
  return (
    <section id="faqs" className="w-full py-14 md:py-16">
      <div className={MARKETING_SHELL}>
        <div className="max-w-2xl">
          <div className={MARKETING_SECTION.header}>
            <p className={MARKETING_SECTION.kicker}>FAQs</p>
            <h2 className={MARKETING_SECTION.title}>Frequently asked questions</h2>
          </div>
          <div className="space-y-2">
            {LANDING_FAQ_ITEMS.map((item) => (
              <details
                key={item.question}
                className="group rounded-lg border border-border bg-background px-5 py-4"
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
      </div>
    </section>
  );
}
