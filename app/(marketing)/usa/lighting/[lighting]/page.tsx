import type { Metadata } from "next";
import { permanentRedirect } from "next/navigation";

type Props = {
  params: Promise<{ lighting: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lighting: lightingSlug } = await params;
  return {
    title: "Redirecting...",
    alternates: {
      canonical: `/lighting/${lightingSlug}`,
    },
  };
}

export default async function UsaLightingPage({ params }: Props) {
  const { lighting: lightingSlug } = await params;
  permanentRedirect(`/lighting/${lightingSlug}`);
}
