"use client"

import { notFound } from "next/navigation"
import { findNavItem, type NavGroup, type NavItem } from "@/lib/navigation"
import { ADMIN_BASE, adminNav, OWNER_BASE, ownerNav, SUPERVISOR_BASE, supervisorNav } from "@/lib/navigation"
import { useAuth } from "@/providers/AuthProvider"
import { useT } from "@/providers/PreferencesProvider"
import { ComingSoon } from "./ComingSoon"

const spaces: Record<"owner" | "supervisor" | "admin", { base: string; nav: NavItem[] | NavGroup[] }> = {
  owner: { base: OWNER_BASE, nav: ownerNav },
  supervisor: { base: SUPERVISOR_BASE, nav: supervisorNav },
  admin: { base: ADMIN_BASE, nav: adminNav },
}

/** Section de navigation dont l'écran n'est pas encore construit. */
export function SectionPlaceholder({ space, slug }: { space: keyof typeof spaces; slug: string }) {
  const t = useT()
  const { session } = useAuth()
  const { base, nav } = spaces[space]
  const item = findNavItem(nav, slug)
  if (!item) notFound()
  const root = session?.farm?.name ?? t("nav.platform")
  return (
    <ComingSoon
      title={item.label}
      crumbs={[{ label: root, href: base }, { label: t(item.label) }]}
      workflows={item.workflows}
      refs={item.refs}
    />
  )
}
