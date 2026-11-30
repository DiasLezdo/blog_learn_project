import type { NextConfig } from "next";

const nextConfig: NextConfig = {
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
