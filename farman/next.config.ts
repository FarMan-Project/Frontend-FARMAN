import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Template Yowyob : image Docker autonome (voir Dockerfile). Sans effet sur Vercel.
  output: "standalone",
  images: {
    formats: ["image/avif", "image/webp"],
    remotePatterns: [{ protocol: "https", hostname: "images.unsplash.com" }],
  },
  // FarMan v2 : les adresses du MVP renvoient vers leurs nouvelles pages (organisation › agence).
  async redirects() {
    return [
      // Phase 2 : le super-admin ne crée plus d'organisation, il valide les demandes.
      { source: "/admin/organisations/nouvelle", destination: "/admin/organisations", permanent: false },
      { source: "/admin/fermes/nouvelle", destination: "/admin/organisations", permanent: false },
      { source: "/superviseur", destination: "/agence", permanent: true },
      { source: "/superviseur/:path*", destination: "/agence/:path*", permanent: true },
      { source: "/admin/fermes", destination: "/admin/organisations", permanent: true },
      { source: "/admin/fermes/:path*", destination: "/admin/organisations/:path*", permanent: true },
      { source: "/ferme", destination: "/organisation", permanent: true },
      { source: "/proprietaire/organisation", destination: "/proprietaire/espaces", permanent: true },
    ];
  },
};

export default nextConfig;
