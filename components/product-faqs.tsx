import { ChevronDown } from "lucide-react";

const PRODUCT_FAQ_ITEMS = [
  {
    question: "How does Shoturo work?",
    answer:
      "Shoturo is an AI car photo editor that turns a simple driveway shot into a polished listing image. Upload your car photo, choose a background and lighting style, and Shoturo handles car background replacement and enhancement automatically. Export the finished image in minutes.",
  },
  {
    question: "Does Shoturo remove background from images automatically?",
    answer:
      "Yes. Shoturo works as an auto background remover and automatic bg remover for car photos. Upload your image, pick a new scene, and the AI handles the rest—no manual masking or editing. It's a photo background remover built specifically for vehicles.",
  },
  {
    question: "What's the best photo editor for car pictures?",
    answer:
      "For listing-ready vehicle photos, Shoturo is built for that. As a best ai photo editor focused on cars, it handles background replacement and lighting enhancement—the two things that turn a phone shot into professional car photo editing quality. It's not a generic ai image editor; it's tuned for automotive photos.",
  },
  {
    question: "Do I need a photographer or equipment?",
    answer:
      "No. Shoturo gives you results that look like professional automotive photography without booking a photographer or buying gear. Simple car photo editing starts with a phone photo, and the AI handles the rest.",
  },
  {
    question: "What locations and lighting can I choose?",
    answer:
      "33+ backgrounds including causeways, beach, urban, marina, and more. For lighting: day, sunrise, sunset, cloudy, or indoor. Or let Shoturo pick the best for your car.",
  },
  {
    question: "Will renters notice the background was changed?",
    answer:
      "The AI keeps your car identical—same color, angles, and details—and swaps only the scene behind it. The result looks like a pro shoot on location.",
  },
  {
    question: "Can I use photos taken with my phone?",
    answer:
      "Yes. Clear phone photos work great. Avoid blurry or heavily cropped shots. Good lighting and a clean view of the car from the sides, front, or three-quarter angle give the best results.",
  },
  {
    question: "Does it work with any car?",
    answer:
      "Yes. This automotive photo editor works with sedans, SUVs, sports cars, trucks, and more. Our vehicle photo editing keeps your car's make, model, color, and custom details intact while improving the presentation around it.",
  },
  {
    question: "How long does each photo take?",
    answer:
      "Usually under a minute per photo. You can process several at once. Results are optimized for web and look great on Turo's listing pages.",
  },
  {
    question: "Can I try different backgrounds for the same photo?",
    answer:
      "Yes. Each retry with a new background or lighting uses one photo. You can experiment until you get the look you want—sunset at the beach, urban skyline, or scenic causeway.",
  },
  {
    question: "Is Shoturo the best AI photo generator for cars?",
    answer:
      "Shoturo is a best ai photo generator for car listing images—it keeps your real car and swaps the environment. You get AI-generated backgrounds and lighting around your actual vehicle. It's not a full AI image generator; it's an AI photo editor tuned for automotive photos.",
  },
  {
    question: "What's the export format?",
    answer:
      "Export is ready in one click for listings, sales pages, or inventory uploads. Your files are delivered as professional car photos in 4K car photography quality, with no watermark, so they are ready to share or publish right away.",
  },
  {
    question: "What if I'm not happy with the result?",
    answer:
      "You can retry different backgrounds and lighting for the same photo. If you have issues, reach out to our support and we'll help you get the best results.",
  },
];

export function ProductFaqs() {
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
          {PRODUCT_FAQ_ITEMS.map((item) => (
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
