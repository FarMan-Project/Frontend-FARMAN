import Image from "next/image"
import { cn } from "@/lib/cn"

/** En mode sombre, les logos (traits marine) reposent sur une plaque crème pour rester lisibles. */
const DARK_PLATE = "dark:rounded-btn dark:bg-cream dark:p-1"

/**
 * Marques FarMan (farman_design_system.md, règle 6) :
 *  - en-têtes publics : logo horizontal « grange + FarMan » ;
 *  - en-têtes applicatifs : grange seule, accompagnée du nom de la ferme ;
 *  - pied de page : monogramme FM.
 */
export function LogoHorizontal({ className, priority }: { className?: string; priority?: boolean }) {
  return (
    <Image
      src="/brand/logo-horizontal.png"
      alt="FarMan"
      width={1086}
      height={326}
      priority={priority}
      className={cn("h-12 w-auto object-contain sm:h-16", DARK_PLATE, className)}
    />
  )
}

export function LogoEmblem({ className }: { className?: string }) {
  return (
    <Image
      src="/brand/emblem-grange.png"
      alt="FarMan"
      width={384}
      height={326}
      className={cn("h-10 w-auto object-contain", DARK_PLATE, className)}
    />
  )
}

export function LogoPrincipal({ className }: { className?: string }) {
  return (
    <Image
      src="/brand/logo-principal.png"
      alt="FarMan — Gestion de Ferme"
      width={716}
      height={716}
      className={cn("h-56 w-56 object-contain", DARK_PLATE, className)}
    />
  )
}

export function LogoMonogram({ className }: { className?: string }) {
  return (
    <Image src="/brand/logo-fm.png" alt="FM" width={393} height={441} className={cn("h-8 w-8 object-contain", DARK_PLATE, className)} />
  )
}
