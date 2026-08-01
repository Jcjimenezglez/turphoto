import type { Metadata } from "next";
import { HubMarketingPage } from "@/components/marketing-seo/hub-marketing-page";
import { HUB_HERO_COPY } from "@/lib/seo/problem-hero-copy";
import { getVehicleHubGroups } from "@/lib/seo/vehicle-pages";
import { buildPageMetadata } from "@/lib/seo/page-metadata";

export const metadata: Metadata = buildPageMetadata({
  title: "Car model listing photo guides | Shoturo",
  description:
    "Browse make and model specific guides to improve listing photos with cleaner backgrounds and better lighting.",
  path: "/cars",
});

function titleCaseSlug(value: string) {
  return value
    .split("-")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

export default function VehicleHubPage() {
  const groups = getVehicleHubGroups();

  return (
    <HubMarketingPage
      kicker="Vehicles"
      title={HUB_HERO_COPY.cars.title}
      description={HUB_HERO_COPY.cars.description}
      sections={groups.map((group) => ({
        title: group.makeName,
        items: group.modelSlugs.map((modelSlug) => ({
          href: `/cars/${group.makeSlug}/${modelSlug}`,
          title: titleCaseSlug(modelSlug),
          description: `Listing photo guide for ${group.makeName} ${titleCaseSlug(modelSlug)}.`,
        })),
      }))}
    />
  );
}
