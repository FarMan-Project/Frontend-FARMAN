"use client"

import { useRouter } from "next/navigation"
import { useEffect } from "react"
import type { Role } from "@/lib/domain/types"
import { homeFor, useAuth } from "@/providers/AuthProvider"
import { PageSkeleton } from "@/components/ui/Feedback"

/**
 * Garde de rôle côté interface (refus par défaut, R1). Le vrai contrôle
 * reste serveur en phase 2 ; ici il évite d'afficher un espace étranger.
 */
export function RoleGuard({ role, children }: { role: Role; children: React.ReactNode }) {
  const { status, session } = useAuth()
  const router = useRouter()
  const actual = session?.claims.role

  useEffect(() => {
    if (status === "anonymous") router.replace("/connexion")
    else if (status === "authenticated" && actual && actual !== role) router.replace(homeFor(actual))
  }, [status, actual, role, router])

  if (status !== "authenticated" || actual !== role) {
    return (
      <div className="mx-auto w-full max-w-[1200px] p-6">
        <PageSkeleton />
      </div>
    )
  }
  return <>{children}</>
}
