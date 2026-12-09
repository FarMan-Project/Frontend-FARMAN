import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "FarMan · Gestion d’élevage",
    short_name: "FarMan",
    description: "Journal de terrain, stocks, santé et rentabilité de votre élevage, même hors connexion.",
    start_url: "/connexion",
    display: "standalone",
    background_color: "#fff8f3",
    theme_color: "#22364e",
    lang: "fr",
    icons: [
      { src: "/brand/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/brand/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
  };
}
