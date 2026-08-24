import Link from "next/link";
import {
  TURO_OFFICIAL_RESOURCE_LINKS,
  TURO_PROHIBITED_LISTING_PHOTOS,
} from "@/lib/seo/turo-photo-guide-content";
import { MARKETING_SHELL } from "@/lib/marketing-section";

const TURO_PHOTOS_GUIDE_HREF = "/guides/turo-photos";
const TURO_HELP_HREF = "https://help.turo.com/listing-photos-guide-rJBHuRQSh";

const decisionRows = [
  {
    option: "Leave the photos",
    bestFor: "A complete, bright, honest gallery that already covers Turo's suggested set",
    speed: "No extra work",
    risk: "A weak hero can still cost the thumbnail click, but a complete gallery does not need a tool",
  },
  {
    option: "Reshoot",
    bestFor: "Blur, missing angles Turo lists, crop too tight, or a car that has changed",
    speed: "Hours to days",
    risk: "Slowest option, and the factual baseline Turo's Help Center actually asks hosts to upload",
  },
  {
    option: "Presentation cleanup",
    bestFor: "A sharp, complete original where the driveway or flat light is the first thing guests see",
    speed: "Minutes",
    risk: "Turo may restrict AI-altered listing images. Shoturo does not make an edited photo allowed on Turo",
  },
  {
    option: "Same car, other channels",
    bestFor: "Facebook Marketplace or a private sale of this vehicle",
    speed: "Minutes after capture",
    risk: "Those platforms are not Turo. Shoturo credit packs start at $29.99 — no free trial",
  },
];

const checklistItems = [
  "Front, front-quarter, side, rear, and rear-quarter exterior coverage",
  "Interior proof: dashboard, front seats, back seats, trunk, and key features",
  "A hero with the whole car visible after Turo's ~20% crop",
  "Consistent lighting across the gallery so the listing feels intentional",
  "No stock images, fake cars, text overlays, or misleading edits",
  "Separate factual trip and damage photos from marketing listing photos",
  "Extras you sell (seats, racks, gear) photographed in their own frames",
];

const mistakes = [
  {
    title: "Too tight for the crop",
    body: "Turo says listing uploads are cropped by about 20%, so photos taken too close can lose bumpers, wheels, or roofline. Recapture those frames instead of hoping an editor will invent space.",
  },
  {
    title: "One strong hero, weak gallery",
    body: "Guests often keep scanning after the first image. A clean thumbnail helps, but the rest of the gallery still has to prove the real car.",
  },
  {
    title: "Editing the wrong photo type",
    body: "Trip, condition, and damage photos should stay factual. They are not listing marketing, and they are not a place to run presentation cleanup.",
  },
  {
    title: "Assuming an AI edit is allowed on Turo",
    body: "Turo's public guide lists AI-generated and AI-altered images as prohibited listing photos. A cleaner driveway on your real car does not change that rule.",
  },
];

export function TuroPlatformDeepDive() {
  const helpLink = TURO_OFFICIAL_RESOURCE_LINKS.find((link) =>
    link.href.includes("listing-photos-guide")
  );

  return (
    <section className="w-full bg-background py-16 md:py-20">
      <div className={`${MARKETING_SHELL} space-y-12`}>
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-muted-foreground">
            Turo photo workflow
          </p>
          <h2 className="mt-3 text-[1.75rem] font-medium text-foreground md:text-4xl">
            Capture first. Then decide — do not start in an editor.
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-muted-foreground md:text-base">
            The 12-angle capture set, crop buffer, and lighting notes live in the{" "}
            <Link
              href={TURO_PHOTOS_GUIDE_HREF}
              className="font-medium text-primary underline-offset-4 hover:underline"
            >
              Turo listing photos guide
            </Link>
            . This page stays on the host call: recapture, leave the gallery, or treat
            presentation cleanup as a separate choice that still has to follow{" "}
            <a
              href={helpLink?.href ?? TURO_HELP_HREF}
              className="font-medium text-primary underline-offset-4 hover:underline"
              target="_blank"
              rel="noreferrer"
            >
              Turo&apos;s current listing-photo rules
            </a>
            .
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-4">
          <article className="rounded-2xl border border-black/[0.06] bg-background p-5">
            <p className="text-sm font-medium text-muted-foreground">Turo minimum</p>
            <p className="mt-2 text-[1.75rem] font-medium text-foreground">1 photo</p>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              A listing must have at least one photo. To replace a single image, upload a
              second photo first, then delete the original.
            </p>
          </article>
          <article className="rounded-2xl border border-black/[0.06] bg-background p-5">
            <p className="text-sm font-medium text-muted-foreground">Suggested coverage</p>
            <p className="mt-2 text-[1.75rem] font-medium text-foreground">10+ photos</p>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              Turo recommends walking around the vehicle and capturing at least 10
              exterior and interior photos, plus extras you offer.
            </p>
          </article>
          <article className="rounded-2xl border border-black/[0.06] bg-background p-5">
            <p className="text-sm font-medium text-muted-foreground">Upload crop</p>
            <p className="mt-2 text-[1.75rem] font-medium text-foreground">~20%</p>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              Turo says images are cropped by about 20%. Take five steps back so bumpers,
              wheels, and the roofline stay in frame.
            </p>
          </article>
          <article className="rounded-2xl border border-amber-200 bg-amber-50 p-5 dark:border-amber-900/60 dark:bg-amber-950/20">
            <p className="text-sm font-medium text-amber-900 dark:text-amber-100">
              Listing uploads
            </p>
            <p className="mt-2 text-[1.75rem] font-medium text-amber-950 dark:text-amber-50">
              No AI-altered
            </p>
            <p className="mt-2 text-sm leading-relaxed text-amber-950/80 dark:text-amber-100/80">
              Turo may restrict AI-generated and AI-altered listing images. Do not assume
              an edited file is allowed.
            </p>
          </article>
        </div>

        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6 text-amber-950 dark:border-amber-900/60 dark:bg-amber-950/20 dark:text-amber-100">
          <h3 className="font-semibold">Turo&apos;s listing-photo rules (from Turo Help)</h3>
          <p className="mt-2 text-sm leading-relaxed">
            Turo&apos;s public listing photos guide says a listing may be restricted for
            the photo types below. Shoturo does not override that article. We do not claim
            Shoturo-edited photos are allowed on Turo. Confirm{" "}
            <a
              href={helpLink?.href ?? TURO_HELP_HREF}
              className="font-medium underline underline-offset-4"
              target="_blank"
              rel="noreferrer"
            >
              help.turo.com
            </a>{" "}
            before you publish — Turo can change crop behavior and prohibited types.
          </p>
          <ul className="mt-4 grid gap-2 text-sm leading-relaxed md:grid-cols-2">
            {TURO_PROHIBITED_LISTING_PHOTOS.map((item) => (
              <li key={item} className="flex gap-2">
                <span aria-hidden className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-800 dark:bg-amber-200" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="overflow-hidden rounded-2xl border border-black/[0.06] bg-background">
          <div className="border-b border-black/[0.06] p-6">
            <h3 className="text-xl font-semibold text-foreground">
              Which photo workflow should a Turo host use?
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              Use this before you spend time or credits on a gallery refresh. Capture
              Turo&apos;s suggested angles first —{" "}
              <Link
                href={TURO_PHOTOS_GUIDE_HREF}
                className="font-medium text-primary underline-offset-4 hover:underline"
              >
                the angle guide is separate
              </Link>
              .
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead className="bg-muted/50 text-muted-foreground">
                <tr>
                  <th className="px-5 py-3 font-medium">Option</th>
                  <th className="px-5 py-3 font-medium">Use when</th>
                  <th className="px-5 py-3 font-medium">Speed</th>
                  <th className="px-5 py-3 font-medium">Watch out for</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {decisionRows.map((row) => (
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

        <div className="grid gap-8 lg:grid-cols-2">
          <div className="rounded-2xl border border-black/[0.06] bg-background p-6 md:p-8">
            <h3 className="text-xl font-semibold text-foreground">
              Turo gallery checklist
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              Use this before you decide whether to edit, reshoot, or publish. It is a
              coverage check, not a substitute for Turo&apos;s Help Center article.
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
              href={TURO_PHOTOS_GUIDE_HREF}
              className="mt-6 inline-flex text-sm font-medium text-primary underline-offset-4 hover:underline"
            >
              Open the Turo listing photos guide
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
