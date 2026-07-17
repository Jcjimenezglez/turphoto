import { ChevronDown } from "lucide-react";
import { MARKETING_SHELL_NARROW } from "@/lib/marketing-section";

export type FaqAccordionItem = {
  question: string;
  answer: string;
};

type Props = {
  items: FaqAccordionItem[];
  /** Defaults to "faqs" */
  id?: string;
};

/**
 * Same FAQ UI as landing/product pages: bordered `<details>` accordions.
 */
export function FaqAccordionSection({ items, id = "faqs" }: Props) {
  return (
    <section id={id} className="w-full py-16 md:py-20">
      <div className={MARKETING_SHELL_NARROW}>
        <div className="mx-auto mb-12 max-w-2xl text-center">
          <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-muted-foreground">FAQs</p>
          <h2 className="mt-3 text-2xl font-semibold tracking-tight text-foreground md:text-3xl">Common questions</h2>
        </div>
        <div className="space-y-2">
          {items.map((item) => (
            <details
              key={item.question}
              className="group rounded-xl border border-border bg-card px-6 py-4"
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
