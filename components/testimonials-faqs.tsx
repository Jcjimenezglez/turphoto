import { ChevronDown } from "lucide-react";
import { TESTIMONIALS_FAQ_ITEMS } from "@/lib/faq-data";
import { MARKETING_SHELL_NARROW } from "@/lib/marketing-section";

export function TestimonialsFaqs() {
  return (
    <section id="faqs" className="w-full py-16 md:py-20">
      <div className={MARKETING_SHELL_NARROW}>
        <div className="mb-10 max-w-2xl text-left md:mb-12">
          <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-muted-foreground">FAQs</p>
          <h2 className="mt-3 text-2xl font-semibold tracking-tight text-foreground md:text-3xl">
            Frequently asked questions
          </h2>
        </div>
        <div className="space-y-2">
          {TESTIMONIALS_FAQ_ITEMS.map((item) => (
            <details
              key={item.question}
              className="group rounded-xl border border-border bg-card px-6 py-4"
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-2 font-medium text-foreground">
                {item.question}
                <ChevronDown className="h-4 w-4 shrink-0 transition-transform group-open:rotate-180" />
              </summary>
              <p className="mt-4 text-sm text-muted-foreground leading-relaxed">
                {item.answer}
              </p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
