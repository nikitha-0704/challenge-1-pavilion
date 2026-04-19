import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /** Required for the production Dockerfile (Cloud Run, etc.) */
  output: "standalone",
};

export default nextConfig;
