import { ChevronDown } from "lucide-react";

const FAQ_ITEMS = [
  {
    question: "How does Shoturo work?",
    answer:
      "Shoturo is an AI car photo editor built for fast automotive photography results. Upload your car photo from your driveway or garage, choose a look, and Shoturo handles car background replacement and lighting enhancement automatically. You get polished images in minutes, ready to export and use. Works for Turo listings, private car sales, and dealership inventory.",
  },
  {
    question: "Do I need a photographer?",
    answer:
      "No. Our AI car photo editor helps you skip the cost and delay of a traditional photo shoot. You can take a photo with your phone and get results that look like professional automotive photography without hiring a photographer or setting up extra equipment.",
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
      "Yes. Sedans, SUVs, sports cars, trucks - any vehicle. Our AI car background replacement preserves your car's make, model, color, and details while improving the scene behind it. Custom wheels, wraps, and accessories stay intact.",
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
      "Yes. Professional car photos and well-edited car photos usually get more attention, build trust faster, and improve conversion on listing platforms. One extra trip per year can often cover the cost of your package.",
  },
  {
    question: "Can I use Shoturo for selling my car?",
    answer:
      "Yes. Shoturo helps you create professional car listing photos with a car photo editor for private sales, so your vehicle looks polished on Facebook Marketplace, CarGurus, and similar sites. Better photos help cars sell faster and can support a stronger asking price.",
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
