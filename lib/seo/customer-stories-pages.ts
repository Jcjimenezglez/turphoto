import type { MarketingSeoPage } from "@/lib/seo/marketing-pages";
import { TESTIMONIALS } from "@/lib/landing-testimonials";
import {
  CUSTOMER_STORY_HOST_DATA,
  getCustomerStoryHostData,
} from "@/lib/seo/customer-story-data";
import { buildProgrammaticMarketingPage } from "@/lib/seo/programmatic-marketing-page";

type StoryAudience = "turo" | "seller" | "dealer";

type StorySeed = {
  slug: string;
  name: string;
  role: string;
  quote: string;
  turoUrl?: string;
  avatar?: string;
  city: string;
  outcome: string;
  audience: StoryAudience;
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
    outcome:
      "Cleaner Turo listing photos improved click-through and helped turn more views into bookings.",
    audience: "turo",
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
    audience: "turo",
  },
  {
    slug: "private-seller-marketplace",
    name: "Jordan K.",
    role: "Private seller · Facebook Marketplace",
    quote:
      "I listed my SUV the same evening I took the photos. The white-background hero looked like a dealer shot and I had three messages by morning.",
    city: "Austin",
    outcome:
      "A marketplace-ready hero image helped the listing stand out in search and brought serious buyers faster.",
    audience: "seller",
  },
  {
    slug: "indie-dealer-lot",
    name: "Riverside Auto Group",
    role: "Indie used-car lot · 28 vehicles",
    quote:
      "We batch-processed a Monday delivery in one session. Every angle matched—buyers stopped asking if photos were stock images.",
    city: "Phoenix",
    outcome:
      "Consistent backgrounds across inventory cut photo turnaround from days to hours for new lot arrivals.",
    audience: "dealer",
  },
];

function storyMetaTitle(seed: StorySeed): string {
  if (seed.audience === "turo") {
    return `${seed.name} Customer Story | Turo Listing Photos | Shoturo`;
  }
  if (seed.audience === "dealer") {
    return `${seed.name} Customer Story | Dealer Inventory Photos | Shoturo`;
  }
  return `${seed.name} Customer Story | Car Listing Photos | Shoturo`;
}

function storyPrimaryKeyword(seed: StorySeed): string {
  if (seed.audience === "turo") return `Turo host ${seed.city} listing photos`;
  if (seed.audience === "dealer") return "dealer inventory car photos";
  return "private seller car listing photos";
}

function storyInternalLinks(seed: StorySeed) {
  const hubLink = {
    href: "/customer-stories",
    label: "All customer stories",
    description: "More host, seller, and dealer stories.",
  };

  if (seed.audience === "turo") {
    return [
      hubLink,
      { href: "/platforms/turo", label: "Turo listing photos", description: "Platform-specific listing guidance." },
      {
        href: `/usa/${seed.city.toLowerCase()}`,
        label: `${seed.city} listing photos`,
        description: `Local background inspiration for ${seed.city} hosts.`,
      },
      {
        href: "/tools/background-remover",
        label: "Background remover",
        description: "Start with scene cleanup on real uploads.",
      },
      ...(seed.turoUrl
        ? [{ href: seed.turoUrl, label: `${seed.name} on Turo`, description: "Public Turo host profile.", external: true }]
        : []),
    ];
  }

  if (seed.audience === "dealer") {
    return [
      hubLink,
      { href: "/for-dealers", label: "For dealers", description: "Inventory merchandising workflow." },
      { href: "/batch", label: "Batch session", description: "Edit a full vehicle gallery in one upload." },
      { href: "/tools/white-background", label: "White studio", description: "Consistent cutouts across angles." },
    ];
  }

  return [
    hubLink,
    { href: "/sell-car-photos", label: "Sell car photos", description: "Private-sale listing workflow." },
    { href: "/tools/white-background", label: "White studio", description: "Marketplace-ready hero shots." },
    { href: "/platforms/facebook-marketplace", label: "Facebook Marketplace", description: "Feed-ready first images." },
  ];
}

function buildCustomerStoryPage(seed: StorySeed): MarketingSeoPage {
  const path = `/customer-stories/${seed.slug}`;
  const hostData = getCustomerStoryHostData(seed.slug);

  const fleetHighlight =
    seed.audience === "dealer"
      ? "Indie lot inventory workflow"
      : seed.audience === "seller"
        ? "Private-sale listing workflow"
        : (hostData?.fleetHighlight ?? "Real Turo listing photo workflow");

  const page = buildProgrammaticMarketingPage({
    slug: seed.slug,
    path,
    kind: "customer-story",
    pageArchetype: "customer-story",
    kicker: "Customer story",
    title: `${seed.name}: ${seed.outcome.split(".")[0]}`,
    description: `"${seed.quote}" — ${seed.role}.`,
    metaTitle: storyMetaTitle(seed),
    metaDescription: `${seed.name}, ${seed.role}: ${seed.outcome} Read the Shoturo customer story.`,
    primaryKeyword: storyPrimaryKeyword(seed),
    overviewTitle: `${seed.name}'s listing photo workflow`,
    overviewBody: [
      hostData?.storyAngle ?? seed.quote,
      seed.outcome,
      `${seed.name} used Shoturo on real vehicle uploads—background and lighting fixes without a reshoot.`,
    ],
    highlightItems: [
      seed.role,
      seed.city,
      fleetHighlight,
      "Background and lighting on real uploads",
    ],
    includeExamples: false,
    includeSteps: false,
    internalLinks: storyInternalLinks(seed),
    faqItems: [
      {
        question: `How did ${seed.name} use Shoturo?`,
        answer: seed.outcome,
      },
      {
        question: "Are these results typical?",
        answer:
          "Outcomes vary by listing quality, market, and vehicle. These stories reflect real workflows—cleaner photos that help listings earn clicks and views.",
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
  title: "Customer stories from hosts, sellers, and dealers",
  description:
    "Real workflows from Turo hosts, private sellers, and indie lots—cleaner listing photos that earned more clicks without a reshoot.",
  metaTitle: "Customer Stories | Car Listing Photos | Shoturo",
  metaDescription:
    "Shoturo customer stories from Turo hosts, private sellers, and dealer lots. Cleaner listing photos, more views, faster workflows.",
  primaryKeyword: "customer stories car listings",
  overviewTitle: "Listing photos that earned more clicks",
  overviewBody: [
    "Better photos make people click—that is the thread across these stories.",
    "Each story starts from a real vehicle upload: fix background and lighting, export listing-ready heroes, publish the same day.",
    "Browse Turo hosts with verified profiles plus seller and dealer workflows below.",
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

export const CUSTOMER_STORY_SLUGS = STORY_SEEDS.map((seed) => seed.slug);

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
