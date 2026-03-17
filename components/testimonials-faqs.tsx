import { ChevronDown } from "lucide-react";

const TESTIMONIALS_FAQ_ITEMS = [
  {
    question: "Are these real Turo hosts?",
    answer:
      "Yes. Every testimonial links to a verified Turo listing. You can click through to see their car, reviews, and listing in full.",
  },
  {
    question: "Do hosts use Shoturo for Turo photography?",
    answer:
      "Yes. Hosts use Shoturo for Turo photography and ai photography for cars—without hiring a Turo photographer. They upload driveway shots and get results that look like Turo professional photos and ai professional photo quality. It's an AI photo shoot alternative.",
  },
  {
    question: "Do better photos really get more rentals?",
    answer:
      "Yes. Hosts report more views, higher conversion, and often better daily rates. Professional car photos and cleanly edited car photos stand out in search and help renters trust the listing faster.",
  },
  {
    question: "What do hosts say about the results?",
    answer:
      "Hosts say the AI car photo editor saves them time and money while still delivering polished results. They like how car background replacement makes a driveway photo look like a professional shoot, without scheduling, travel, or a big photography bill.",
  },
  {
    question: "Can I see before and after examples?",
    answer:
      "Yes. Visit our Product page for galleries and location examples. You can slide between original and improved to see the transformation.",
  },
  {
    question: "Does it work for different types of cars?",
    answer:
      "Yes. Sedans, SUVs, sports cars, trucks—the hosts you see use it across many vehicle types. The AI preserves your car's details and swaps only the background.",
  },
  {
    question: "Is the 4.7 star rating real?",
    answer:
      "It reflects feedback from Turo hosts who have used Shoturo. We display verified testimonials with links to their live listings.",
  },
];

export function TestimonialsFaqs() {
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
