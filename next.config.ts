import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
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
