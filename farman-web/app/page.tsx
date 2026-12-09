import { HeroCarousel } from "@/components/landing/HeroCarousel"
import { LandingHeader } from "@/components/landing/LandingHeader"
import {
  FactsStrip,
  FeatureGrid,
  FinalCta,
  LandingFooter,
  LoopBanner,
  ProductPreview,
  RoleShowcase,
  ScreenGallery,
} from "@/components/landing/Sections"

/**
 * Page d'accueil publique. Structure et rythme de Production Core
 * (en-tête, hero plein écran, chiffres, aperçu, fonctionnalités, bandeau,
 * produits, galerie, appel à l'action) ; identité et sobriété Stitch.
 */
export default function HomePage() {
  return (
    <div className="flex min-h-dvh flex-col overflow-x-hidden bg-surface">
      <LandingHeader />
      <main className="flex-1">
        <HeroCarousel />
        <FactsStrip />
        <ProductPreview />
        <FeatureGrid />
        <LoopBanner />
        <RoleShowcase />
        <ScreenGallery />
        <FinalCta />
      </main>
      <LandingFooter />
    </div>
  )
}
