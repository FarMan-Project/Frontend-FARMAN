import type { Metadata, Viewport } from "next"
import { PT_Serif, Recursive, Spline_Sans_Mono } from "next/font/google"
import { AuthProvider } from "@/providers/AuthProvider"
import { PreferencesProvider } from "@/providers/PreferencesProvider"
import "./globals.css"

/* Typographie FarMan : PT Serif (titres), Recursive (texte), Spline Sans Mono (codes, montants). */
const ptSerif = PT_Serif({ subsets: ["latin"], weight: ["400", "700"], variable: "--font-pt-serif", display: "swap" })
const recursive = Recursive({ subsets: ["latin"], variable: "--font-recursive", display: "swap" })
const splineMono = Spline_Sans_Mono({ subsets: ["latin"], variable: "--font-spline-mono", display: "swap" })

export const metadata: Metadata = {
  title: { default: "FarMan · Gestion de Ferme", template: "%s · FarMan" },
  description:
    "Gestion d'élevage avicole lot par lot : journal de saisie hors ligne pour les superviseurs, coûts et rentabilité en FCFA pour le propriétaire.",
  applicationName: "FarMan",
  appleWebApp: { capable: true, title: "FarMan", statusBarStyle: "default" },
}

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#FFF8F3" },
    { media: "(prefers-color-scheme: dark)", color: "#17130C" },
  ],
  width: "device-width",
  initialScale: 1,
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="fr"
      suppressHydrationWarning
      className={`${ptSerif.variable} ${recursive.variable} ${splineMono.variable} antialiased`}
    >
      <body className="min-h-dvh bg-surface font-body text-on-surface">
        <PreferencesProvider>
          <AuthProvider>{children}</AuthProvider>
        </PreferencesProvider>
      </body>
    </html>
  )
}
