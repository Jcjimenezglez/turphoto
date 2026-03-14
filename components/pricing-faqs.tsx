import { ChevronDown } from "lucide-react";

const PRICING_FAQ_ITEMS = [
  {
    question: "How do credits work?",
    answer:
      "One credit = one enhanced photo. When you buy a plan, you get a set number of credits. Use them whenever you need—each time you enhance a photo or retry with a different background, one credit is used.",
  },
  {
    question: "Do credits expire?",
    answer:
      "No. Your credits never expire. Buy once, use whenever you need—whether that's next week or next year.",
  },
  {
    question: "Can I buy more credits later?",
    answer:
      "Yes. You can add credit packs anytime. If you run out, purchase more without losing access to your account or previous work.",
  },
  {
    question: "Is this a subscription or one-time purchase?",
    answer:
      "One-time purchase. Pay once, own your credits. No monthly fees, no auto-renewal, no surprises.",
  },
  {
    question: "What payment methods do you accept?",
    answer:
      "We use Stripe for secure checkout. All major credit and debit cards (Visa, Mastercard, Amex) are accepted.",
  },
  {
    question: "Which plan is best for one car?",
    answer:
      "Casual host (35 credits) or Semi-pro (100 credits) work great for a single listing. Most hosts need 10–15 photos per car. Semi-pro gives you room to experiment with different backgrounds.",
  },
  {
    question: "How many photos do I need for a Turo listing?",
    answer:
      "Turo recommends 10–15 high-quality photos. Exterior angles, interior, and key details. Our plans are sized so you can cover one or more cars with room to retry different looks.",
  },
  {
    question: "Is there a refund policy?",
    answer:
      "We focus on making sure you get great results. If you have technical issues or aren't satisfied, reach out to support—we'll work with you to fix it.",
  },
  {
    question: "Why is Shoturo cheaper than a photographer?",
    answer:
      "No travel, no scheduling, no equipment. You shoot with your phone. Our AI does the heavy lifting. That saves time and cost—typically $150–300 per photographer session—so you get pro results for a fraction of the price.",
  },
  {
    question: "Can I use credits across multiple cars?",
    answer:
      "Yes. Credits are account-level. Use them for any car you list on Turo—one vehicle or a full fleet.",
  },
];

export function PricingFaqs() {
  return (
    <section id="faqs" className="w-full py-16 md:py-20">
      <div className="container mx-auto max-w-2xl px-4 md:px-8">
        <div className="mx-auto max-w-2xl text-center mb-12">
          <p className="text-sm font-semibold uppercase tracking-widest text-muted-foreground">FAQs</p>
          <h2 className="mt-3 text-2xl font-bold text-foreground md:text-4xl">
            Frequently asked questions
          </h2>
        </div>
        <div className="space-y-2">
          {PRICING_FAQ_ITEMS.map((item) => (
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
