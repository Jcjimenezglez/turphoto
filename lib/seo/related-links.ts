import {
  PAGE_PRIMARY_KEYWORDS,
  SEO_KEYWORD_MAP,
  type KeywordIntent,
} from "@/lib/seo/keyword-map";

export type RelatedLink = {
  href: string;
  label: string;
  description?: string;
};

const CLUSTER_RULES: Array<{ key: string; match: (path: string) => boolean }> = [
  {
    key: "homepage",
    match: (path) => path === "/" || path === "",
  },
  {
    key: "turo",
    match: (path) =>
      path.includes("/platforms/turo") ||
      path.includes("turo") ||
      path.includes("/use-cases/vehicle-listing-photos"),
  },
  {
    key: "marketplace",
    match: (path) =>
      path.includes("marketplace") ||
      path.includes("/platforms/ebay") ||
      path.includes("/platforms/facebook-marketplace") ||
      path.includes("/sell-car-online"),
  },
  {
    key: "classifieds",
    match: (path) =>
      path.includes("/platforms/cargurus") ||
      path.includes("/platforms/autotrader") ||
      path.includes("/platforms/craigslist") ||
      path.includes("/platforms/cars-com"),
  },
  {
    key: "dealer",
    match: (path) => path.includes("dealer-inventory") || path.includes("dealership"),
  },
  {
    key: "affordability",
    match: (path) =>
      path.includes("/tools/car-photo-background-removal") ||
      path.includes("/use-cases/sell-car-online") ||
      path.includes("/pricing") ||
      path.includes("shoturo-vs-photoroom") ||
      path.includes("shoturo-vs-remove-bg"),
  },
  {
    key: "sell-portal",
    match: (path) => path.includes("carmax") || path.includes("carvana"),
  },
  {
    key: "compare",
    match: (path) => path.startsWith("/compare/"),
  },
  {
    key: "lighting",
    match: (path) => path.startsWith("/lighting/"),
  },
];

/** Curated related links when automatic scoring is not enough. */
const CLUSTER_LINK_OVERRIDES: Record<string, RelatedLink[]> = {
  affordability: [
    {
      href: "/tools/car-photo-background-removal",
      label: "Affordable background remover",
      description: "Pay-as-you-go credits for private sellers and hosts.",
    },
    {
      href: "/use-cases/sell-car-online",
      label: "Sell a car online",
      description: "See current Shoturo plans.",
    },
    {
      href: "/pricing",
      label: "Photo credit packages",
      description: "Try 1 photo free; then plans from $29.99 with photo credits.",
    },
    {
      href: "/compare/shoturo-vs-photoroom",
      label: "Shoturo vs PhotoRoom",
      description: "Credits vs subscription for car listing cutouts.",
    },
    {
      href: "/compare/shoturo-vs-remove-bg",
      label: "remove.bg alternative",
      description: "Listing scenes and lighting vs flat cutouts.",
    },
  ],
  compare: [
    {
      href: "/platforms/turo",
      label: "Turo listing photos",
      description: "When to refresh real listing photos with Shoturo.",
    },
    {
      href: "/pricing",
      label: "Pricing",
      description: "Pay-as-you-go pricing for listing gallery refreshes.",
    },
    {
      href: "/tools/car-photo-background-removal",
      label: "Car background remover",
      description: "Remove or replace weak scenes on real vehicle photos.",
    },
    {
      href: "/blog/autofox-alternative-for-turo-hosts",
      label: "Alternatives to Autofox",
      description: "Long-form guide for hosts comparing dealer stacks.",
    },
    {
      href: "/compare/shoturo-vs-autofox",
      label: "Autofox alternative",
      description: "Pay-as-you-go listing edits vs dealer merchandising.",
    },
    {
      href: "/compare/shoturo-vs-motorcut",
      label: "MotorCut alternative",
      description: "Automotive cleanup tools for Turo and resale listings.",
    },
  ],
  dealer: [
    {
      href: "/use-cases/dealer-inventory-photos",
      label: "Best AI editor for dealership listings",
      description: "Real uploads, batch-friendly pay-as-you-go credits.",
    },
    {
      href: "/compare/shoturo-vs-spyne",
      label: "Shoturo vs Spyne",
      description: "Flexible listing edits vs dealer merchandising stack.",
    },
    {
      href: "/pricing/private-sellers-vs-dealerships",
      label: "Pricing by workflow",
      description: "Match credits to inventory volume.",
    },
    {
      href: "/compare/shoturo-vs-car-studio-ai",
      label: "Shoturo vs Car Studio AI",
      description: "Listing-ready stills vs studio automation.",
    },
  ],
};

function inferIntent(path: string): KeywordIntent {
  if (path.startsWith("/compare/")) return "comparison";
  if (path.startsWith("/usa/") || path.startsWith("/canada/") || path.startsWith("/lighting/")) return "local";
  if (path.startsWith("/blog/")) return "problem";
  return "solution";
}

function getClusterKey(path: string) {
  return CLUSTER_RULES.find((rule) => rule.match(path))?.key ?? "general";
}

function labelForPath(path: string, fallbackKeyword: string): string {
  const primary = PAGE_PRIMARY_KEYWORDS[path];
  if (!primary) return fallbackKeyword;
  return primary.charAt(0).toUpperCase() + primary.slice(1);
}

export function getRelatedLinksForPath(currentPath: string, count = 4): RelatedLink[] {
  const normalizedPath = currentPath.startsWith("/") ? currentPath : `/${currentPath}`;
  const currentCluster = getClusterKey(normalizedPath);
  const override = CLUSTER_LINK_OVERRIDES[currentCluster];
  if (override) {
    return override.filter((link) => link.href !== normalizedPath).slice(0, count);
  }

  const currentIntent = inferIntent(normalizedPath);

  const withScore = SEO_KEYWORD_MAP.map((entry) => {
    const target = entry.targetPath;
    let score = 0;

    if (entry.isPrimary) score += 4;
    if (entry.intent === currentIntent) score += 3;
    if (getClusterKey(target) === currentCluster) score += 2;
    if (target.includes(normalizedPath.split("/")[1] ?? "")) score += 1;
    if (normalizedPath === "/" && entry.priority === "p0") score += 1;

    return {
      href: target,
      label: labelForPath(target, entry.keyword),
      score,
    };
  })
    .filter((entry) => entry.href !== normalizedPath)
    .sort((a, b) => b.score - a.score || a.href.localeCompare(b.href));

  const unique = new Set<string>();
  const links: RelatedLink[] = [];
  for (const item of withScore) {
    if (unique.has(item.href)) continue;
    unique.add(item.href);
    links.push({
      href: item.href,
      label: item.label,
      description: "Related page in the same listing-photo cluster.",
    });
    if (links.length >= count) break;
  }

  return links;
}
