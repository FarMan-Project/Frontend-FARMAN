import { ButtonLink } from "@/components/ui/Button"
import { Icon } from "@/components/ui/Icon"

/** Erreur 404 (maquette sys_01). */
export default function NotFound() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-4 px-4 text-center">
      <Icon name="wrong_location" size={40} className="text-tertiary" />
      <p className="font-mono text-mono-md text-on-surface-variant">404</p>
      <h1 className="font-headline text-headline-lg text-primary">Page introuvable</h1>
      <p className="max-w-md text-body-md text-on-surface-variant">Cette adresse n&apos;existe pas ou vous n&apos;y avez pas accès.</p>
      <ButtonLink href="/connexion" variant="primary" icon="home">
        Revenir à mon espace
      </ButtonLink>
    </main>
  )
}
