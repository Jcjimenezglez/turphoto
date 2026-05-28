import type { Metadata } from "next";
import { getSiteUrl } from "@/lib/site-url";

export const DEFAULT_OG_IMAGE = "/og-image.png";

export function resolveOgImageUrl(ogImage?: string | null): string {
  const image = ogImage?.trim() || DEFAULT_OG_IMAGE;
  if (image.startsWith("http://") || image.startsWith("https://")) {
    return image;
  }
  const path = image.startsWith("/") ? image : `/${image}`;
  return `${getSiteUrl()}${path}`;
}

export function deriveOgImage(candidates: Array<string | undefined | null>): string {
  return candidates.find((value) => Boolean(value?.trim())) ?? DEFAULT_OG_IMAGE;
}

export function buildRobotsMetadata(indexable: boolean = true): Pick<Metadata, "robots"> | undefined {
  if (indexable) return undefined;
  return {
    robots: {
      index: false,
      follow: true,
    },
  };
}

export function buildSocialMetadata(input: {
  title: string;
  description: string;
  path: string;
  ogImage?: string | null;
  type?: "website" | "article";
}): Pick<Metadata, "openGraph" | "twitter"> {
  const siteUrl = getSiteUrl();
  const normalizedPath = input.path.startsWith("/") ? input.path : `/${input.path}`;
  const url = normalizedPath === "/" ? siteUrl : `${siteUrl}${normalizedPath}`;
  const imageUrl = resolveOgImageUrl(input.ogImage);

  return {
    openGraph: {
      title: input.title,
      description: input.description,
      url,
      type: input.type ?? "website",
      images: [
        {
          url: imageUrl,
          width: 1200,
          height: 630,
          alt: input.title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: input.title,
      description: input.description,
      images: [imageUrl],
    },
  };
}

export function buildPageMetadata(input: {
  title: string;
  description: string;
  path: string;
  ogImage?: string | null;
  indexable?: boolean;
  type?: "website" | "article";
}): Metadata {
  const siteUrl = getSiteUrl();
  const normalizedPath = input.path.startsWith("/") ? input.path : `/${input.path}`;
  const canonical = normalizedPath === "/" ? siteUrl : `${siteUrl}${normalizedPath}`;

  return {
    title: input.title,
    description: input.description,
    alternates: { canonical },
    ...buildRobotsMetadata(input.indexable ?? true),
    ...buildSocialMetadata(input),
  };
}
