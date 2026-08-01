import type { NextConfig } from "next";
import { SEO_REDIRECTS } from "@/lib/seo/redirects";

const nextConfig: NextConfig = {
  images: {
    formats: ["image/avif", "image/webp"],
    localPatterns: [
      { pathname: "/logotipo.png" },
      { pathname: "/logotipo.svg" },
      { pathname: "/icon.png" },
      { pathname: "/demo/**" },
      { pathname: "/seo-proof/**" },
      { pathname: "/gallery/**" },
      { pathname: "/locations/**" },
      { pathname: "/testimonials/**" },
      { pathname: "/customer-stories/**" },
      { pathname: "/what-you-get/**" },
      { pathname: "/photo-guide/**" },
      { pathname: "/blog/**" },
    ],
  },
  async redirects() {
    return SEO_REDIRECTS.map(({ source, destination, permanent }) => ({
      source,
      destination,
      permanent,
    }));
  },
  async rewrites() {
    return [
      { source: "/sitemap.xml", destination: "/sitemap" },
      { source: "/robots.txt", destination: "/robots" },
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
