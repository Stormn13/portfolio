import type { NextConfig } from "next";

// Deployed to GitHub Pages at https://stormn13.github.io/portfolio
// Set NEXT_PUBLIC_BASE_PATH="" when serving from a domain root.
// In `next dev` there is no base path, so the site lives at http://localhost:3000/.
const basePath =
  process.env.NEXT_PUBLIC_BASE_PATH ??
  (process.env.NODE_ENV === "production" ? "/portfolio" : "");

const nextConfig: NextConfig = {
  output: "export",
  basePath,
  trailingSlash: true,
  images: { unoptimized: true },
  env: { NEXT_PUBLIC_BASE_PATH: basePath },
};

export default nextConfig;
