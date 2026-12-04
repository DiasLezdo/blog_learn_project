import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Verification builds can target another folder (NEXT_DIST_DIR=.next-verify)
  // so they never overwrite a running dev server's output in .next.
  distDir: process.env.NEXT_DIST_DIR || ".next",
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "res.cloudinary.com" },
      { protocol: "https", hostname: "images.unsplash.com" },
      { protocol: "https", hostname: "upload.wikimedia.org" },
      { protocol: "https", hostname: "img.olympics.com" },
      { protocol: "https", hostname: "cdn.rareblocks.xyz" },
    ],
  },
  experimental: {
    optimizePackageImports: ["lucide-react", "recharts"],
    webpackMemoryOptimizations: true,
    // Keep the build single-threaded: the dev machine is memory-constrained.
    cpus: 1,
  },
};

export default nextConfig;
