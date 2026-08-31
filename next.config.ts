import type { NextConfig } from "next";
import { SEO_REDIRECTS } from "@/lib/seo/redirects";

/**
 * Soft-ref location images are fetched over HTTP at runtime (see
 * uploadLocationSoftReferenceImage), so they must not be traced into
 * serverless bundles. NFT inclusion of public/locations alone pushes
 * /api/enhance over Vercel's 250mb uncompressed limit.
 */
const MARKETING_ASSET_TRACE_EXCLUDES = [
  "./Locations/**",
  "./public/locations/**",
  "./public/blog/**",
  "./public/demo/**",
  "./public/gallery/**",
  "./public/seo-proof/**",
  "./public/photo-guide/**",
  "./public/what-you-get/**",
  "./public/testimonials/**",
  "./public/customer-stories/**",
  "./public/og-image.png",
  "./tmp/**",
  "./tsconfig.tsbuildinfo",
  "./evals/**",
  "./scripts/**",
  "./docs/**",
  "./competitor-profiles/**",
  "./.agents/**",
  "./content/**",
] as const;

const nextConfig: NextConfig = {
  images: {
    formats: ["image/avif", "image/webp"],
    localPatterns: [
      { pathname: "/logotipo.png" },
      { pathname: "/logotipo.svg" },
      { pathname: "/icon.png" },
      { pathname: "/demo/**" },
      { pathname: "/seo-proof/**" },
      { pathname: "/starters/**" },
      { pathname: "/gallery/**" },
      { pathname: "/locations/**" },
      { pathname: "/testimonials/**" },
      { pathname: "/customer-stories/**" },
      { pathname: "/what-you-get/**" },
      { pathname: "/photo-guide/**" },
      { pathname: "/blog/**" },
    ],
  },
  outputFileTracingExcludes: {
    "*": [...MARKETING_ASSET_TRACE_EXCLUDES],
  },
  async headers() {
    return [
      {
        source: "/bimi.svg",
        headers: [
          { key: "Content-Type", value: "image/svg+xml; charset=utf-8" },
          { key: "Access-Control-Allow-Origin", value: "*" },
          { key: "Cache-Control", value: "public, max-age=86400" },
          { key: "X-Content-Type-Options", value: "nosniff" },
        ],
      },
    ];
  },
  async redirects() {
    return [
      {
        source: "/:l([a-z0-9])",
        destination: "/?utm_source=heycatch&utm_campaign=:l",
        permanent: false,
      },
      ...SEO_REDIRECTS.map(({ source, destination, permanent }) => ({
        source,
        destination,
        permanent,
      })),
    ];
  },
  async rewrites() {
    return [
      { source: "/sitemap.xml", destination: "/sitemap" },
      { source: "/robots.txt", destination: "/robots" },
      {
        source: "/f821881f758d1efb23a51d4957a958de.txt",
        destination: "/indexnow-verify",
      },
    ];
  },
  experimental: {
    serverActions: {
      bodySizeLimit: "50mb",
    },
    proxyClientMaxBodySize: "200mb",
  },
};

export default nextConfig;
