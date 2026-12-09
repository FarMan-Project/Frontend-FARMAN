# FarMan — Final application build plan

## 1. Goal and success criteria

Build a new, standalone FarMan application in `farman/` that:

- Implements the **essential scope** (P0 loop plus core public pages, about 41 routes) from _Pages - Farman.pdf_. It follows _Workflows Révisés - Farman.pdf_, including rules R1–R6.
- Runs end to end on **simulated, browser-persisted data**, matching Phase 1 of the specification. A typed service layer lets a real server be plugged in later without rewriting screens.
- Has a public landing site at least as polished as `Production_Core`:
  - real photography (free Unsplash images);
  - expressive, Awwwards-class motion;
  - light and dark themes;
  - FR (default) and EN;
  - an interactive product preview.
- Keeps the logged-in app disciplined and field-ready, following the Stitch rules: 48 px targets, high contrast, motion of 200 ms or less, sync state always visible, and no amounts shown to supervisors.
- Is original. It borrows the quality bar from Production_Core, the dashboard/chart/icon language from Bolt, and tokens, typography, logos and page wireframes from Stitch, but copies none of them.
- Ends with Figma Make bootstrap, deploy and deploy-preview configured for `farman/` and verified.

Done means:

- every in-scope route renders in FR and EN, in light and dark;
- the acceptance scenarios in section 9 pass;
- `typecheck`, `lint`, `test` and `build` are green;
- `figma make verify-bootstrap`, `verify-deploy` and `verify-deploy-preview` succeed.

Reference folders `Bolt/`, `Production_Core/` and `stitch/` stay untouched.

## 2. Technology decisions

| Concern           | Decision                                                                                                                                                                    | Reason                                                                                                                            |
| ----------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| Framework         | Next.js 16 App Router + React 19 + TypeScript (strict)                                                                                                                      | The spec mandates Next.js App Router, and it matches Production_Core. Load the `make/nextjs-docs` skill before writing Next code. |
| Styling           | Tailwind CSS v4, `@theme` tokens from `stitch/farman_design_system.md`                                                                                                      | Light and dark palettes are already defined.                                                                                      |
| Package manager   | npm with a committed `package-lock.json`                                                                                                                                    | Consistent with both references.                                                                                                  |
| Fonts             | `next/font/google`: PT Serif (display/headline), Recursive (body/labels), Spline Sans Mono (codes, FCFA, timestamps)                                                        | From Stitch typography.                                                                                                           |
| Icons             | `lucide-react`                                                                                                                                                              | Bolt's icon library. Used consistently and never as the only carrier of meaning.                                                  |
| Charts            | `recharts`, wrapped in FarMan chart components styled like Bolt's cards                                                                                                     | Production_Core already uses recharts.                                                                                            |
| Motion            | `motion` (Framer Motion) for the public site; CSS transitions of 200 ms or less in the app; optional `lenis` smooth scroll on public pages only                             | Expressive public site, disciplined app.                                                                                          |
| Theme             | `next-themes`, class strategy, light default                                                                                                                                |                                                                                                                                   |
| i18n              | Typed dictionary provider (`fr.ts` is the source of truth; `en.ts` must satisfy the same type). French route paths for both languages. Language stored per user preference. | Spec: French route paths, FR/EN.                                                                                                  |
| Local persistence | `idb-keyval` (IndexedDB) for the data store and the operation queue, partitioned by `farmId:userId`                                                                         | TR-03 / D-20                                                                                                                      |
| IDs               | `crypto.randomUUID()` on the device                                                                                                                                         | TR-03 step 4                                                                                                                      |
| Forms             | `react-hook-form` + `zod`                                                                                                                                                   | Production_Core pattern                                                                                                           |
| Tests             | `vitest` for domain rules and the simulated server                                                                                                                          | Spec invariants are numeric and testable.                                                                                         |
| PWA               | `app/manifest.ts`, a hand-written `public/sw.js` (app-shell cache plus a `/hors-ligne` fallback) registered only in production builds                                       | SYS-03, TR-03                                                                                                                     |

## 3. Directory layout (`farman/`)

```
farman/
  app/
    (public)/            layout: PublicHeader + Footer
      page.tsx           PUB-01
      fonctionnalites/   PUB-02
      tarifs/            PUB-03
      demo/              PUB-04
      contact/           PUB-05
      aide/              PUB-07
    (auth)/              centered brand layout
      connexion/         AUTH-01
      inscription/       AUTH-02
      invitation/[jeton]/ AUTH-04
      ferme/             AUTH-05
      acces-suspendu/    AUTH-06
    admin/               AdminShell guard role=superadmin
      page.tsx ADM-01 · fermes/ ADM-02 · fermes/[id]/ ADM-03 · fermes/nouvelle/ ADM-04
    app/                 OwnerShell guard role=owner
      tableau-de-bord/ OWN-01 · organisation/ OWN-02 · referentiels/ OWN-04
      parametres/ OWN-05 · equipe/ OWN-06 · equipe/inviter/ OWN-07
      stocks/catalogue/ OWN-09 · stocks/ OWN-10 · stocks/reception/ OWN-11
      lots/ OWN-14 · lots/[id]/ OWN-15 · ventes/nouvelle/ OWN-20 · ventes/ OWN-21
    s/                   SupervisorShell guard role=supervisor (mobile bottom nav)
      page.tsx SUP-01 · enclos/[id]/ SUP-02 · journal/ SUP-03 · lots/installer/ SUP-04
      lots/[id]/ SUP-07 · sante/acte/ SUP-09 · pertes/nouvelle/ SUP-11
      synchronisation/ SUP-17 · preparation/ SUP-21
    compte/profil/       ACC-01 (shell chosen by active role)
    notifications/       ACC-04
    hors-ligne/          SYS-03
    not-found.tsx        SYS-01 (404) · error.tsx (500)
    manifest.ts · layout.tsx · globals.css
  components/
    ui/        Button, IconButton, Card, StatusPill, Field, NumberStepper, Select,
               Tabs, Stepper, Modal, ConfirmWithReason, Drawer, ResponsiveTable,
               Skeleton, EmptyState, ErrorState, DeniedState, Toast
    shell/     PublicHeader, Footer, AppHeader, OwnerSidebar, SupervisorBottomNav,
               AdminSidebar, FarmSwitcher, RoleBadge, SyncBanner, Breadcrumb,
               LanguageToggle, ThemeToggle, RouteGuard, DemoBanner
    data/      Amount, ExplainedMetric (formula/source/freshness, N/A, provisoire),
               AlertCard, KpiCard, charts/{LineTrend, BarCompare, OccupancyBar, Donut}
    landing/   section components (section 6)
  lib/
    domain/    types.ts, rules.ts (CMP, capacity, lifecycle transitions, batch code,
               category-by-age), metrics.ts (mortality, laying rate, ration, FCR)
    services/  interfaces: auth, farms, organisation, team, stock, batches,
               journal, health, losses, sales, alerts, sync (all async, typed DTOs)
    mock/      store.ts (IndexedDB, partitioned), seed.ts, server.ts (simulated
               SY-01 commit pipeline), latency.ts, implementations of services/*
    sync/      queue.ts, engine.ts, network.ts (navigator.onLine + demo override)
    i18n/      fr.ts, en.ts, provider.tsx
    format/    money (`1 060 000 FCFA`, thin spaces), date `DD/MM/YYYY`, 24 h, age `S18`/`J45`
  providers/   ThemeProvider, LanguageProvider, SessionProvider, DataProvider, SyncProvider
  public/      brand/ (logos copied from stitch screenshots), images/ (Unsplash) +
               images/CREDITS.md, sw.js
  tests/       rules.test.ts, server.test.ts, sync.test.ts
```

## 4. Domain model and simulated backend

### 4.1 Entities (`lib/domain/types.ts`)

Every farm-scoped entity carries `farmId`, `createdAt`, `createdBy`, `activityDate` (when relevant) and `version`.

- **Platform:** `Farm` (status: active | suspended | pending_owner, code, country, currency XAF, language), `FarmStatusChange`, `User`, `Membership` (userId, farmId, role owner | supervisor, active), `Invitation` (token, farmId, role, contact, state pending | used | expired), `SuperAdmin`.
- **Organisation:**
  - `Line` (vocation: broiler | layer_eggs | layer_chicks | broiler_chicks, archived);
  - `Pen` (lineId, type closed | open | brooder | incubator, capacity > 0, unit birds | eggs, equipment[], state active | sanitary_break | out_of_service);
  - `Assignment` (supervisorId, penId or lineId, validFrom, validTo; line inheritance per FM-018).
- **Reference data:** `Category` (vocation, age range, weight range, version), `Breed`, `Unit` + conversions (same dimension only), `LossCause`.
- **Input stock:**
  - `Item` (category feed | veterinary | litter | chicks | other, unit, alertThreshold, archived), `Supplier`;
  - `Receipt` (item, quantity, unit cost required (zero only with a donation reason), supplier, manufacturer lot + expiry for veterinary products);
  - `StockMovement` (type receipt | consumption | adjustment | opening | return, signed quantity, valued at CMP);
  - `ItemBalance` (quantity, CMP).
- **Batches:**
  - `ChickReceipt` (from PR-05, installable by a supervisor);
  - `Batch` (stable id, readable code `VOC-YYYY-NNN`, name, vocation, breed, hatchDate, origin purchase | reinjection, initial and current headcount, categoryId, penId, state planned | installed | in_production | exiting | closed, costToComplete flag);
  - `BatchEvent` (history).
- **Field facts:**
  - `JournalEntry`: one per batch, day and type. Types: feed, water (number or `unavailable`), eggs (total = standard + broken + downgraded), mortality (qty + cause), weighing (sample size, total weight, method, computed mean) and observation. Each carries an `operationId`.
  - `HealthAct`: product lot, dose, date, optional plan due date.
  - `Loss`: type, qty, cause, `needsOwnerConfirmation` when above the threshold %.
- **Output and sales:** `OutputStock` (product eggs_standard | eggs_downgraded | chicks | broilers | culled_hens, available, blocked), `Customer`, `Sale` (from output stock or directly from a live batch per D-08, mandatory unit price, operationId), `Payment` (displayed in OWN-21 only as a read-only "Encaissement" placeholder; PR-13 is P1).
- **Cross-cutting:** `Alert` (rule, value, threshold, date, status active | acknowledged | justified | resolved), `Notification`, `Anomaly` (operation, reason, server version), `AuditEntry`.
- **Sync:** `Operation` (operationId, type, payload, contentHash, farmId, userId, causalDeps[], createdAt, status pending | sending | confirmed | conflict | rejected, serverMessage).

### 4.2 Business rules (`lib/domain/rules.ts`), all unit-tested

- **CMP:** `CMP' = (Q×CMP + q×c)/(Q+q)`. Example test: 50 kg @ 400 + 50 kg @ 500 gives 100 kg @ 450 XAF/kg. A missing cost is refused.
- **Capacity:** `present + unconsumed reservations ≤ capacity`. Example: 200 / 80 / 30 leaves 90 available, so a request for 100 is refused unless a waiver with a reason is given. Capacity is checked at commit (R5).
- **Lifecycle transitions** per vocation (broiler skips `in_production`). The system proposes and a person confirms.
- **Category by age:** age decides, weight is a control (FM-034).
- **Batch code:** vocation prefix + year + per-farm sequence, independent of the pen.
- **Metrics:** mortality %, laying rate (eggs / hens present), ration per bird per day, FCR for broilers, mean weight. Return `null` when data is insufficient, which renders as N/A (R6). Results are "provisoire" until the batch is closed.
- **Consistency check for PR-01:** at least one line, one pen and one category per vocation in use.

### 4.3 Simulated server (`lib/mock/server.ts`), implementing SY-01

`commit(op)` runs these steps against a single authoritative store held in IndexedDB key `farman:server`:

1. **R1:** check farm, role and resource, and refuse by default. Never trust a client-supplied farmId; derive it from the session.
2. **R2:** deduplicate on `(farmId, operationId, contentHash)`.
   - Same id and same hash: return the stored result.
   - Same id and different hash: return an explicit conflict.
3. Check the resource version. A divergence becomes a conflict.
4. **R5:** re-check capacity, stock and rights. Field facts with insufficient stock are **saved and open an Anomaly**; they are never refused.
5. Apply effects:
   - stock movements valued at CMP;
   - headcount debit;
   - output stock credit;
   - marking the health due date as done;
   - creating audit entries.
6. Persist, then acknowledge.

Reads go through services that:

- filter by the supervisor's assigned pens (R1);
- **strip monetary fields from DTOs for supervisors (R4)**. The `<Amount>` component additionally renders nothing for supervisors.

Simulated latency is 150–400 ms. A `?fail=` style switch exists only in dev for testing error states.

Alerts (subset of SY-02) are evaluated after each commit and on load:

- late entry (no journal entry within 1 day);
- input stock below threshold;
- mortality above threshold;
- pen over capacity;
- vaccination due but not recorded.

There is one alert per occurrence and rule. Alert processing (OWN-25/SUP-18) is P1, so alerts appear on the dashboards, on SUP-01 and in ACC-04 notifications with "acquitter". Full justify/resolve flows are deferred.

### 4.4 Offline and sync (TR-03), implemented for real

- `network.ts` combines `navigator.onLine` with a **demo override toggle** in the SyncBanner ("Simuler hors ligne") so reviewers can exercise offline mode.
- Offline-capable operations follow D-168:
  - **Offline:** journal, loss and health act. Incident and inventory count are out of scope.
  - **Provisional:** batch installation.
  - **Online only:** receipt, sale and configuration. These screens disable submit with a clear message when offline.
- Each submission is written to the local queue (`farman:queue:{farmId}:{userId}`) and applied optimistically to the local read model with the status **"En attente"**, never "succès".
- The engine sends in causal order (a batch before journal entries that reference it). It retries with the same operationId, so a lost acknowledgement produces a single effect. Each operation moves to confirmed, conflict or rejected.
- SyncBanner (on every app screen) shows:
  - online / offline / syncing;
  - the pending count;
  - the time of the last success;
  - a link to SUP-17.
- SUP-21 "Préparer ma journée" snapshots assignments, reference data and open batches, and shows the freshness timestamp.
- Logout locks the local partition, and the next login purges it. ACC-02 is out of scope.
- The local storage quota is checked with `navigator.storage.estimate()`, and a warning is shown above 80 %.
- SYS-03 `/hors-ligne` is the service-worker fallback for uncached navigations.

### 4.5 Seed data and demo accounts (`lib/mock/seed.ts`)

Seed data is realistic for Cameroon and labelled as simulated (FM-176). A DemoBanner appears on every authenticated screen, with "Réinitialiser la démo".

- **Farms:**
  - Ferme Nord (Obala): active, with 3 lines (layers, broilers, layer chicks), 7 pens, 6 active batches, 45 days of journal history, stocks, sales and alerts;
  - Ferme Sud (Mbalmayo): active and smaller;
  - Ferme Est: suspended, used for AUTH-06;
  - Ferme Ouest: pending owner.
- **Accounts** (password `farman2026`):
  - `admin@farman.cm`: superadmin;
  - `proprietaire@farman.cm`: owner of Nord and Sud, so the farm chooser appears;
  - `superviseur@farman.cm`: supervisor of Nord, assigned to 3 pens and a whole line, so it lands directly on `/s`;
  - `superviseur2@farman.cm`: second supervisor on overlapping stock, used for the conflict demo;
  - `est@farman.cm`: member of the suspended farm.
- **Pending invitation token:** `/invitation/demo-superviseur`. Expired and already-used tokens also exist for edge states.
- Batch codes use the readable format, for example `PON-2026-014`.

### 4.6 Authentication (simulated TR-01)

- `SessionProvider` holds `{userId, activeFarmId, role}` in localStorage.
- Errors are generic and never reveal whether an account exists. After 5 failures, login is locked for 60 s.
- The offline login message is clear.
- Flow after login:
  - a single membership skips `/ferme`;
  - a suspended farm goes to `/acces-suspendu`;
  - a superadmin goes to `/admin`.
- Route spaces are protected by a client `RouteGuard` in each space layout: `/admin`, `/app`, `/s`, `/compte` and `/notifications`. The guard shows a skeleton while checking.
  - A wrong role shows the denied state (403 without details).
  - Unauthenticated users go to `/connexion?next=`.
- Switching farm reloads the context and swaps the local partition.

## 5. Design system implementation (shared foundation)

- **Tokens:** `globals.css` holds the Stitch light and dark color roles as CSS variables, mapped in `@theme` (for example `--color-primary`, `--color-surface-container-low` and `--color-success`). Radii are 4/8/12/16/24 and spacing follows Stitch. There are no raw hex values in components.
- **Typography:** Tailwind text utilities named after the Stitch scale: `text-display-lg`, `headline-*`, `body-*`, `label-*`, `mono-*`.
- **Elevation:** tonal layers with 1 px `outline-variant` borders, and a shadow only on overlays.
- **Status:** `StatusPill` always pairs an icon with a word. Color is never the only signal.
- **Field input** (`NumberStepper`): numeric keypad (`inputMode="decimal"`), +/− buttons of 48 px, visible unit, a suggested-value style distinct from an entered value, and an "Indisponible" option.
- **Responsive tables:** a table on desktop and cards on phones. Filters are remembered in the URL search params.
- **Every list or page has four states:** skeleton, useful empty state with an action, error with a way out, and denied.
- **Brand:** the wide logo in the public header at 64 px high; the barn emblem plus the farm name (PT Serif 22 px) in the app header. Assets are copied from the `stitch/logo_*` and `favicon_fm_farman` screenshots into `public/brand/`, and the favicon and manifest icons are generated from them.
- **Owner shell:** desktop sidebar (Tableau de bord, Organisation, Équipe, Stocks, Lots, Ventes). Out-of-scope menu entries (Santé, Finances, Alertes, Audit) are **not shown**. On mobile the sidebar collapses to a drawer. The header carries FarmSwitcher, RoleBadge, SyncBanner, Notifications, Theme, Language and profile.
- **Supervisor shell:** phone first, with a bottom nav of Jour (`/s`), Lots (assigned batches list on `/s`, then SUP-07), Saisie (`/s/journal`), Alertes (links to `/notifications`) and Moi (profile, sync queue, preparation). Body text is at least 16 px and the journal can be started in 3 taps or fewer.
- **Admin shell:** sidebar with Plateforme and Fermes. There are no farming data at all.
- **App motion:** 100–200 ms ease-out, with no counters or loops. `prefers-reduced-motion` disables all of it.
- **Accessibility:** WCAG AA contrast, visible focus, aria labels on icon buttons, `lang` attribute synced with the language, and a skip link.

## 6. Public site and landing (expressive layer)

Spec constraints that are kept:

- no fake customer data, testimonials, client logos or invented stats;
- pricing shown as "Sur devis";
- a "Ce que FarMan ne fait pas" section;
- one column on mobile;
- fast first paint: hero image priority-loaded and other images lazy-loaded;
- static rendering with client motion islands.

### 6.1 Photography

- Select 8–10 Unsplash photos covering:
  - layer hens in a barn;
  - broilers;
  - day-old chicks;
  - egg collection and trays;
  - hands with a phone or notebook in the field;
  - feed bags;
  - an African farm landscape;
  - a farmer portrait.
- Prefer images with West or Central African context.
- Download them into `public/images/` (resized to max 2400 px, WebP). Record photographer, URL and Unsplash license in `public/images/CREDITS.md` and in the footer credits.
- Apply a consistent warm grade through a CSS overlay (cream multiply plus slight grain) so the images feel art-directed.
- If download is blocked, use `images.unsplash.com` URLs via `next/image` `remotePatterns`.

### 6.2 PUB-01 Landing (`/`): concept "Lot par lot", an editorial farm ledger

1. **Header:** transparent over the hero, becoming solid cream on scroll, with nav Accueil · Fonctionnalités · Tarifs · Démo · Contact, a FR/EN switch, a theme toggle and Connexion. On mobile, a full-screen menu with a staggered link reveal.
2. **Hero:**
   - a large PT Serif headline "Gérez votre élevage, lot par lot." revealed line by line through a mask;
   - a full-bleed barn photo inside a clip-path frame that expands on scroll (scroll-linked scale and radius);
   - a floating "field ticket" card showing a realistic journal entry for `PON-2026-014 · S18 · Taux de ponte 82 %`, with the "En attente → Synchronisé" sync pill transition;
   - two CTAs, Essayer la démo (primary navy) and Créer ma ferme. Both are magnetic buttons on pointer devices.
3. **Problems:** "Du cahier au registre." A scroll-scrubbed transition where three paper-note problems (scattered notebooks, losses counted from memory, forgotten vaccines) turn into structured FarMan rows. The notes are typeset on a paper texture.
4. **Six benefits** (lot tracking, stocks at CMP, valued losses, health alerts, profitability, offline):
   - a pinned section on desktop where a phone/tablet mockup on the right swaps the real FarMan UI component as each benefit scrolls into focus on the left;
   - a stacked card sequence on mobile.
5. **3-step path** (Configurer → Saisir → Piloter): a horizontal pinned scroll with photo panels and a progress line drawn in terracotta.
6. **Interactive screen preview:** a tabbed live mini-demo built from the actual app components with seeded data:
   - Owner dashboard;
   - Supervisor mobile journal;
   - Offline, where the visitor toggles "hors ligne", records an entry, sees "En attente", reconnects and sees "Synchronisé".
7. **Use cases** (Pondeuses, Poulets de chair, Poussins): a list where hovering a row reveals a cursor-following image on desktop, and image cards on mobile.
8. **Final CTA:** oversized serif line plus Créer ma ferme / Essayer la démo, over a sage background with subtle grain.
9. **Footer:** links, FR/EN, theme, ENSPY credit and photo credits. Legal links point to the `/aide` legal section, because PUB-08 is out of scope.

Motion rules for the public site:

- spring and ease curves are tuned so nothing blocks reading;
- with reduced motion, all scroll-linked effects become static layouts;
- no infinite marquees and no animated number counters (numbers stay honest);
- Lenis smooth scroll only on desktop and only when motion is allowed.

### 6.3 Other public pages

- **PUB-02 `/fonctionnalites`:** Propriétaire / Superviseur / Plateforme tabs (default from `?role=`). Module grid with screenshots of real components (Organisation, Lots et journal, Stocks, Ventes, Santé, Rentabilité, Hors ligne). A boxed "Hors périmètre" section (IoT, payroll, regulatory accounting). CTAs.
- **PUB-03 `/tarifs`:** offers Pilote / Exploitation / Groupe, all "Sur devis", with a comparison table, XAF mention, a pricing FAQ accordion and "Nous contacter". No payment flow.
- **PUB-04 `/demo`:**
  - a guided tour of 6 annotated steps with a progress bar;
  - one-click demo access to the owner or supervisor (seeds and logs in);
  - a demo request form;
  - a reset demo action.
- **PUB-05 `/contact`:** form (name, email or phone, farm, subject, message) with zod validation, a honeypot field as anti-spam, and success, error and invalid states. Submissions are stored locally in the simulated `ContactRequest` collection. ENSPY Yaoundé details are shown.
- **PUB-07 `/aide`:** client-side search over articles, the six categories, article detail in an accordion or drawer, a "no result → contact" empty state, and the legal summary.

## 7. Application pages (disciplined layer)

Each page lists its content and actions, then its workflow and rules. "Online" means the action requires a connection and is disabled offline with an explanation.

### 7.1 Auth, account and system

- **AUTH-01 `/connexion` (TR-01):**
  - fields: identifier (email or phone), password with show/hide, "rester connecté";
  - links: forgot password (shows a neutral "bientôt disponible" note, since AUTH-03 is out of scope), sign-up and demo;
  - demo account chips;
  - states: generic error, lockout and offline.
- **AUTH-02 `/inscription` (SA-02):** 3-step stepper:
  1. account;
  2. farm (name, country Cameroun, XAF, FR/EN);
  3. terms and confirmation.

  Submit is idempotent through a request id. The account is created with its farm and lands on `/app/parametres` → organisation setup.

- **AUTH-04 `/invitation/[jeton]` (SA-02, PR-02):** shows the farm and role. Creates a password, or attaches the farm if the account exists. Accept or decline. States: expired, already used, already a member.
- **AUTH-05 `/ferme`:** farm cards (name, role, status), with the last farm remembered and "+ Nouvelle ferme" for owners. A single farm skips the page and a suspended farm goes to AUTH-06.
- **AUTH-06 `/acces-suspendu`:** neutral message, contact, logout, and a note that pending local entries are kept.
- **ACC-01 `/compte/profil`:** name, email, phone, avatar initials, a "Mes fermes et mes rôles" table, effective rights list and language. Validation is included; email change requires a confirmation modal.
- **ACC-04 `/notifications`:** filters Toutes / Critiques / Non lues. Critical items come first, grouped as Aujourd'hui / Hier / Plus ancien. Actions: open the related object, mark as read, acknowledge an alert. Notifications are deduplicated.
- **SYS-01:** `not-found.tsx` (404), `error.tsx` (500) and the denied state (403), each with a way out.
- **SYS-03 `/hors-ligne`:** offline explanation, pending count, and links to the cached day view and the sync queue.

### 7.2 Super-admin (SA-01, SA-02, SA-03 core). No farming data, ever (R1).

- **ADM-01 `/admin`:**
  - KPI cards: active, suspended, pending, new in 30 days;
  - a farm-creations chart (bar, by month);
  - dependency status card for the simulated "Noyau Yowyob";
  - "Nouvelle ferme" CTA.
- **ADM-02 `/admin/fermes`:** status filters, search, and a paginated responsive table (farm, organisation, owner, status, creation date).
- **ADM-03 `/admin/fermes/[id]`:**
  - metadata and status-change history;
  - Suspend / Reactivate through ConfirmWithReason (mandatory reason);
  - the callout "Les données d'élevage ne sont pas accessibles ici".
  - Suspending blocks the farm's members on their next request and routes them to AUTH-06.
- **ADM-04 `/admin/fermes/nouvelle`:** name, organisation, country, currency (XAF), language, owner contact. "Créer et inviter" is idempotent. It generates the farm code and an invitation link, displayed for copying because email is simulated. A failure toggle leaves the farm in "en attente de propriétaire".

### 7.3 Owner (`/app`)

- **OWN-01 Tableau de bord (PR-18):**
  - filters for line, pen, batch and period;
  - `ExplainedMetric` KPIs: headcount present, mortality %, laying rate, ration per bird per day, FCR (broilers), and provisional result (marked "provisoire · hors charges");
  - charts: laying trend, weight curve versus category, mortality bars;
  - occupancy bars per pen;
  - active alerts and late entries;
  - pending sync anomalies count.
  - Each metric opens a popover with formula, sources, freshness and completeness. Missing data shows N/A.
- **OWN-02 Organisation (PR-01):**
  - lines with vocation, and pens per line (type, capacity, unit, equipment, state, computed occupancy);
  - Drawer quick-create for line and pen, with validation (capacity > 0, pen requires a line);
  - the consistency checklist (line, pen and category per vocation).
  - Online only.
- **OWN-04 Référentiels (PR-01):** tabs Catégories (versioned; archiving keeps history), Races/souches, Unités & conversions (same-dimension validation, so kg to birds is refused), Causes de perte. Each tab has a table plus a create/edit drawer.
- **OWN-05 Paramètres:**
  - farm name, currency (XAF, a single currency), language;
  - loss confirmation threshold %, late-entry delay (default 1 day), retroactive window (default 7 days);
  - downgraded-eggs policy (D-09).
- **OWN-06 Équipe (PR-02):**
  - members table: role, status, assignments, valid-from;
  - "Qui est responsable de cet enclos à une date" lookup;
  - deactivate a membership through ConfirmWithReason, warning that pending offline operations are kept.
- **OWN-07 Inviter et affecter (PR-02):**
  - invite by email or phone; an existing user is attached and an already-member user gets an explicit message;
  - assign pens or a whole line with validity dates (line inheritance);
  - reassigning closes the previous assignment;
  - the generated invitation link is shown.
- **OWN-09 Catalogue et fournisseurs (PR-04):** item tab (category, unit, alert threshold, uniqueness check, archive) and supplier tab (contact, archive keeps history).
- **OWN-10 Stocks d'entrée (PR-05 step 4):**
  - balances per item: quantity, CMP, value, and below-threshold and expiry badges;
  - item detail drawer with the movements ledger;
  - "Nouvelle réception" CTA.
- **OWN-11 Nouvelle réception (PR-05):**
  - fields: item, quantity, unit, unit cost (required), supplier; manufacturer lot and expiry for veterinary items; a "Don" toggle that requires cost 0 and a reason;
  - a live CMP preview using the formula;
  - a "Poussins" mode creates a `ChickReceipt` for SUP-04.
  - Online only; submit is idempotent.
- **OWN-14 Lots (SU-06):** filters for pen, vocation, state and period, with stable pagination. Cards and table show code, name, age (J/S), headcount, category, pen, state, provisional result and a "coût à renseigner" badge.
- **OWN-15 Fiche d'un lot (SU-06, TR-07 partial):**
  - header: code, state pill, breadcrumb Ferme › Ligne › Enclos › Lot;
  - tabs:
    - Synthèse: KPIs, weight curve, laying curve;
    - Journal: entries, including corrections shown read-only;
    - Santé: acts;
    - Pertes;
    - Coûts: cumulative inputs at CMP, sales, provisional result;
    - Historique: events, transfers, filiation.
  - Owner actions: state change (proposed by the system, confirmed by a person), reclassify category, complete the purchase cost when it is "à renseigner" (D-03).
- **OWN-20 Nouvelle vente (PR-12):**
  - choose or create a customer (drawer);
  - source: output stock (product, available quantity shown) or a live batch (D-08: headcount −q, no output-stock entry);
  - quantity no greater than available, a mandatory negotiated unit price and a total;
  - a confirmation that repeats the figures;
  - idempotent submit. Insufficient stock is refused. Online only.
- **OWN-21 Ventes, règlements et clients:**
  - Ventes tab: filters for period, product, customer and batch, with totals;
  - Clients tab: list and create;
  - Règlements tab: an informational empty state ("Suivi des encaissements — prochaine version"), since PR-13 is P1.

### 7.4 Supervisor (`/s`), phone first, no amounts (R4)

- **SUP-01 Mes enclos du jour (SU-01):**
  - greeting, date, farm, and a "Préparé hors ligne à HH:MM" freshness line;
  - pen cards with entries due, received and late;
  - pens in a sanitary break are excluded from entries due but shown with a badge;
  - today's health due dates (expected, recorded, late);
  - quick actions: Saisir, Acte sanitaire, Perte, Installer un lot;
  - an "Aucun enclos affecté" empty state that invites the user to contact the owner.
- **SUP-02 Détail d'un enclos:** occupancy against capacity, batches hosted, last entries, due health items and actions.
- **SUP-03 Journal de saisie (SU-02), the central workflow:**
  - pick a pen and batch (pre-selected from context);
  - sections Aliment (quantity + feed item, prefilled with yesterday's ration as a **suggestion to confirm**), Eau (litres or Indisponible), Œufs (total with standard/broken/downgraded classes that must add up), Mortalité (qty + cause), Pesée (sample, total weight, method, computed mean) and Observation;
  - each section submits as **its own operation** with its own operationId;
  - an inconsistent quantity (for example mortality above 5 % of headcount) asks for confirmation;
  - insufficient feed stock still records the entry and shows "anomalie ouverte";
  - offline: queued as "En attente";
  - activity date (default today, within the retroactive window) and recording date are kept distinct.
  - Mortality recorded here is never re-entered in SUP-11.
- **SUP-04 Installer un lot acheté (SU-03):**
  - choose a pending chick receipt, or "réception non encore saisie" (cost to complete later);
  - hatch date (J0, can be estimated) and actual headcount received (no more than the receipt quantity);
  - destination pen with capacity check (waiver needs a reason);
  - creates an "Installé" batch with a readable code;
  - provisional when offline;
  - no prices shown.
- **SUP-07 Fiche d'un lot (SU-06):** the same structure as OWN-15 without Coûts or any amounts. Actions: state change proposal and confirmation, reclassify, and shortcuts to journal, health and loss.
- **SUP-09 Acte sanitaire (SU-08):**
  - batch, optional plan due date or "hors plan";
  - product from input stock with manufacturer lot and expiry shown;
  - dose, date, observations;
  - records the act, the stock exit and marks the due date done;
  - expired or insufficient stock still records the act and opens an anomaly;
  - available offline.
- **SUP-11 Déclarer une perte (SU-09):**
  - type: birds outside the journal, broken eggs, spoiled input or theft;
  - quantity, batch or resource, mandatory cause from the reference list, observation;
  - above the threshold %: a supervisor confirmation, then "en attente de confirmation du propriétaire" plus an alert and owner notification. Owner confirmation (OWN-22) is P1, so the owner sees pending losses on the dashboard only.
  - available offline.
- **SUP-17 File de synchronisation (TR-03):**
  - counters pending / confirmed / conflict / rejected and the last success;
  - a list of operations with type, object, activity date and status pill;
  - detail view with the reason and server version for conflicts;
  - "Synchroniser maintenant";
  - conflicts stay "à arbitrer par le propriétaire" (TR-04 is P1), and they are visible to the owner on the dashboard anomaly count.
- **SUP-21 Préparer ma journée hors ligne:**
  - checklist of assignments, reference data, open batches and stock items;
  - a "Télécharger" action with progress;
  - the freshness timestamp and storage-usage indicator.

## 8. Execution plan and subagent split

The user asked for the work to be split into smaller tasks for subagents. Each subagent reads this plan, `stitch/farman_design_system.md` and the relevant `stitch/<page>/code.html` wireframe. The wireframes guide structure only and are never copied markup.

**Phase 0: Foundation** (one agent, sequential, blocks everything else)

1. Scaffold `farman/`:
   - Next 16, TypeScript strict, Tailwind v4, ESLint;
   - scripts `dev`, `build`, `start`, `lint`, `typecheck`, `test`;
   - `next.config.ts` with `images.remotePatterns` for Unsplash, and `allowedDevOrigins` from `FIGMA_PUBLIC_URL` only when `process.env.FIGMA` is set.
2. Tokens, fonts, ThemeProvider, i18n provider plus dictionaries (every later string goes through `t()`), and the format helpers.
3. The `components/ui` primitives and `components/data` (Amount, ExplainedMetric, charts).
4. Domain types, rules and metrics with vitest tests; the mock store, seed and server; the sync engine and network override; services; providers.
5. Session and RouteGuard, all four shells, SyncBanner, DemoBanner and brand assets.
6. A smoke page per shell proving that guards, theme, language and sync work.

**Phase 1: Parallel tracks** (after Phase 0 merges; tracks touch disjoint route folders and add their own dictionary namespaces in separate files `lib/i18n/{fr,en}/<track>.ts` to avoid conflicts)

- **Track A, public site:** Unsplash photo sourcing and credits, PublicHeader and Footer, PUB-01 landing (all sections and motion), PUB-02, 03, 04, 05, 07.
- **Track B, auth, account, admin and system:** AUTH-01, 02, 04, 05, 06; ACC-01, 04; ADM-01 to 04; SYS-01 and 03; plus the service worker and manifest.
- **Track C, owner setup, team and stock:** OWN-02, 04, 05, 06, 07, 09, 10, 11.
- **Track D, owner batches, sales and dashboard:** OWN-01, 14, 15, 20, 21.
- **Track E, supervisor and offline:** SUP-01, 02, 03, 04, 07, 09, 11, 17, 21.

**Phase 2: Integration and quality** (one agent)

- Fix cross-track links and navigation; check EN/FR dictionary parity with a type check plus a test that the key sets are equal.
- Run acceptance scenarios (section 9) in the preview, then a responsive pass (360 px, 768 px, 1280 px, 1440 px), dark-mode pass, reduced-motion pass and accessibility spot-check.
- Run the Lighthouse-style performance sanity check on `/`.
- `npm run typecheck && npm run lint && npm run test && npm run build` must all pass.

**Phase 3: Figma Make setup** (setup-only, using the make-verify-bootstrap, make-deploy and make-deploy-preview skills)

- `.figma/make/install`: `cd farman && exec npm ci`.
- `.figma/make/dev`: `cd farman && exec npx next dev --port "$PORT" --hostname 0.0.0.0`.
- `.figma/make/dev.json`: `installOn: ["farman/package.json", "farman/package-lock.json"]`.
- Optional `.mise.toml` with `node = "22"`.
- Keep the existing `.figma/make/site.json`.
- Run `figma make verify-bootstrap` until green, then audit `figma logs`.
- Prepare `.figma/make/deploy` and deploy-preview per the skills, targeting the `farman/` Next build. Then run `figma make verify-deploy` (must succeed) and `figma make verify-deploy-preview` (following the skill's skip rules).
- Confirm in the live preview that `/` renders.

No environment variables are required; the earlier scan found none and the app uses no external services.

## 9. Acceptance scenarios

Each scenario is checked manually in the preview, and key invariants are also covered by vitest.

1. **R-01 Isolation:**
   - Superadmin sees farm metadata only. Calling farming services as superadmin is refused (test).
   - The supervisor sees only assigned pens. Switching farm as owner swaps all data and the local partition.
2. **Onboarding (SA-02, PR-01, PR-02):**
   - Register a new owner and farm.
   - Create a line, a pen and a category; the consistency checklist turns green.
   - Invite a supervisor, open the invitation link, accept and land on `/s` with an empty-state message until assigned. Assign, then pens appear.
3. **Stock and cost (R-05, PR-05):**
   - Receive 50 kg @ 400, then 50 kg @ 500, which gives CMP 450.
   - A missing cost is refused.
   - Recording a feed entry consumes stock at CMP. The owner sees the value and the supervisor sees no amount anywhere (DOM check).
4. **Biological cycle (R-02 subset):**
   - The owner receives chicks.
   - The supervisor installs the batch with a capacity check (200/80/30, so 100 is refused without a waiver).
   - Record a journal with eggs (classes must add up), mortality and weighing.
   - Declare a loss above the threshold, which produces an owner notification.
   - Record a health act from a product with an expiry date.
   - The owner sells eggs from output stock and birds directly from the batch.
   - Batch headcount and output stock reconcile exactly.
5. **Offline (R-04, TR-03):**
   - Toggle offline, then record 3 entries: each shows "En attente" and the banner shows 3 pending.
   - Reload the page: the entries persist.
   - Go back online: they become confirmed in causal order.
   - Replaying the same operationId has a single effect, and a different payload yields a conflict (tests).
   - With two supervisors consuming 30 kg each from 50 kg, the second becomes an anomaly visible to the owner.
6. **Honest data:** a batch without weighings shows N/A, not 0, and the result is marked "provisoire".
7. **Suspension (SA-03):** suspending Ferme Nord makes the owner's next request go to AUTH-06. Reactivating restores access with history intact.
8. **Public site:**
   - All sections work in FR, EN, light and dark.
   - Reduced motion yields static layouts.
   - The demo buttons log straight into the correct role.
   - The contact form shows its validation, success and error states.

## 10. Out of scope (explicitly deferred)

These are P1/P2 pages and flows, not built:

- AUTH-03; ACC-02, 03; ADM-05, 06; PUB-06, 08;
- OWN-03, 08, 12, 13, 16–19, 22–30;
- SUP-05, 06, 08, 10, 12–16, 18–20;
- SYS-02, 04;
- the full alert justify/resolve flow, conflict arbitration, corrections, transfers, closures, finances and exports, real payments, a real backend or authentication, push notifications and incubation.

Navigation never links to unbuilt pages.

## 11. Risks and mitigations

- **Scope and quality balance (about 41 routes):** strict foundation first and shared primitives. Tracks ship complete states (loading, empty, error, denied) before extras.
- **Next.js 16 API changes:** load the `make/nextjs-docs` skill before coding. Use the async `params` and `searchParams` APIs and `proxy.ts` naming if any interception is needed (none planned).
- **Client-only data and hydration:** authenticated spaces render client components behind RouteGuard skeletons. Public pages stay server-rendered. Theme uses `suppressHydrationWarning`.
- **Service worker in dev:** registered only in production to avoid HMR staleness. It is versioned and cleans old caches.
- **Unsplash availability:** downloaded locally with credits, with a remote-pattern fallback.
- **Heavy landing motion versus performance:** animate only transform and opacity, lazy-load below-the-fold sections, keep the hero image at 300 KB or less, and use one Lenis instance with no layout thrash.
  \*\*\* End Patch
