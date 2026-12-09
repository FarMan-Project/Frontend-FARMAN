import type { Metadata, Viewport } from "next";
import { PT_Serif, Recursive, Spline_Sans_Mono } from "next/font/google";
import { AppProviders } from "@/providers/AppProviders";
import "../src/theme/globals.css";

const ptSerif = PT_Serif({ subsets: ["latin"], weight: ["400", "700"], style: ["normal", "italic"], variable: "--font-pt-serif", display: "swap" });
const recursive = Recursive({ subsets: ["latin"], variable: "--font-recursive", display: "swap", axes: ["CASL"] });
const splineMono = Spline_Sans_Mono({ subsets: ["latin"], variable: "--font-spline-mono", display: "swap" });

export const metadata: Metadata = {
  title: { default: "FarMan · Gestion d’élevage, lot par lot", template: "%s · FarMan" },
  description:
    "FarMan centralise le journal de terrain, les stocks au coût moyen pondéré, la santé et la rentabilité de votre élevage avicole, même hors connexion.",
  applicationName: "FarMan",
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#fff8f3" },
    { media: "(prefers-color-scheme: dark)", color: "#17130c" },
  ],
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="fr" suppressHydrationWarning className={`${ptSerif.variable} ${recursive.variable} ${splineMono.variable}`}>
      <body className="min-h-dvh antialiased">
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
