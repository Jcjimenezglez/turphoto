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
      path.includes("/platforms/craigslist"),
  },
  {
    key: "dealer",
    match: (path) => path.includes("dealer-inventory") || path.includes("dealership"),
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
  const currentIntent = inferIntent(normalizedPath);
  const currentCluster = getClusterKey(normalizedPath);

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
