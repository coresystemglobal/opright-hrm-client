import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Pin the workspace root so Turbopack never picks up a lockfile from a parent folder.
  turbopack: { root: __dirname },
};

export default nextConfig;
