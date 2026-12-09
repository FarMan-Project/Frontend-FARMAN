import type { DictionaryKey } from "@/lib/i18n/fr"

/**
 * Navigation par rôle. Chaque entrée rattache l'écran aux workflows qu'il
 * sert (document « Workflows révisés ») et aux maquettes Stitch de
 * référence (dossier design/stitch), pour garder la traçabilité.
 */
export interface NavItem {
  /** Segment d'URL sous l'espace du rôle ; "" = accueil de l'espace. */
  slug: string
  label: DictionaryKey
  icon: string
  workflows: string[]
  refs: string[]
}

export interface NavGroup {
  label: DictionaryKey
  items: NavItem[]
}

export const OWNER_BASE = "/proprietaire"
export const SUPERVISOR_BASE = "/superviseur"
export const ADMIN_BASE = "/admin"

export const ownerNav: NavGroup[] = [
  {
    label: "nav.group.pilotage",
    items: [
      { slug: "", label: "nav.dashboard", icon: "dashboard", workflows: ["PR-18"], refs: ["own_01"] },
      { slug: "alertes", label: "nav.alerts", icon: "notifications_active", workflows: ["TR-06"], refs: ["own_25"] },
    ],
  },
  {
    label: "nav.group.elevage",
    items: [
      { slug: "organisation", label: "nav.organisation", icon: "account_tree", workflows: ["PR-01", "PR-03"], refs: ["own_02", "own_04", "own_05"] },
      { slug: "lots", label: "nav.batches", icon: "egg", workflows: ["PR-07", "PR-08", "PR-09", "PR-20"], refs: ["own_14", "own_15", "own_16", "own_17", "own_18"] },
      { slug: "sante", label: "nav.health", icon: "vaccines", workflows: ["PR-15"], refs: ["own_23"] },
      { slug: "incidents", label: "nav.incidents", icon: "report", workflows: ["PR-16"], refs: ["own_24"] },
    ],
  },
  {
    label: "nav.group.flux",
    items: [
      { slug: "stocks", label: "nav.inputs", icon: "warehouse", workflows: ["PR-04", "PR-05", "PR-06", "PR-10"], refs: ["own_09", "own_10", "own_11", "own_12", "own_13"] },
      { slug: "stock-sortie", label: "nav.outputs", icon: "inventory_2", workflows: ["PR-11"], refs: ["own_19"] },
      { slug: "ventes", label: "nav.sales", icon: "point_of_sale", workflows: ["PR-12", "PR-13"], refs: ["own_21"] },
      { slug: "pertes", label: "nav.losses", icon: "trending_down", workflows: ["PR-14"], refs: ["own_22"] },
    ],
  },
  {
    label: "nav.group.gestion",
    items: [
      { slug: "rentabilite", label: "nav.finance", icon: "monitoring", workflows: ["PR-19"], refs: ["own_27"] },
      { slug: "charges", label: "nav.charges", icon: "receipt_long", workflows: ["PR-17"], refs: ["own_26"] },
      { slug: "equipe", label: "nav.team", icon: "group", workflows: ["PR-02"], refs: ["own_06", "own_07"] },
    ],
  },
  {
    label: "nav.group.systeme",
    items: [
      { slug: "synchronisation", label: "nav.sync", icon: "sync", workflows: ["TR-04"], refs: ["own_30"] },
      { slug: "audit", label: "nav.audit", icon: "history", workflows: ["TR-07"], refs: ["own_29"] },
      { slug: "parametres", label: "nav.settings", icon: "settings", workflows: ["PR-01"], refs: ["own_05", "acc_03"] },
    ],
  },
]

/** Barre d'onglets du superviseur (maquette sup_01). */
export const supervisorNav: NavItem[] = [
  { slug: "", label: "nav.today", icon: "today", workflows: ["SU-01"], refs: ["sup_01"] },
  { slug: "lots", label: "nav.batches", icon: "inventory_2", workflows: ["SU-06", "SU-05"], refs: ["sup_07", "sup_06"] },
  { slug: "saisie", label: "nav.entry", icon: "edit_note", workflows: ["SU-02"], refs: ["sup_03"] },
  { slug: "alertes", label: "nav.alerts", icon: "notifications_active", workflows: ["TR-06", "SU-08"], refs: ["sup_18", "sup_10"] },
  { slug: "moi", label: "nav.me", icon: "person", workflows: ["TR-03", "TR-02"], refs: ["sup_17", "sup_21", "acc_01"] },
]

export const adminNav: NavItem[] = [
  { slug: "", label: "nav.platform", icon: "dashboard", workflows: ["SA-01"], refs: ["adm_01"] },
  { slug: "fermes", label: "nav.farms", icon: "agriculture", workflows: ["SA-01", "SA-02", "SA-03"], refs: ["adm_02", "adm_03", "adm_04"] },
  { slug: "demandes", label: "nav.requests", icon: "inbox", workflows: ["SA-02"], refs: ["adm_06"] },
]

export function hrefOf(base: string, slug: string) {
  return slug ? `${base}/${slug}` : base
}

export function findNavItem(items: NavItem[] | NavGroup[], slug: string): NavItem | undefined {
  const flat = (items as (NavItem | NavGroup)[]).flatMap((x) => ("items" in x ? x.items : [x]))
  return flat.find((i) => i.slug === slug)
}
