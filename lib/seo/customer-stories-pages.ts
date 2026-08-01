import type { MarketingSeoPage } from "@/lib/seo/marketing-pages";
import { TESTIMONIALS } from "@/lib/landing-testimonials";
import {
  CUSTOMER_STORY_HOST_DATA,
  getCustomerStoryHostData,
} from "@/lib/seo/customer-story-data";
import { PHOTOROOM_MIRROR_INVENTORY } from "@/lib/seo/photoroom-mirror-inventory";
import { buildProgrammaticMarketingPage } from "@/lib/seo/programmatic-marketing-page";

type StorySeed = {
  slug: string;
  name: string;
  role: string;
  quote: string;
  turoUrl?: string;
  avatar?: string;
  city: string;
  outcome: string;
};

const STORY_SEEDS: StorySeed[] = [
  {
    slug: "carlos-miami-host",
    name: TESTIMONIALS[0]!.name,
    role: TESTIMONIALS[0]!.role,
    quote: TESTIMONIALS[0]!.quote,
    turoUrl: TESTIMONIALS[0]!.turoUrl,
    avatar: TESTIMONIALS[0]!.avatar,
    city: "Miami",
    outcome: "Cleaner Turo listing photos improved click-through and helped turn more views into bookings.",
  },
  {
    slug: "shaddai-car-rental",
    name: TESTIMONIALS[1]!.name,
    role: TESTIMONIALS[1]!.role,
    quote: TESTIMONIALS[1]!.quote,
    turoUrl: TESTIMONIALS[1]!.turoUrl,
    avatar: TESTIMONIALS[1]!.avatar,
    city: "Miami",
    outcome: "Standardized listing photos across multiple vehicles and saw stronger listing views within the first week.",
  },
  {
    slug: "yainery-miami-host",
    name: TESTIMONIALS[2]!.name,
    role: TESTIMONIALS[2]!.role,
    quote: TESTIMONIALS[2]!.quote,
    turoUrl: TESTIMONIALS[2]!.turoUrl,
    avatar: TESTIMONIALS[2]!.avatar,
    city: "Miami",
    outcome: "Uploaded at night and had pro-looking photos the next morning—more listing views without waiting on a photographer.",
  },
  {
    slug: "a-miami-host",
    name: TESTIMONIALS[3]!.name,
    role: TESTIMONIALS[3]!.role,
    quote: TESTIMONIALS[3]!.quote,
    turoUrl: TESTIMONIALS[3]!.turoUrl,
    avatar: TESTIMONIALS[3]!.avatar,
    city: "Miami",
    outcome: "Replaced photographer scheduling delays with same-day Miami scene upgrades and stronger bookings.",
  },
  {
    slug: "yadira-miami-host",
    name: TESTIMONIALS[4]!.name,
    role: TESTIMONIALS[4]!.role,
    quote: TESTIMONIALS[4]!.quote,
    turoUrl: TESTIMONIALS[4]!.turoUrl,
    avatar: TESTIMONIALS[4]!.avatar,
    city: "Miami",
    outcome: "Listings stood out from driveway clutter—more trips and better rates on Turo.",
  },
  {
    slug: "dariana-miami-host",
    name: TESTIMONIALS[5]!.name,
    role: TESTIMONIALS[5]!.role,
    quote: TESTIMONIALS[5]!.quote,
    turoUrl: TESTIMONIALS[5]!.turoUrl,
    avatar: TESTIMONIALS[5]!.avatar,
    city: "Miami",
    outcome: "Refreshed post-repair listing photos in minutes instead of waiting a week and paying $200 for a photographer.",
  },
  {
    slug: "luis-orlando-host",
    name: TESTIMONIALS[6]!.name,
    role: TESTIMONIALS[6]!.role,
    quote: TESTIMONIALS[6]!.quote,
    turoUrl: TESTIMONIALS[6]!.turoUrl,
    avatar: TESTIMONIALS[6]!.avatar,
    city: "Orlando",
    outcome: "Professional-looking car photos led to more views and more bookings on Turo.",
  },
  {
    slug: "julio-miami-model-y",
    name: TESTIMONIALS[7]!.name,
    role: TESTIMONIALS[7]!.role,
    quote: TESTIMONIALS[7]!.quote,
    turoUrl: TESTIMONIALS[7]!.turoUrl,
    avatar: TESTIMONIALS[7]!.avatar,
    city: "Miami",
    outcome: "Stronger Model Y listing photos on Turo the same day—no photoshoot required.",
  },
];

function buildCustomerStoryPage(seed: StorySeed): MarketingSeoPage {
  const path = `/customer-stories/${seed.slug}`;
  const hostData = getCustomerStoryHostData(seed.slug);

  const page = buildProgrammaticMarketingPage({
    slug: seed.slug,
    path,
    kind: "customer-story",
    pageArchetype: "customer-story",
    kicker: "Customer story",
    title: `${seed.name}: ${seed.outcome.split(".")[0]}`,
    description: `"${seed.quote}" — ${seed.role}.`,
    metaTitle: `${seed.name} Customer Story | Turo Listing Photos | Shoturo`,
    metaDescription: `${seed.name}, ${seed.role}: ${seed.outcome} Read the Shoturo customer story.`,
    primaryKeyword: `Turo host ${seed.city} listing photos`,
    overviewTitle: `${seed.name}'s listing photo workflow`,
    overviewBody: [
      hostData?.storyAngle ?? seed.quote,
      seed.outcome,
      `${seed.name} used Shoturo on real vehicle uploads—background and lighting fixes without a reshoot.`,
    ],
    highlightItems: [
      seed.role,
      seed.city,
      hostData?.fleetHighlight ?? "Real Turo listing photo workflow",
      "Background and lighting on real uploads",
    ],
    includeExamples: false,
    includeSteps: false,
    internalLinks: [
      { href: "/customer-stories", label: "All customer stories", description: "More Turo host and seller stories." },
      { href: "/platforms/turo", label: "Turo listing photos", description: "Platform-specific listing guidance." },
      { href: `/usa/${seed.city.toLowerCase()}`, label: `${seed.city} listing photos`, description: `Local background inspiration for ${seed.city} hosts.` },
      { href: "/tools/background-remover", label: "Background remover", description: "Start with scene cleanup on real uploads." },
      ...(seed.turoUrl
        ? [{ href: seed.turoUrl, label: `${seed.name} on Turo`, description: "Public Turo host profile.", external: true }]
        : []),
    ],
    faqItems: [
      {
        question: `How did ${seed.name} use Shoturo?`,
        answer: seed.outcome,
      },
      {
        question: "Are these results typical?",
        answer:
          "Outcomes vary by listing quality, market, and vehicle. These stories reflect real host workflows—cleaner photos that help listings earn clicks and views.",
      },
      {
        question: "Can I get similar results on my listings?",
        answer:
          "If you have usable photos with weak scenes or flat light, Shoturo can improve presentation on real uploads. Try 1 photo free to test your gallery.",
      },
    ],
    structuredDataName: `${seed.name} story`,
  });

  const enriched: MarketingSeoPage = {
    ...page,
    hostName: seed.name,
    turoUrl: seed.turoUrl,
  };

  if (!hostData) return enriched;

  return {
    ...enriched,
    hostProfile: {
      turoProfileImage: hostData.turoProfileImage,
      turoStats: hostData.turoStats,
      allStarHost: hostData.allStarHost,
      fleetHighlight: hostData.fleetHighlight,
      workflowChanges: hostData.workflowChanges,
      guestReview: hostData.guestReview,
      storySlug: hostData.slug,
    },
  };
}

export const CUSTOMER_STORY_PAGES: MarketingSeoPage[] = STORY_SEEDS.map(buildCustomerStoryPage);

export const CUSTOMER_STORIES_HUB_PAGE: MarketingSeoPage = buildProgrammaticMarketingPage({
  slug: "customer-stories",
  path: "/customer-stories",
  kind: "customer-story",
  pageArchetype: "customer-stories-hub",
  title: "Turo host and seller customer stories",
  description:
    "Real hosts and sellers share how cleaner listing photos improved views, clicks, and bookings—with Shoturo on real vehicle uploads.",
  metaTitle: "Customer Stories | Turo Listing Photos | Shoturo",
  metaDescription:
    "Shoturo customer stories from Turo hosts in Miami, Orlando, and beyond. Cleaner listing photos, more views, faster workflows.",
  primaryKeyword: "customer stories car listings",
  overviewTitle: "Listing photos that earned more clicks",
  overviewBody: [
    "Better photos make people click—that is the thread across these host stories.",
    "Each story starts from a real vehicle upload: fix background and lighting, export listing-ready heroes, publish the same day.",
    "Browse verified Turo host profiles with trips, ratings, and fleet details below.",
  ],
  includeExamples: false,
  includeSteps: false,
  internalLinks: CUSTOMER_STORY_PAGES.map((page) => ({
    href: page.path,
    label: page.title.split(":")[0] ?? page.slug,
    description: page.description.slice(0, 100),
  })),
  structuredDataName: "Customer stories",
});

export const CUSTOMER_STORY_SLUGS = PHOTOROOM_MIRROR_INVENTORY.customerStories;

export function getCustomerStoryPages() {
  return [CUSTOMER_STORIES_HUB_PAGE, ...CUSTOMER_STORY_PAGES];
}

export function getCustomerStoryPageBySlug(slug: string) {
  if (slug === "customer-stories") return CUSTOMER_STORIES_HUB_PAGE;
  return CUSTOMER_STORY_PAGES.find((page) => page.slug === slug) ?? null;
}

export function getCustomerStorySlugs() {
  return CUSTOMER_STORY_PAGES.map((page) => page.slug);
}

export function getCustomerStorySitePaths() {
  return getCustomerStoryPages().map((page) => page.path);
}

export { CUSTOMER_STORY_HOST_DATA };
