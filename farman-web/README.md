# FarMan · interface web (phase 1)

Interface de FarMan, plateforme de gestion d'élevage avicole, construite sur des données simulées (CdC §5.1, approche « Front-End First »).

- Stack : Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4.
- Sources de conception : `../design/stitch/farman_design_system.md` (palette, typographie, icônes Material Symbols), maquettes `../design/stitch/*`, organisation de l'application inspirée de `../design/Bolt`.
- Fonctionnel : `../Cahier des charges - FarMan revise.pdf` et `../Workflows revises - Farman.pdf`. Chaque écran cite ses workflows (PR-xx, SU-xx…) en commentaire.

## Démarrer

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # build de production
npm run lint
```

## Comptes de démonstration

Mot de passe commun : `demo1234`. Des boutons d'accès rapide sont aussi proposés sur `/connexion`.

| Rôle | Identifiant | Arrivée |
|---|---|---|
| Propriétaire | `proprietaire@ferme-akwa.cm` | Choix entre 3 fermes (dont une suspendue), puis `/proprietaire` |
| Superviseur | `superviseur@ferme-akwa.cm` | `/superviseur` (« Mes enclos du jour ») |
| Super-administrateur | `admin@farman.cm` | `/admin` (métadonnées uniquement) |

## Organisation du code

```
app/
  (auth)/            connexion, choix de ferme, accès suspendu…
  proprietaire/      espace propriétaire (shell avec barre latérale)
  superviseur/       espace superviseur (mobile, onglets en bas)
  admin/             espace super-administrateur
  */[section]/       sections pas encore construites (écran « en préparation »)
components/
  ui/                kit du design system (Button, Card, StatusPill, KpiCard, NumberStepper…)
  layout/            shells par rôle, garde de rôle, contrôles d'en-tête
  domain/            composants métier (pastilles d'état, jauge d'occupation)
lib/
  domain/types.ts    modèle métier : contrat avec la future API
  services/          interfaces typées + implémentation simulée (mock.ts)
  auth/token.ts      jeton factice de même forme que le futur JWT
  rules/             règles de calcul pures (indicateurs…), testables
  mock/seed.ts       jeu de données de démonstration (dates relatives au jour)
  i18n/              dictionnaires FR (référence) et EN
  navigation.ts      navigation par rôle, avec workflows et maquettes de référence
providers/           préférences (langue, thème) et session
```

## Règles déjà appliquées dans l'interface

- **R1, isolation** : la ferme vient du jeton, jamais d'un paramètre ; un superviseur ne voit que ses enclos (filtrage dans les services simulés, comme le fera le serveur).
- **R4, aucun montant pour le superviseur** : les montants sont retirés des réponses de service, pas seulement masqués à l'écran.
- **R6, données insuffisantes** : un indicateur sans données affiche `—` avec son explication, jamais 0.
- **Passage au serveur (phase 2)** : remplacer `mockServices` dans `lib/services/index.ts` par une implémentation HTTP. Les écrans ne changent pas.
