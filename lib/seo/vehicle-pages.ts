import type { MarketingSeoPage } from "@/lib/seo/marketing-pages";
import { applyProblemHeroToVehiclePage } from "@/lib/seo/problem-hero-copy";
import { isVehiclePathIndexable } from "@/lib/seo/vehicle-index-policy";

type VehicleSeed = {
  make: string;
  model: string;
};

const VEHICLE_SEEDS: VehicleSeed[] = [
  { make: "Tesla", model: "Model 3" },
  { make: "Tesla", model: "Model Y" },
  { make: "Tesla", model: "Model S" },
  { make: "Tesla", model: "Model X" },
  { make: "BMW", model: "M3" },
  { make: "BMW", model: "M4" },
  { make: "BMW", model: "X5" },
  { make: "BMW", model: "3 Series" },
  { make: "Mercedes-Benz", model: "C-Class" },
  { make: "Mercedes-Benz", model: "E-Class" },
  { make: "Mercedes-Benz", model: "G-Class" },
  { make: "Audi", model: "A4" },
  { make: "Audi", model: "Q5" },
  { make: "Audi", model: "RS5" },
  { make: "Porsche", model: "911" },
  { make: "Porsche", model: "Macan" },
  { make: "Porsche", model: "Cayenne" },
  { make: "Ford", model: "F-150" },
  { make: "Ford", model: "Mustang" },
  { make: "Ford", model: "Explorer" },
  { make: "Toyota", model: "Tacoma" },
  { make: "Toyota", model: "Camry" },
  { make: "Toyota", model: "RAV4" },
  { make: "Toyota", model: "Corolla" },
  { make: "Honda", model: "Civic" },
  { make: "Honda", model: "Accord" },
  { make: "Honda", model: "CR-V" },
  { make: "Nissan", model: "Altima" },
  { make: "Nissan", model: "Rogue" },
  { make: "Nissan", model: "370Z" },
  { make: "Chevrolet", model: "Silverado" },
  { make: "Chevrolet", model: "Tahoe" },
  { make: "Chevrolet", model: "Camaro" },
  { make: "Jeep", model: "Wrangler" },
  { make: "Jeep", model: "Grand Cherokee" },
  { make: "Dodge", model: "Charger" },
  { make: "Dodge", model: "Challenger" },
  { make: "Subaru", model: "Outback" },
  { make: "Subaru", model: "WRX" },
  { make: "Lexus", model: "RX 350" },
  { make: "Lexus", model: "IS 350" },
  { make: "Hyundai", model: "Elantra" },
  { make: "Hyundai", model: "Tucson" },
  { make: "Kia", model: "Sportage" },
  { make: "Kia", model: "Telluride" },
];

function slugify(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
}

function titleCaseSlug(value: string) {
  return value
    .split("-")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

export type VehicleSeoPage = MarketingSeoPage & {
  makeSlug: string;
  modelSlug: string;
};

function buildVehiclePage(seed: VehicleSeed): VehicleSeoPage {
  const makeSlug = slugify(seed.make);
  const modelSlug = slugify(seed.model);
  const modelDisplay = `${seed.make} ${seed.model}`;
  const path = `/cars/${makeSlug}/${modelSlug}`;

  return {
    makeSlug,
    modelSlug,
    slug: `${makeSlug}-${modelSlug}`,
    path,
    kicker: "Vehicle-specific listing guide",
    title: `Best listing photos for ${modelDisplay}`,
    description: `Improve ${modelDisplay} listing photos with cleaner backgrounds, better lighting, and a faster workflow for Turo, marketplaces, and private sales.`,
    metaTitle: `${modelDisplay} Listing Photos | Shoturo`,
    metaDescription: `Create cleaner ${modelDisplay} listing photos with Shoturo. Fix background and lighting to make listings more trustworthy.`,
    overviewTitle: `How to make ${modelDisplay} photos stand out`,
    overviewBody: [
      `${modelDisplay} listings usually win on first-image trust. Cleaner backgrounds and balanced lighting make the listing look more credible before the buyer reads details.`,
      "Shoturo keeps the real vehicle photo and improves scene and light in one workflow. That helps Turo hosts, people selling a car online, and marketplace sellers publish faster.",
      "Use this page as a practical playbook: keep the vehicle believable, improve the frame, and export a listing-ready image.",
    ],
    highlightItems: [
      "Real-photo workflow for listing trust",
      "Background and lighting improvements in one edit flow",
      "Useful for Turo hosts, marketplaces, and private sellers",
      "Faster than scheduling a new photo shoot",
    ],
    examplesKicker: "Examples",
    examplesTitle: `${modelDisplay} listing photo examples`,
    examples: [
      {
        title: "Hero shot cleanup",
        description: "Turn a casual parking lot photo into a cleaner hero image without changing the car itself.",
        beforeImage: "/locations/miami-beach-original.webp",
        afterImage: "/locations/miami-beach-improved.webp",
        alt: `${modelDisplay} hero listing photo before and after`,
      },
      {
        title: "Lighting upgrade",
        description: "Improve color and contrast so the vehicle reads clearly in thumbnails.",
        beforeImage: "/demo/before.webp",
        afterImage: "/demo/after.webp",
        alt: `${modelDisplay} listing photo with improved lighting`,
      },
    ],
    internalLinksTitle: "Related pages",
    internalLinks: [
      {
        href: "/platforms/turo",
        label: "Turo listing photo workflow",
        description: "Use this model guide with Shoturo's Turo-specific playbook.",
      },
      {
        href: "/use-cases/sell-car-online",
        label: "Sell a car online",
        description: "General listing strategy for private sellers and marketplaces.",
      },
      {
        href: "/background-library/overcast-backgrounds",
        label: "Lighting presets for listings",
        description: "Pick lighting styles that keep images clean and realistic.",
      },
    ],
    faqItems: [
      {
        question: `What photo style works best for ${modelDisplay} listings?`,
        answer:
          "A clean, realistic hero image with balanced lighting usually performs best. Keep the real car and reduce distractions in the background.",
      },
      {
        question: `Can Shoturo improve ${modelDisplay} phone photos?`,
        answer:
          "Yes. If the source photo is clear enough, Shoturo can improve background and lighting without requiring a full reshoot.",
      },
      {
        question: `Is this page only for Turo hosts?`,
        answer:
          "No. The same workflow helps private-sale listings, marketplace posts, and multi-angle online car listings.",
      },
    ],
    structuredData: [
      {
        "@context": "https://schema.org",
        "@type": "SoftwareApplication",
        name: `Shoturo for ${modelDisplay} listing photos`,
        applicationCategory: "PhotoEditingApplication",
        operatingSystem: "Web",
        url: `https://shoturo.com${path}`,
      },
    ],
    stepItems: undefined,
    lastUpdated: "2026-05-08",
    indexable: isVehiclePathIndexable(path),
  };
}

export const VEHICLE_SEO_PAGES: VehicleSeoPage[] = VEHICLE_SEEDS.map((seed) =>
  applyProblemHeroToVehiclePage(buildVehiclePage(seed))
);

export function getVehicleSeoPages() {
  return VEHICLE_SEO_PAGES;
}

export function getVehicleSeoPage(makeSlug: string, modelSlug: string) {
  return VEHICLE_SEO_PAGES.find((page) => page.makeSlug === makeSlug && page.modelSlug === modelSlug) ?? null;
}

export function getVehicleSlugs() {
  return VEHICLE_SEO_PAGES.map((page) => ({ make: page.makeSlug, model: page.modelSlug }));
}

export function getVehicleSitePaths() {
  return ["/cars", ...VEHICLE_SEO_PAGES.filter((page) => page.indexable).map((page) => page.path)];
}

export function getVehicleHubGroups() {
  const groups = new Map<string, string[]>();
  for (const page of VEHICLE_SEO_PAGES) {
    const models = groups.get(page.makeSlug) ?? [];
    models.push(page.modelSlug);
    groups.set(page.makeSlug, models);
  }
  return Array.from(groups.entries()).map(([makeSlug, modelSlugs]) => ({
    makeSlug,
    makeName: titleCaseSlug(makeSlug),
    modelSlugs: modelSlugs.sort((a, b) => a.localeCompare(b)),
  }));
}
