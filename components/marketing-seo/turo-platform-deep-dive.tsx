import Link from "next/link";
import { TURO_PILLAR_BLOG_PATH } from "@/lib/seo/turo-photo-guide-content";
import { MARKETING_SHELL } from "@/lib/marketing-section";

const comparisonRows = [
  {
    option: "Shoturo",
    bestFor: "Refreshing usable real car photos",
    speed: "Minutes",
    risk: "Use only policy-compliant, accurate listing images",
  },
  {
    option: "New photoshoot",
    bestFor: "Bad originals, new damage, or missing angles",
    speed: "Hours to days",
    risk: "Best factual baseline, but slower and harder to repeat",
  },
  {
    option: "Generic background remover",
    bestFor: "Simple cutouts",
    speed: "Minutes",
    risk: "Can make cars look fake or disconnected from the scene",
  },
  {
    option: "Do nothing",
    bestFor: "Already clean, bright, complete galleries",
    speed: "No work",
    risk: "Weak hero images can make a good car look less trustworthy",
  },
];

const checklistItems = [
  "Front, front-quarter, side, rear, and rear-quarter exterior coverage",
  "Interior proof: dashboard, front seats, back seats, trunk, and key features",
  "A clean hero image with the whole car visible after Turo's crop",
  "Consistent lighting across the gallery so the listing feels intentional",
  "No stock images, fake cars, text overlays, or misleading edits",
  "Separate factual trip and damage photos from marketing listing photos",
];

const mistakes = [
  {
    title: "Too tight for the crop",
    body: "Turo says listing uploads are cropped by about 20%, so photos taken too close can lose bumpers, wheels, or roofline.",
  },
  {
    title: "One strong hero, weak gallery",
    body: "Guests often keep scanning after the first image. A clean thumbnail helps, but the rest of the gallery still has to prove the real car.",
  },
  {
    title: "Editing the wrong photo type",
    body: "Trip, condition, and damage photos should stay factual. Shoturo is for listing presentation, not documentation.",
  },
  {
    title: "Making the result look synthetic",
    body: "A Turo listing needs trust. If the background or lighting makes the car look fake, it can work against the booking decision.",
  },
];

const funnelSteps = [
  { label: "Search thumbnail", detail: "Hero photo must stop the scroll", width: "100%" },
  { label: "Gallery scan", detail: "10+ angles help guests evaluate the real car", width: "78%" },
  { label: "Trust check", detail: "Clean, accurate photos support the booking decision", width: "58%" },
];

export function TuroPlatformDeepDive() {
  return (
    <section className="w-full bg-background py-16 md:py-20">
      <div className={`${MARKETING_SHELL} space-y-12`}>
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-muted-foreground">
            Turo photo playbook
          </p>
          <h2 className="mt-3 text-[1.75rem] font-medium text-foreground md:text-4xl">
            Build a stronger Turo gallery without guessing
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-muted-foreground md:text-base">
            The goal is not to make a fake-looking car. The goal is to start with real
            photos, improve weak presentation, and still respect Turo&apos;s current
            listing-photo rules. For capture angles and crop rules, start with the{" "}
            <Link
              href={TURO_PILLAR_BLOG_PATH}
              className="font-medium text-primary underline-offset-4 hover:underline"
            >
              complete Turo listing photos guide
            </Link>
            .
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-4">
          <article className="rounded-2xl border border-black/[0.06] bg-background p-5">
            <p className="text-sm font-medium text-muted-foreground">Turo minimum</p>
            <p className="mt-2 text-[1.75rem] font-medium text-foreground">1 photo</p>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              A listing can exist with one photo, but one image rarely answers every
              guest question.
            </p>
          </article>
          <article className="rounded-2xl border border-black/[0.06] bg-background p-5">
            <p className="text-sm font-medium text-muted-foreground">Suggested coverage</p>
            <p className="mt-2 text-[1.75rem] font-medium text-foreground">10+ photos</p>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              Turo recommends walking around the vehicle and capturing at least 10
              exterior and interior photos.
            </p>
          </article>
          <article className="rounded-2xl border border-black/[0.06] bg-background p-5">
            <p className="text-sm font-medium text-muted-foreground">Upload crop</p>
            <p className="mt-2 text-[1.75rem] font-medium text-foreground">~20%</p>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              Turo says images are cropped by about 20%, so the car needs breathing room.
            </p>
          </article>
          <article className="rounded-2xl border border-black/[0.06] bg-background p-5">
            <p className="text-sm font-medium text-muted-foreground">Shoturo fit</p>
            <p className="mt-2 text-[1.75rem] font-medium text-foreground">Real uploads</p>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              Best when your actual car photos are usable but too dark, cluttered, or
              inconsistent.
            </p>
          </article>
        </div>

        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6 text-amber-950 dark:border-amber-900/60 dark:bg-amber-950/20 dark:text-amber-100">
          <h3 className="font-semibold">Policy-aware note for Turo hosts</h3>
          <p className="mt-2 text-sm leading-relaxed">
            Turo&apos;s public listing-photo guide says listings may be restricted for
            stock photography, AI-generated images, AI-altered images, text overlays, and
            misleading content. Before uploading edited photos, review Turo&apos;s current
            rules and only use images that accurately represent the real vehicle.
          </p>
        </div>

        <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="overflow-hidden rounded-2xl border border-black/[0.06] bg-background">
            <div className="border-b border-black/[0.06] p-6">
              <h3 className="text-xl font-semibold text-foreground">
                Which photo workflow should a Turo host use?
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                Use this as a practical decision table before editing a whole gallery.
              </p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[720px] text-left text-sm">
                <thead className="bg-muted/50 text-muted-foreground">
                  <tr>
                    <th className="px-5 py-3 font-medium">Option</th>
                    <th className="px-5 py-3 font-medium">Best for</th>
                    <th className="px-5 py-3 font-medium">Speed</th>
                    <th className="px-5 py-3 font-medium">Watch out for</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {comparisonRows.map((row) => (
                    <tr key={row.option}>
                      <td className="px-5 py-4 font-semibold text-foreground">{row.option}</td>
                      <td className="px-5 py-4 text-muted-foreground">{row.bestFor}</td>
                      <td className="px-5 py-4 text-muted-foreground">{row.speed}</td>
                      <td className="px-5 py-4 text-muted-foreground">{row.risk}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="rounded-2xl border border-black/[0.06] bg-background p-6">
            <h3 className="text-xl font-semibold text-foreground">Listing-photo funnel</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              Photos do three jobs before a guest ever messages you.
            </p>
            <div className="mt-6 space-y-5">
              {funnelSteps.map((step) => (
                <div key={step.label}>
                  <div className="mb-2 flex items-center justify-between gap-4">
                    <p className="text-sm font-medium text-foreground">{step.label}</p>
                    <p className="text-xs text-muted-foreground">{step.detail}</p>
                  </div>
                  <div className="h-3 overflow-hidden rounded-full bg-muted">
                    <div className="h-full rounded-full bg-primary" style={{ width: step.width }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="grid gap-8 lg:grid-cols-2">
          <div className="rounded-2xl border border-black/[0.06] bg-background p-6 md:p-8">
            <h3 className="text-xl font-semibold text-foreground">
              Turo gallery checklist
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              Use this before you decide whether to edit, reshoot, or publish.
            </p>
            <ul className="mt-6 space-y-3">
              {checklistItems.map((item) => (
                <li key={item} className="flex gap-3 text-sm leading-relaxed text-muted-foreground">
                  <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-primary" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <Link
              href="/blog/turo-listing-photo-checklist-for-hosts"
              className="mt-6 inline-flex text-sm font-medium text-primary underline-offset-4 hover:underline"
            >
              Read the full Turo photo checklist
            </Link>
          </div>

          <div className="rounded-2xl border border-black/[0.06] bg-background p-6 md:p-8">
            <h3 className="text-xl font-semibold text-foreground">
              Mistakes that weaken Turo photos
            </h3>
            <div className="mt-6 grid gap-4">
              {mistakes.map((mistake) => (
                <article key={mistake.title} className="rounded-xl border border-black/[0.06] bg-muted/30 p-4">
                  <h4 className="font-medium text-foreground">{mistake.title}</h4>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    {mistake.body}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
