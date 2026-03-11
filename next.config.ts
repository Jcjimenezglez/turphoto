import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    serverActions: {
      bodySizeLimit: "10mb",
    },
    // Allow large uploads when middleware (Clerk) is present
    proxyClientMaxBodySize: "50mb",
  },
};

export default nextConfig;
