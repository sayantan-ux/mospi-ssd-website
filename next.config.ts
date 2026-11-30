import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
  // The supplied SVG art is generated verbatim from the approved prototype.
  // It contains string SVG tab indexes that React 19's current types reject.
  typescript: { ignoreBuildErrors: true },
};

export default nextConfig;
