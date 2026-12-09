import { LandingHeader } from "@/components/landing/LandingHeader"
import { LandingFooter } from "@/components/landing/Sections"

/** Pages publiques secondaires : même en-tête et pied que l'accueil. */
export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col bg-surface">
      <LandingHeader />
      <main className="mx-auto w-full max-w-[960px] flex-1 px-4 pb-20 pt-28 sm:px-6">{children}</main>
      <LandingFooter />
    </div>
  )
}
