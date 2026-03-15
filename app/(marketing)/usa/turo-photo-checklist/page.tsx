import type { Metadata } from "next";
import Link from "next/link";
import { UsaSeoPageTemplate } from "@/components/usa-pseo/page-template";
import {
  getUsaEvergreenInternalLinks,
  getUsaEvergreenPage,
  getUsaHelpfulLinks,
  getUsaPageFaqs,
  USA_COUNTRY,
} from "@/lib/seo/usa-pseo";
import { TURO_REQUIRED_SHOTS } from "@/lib/turo-shots";

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://shoturo.com";
const PAGE = getUsaEvergreenPage("turo-photo-checklist")!;
const TURO_REQUIREMENTS_URL =
  "https://turo.com/us/en/car-rental/united-states/photographers#before-the-shoot";

export const metadata: Metadata = {
  title: `${PAGE.title} | Shoturo`,
  description: PAGE.summary,
  alternates: {
    canonical: `${BASE_URL}/usa/${PAGE.slug}`,
  },
  openGraph: {
    title: `${PAGE.title} | Shoturo`,
    description: PAGE.heroDescription,
    url: `${BASE_URL}/usa/${PAGE.slug}`,
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: `${PAGE.title} | Shoturo`,
    description: PAGE.heroDescription,
  },
};

export default function UsaTuroPhotoChecklistPage() {
  const groupedShots = {
    exterior: TURO_REQUIRED_SHOTS.filter((shot) => shot.group === "exterior"),
    interior: TURO_REQUIRED_SHOTS.filter((shot) => shot.group === "interior"),
    extras: TURO_REQUIRED_SHOTS.filter((shot) => shot.group === "extras"),
  };

  return (
    <UsaSeoPageTemplate
      kicker={`${USA_COUNTRY.name} Turo guide`}
      title={PAGE.title}
      description={PAGE.heroDescription}
      breadcrumbItems={[
        { label: "Home", href: "/" },
        { label: USA_COUNTRY.name },
        { label: "Turo photo checklist" },
      ]}
      overviewTitle="Start with the official Turo requirements, then make the visuals stronger"
      overviewBody={[
        PAGE.summary,
        "This page uses Turo's official USA photographer requirements as the trust anchor so the recommendations do not feel invented or vague.",
        "Once you know the required shot types, Shoturo helps you add better backgrounds and lighting without changing the vehicle itself.",
      ]}
      highlightItems={[
        `${groupedShots.exterior.length} exterior shot types in the current checklist`,
        `${groupedShots.interior.length} interior shot types in the current checklist`,
        `${groupedShots.extras.length} optional extra angles for stronger listings`,
        "Links back into Miami locations and lighting guides",
      ]}
      examplesKicker="Checklist structure"
      examplesTitle="How the Shoturo USA checklist is organized"
      examples={[
        {
          title: "Exterior coverage",
          description:
            "Front 3/4, rear 3/4, front, side, and rear angles create the base visual trust for a Turo listing.",
        },
        {
          title: "Interior coverage",
          description:
            "Seats, dashboard, rear cabin, and trunk photos complete the listing and answer renter questions faster.",
        },
        {
          title: "Extra hero shots",
          description:
            "Extra angles can make the listing more clickable once the required Turo coverage is already complete.",
        },
      ]}
      internalLinksTitle="Use the checklist with these USA pages"
      internalLinks={getUsaEvergreenInternalLinks(PAGE)}
      resourceLinks={getUsaHelpfulLinks({ type: "evergreen", page: PAGE })}
      faqItems={getUsaPageFaqs({ type: "evergreen", page: PAGE })}
    >
      <section className="w-full border-y border-border bg-muted/30 py-16 md:py-20">
        <div className="container mx-auto max-w-5xl px-4 md:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <p className="text-sm font-semibold uppercase tracking-widest text-muted-foreground">
              Official trust source
            </p>
            <h2 className="mt-3 text-2xl font-bold text-foreground md:text-4xl">
              Use Turo&apos;s own USA photographer guidance as the baseline
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-muted-foreground md:text-base">
              Shoturo uses the official Turo USA photographer requirements to ground this checklist.
              Review the source first, then use Shoturo to improve the location and lighting around
              the same car.
            </p>
            <div className="mt-6">
              <a
                href={TURO_REQUIREMENTS_URL}
                target="_blank"
                rel="noreferrer"
                className="text-sm font-medium text-foreground underline underline-offset-4"
              >
                Read the official Turo USA requirements
              </a>
            </div>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            <div className="rounded-2xl border border-border bg-card p-6">
              <h3 className="font-semibold text-foreground">Exterior</h3>
              <ul className="mt-4 space-y-2 text-sm text-muted-foreground">
                {groupedShots.exterior.map((shot) => (
                  <li key={shot.id}>{shot.label}</li>
                ))}
              </ul>
            </div>
            <div className="rounded-2xl border border-border bg-card p-6">
              <h3 className="font-semibold text-foreground">Interior</h3>
              <ul className="mt-4 space-y-2 text-sm text-muted-foreground">
                {groupedShots.interior.map((shot) => (
                  <li key={shot.id}>{shot.label}</li>
                ))}
              </ul>
            </div>
            <div className="rounded-2xl border border-border bg-card p-6">
              <h3 className="font-semibold text-foreground">Extra shots</h3>
              <ul className="mt-4 space-y-2 text-sm text-muted-foreground">
                {groupedShots.extras.map((shot) => (
                  <li key={shot.id}>{shot.label}</li>
                ))}
              </ul>
            </div>
          </div>

          <div className="mt-8 rounded-2xl border border-border bg-card p-6 text-sm leading-relaxed text-muted-foreground">
            After the required coverage is done, use Miami location pages like{" "}
            <Link href="/usa/miami/wynwood" className="text-foreground underline underline-offset-4">
              Wynwood
            </Link>{" "}
            or{" "}
            <Link href="/usa/miami/key-biscayne" className="text-foreground underline underline-offset-4">
              Key Biscayne
            </Link>{" "}
            to create better hero shots without rescheduling a photographer.
          </div>
        </div>
      </section>
    </UsaSeoPageTemplate>
  );
}
