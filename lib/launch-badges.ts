export type LaunchBadge = {
  id: string;
  href: string;
  imageSrc: string;
  alt: string;
  width: number;
  height: number;
};

/**
 * Launch / directory embed badges shown above the marketing footer.
 * Add new badges here as directories go live (Fazier, BetaList, etc.).
 */
export const LAUNCH_BADGES: LaunchBadge[] = [
  {
    id: "product-hunt",
    href: "https://www.producthunt.com/products/shoturo?embed=true&utm_source=badge-featured&utm_medium=badge&utm_campaign=badge-shoturo-2",
    imageSrc:
      "https://api.producthunt.com/widgets/embed-image/v1/featured.svg?post_id=1209364&theme=light&t=1785291488601",
    alt: "Shoturo - AI photo editor for car listings | Product Hunt",
    width: 250,
    height: 54,
  },
  {
    id: "fazier",
    href: "https://fazier.com/launches/shoturo.com",
    imageSrc:
      "https://fazier.com/api/v1/public/badges/launch_badges.svg?badge_type=featured&theme=light",
    alt: "Featured on Fazier",
    width: 250,
    height: 54,
  },
];
