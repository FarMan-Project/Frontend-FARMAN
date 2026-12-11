import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Template Yowyob : image Docker autonome (voir Dockerfile). Sans effet sur Vercel.
  output: "standalone",
  images: {
    formats: ["image/avif", "image/webp"],
    remotePatterns: [{ protocol: "https", hostname: "images.unsplash.com" }],
  },
};

export default nextConfig;
