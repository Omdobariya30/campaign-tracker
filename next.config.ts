import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  serverExternalPackages: ["apify-client", "mongoose", "mongodb"],
};

export default nextConfig;
