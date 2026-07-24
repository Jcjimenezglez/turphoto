import Link from "next/link";
import { ChevronDown } from "lucide-react";
import { LANDING_FAQ_ITEMS } from "@/lib/faq-data";
import { HOME_FAQ_QUESTION_KEYS, HOME_SECTION, HOME_SHELL } from "@/lib/landing-home";

export function LandingHomeFaqs() {
  const items = LANDING_FAQ_ITEMS.filter((item) =>
    (HOME_FAQ_QUESTION_KEYS as readonly string[]).includes(item.question)
  );

  return (
    <section id="faqs" className={HOME_SECTION.bandPlain}>
      <div className={HOME_SHELL}>
        <div className={HOME_SECTION.headerCenter}>
          <p className={HOME_SECTION.eyebrow}>FAQs</p>
          <h2 className={`${HOME_SECTION.title} mx-auto`}>Questions before you buy</h2>
          <p className={`${HOME_SECTION.body} mx-auto`}>
            Short answers on how Shoturo works and what you get with a plan.
          </p>
        </div>
        <div className="mx-auto max-w-2xl space-y-2">
          {items.map((item) => (
            <details
              key={item.question}
              className="group rounded-xl border border-black/[0.08] bg-background px-5 py-4 text-left"
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-2 font-medium text-foreground">
                {item.question}
                <ChevronDown className="h-4 w-4 shrink-0 transition-transform group-open:rotate-180" />
              </summary>
              <p className="mt-4 text-sm leading-relaxed text-muted-foreground">{item.answer}</p>
            </details>
          ))}
        </div>
        <p className="mt-8 text-center text-sm text-muted-foreground">
          Need more detail?{" "}
          <Link
            href="/faq"
            className="font-medium text-foreground underline underline-offset-4"
          >
            Browse the full FAQ
          </Link>
          .
        </p>
      </div>
    </section>
  );
}
