import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  serverExternalPackages: ["better-sqlite3"],
  allowedDevOrigins: ["127.0.0.1"],
  experimental: {
    serverActions: {
      // Notes may contain a compressed image pasted directly from the clipboard.
      bodySizeLimit: "12mb",
    },
  },
};

export default nextConfig;
