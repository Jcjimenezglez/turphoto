/**
 * Central SEO redirect registry.
 * Add a 301 here whenever a public marketing slug changes in lib/seo/*.
 */
export type SeoRedirect = {
  source: string;
  destination: string;
  permanent: boolean;
};

export const SEO_REDIRECTS: SeoRedirect[] = [
  { source: "/dashboard", destination: "/home", permanent: true },
  { source: "/create", destination: "/home", permanent: true },
  { source: "/settings", destination: "/home", permanent: true },
  {
    source: "/compare/shoturo-vs-aragon",
    destination: "/compare",
    permanent: true,
  },
  {
    source: "/compare/shoturo-vs-civitai",
    destination: "/compare",
    permanent: true,
  },
  {
    source: "/compare/shoturo-vs-tensor-art",
    destination: "/compare",
    permanent: true,
  },
  {
    source: "/compare/shoturo-vs-flux",
    destination: "/compare",
    permanent: true,
  },
  { source: "/usa/turo-photo-checklist", destination: "/platforms/turo", permanent: true },
  { source: "/usa/turo-photo-locations", destination: "/use-cases/sell-car-online", permanent: true },
  { source: "/usa/turo-photo-lighting", destination: "/lighting/day", permanent: true },
  { source: "/usa/lighting/:lighting", destination: "/lighting/:lighting", permanent: true },
  { source: "/tools/background-remover", destination: "/tools/car-photo-background-removal", permanent: true },
];
