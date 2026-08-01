import { PRICING_FAQ_ITEMS } from "@/lib/faq-data";
import { MARKETING_SECTION, MARKETING_SHELL_WIDE } from "@/lib/marketing-section";

export function PricingFaqs() {
  return (
    <section id="faqs" className={MARKETING_SECTION.bandPlain}>
      <div className={MARKETING_SHELL_WIDE}>
        <div className="grid gap-10 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-16">
          <div>
            <p className={MARKETING_SECTION.kicker}>FAQs</p>
            <h2 className={MARKETING_SECTION.title}>Frequently asked questions</h2>
            <p className="mt-4 text-base leading-relaxed text-muted-foreground">
              Credits, checkout, and how Shoturo pricing compares to subscriptions or dealer
              merchandising contracts.
            </p>
          </div>
          <div className="space-y-2">
            {PRICING_FAQ_ITEMS.map((item) => (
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
