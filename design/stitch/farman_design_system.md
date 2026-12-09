---
name: "FarMan"
description: "High-contrast, outdoor-ready agricultural management design system for poultry and livestock farms, pairing warm terracotta and cream surfaces with deep navy actions and strict semantic status clarity."
---

## Overview

FarMan is a field-first farm and livestock management platform built for poultry and livestock supervisors working outdoors on phones or tablets (often with gloves) and farm owners reviewing operations on desktop. Grounded in the FarMan visual identity—warm cream paper surfaces, deep night-navy authority, terracotta warmth, and sage-olive calm—the interface adopts a **High-Contrast Modern Utility** style.

Default light mode prioritizes legibility in direct sunlight. Every screen enforces one primary action, honest real-time or cached data (no animated counters or fake placeholders), explicit offline-sync visibility, and French-first local formatting (`FCFA`, `27/11/2026`, `S18`, batch codes like `PON-B1-2026-014`).

## Colors

The palette extracts the five core swatches from the FarMan brand identity (`#C0643F` Terracotta, `#22364E` Bleu marine, `#9BA781` Vert sauge, `#D9C2A2` Sable, `#F6EEE3` Blanc cassé) and pairs them with WCAG AA-compliant light and dark semantic roles.

- **Primary (`#22364E`):** Deep night-navy reserved for the single primary action per screen, active navigation states, and key headers.
- **Brand Accent (`#C0643F`):** Warm terracotta used sparingly for brand highlights, farm/barn illustrations, and secondary emphasis.
- **Secondary (`#576241` / `#9BA781`):** Sage olive for calm livestock context and secondary containers.
- **Surfaces (`#FFF8F3` / `#F6EEE3`):** Warm off-white cream ground with crisp `#FFFFFF` (`surface-container-lowest`) cards for maximum outdoor contrast.
- **Semantic Status (R6):** Green (`success`) = normal or positive inflow; Amber (`warning`) = watch / upcoming due date; Red (`error`) = health risk, mortality, or negative outflow; Neutral gray = inactive or closed. Color never carries meaning alone—always pair with an icon and a short text label.

```yaml
colors:
  terracotta-warm: "#C0643F"
  navy-night: "#22364E"
  sage-olive: "#9BA781"
  sand-warm: "#D9C2A2"
  cream-offwhite: "#F6EEE3"
  light:
    primary: "#22364E"
    on-primary: "#FFFFFF"
    primary-container: "#D2E4FF"
    on-primary-container: "#061C33"
    secondary: "#576241"
    on-secondary: "#FFFFFF"
    secondary-container: "#DBE8BE"
    on-secondary-container: "#151E05"
    tertiary: "#994624"
    on-tertiary: "#FFFFFF"
    tertiary-container: "#FFDBCE"
    on-tertiary-container: "#370E00"
    error: "#BA1A1A"
    on-error: "#FFFFFF"
    error-container: "#FFDAD5"
    on-error-container: "#410002"
    success: "#006D3A"
    on-success: "#FFFFFF"
    success-container: "#9AF6B4"
    on-success-container: "#00210D"
    warning: "#924C00"
    on-warning: "#FFFFFF"
    warning-container: "#FFDCC4"
    on-warning-container: "#2F1500"
    background: "#FFF8F3"
    on-background: "#201B14"
    surface: "#FFF8F3"
    surface-dim: "#E3D8CD"
    surface-bright: "#FFF8F3"
    surface-container-lowest: "#FFFFFF"
    surface-container-low: "#FDF2E6"
    surface-container: "#F8ECE1"
    surface-container-high: "#F2E6DB"
    surface-container-highest: "#ECE1D5"
    on-surface: "#201B14"
    surface-variant: "#E0E2EA"
    on-surface-variant: "#44474D"
    outline: "#74777E"
    outline-variant: "#C4C6CD"
    inverse-surface: "#352F28"
    inverse-on-surface: "#FAEFE3"
    inverse-primary: "#B4C8E6"
  dark:
    primary: "#B4C8E6"
    on-primary: "#1D3249"
    primary-container: "#22364E"
    on-primary-container: "#D2E4FF"
    secondary: "#BFCBA3"
    on-secondary: "#2A3417"
    secondary-container: "#404B2C"
    on-secondary-container: "#DBE8BE"
    tertiary: "#FFB59A"
    on-tertiary: "#5A1B00"
    tertiary-container: "#7A2F0E"
    on-tertiary-container: "#FFDBCE"
    error: "#FFB4AB"
    on-error: "#690004"
    error-container: "#930009"
    on-error-container: "#FFDAD5"
    success: "#7EDA9A"
    on-success: "#00391B"
    success-container: "#00522A"
    on-success-container: "#9AF6B4"
    warning: "#FFB77F"
    on-warning: "#4E2600"
    warning-container: "#6F3800"
    on-warning-container: "#FFDCC4"
    background: "#17130C"
    on-background: "#ECE1D5"
    surface: "#17130C"
    surface-dim: "#17130C"
    surface-bright: "#3E3830"
    surface-container-lowest: "#120D08"
    surface-container-low: "#201B14"
    surface-container: "#241F18"
    surface-container-high: "#2F2922"
    surface-container-highest: "#3A342C"
    on-surface: "#ECE1D5"
    surface-variant: "#44474D"
    on-surface-variant: "#C4C6CD"
    outline: "#8E9197"
    outline-variant: "#44474D"
    inverse-surface: "#ECE1D5"
    inverse-on-surface: "#352F28"
    inverse-primary: "#4C607A"
```

## Typography

FarMan pairs **PT Serif** for authoritative, grounded headings ("Robuste & Moderne") with **Recursive** for high-legibility humanist body copy and labels on mobile screens in bright daylight, and **Spline Sans Mono** for tabular batch codes (`PON-B1-2026-014`), FCFA amounts (`1 060 000 FCFA`), and timestamps.

```yaml
typography:
  display-lg:
    fontFamily: "PT Serif"
    fontSize: 40px
    fontWeight: 700
    lineHeight: 48px
    letterSpacing: -0.5px
  display-lg-mobile:
    fontFamily: "PT Serif"
    fontSize: 30px
    fontWeight: 700
    lineHeight: 36px
    letterSpacing: -0.25px
  headline-lg:
    fontFamily: "PT Serif"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 34px
    letterSpacing: -0.25px
  headline-md:
    fontFamily: "PT Serif"
    fontSize: 22px
    fontWeight: 700
    lineHeight: 28px
    letterSpacing: 0px
  headline-sm:
    fontFamily: "PT Serif"
    fontSize: 18px
    fontWeight: 700
    lineHeight: 24px
    letterSpacing: 0px
  title-md:
    fontFamily: "PT Serif"
    fontSize: 16px
    fontWeight: 700
    lineHeight: 22px
    letterSpacing: 0px
  body-lg:
    fontFamily: "Recursive"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 24px
    letterSpacing: 0px
  body-md:
    fontFamily: "Recursive"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
  body-sm:
    fontFamily: "Recursive"
    fontSize: 12px
    fontWeight: 400
    lineHeight: 16px
    letterSpacing: 0.1px
  label-lg:
    fontFamily: "Recursive"
    fontSize: 15px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0.1px
  label-md:
    fontFamily: "Recursive"
    fontSize: 13px
    fontWeight: 600
    lineHeight: 18px
    letterSpacing: 0.2px
  label-sm:
    fontFamily: "Recursive"
    fontSize: 12px
    fontWeight: 600
    lineHeight: 16px
    letterSpacing: 0.25px
  mono-md:
    fontFamily: "Spline Sans Mono"
    fontSize: 14px
    fontWeight: 500
    lineHeight: 20px
    letterSpacing: 0px
  mono-sm:
    fontFamily: "Spline Sans Mono"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0px
```

## Layout & Spacing

FarMan uses a **Mobile-First Fluid Grid** for field supervisors (4-column, 16px gutters, 16px page margins) and a **12-column Fixed-Max-Width Grid** (max 1200px, 24px gutters) for owner desktop views. All interactive targets are at least **44 × 44 px** (48 px height for primary actions and gloved-hand steppers), with generous spacing between destructive actions.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section: 48px
  page-margin: 16px
```

## Elevation & Depth

Hierarchy relies on **tonal surface layering and crisp 1px borders** (`outline-variant`) rather than heavy drop shadows, ensuring cards, tables, and form inputs remain sharply delineated in outdoor sunlight.

- **Level 0 (Ground):** `surface` (`#FFF8F3`) for the page canvas.
- **Level 1 (Cards & Tables):** `surface-container-lowest` (`#FFFFFF`) with a 1px `outline-variant` (`#C4C6CD`) border and no shadow.
- **Level 2 (Grouped / Nested Containers):** `surface-container-low` (`#FDF2E6`) or `surface-container` (`#F8ECE1`) for table headers, summary strips, and offline banners.
- **Level 3 (Overlays & Drawers):** `surface-container-lowest` (`#FFFFFF`) with a subtle `0 8px 24px rgba(32, 27, 20, 0.12)` shadow for modals, dropdowns, and confirmation sheets.

## Shapes

Corner radii are sturdy and practical—soft enough to feel approachable and agricultural, structured enough for dense operational tables.

```yaml
rounded:
  sm: 4px
  DEFAULT: 8px
  md: 12px
  lg: 16px
  xl: 24px
  full: 9999px
```

- **Buttons & Inputs:** `8px` (`rounded`) for crisp touch targets.
- **Cards & Tables:** `12px` (`rounded-md`) for data containers.
- **Modals & Bottom Sheets:** `16px` (`rounded-lg`).
- **Status Pills & Sync Badges:** `9999px` (`rounded-full`) for immediate scannability.

## Motion & Micro-interaction

Motion is strictly functional and lightweight (R10): **no continuous animations**, no animated number counters, and no decorative loops. All transitions complete within `200ms` and are disabled when `prefers-reduced-motion: reduce` is active.

```yaml
motion:
  state-change:
    duration: 100ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 180ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 140ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

- **Tone:** Direct, practical, and trustworthy—spoken in the language of a farm supervisor and owner (`enclos`, `lot`, `taux de ponte`, `mortalité`, `ration`).
- **Language & Formatting:** French by default (full EN parity via i18n). Currency formatted with thin space before code (`1 060 000 FCFA`), dates as `DD/MM/YYYY` (`27/11/2026`), 24-hour time (`14:32`), and flock age in weeks (`S18`).
- **Honest Data (R5):** Unknown values display `—` with an explanation on tap/hover (`pesée non saisie depuis 9 jours`). Calculated metrics show their basis (`Taux de ponte 82 % · 1 230 œufs / 1 500 poules`).
- **One Primary Action & Safe Confirmations (R7):** One filled primary button per screen with a clear outcome verb (`Enregistrer la saisie`, `Installer un lot`). Irreversible actions repeat exact figures in confirmation (`Déclarer 120 morts dans l'enclos B2 ?`).
- **Topology & Offline Clarity (R3, R9):** Always display the clickable breadcrumb `Ferme › Ligne › Enclos › Lot` and the persistent sync badge (`En ligne`, `Hors ligne : 3 saisies en attente`, `Synchronisé à 14:32`).

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Breadcrumb** → `@components/breadcrumb.html` — `breadcrumb-standard`, `breadcrumb-with-icon`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Input Field** → `@components/input-field.html` — `input-field-text`, `input-field-icon`
- **Table** → `@components/table.html` — `table-standard`, `table-interactive`, `table-selectable`

## Authentic Web UI & Immersive UX Guidelines

To combine FarMan's field-ready rules with modern, authentic web UI and immersive UX standards across every public and application page:

1. **Authentic Domain Craft Over Marketing Bloat:** Replace generic SaaS tropes (marquees, gradient blobs, decorative bento grids, or stock photography) with FarMan's bespoke SVG illustrations, warm cream paper surfaces, and real operational artifacts (`PON-B1-2026-014`, `1 060 000 FCFA`, `S18`).
2. **Tactile & Honest Product Immersion:** Show the actual product working—interactive or realistic previews of the supervisor's offline field entry and the owner's batch ledger—so visitors experience the tool before signing up.
3. **Progressive Disclosure & Visual Breathing Room:** Lead with one clear value proposition and one primary action per viewport; group secondary modules (6 benefits, 3-step onboarding, role split) with generous whitespace and clear typographic rhythm.
4. **Zero-Latency Perceived Performance:** Static-first public pages with crisp 1px borders, instant shell rendering, and lightweight SVGs (< 3s first meaningful paint on 3G).
5. **Role-Anchored Clarity:** Immediately distinguish the two worlds—**Propriétaire** (desktop-first batch profitability, stocks, health, and audit) and **Superviseur** (mobile-first, gloved-hand, offline-queued daily entry)—without hiding scope boundaries.
6. **Header Brand Mark Consistency:** Across public headers, render the tightly cropped horizontal FarMan logo (`images/logo_secondaire_pro.jpg`) at `h-16` (`64px` height, `w-auto object-contain`). Inside authenticated application headers, use the barn-only emblem (`images/logo_grange_pro.jpg` at `h-16`) without the "FarMan" wordmark, paired with the farm name at `headline-md` (`22px` PT Serif) so the farm identity leads.
