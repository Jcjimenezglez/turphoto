import { ChevronDown } from "lucide-react";

const PRICING_FAQ_ITEMS = [
  {
    question: "How do packages work?",
    answer:
      "One paid photo = one finished edit. When you buy a package, it adds a set number of photos to your account. Use them whenever you need. Each new edit or retry uses one photo.",
  },
  {
    question: "Is Shoturo a free AI photo editor?",
    answer:
      "No. Shoturo is a paid AI photo editor. You buy a package of credits; each finished photo uses one credit. There's no free tier, but pricing is structured so the cost is often offset by one extra rental or sale.",
  },
  {
    question: "Why use Shoturo instead of a generic photo editor?",
    answer:
      "Generic AI photo editors aren't built for cars. Shoturo is photo ai software and a best ai photo app for vehicle shots—background replacement, lighting, and export are tuned for Turo listings, private sales, and dealership inventory. For professional car photo editing, it's built for that.",
  },
  {
    question: "Do my photos expire?",
    answer:
      "No. Your remaining photos stay on your account until you use them.",
  },
  {
    question: "Can I buy more photos later?",
    answer:
      "Yes. If you run out, just add more photos. You keep access to your account, history, and previous edits even at 0.",
  },
  {
    question: "Is this a subscription?",
    answer:
      "No. No monthly fee, no auto-renewal, and no subscription pressure.",
  },
  {
    question: "What payment methods do you accept?",
    answer:
      "We use Stripe for secure checkout. All major credit and debit cards (Visa, Mastercard, Amex) are accepted.",
  },
  {
    question: "Which package is best for one car?",
    answer:
      "Casual host is enough for most single listings. If you want extra room for retries, alternate backgrounds, or a second vehicle, Semi-pro is the safer choice.",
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
    question: "Can I use my photos across multiple cars?",
    answer:
      "Yes. Your remaining photos live on your account, so you can use them for one car or spread them across your whole fleet.",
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
