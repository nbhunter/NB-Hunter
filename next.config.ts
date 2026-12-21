import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  allowedDevOrigins: ["*.e2b.app", "*.e2b.dev", "*.arena.ai", "localhost", "127.0.0.1"],
  images: { remotePatterns: [{ protocol: "https", hostname: "**" }] },
  // Keep the libSQL client (and its optional native binding) outside the bundle.
  serverExternalPackages: ["@libsql/client", "libsql"],
  experimental: { serverActions: { bodySizeLimit: "2mb" } },
};

export default nextConfig;
