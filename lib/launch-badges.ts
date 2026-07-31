export type LaunchImageBadge = {
  id: string;
  href: string;
  kind?: "image";
  imageSrc: string;
  alt: string;
  width: number;
  height: number;
};

export type LaunchBoworaBadge = {
  id: "bowora";
  href: string;
  kind: "bowora";
  alt: string;
};

export type LaunchBadge = LaunchImageBadge | LaunchBoworaBadge;

/**
 * Launch / directory embed badges shown above the marketing footer.
 * Add new badges here as directories go live (Fazier, BetaList, etc.).
 */
export const LAUNCH_BADGES: LaunchBadge[] = [
  {
    id: "product-hunt",
    href: "https://www.producthunt.com/products/shoturo?embed=true&utm_source=badge-featured&utm_medium=badge&utm_campaign=badge-shoturo-2",
    imageSrc:
      "https://api.producthunt.com/widgets/embed-image/v1/featured.svg?post_id=1209364&theme=light&t=1785323180132",
    alt: "Shoturo - AI photo editor for car listings | Product Hunt",
    width: 250,
    height: 54,
  },
  {
    id: "uneed",
    href: "https://www.uneed.best/tool/shoturo",
    imageSrc: "https://www.uneed.best/EMBED1.png",
    alt: "Featured on Uneed",
    width: 462,
    height: 152,
  },
  {
    id: "fazier",
    href: "https://fazier.com/launches/shoturo",
    imageSrc:
      "https://fazier.com/api/v1/public/badges/embed_image.svg?launch_id=11204&badge_type=featured&theme=light",
    alt: "Featured on Fazier",
    width: 270,
    height: 54,
  },
  {
    id: "peerpush",
    href: "https://peerpush.com/p/shoturo",
    imageSrc: "https://peerpush.com/p/shoturo/badge.png",
    alt: "Shoturo on PeerPush",
    width: 230,
    height: 54,
  },
  {
    id: "startupbase",
    href: "https://startupbase.io/products/shoturo?utm_source=startupbase&utm_medium=badge&utm_campaign=featured-badge-light",
    imageSrc: "https://statics.startupbase.io/site/badges/featured-on-sb.svg",
    alt: "Featured on StartupBase",
    width: 200,
    height: 55,
  },
  {
    id: "openhunts",
    href: "https://openhunts.com/projects/shoturo",
    imageSrc: "https://cdn.openhunts.com/badges/club.webp",
    alt: "OpenHunts Club Member",
    width: 195,
    height: 105,
  },
  {
    id: "firsto",
    href: "https://firsto.co/projects/shoturo",
    imageSrc: "https://firsto.co/images/badges/find-us-on-firsto.svg",
    alt: "Find us on Firsto",
    width: 111,
    height: 42,
  },
  {
    id: "launchvault",
    href: "https://www.launchvault.dev/projects/shoturo",
    imageSrc: "https://www.launchvault.dev/images/badges/launch-valut-badge.svg",
    alt: "Feature On Launch Vault",
    width: 195,
    height: 54,
  },
  {
    id: "bowora",
    kind: "bowora",
    href: "https://bowora.com/shoturo.com",
    alt: "Featured on Bowora",
  },
  {
    id: "tinylaunch",
    href: "https://tinylaunch.com",
    imageSrc: "https://tinylaunch.com/tinylaunch_badge_featured_on.svg",
    alt: "TinyLaunch Badge",
    width: 202,
    height: 54,
  },
  {
    id: "twelve-tools",
    href: "https://twelve.tools",
    imageSrc: "https://twelve.tools/badge0-white.svg",
    alt: "Featured on Twelve Tools",
    width: 200,
    height: 54,
  },
  {
    id: "frogdr",
    href: "https://frogdr.com/shoturo.com?utm_source=shoturo.com",
    imageSrc: "https://frogdr.com/shoturo.com/badge-white.svg?badge=1&round=1",
    alt: "Monitor your Domain Rating with FrogDR",
    width: 250,
    height: 54,
  },
  {
    id: "wired-business",
    href: "https://wired.business",
    imageSrc: "https://wired.business/badge0-white.svg",
    alt: "Featured on Wired Business",
    width: 200,
    height: 54,
  },
  {
    id: "good-ai-tools",
    href: "https://goodaitools.com/ai/shoturo",
    imageSrc: "https://goodaitools.com/assets/images/badge-dark.png",
    alt: "Good AI Tools",
    width: 207,
    height: 54,
  },
];
