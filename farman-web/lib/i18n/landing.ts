import type { Locale } from "@/lib/domain/types"

/**
 * Textes de la page d'accueil publique. Module séparé du dictionnaire
 * principal : contenu éditorial volumineux, structuré par section.
 * `en` doit avoir exactement la même forme que `fr` (vérifié par TypeScript).
 */
const fr = {
  nav: {
    why: "Pourquoi FarMan",
    solutions: "Solutions",
    features: "Fonctionnalités",
    screens: "Écrans",
    resources: "Ressources",
    login: "Connexion",
    register: "Créer ma ferme",
    solutionItems: [
      { icon: "monitoring", label: "Pilotage propriétaire", desc: "Coûts, marges et alertes par lot", href: "#roles" },
      { icon: "phone_android", label: "Saisie terrain", desc: "Journal par enclos, avec des gants", href: "#roles" },
      { icon: "cloud_off", label: "Hors ligne", desc: "File locale et synchronisation sûre", href: "#roles" },
      { icon: "vaccines", label: "Santé et risques", desc: "Prophylaxie, incidents, alertes", href: "#roles" },
    ],
    resourceItems: [
      { icon: "help", label: "Aide et FAQ", desc: "Questions fréquentes, guides par rôle", href: "/aide" },
      { icon: "info", label: "À propos", desc: "Le projet FarMan, ENSPY Yaoundé", href: "/a-propos" },
      { icon: "mail", label: "Contact", desc: "Demander une démonstration", href: "/contact" },
    ],
  },
  hero: {
    prev: "Diapositive précédente",
    next: "Diapositive suivante",
    goTo: "Aller à la diapositive {n}",
    primary: "Créer ma ferme",
    secondary: "Essayer la démo",
    slides: [
      {
        tag: "Élevage avicole · XAF / FCFA",
        title: "Gérez votre élevage,",
        highlight: "lot par lot.",
        desc: "Du jour d'arrivée des poussins au vide sanitaire : effectifs, rations, ponte, soins et coûts réunis dans un registre unique, fiable et horodaté.",
      },
      {
        tag: "Superviseurs · Hors ligne",
        title: "Saisissez depuis l'enclos,",
        highlight: "même sans réseau.",
        desc: "Grandes touches, pavé numérique, valeurs de la veille à confirmer. Chaque saisie part en file locale et se synchronise au retour du réseau, sans doublon.",
      },
      {
        tag: "Propriétaire · Rentabilité",
        title: "Connaissez la marge",
        highlight: "de chaque lot.",
        desc: "Stocks valorisés au coût moyen pondéré, ventes et charges ventilées : le résultat de chaque lot, provisoire puis figé à la clôture.",
      },
    ],
  },
  facts: [
    { value: "< 1 min", label: "de saisie par enclos et par jour" },
    { value: "7 jours", label: "de travail possible sans réseau" },
    { value: "2 espaces", label: "propriétaire et superviseur" },
    { value: "CMP", label: "stocks au coût moyen pondéré" },
    { value: "100 %", label: "des corrections tracées" },
    { value: "FR · EN", label: "interface bilingue" },
  ],
  preview: {
    badge: "Aperçu du produit",
    title: "Toute la ferme sur un seul écran.",
    desc: "Les indicateurs affichent toujours leur base de calcul. Une donnée manquante s'affiche « — », jamais 0. Touchez un indicateur pour voir comment il est obtenu.",
    window: "FarMan — Tableau de bord · Ferme Akwa",
    kpis: [
      { label: "Taux de ponte", value: "82 %", basis: "1 230 œufs collectés / 1 500 poules présentes, aujourd'hui (lot PON-2026-014)." },
      { label: "Mortalité 7 j", value: "0,13 %", basis: "5 sujets déclarés au journal / 3 858 sujets présents dans les lots actifs." },
      { label: "Résultat lot", value: "+ 1 060 000", basis: "Recettes 4 480 000 FCFA − coûts cumulés 3 420 000 FCFA. Provisoire tant que le lot n'est pas clôturé." },
      { label: "Effectif", value: "3 858", basis: "Somme des effectifs courants des 4 lots actifs (effectif initial − mortalités − sorties)." },
    ],
    chartTitle: "Taux de ponte par semaine d'âge · PON-2026-014",
    lifecycle: "Cycle de vie du lot",
    steps: ["Planifié", "Installé", "En production", "En sortie", "Clôturé"],
    points: [
      { icon: "insights", title: "Des chiffres qui se justifient", desc: "Formule, données sources et fraîcheur visibles pour chaque indicateur." },
      { icon: "account_tree", title: "Ferme › Ligne › Enclos › Lot", desc: "Chaque donnée est rattachée à son lot, son enclos et sa ligne de production." },
      { icon: "notifications_active", title: "Des alertes, pas des prédictions", desc: "Vaccin non enregistré, saisie en retard, stock bas : des règles simples et vérifiables." },
    ],
    cta: "Explorer la démo",
  },
  features: {
    title: "Tout le cycle de l'élevage, sans cahier.",
    desc: "Les briques indispensables pour configurer, saisir, stocker, vendre et piloter.",
    items: [
      { icon: "egg", tone: "terracotta", title: "Lots et cycle de vie", desc: "Installation, transferts, scissions, réinjection de poussins et clôture avec bilan figé." },
      { icon: "edit_note", tone: "navy", title: "Journal de saisie", desc: "Aliment, eau, collecte d'œufs, mortalité, pesées : une saisie par lot et par jour, signée." },
      { icon: "warehouse", tone: "sage", title: "Stocks d'entrée", desc: "Réceptions, péremptions, inventaires physiques et valorisation au coût moyen pondéré." },
      { icon: "point_of_sale", tone: "sand", title: "Ventes et règlements", desc: "Œufs, poulets, poussins, réformes : prix négocié, mode de paiement, soldes clients." },
      { icon: "vaccines", tone: "success", title: "Santé et prophylaxie", desc: "Plan sanitaire par vocation, actes tracés, incidents et alertes d'échéance." },
      { icon: "lock_person", tone: "warning", title: "Rôles et isolation", desc: "Chaque ferme est isolée ; le superviseur ne voit que ses enclos et aucun montant." },
    ],
  },
  loop: ["Configurer", "Saisir", "Stocker", "Vendre", "Piloter"],
  roles: {
    badge: "Deux espaces, un registre",
    title: "Chacun son écran, les mêmes données.",
    desc: "Le propriétaire pilote depuis le bureau ; le superviseur saisit depuis l'enclos. Rien n'est ressaisi deux fois.",
    open: "Découvrir",
    items: [
      { motif: "panier", cat: "Bureau", title: "Propriétaire", desc: "Tableau de bord, coûts par lot, ventes, charges, alertes et audit complet." },
      { motif: "poulailler", cat: "Terrain", title: "Superviseur", desc: "Mes enclos du jour, journal de saisie, actes sanitaires, pertes et incidents." },
      { motif: "poules", cat: "Hors ligne", title: "File locale", desc: "Saisies en attente visibles, envoi automatique au retour du réseau, sans doublon." },
      { motif: "tracteur", cat: "Plateforme", title: "Multi-fermes", desc: "Plusieurs fermes sur une même plateforme, données strictement isolées." },
    ],
  },
  gallery: {
    badge: "Écrans réels",
    title: "Voyez l'application avant de vous inscrire.",
    desc: "Captures de la version de démonstration, sur ordinateur et sur téléphone.",
    close: "Fermer l'aperçu",
    items: [
      { src: "/landing/ecran-tableau-de-bord.png", alt: "Tableau de bord du propriétaire" },
      { src: "/landing/ecran-enclos-du-jour.png", alt: "Mes enclos du jour, sur téléphone" },
      { src: "/landing/ecran-connexion.png", alt: "Page de connexion" },
      { src: "/landing/ecran-choix-ferme.png", alt: "Choix de la ferme" },
      { src: "/landing/ecran-plateforme.png", alt: "Supervision des fermes (super-administrateur)" },
      { src: "/landing/ecran-mode-sombre.png", alt: "Tableau de bord en mode sombre" },
    ],
  },
  cta: {
    badge: "Prêt à commencer ?",
    title: "Votre prochain lot commence ici.",
    desc: "Créez votre ferme, configurez vos lignes et vos enclos, invitez vos superviseurs. Ou explorez d'abord la démo avec des données réalistes.",
    primary: "Créer ma ferme",
    secondary: "Essayer la démo",
  },
  footer: {
    tagline: "Gestion de Ferme · ENSPY Yaoundé",
    version: "v0.1 · données de démonstration",
    links: [
      { label: "À propos", href: "/a-propos" },
      { label: "Aide et FAQ", href: "/aide" },
      { label: "Mentions légales", href: "/mentions-legales" },
      { label: "Contact", href: "/contact" },
    ],
  },
}

export type LandingCopy = typeof fr

const en: LandingCopy = {
  nav: {
    why: "Why FarMan",
    solutions: "Solutions",
    features: "Features",
    screens: "Screens",
    resources: "Resources",
    login: "Sign in",
    register: "Create my farm",
    solutionItems: [
      { icon: "monitoring", label: "Owner control", desc: "Costs, margins and alerts per batch", href: "#roles" },
      { icon: "phone_android", label: "Field entry", desc: "Pen journal, usable with gloves", href: "#roles" },
      { icon: "cloud_off", label: "Offline", desc: "Local queue and safe sync", href: "#roles" },
      { icon: "vaccines", label: "Health and risks", desc: "Prophylaxis, incidents, alerts", href: "#roles" },
    ],
    resourceItems: [
      { icon: "help", label: "Help and FAQ", desc: "Common questions, guides per role", href: "/aide" },
      { icon: "info", label: "About", desc: "The FarMan project, ENSPY Yaoundé", href: "/a-propos" },
      { icon: "mail", label: "Contact", desc: "Request a demo", href: "/contact" },
    ],
  },
  hero: {
    prev: "Previous slide",
    next: "Next slide",
    goTo: "Go to slide {n}",
    primary: "Create my farm",
    secondary: "Try the demo",
    slides: [
      {
        tag: "Poultry farming · XAF / FCFA",
        title: "Run your farm,",
        highlight: "batch by batch.",
        desc: "From chick arrival to sanitary break: headcount, feed, laying, care and costs in a single, reliable, time-stamped register.",
      },
      {
        tag: "Supervisors · Offline",
        title: "Record from the pen,",
        highlight: "even without network.",
        desc: "Large keys, numeric pad, yesterday's values to confirm. Every entry goes to a local queue and syncs when the network returns, without duplicates.",
      },
      {
        tag: "Owner · Profitability",
        title: "Know the margin",
        highlight: "of every batch.",
        desc: "Stock valued at weighted average cost, sales and expenses allocated: each batch's result, provisional then frozen at closing.",
      },
    ],
  },
  facts: [
    { value: "< 1 min", label: "of entry per pen per day" },
    { value: "7 days", label: "of work possible offline" },
    { value: "2 spaces", label: "owner and supervisor" },
    { value: "WAC", label: "stock at weighted average cost" },
    { value: "100%", label: "of corrections traced" },
    { value: "FR · EN", label: "bilingual interface" },
  ],
  preview: {
    badge: "Product preview",
    title: "The whole farm on one screen.",
    desc: "Indicators always show how they are computed. Missing data shows “—”, never 0. Tap an indicator to see how it is obtained.",
    window: "FarMan — Dashboard · Ferme Akwa",
    kpis: [
      { label: "Laying rate", value: "82%", basis: "1,230 eggs collected / 1,500 hens present, today (batch PON-2026-014)." },
      { label: "Mortality 7 d", value: "0.13%", basis: "5 birds reported in the journal / 3,858 birds present in active batches." },
      { label: "Batch result", value: "+ 1,060,000", basis: "Revenue 4,480,000 FCFA − cumulative costs 3,420,000 FCFA. Provisional until the batch is closed." },
      { label: "Headcount", value: "3,858", basis: "Sum of current headcount of the 4 active batches (initial − mortality − exits)." },
    ],
    chartTitle: "Laying rate by week of age · PON-2026-014",
    lifecycle: "Batch life cycle",
    steps: ["Planned", "Installed", "Producing", "Exiting", "Closed"],
    points: [
      { icon: "insights", title: "Numbers that explain themselves", desc: "Formula, source data and freshness visible for every indicator." },
      { icon: "account_tree", title: "Farm › Line › Pen › Batch", desc: "Every record is tied to its batch, its pen and its production line." },
      { icon: "notifications_active", title: "Alerts, not predictions", desc: "Missed vaccine, late entry, low stock: simple, verifiable rules." },
    ],
    cta: "Explore the demo",
  },
  features: {
    title: "The whole farming cycle, no notebook.",
    desc: "The essential building blocks to configure, record, stock, sell and manage.",
    items: [
      { icon: "egg", tone: "terracotta", title: "Batches and life cycle", desc: "Installation, transfers, splits, chick reinjection and closing with a frozen balance." },
      { icon: "edit_note", tone: "navy", title: "Entry journal", desc: "Feed, water, egg collection, mortality, weighing: one signed entry per batch per day." },
      { icon: "warehouse", tone: "sage", title: "Input stock", desc: "Receptions, expiry dates, physical counts and weighted-average-cost valuation." },
      { icon: "point_of_sale", tone: "sand", title: "Sales and payments", desc: "Eggs, broilers, chicks, spent hens: negotiated price, payment method, customer balances." },
      { icon: "vaccines", tone: "success", title: "Health and prophylaxis", desc: "Health plan per purpose, traced treatments, incidents and due-date alerts." },
      { icon: "lock_person", tone: "warning", title: "Roles and isolation", desc: "Each farm is isolated; supervisors only see their pens and no amounts." },
    ],
  },
  loop: ["Configure", "Record", "Stock", "Sell", "Manage"],
  roles: {
    badge: "Two spaces, one register",
    title: "Each their own screen, the same data.",
    desc: "The owner manages from the office; the supervisor records from the pen. Nothing is entered twice.",
    open: "Discover",
    items: [
      { motif: "panier", cat: "Office", title: "Owner", desc: "Dashboard, costs per batch, sales, expenses, alerts and full audit." },
      { motif: "poulailler", cat: "Field", title: "Supervisor", desc: "My pens today, entry journal, health treatments, losses and incidents." },
      { motif: "poules", cat: "Offline", title: "Local queue", desc: "Pending entries visible, automatic upload when back online, no duplicates." },
      { motif: "tracteur", cat: "Platform", title: "Multi-farm", desc: "Several farms on one platform, strictly isolated data." },
    ],
  },
  gallery: {
    badge: "Real screens",
    title: "See the app before you sign up.",
    desc: "Screenshots of the demo version, on desktop and on phone.",
    close: "Close preview",
    items: [
      { src: "/landing/ecran-tableau-de-bord.png", alt: "Owner dashboard" },
      { src: "/landing/ecran-enclos-du-jour.png", alt: "My pens today, on phone" },
      { src: "/landing/ecran-connexion.png", alt: "Sign-in page" },
      { src: "/landing/ecran-choix-ferme.png", alt: "Farm selection" },
      { src: "/landing/ecran-plateforme.png", alt: "Farm supervision (super administrator)" },
      { src: "/landing/ecran-mode-sombre.png", alt: "Dashboard in dark mode" },
    ],
  },
  cta: {
    badge: "Ready to start?",
    title: "Your next batch starts here.",
    desc: "Create your farm, set up lines and pens, invite your supervisors. Or explore the demo first with realistic data.",
    primary: "Create my farm",
    secondary: "Try the demo",
  },
  footer: {
    tagline: "Farm Management · ENSPY Yaoundé",
    version: "v0.1 · demo data",
    links: [
      { label: "About", href: "/a-propos" },
      { label: "Help and FAQ", href: "/aide" },
      { label: "Legal notice", href: "/mentions-legales" },
      { label: "Contact", href: "/contact" },
    ],
  },
}

export const landingCopy: Record<Locale, LandingCopy> = { fr, en }
