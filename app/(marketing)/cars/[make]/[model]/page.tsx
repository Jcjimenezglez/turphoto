import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  SolutionMarketingPage,
} from "@/components/marketing-seo/solution-marketing-page";
import { VEHICLE_PAGE_OPTIONS } from "@/lib/seo/vehicle-page-defaults";
import { buildPageMetadata } from "@/lib/seo/page-metadata";
import { getVehicleSeoPage, getVehicleSlugs } from "@/lib/seo/vehicle-pages";

type Props = {
  params: Promise<{ make: string; model: string }>;
};

export async function generateStaticParams() {
  return getVehicleSlugs();
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { make, model } = await params;
  const page = getVehicleSeoPage(make, model);
  if (!page) return {};

  return buildPageMetadata({
    title: page.metaTitle,
    description: page.metaDescription,
    path: page.path,
    ogImage: page.ogImage,
    indexable: page.indexable,
  });
}

export default async function VehicleModelPage({ params }: Props) {
  const { make, model } = await params;
  const page = getVehicleSeoPage(make, model);
  if (!page) notFound();

  return (
    <SolutionMarketingPage
      page={page}
      breadcrumbParent={{ label: "Cars", href: "/cars" }}
      options={VEHICLE_PAGE_OPTIONS}
    />
  );
}
