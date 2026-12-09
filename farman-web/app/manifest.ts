import type { MetadataRoute } from "next"

/** Manifeste PWA : application installable (CdC §4.3). Le service worker arrive à l'étape hors ligne. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "FarMan · Gestion de Ferme",
    short_name: "FarMan",
    description: "Gestion d'élevage avicole, saisie terrain hors ligne.",
    start_url: "/connexion",
    display: "standalone",
    background_color: "#FFF8F3",
    theme_color: "#22364E",
    lang: "fr",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  }
}
