import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    formats: ["image/avif", "image/webp"],
    localPatterns: [
      { pathname: "/logotipo.png" },
      { pathname: "/logotipo.svg" },
      { pathname: "/icon.png" },
      { pathname: "/demo/**" },
      { pathname: "/gallery/**" },
      { pathname: "/locations/**" },
      { pathname: "/testimonials/**" },
      { pathname: "/what-you-get/**" },
    ],
  },
  async redirects() {
    return [
      { source: "/dashboard", destination: "/home", permanent: true },
      { source: "/create", destination: "/home", permanent: true },
      { source: "/settings", destination: "/home", permanent: true },
      // Replaced compare targets while preserving hub equity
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
      { source: "/usa/turo-photo-checklist", destination: "/platforms/turo", permanent: true },
      { source: "/usa/turo-photo-locations", destination: "/use-cases/sell-car-online", permanent: true },
      { source: "/usa/turo-photo-lighting", destination: "/tools/photo-enhancer", permanent: true },
      { source: "/usa/lighting/:lighting", destination: "/tools/photo-enhancer", permanent: true },
      { source: "/usa/:city/:neighborhood/:spot", destination: "/platforms/turo", permanent: true },
      { source: "/usa/:city/:neighborhood", destination: "/use-cases/sell-car-online", permanent: true },
      { source: "/usa/:city", destination: "/use-cases/sell-car-online", permanent: true },
      { source: "/usa", destination: "/use-cases/sell-car-online", permanent: true },
    ];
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
