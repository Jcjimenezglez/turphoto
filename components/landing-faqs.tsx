import { ChevronDown } from "lucide-react";

const FAQ_ITEMS = [
  {
    question: "How does Shoturo work?",
    answer:
      "Upload your car photos from your driveway or garage. Choose a background and lighting. Shoturo uses AI to replace the background and enhance the image to professional quality. Export in Turo-ready format and upload directly to your listing.",
  },
  {
    question: "Do I need a photographer?",
    answer:
      "No. Shoturo replaces the need for a professional photographer. You can shoot your car with a phone in your driveway and get professional-quality photos with Miami or other location backgrounds.",
  },
  {
    question: "Will renters notice the background was changed?",
    answer:
      "The AI keeps your car identical—same color, angles, and details—and swaps only the scene behind it. The result looks like a pro shoot on location. Renters see a polished listing that stands out in search.",
  },
  {
    question: "Can I use photos taken with my phone?",
    answer:
      "Yes. Clear phone photos work great. Avoid blurry or heavily cropped shots. Good lighting and a clean view of the car from the sides, front, or three-quarter angle give the best results.",
  },
  {
    question: "Does it work with any car?",
    answer:
      "Yes. Sedans, SUVs, sports cars, trucks—any vehicle. The AI preserves your car's exact make, model, color, and details. Custom wheels, wraps, and accessories stay intact.",
  },
  {
    question: "How long does each photo take?",
    answer:
      "Usually under a minute per photo. You can process several at once. Results are optimized for web and look great on Turo's listing pages.",
  },
  {
    question: "How many photos can I process?",
    answer:
      "Each package includes a set number of photos. One photo = one finished edit. You can add more anytime, and your remaining photos do not expire.",
  },
  {
    question: "Can I try different backgrounds for the same photo?",
    answer:
      "Yes. Each retry with a new background or lighting uses one photo. You can experiment until you get the look you want, whether that is sunset at the beach, an urban skyline, or a scenic causeway.",
  },
  {
    question: "Do better photos actually get more rentals?",
    answer:
      "Yes. Listings with pro-quality photos get more views, higher conversion, and often command better daily rates. One extra trip per year typically covers the cost of your photo package.",
  },
  {
    question: "What if I'm not happy with the result?",
    answer:
      "You can retry different backgrounds and lighting for the same photo. If you have issues, reach out to our support and we'll help you get the best results.",
  },
];

export function LandingFaqs() {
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
          {FAQ_ITEMS.map((item) => (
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
