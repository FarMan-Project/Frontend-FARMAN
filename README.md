# Frontend-FARMAN

Frontend du MVP de **FarMan**, application web *offline first* de gestion d'élevage avicole lot par lot (projet ENSPY Yaoundé).

Le MVP tourne entièrement dans le navigateur avec des données simulées : un serveur fictif applique les règles métier et conserve les données dans IndexedDB. Aucun backend n'est nécessaire pour l'instant.

## Contenu du dépôt

| Élément | Rôle |
| --- | --- |
| `farman/` | L'application Next.js (MVP P0). Détails dans [`farman/README.md`](farman/README.md). |
| `design/` | Références de conception : maquettes Stitch et prototype Bolt. |
| `.github/workflows/` | CI (types, lint, tests, build), publication de l'image Docker, déploiement Yowyob. |
| `CONTRIBUTING.md` | Règles de contribution : branches, pull requests vers `dev`. |
| `Guide d'utilisation - FarMan.pdf` | Guide pour les utilisateurs : propriétaire, superviseur, super-administrateur. |
| `Cahier des charges - FarMan revise.pdf`, `Workflows revises - Farman.pdf` | Spécifications fonctionnelles du projet. |

## Démarrer

```bash
cd farman
npm install
npm run dev
```

L'application est servie sur http://localhost:3000. Comptes de démonstration (mot de passe `farman2026`) : `proprietaire@farman.cm`, `superviseur@farman.cm`, `admin@farman.cm`.

## Vérifications

Avant toute pull request, depuis `farman/` :

```bash
npm run typecheck
npm run lint
npm run test
npm run build
```

La CI GitHub lance les mêmes commandes sur chaque pull request.

## Déploiement

- **Vercel** : le workflow `.github/workflows/vercel-deploy.yml` déploie `dev` en aperçu et `main` en production. Le *Root Directory* du projet Vercel est `farman`.
- **Yowyob** : l'image Docker est construite depuis `farman/Dockerfile`. Le déploiement automatique ne s'active que lorsque le dépôt appartient à l'organisation `yowyob`.

## Contribuer

Les branches de travail partent de `dev` et reviennent dans `dev` par pull request. `dev` est ensuite fusionnée dans `main`. Tout est décrit dans [`CONTRIBUTING.md`](CONTRIBUTING.md).

## Documentation

- [Guide d'utilisation](Guide%20d'utilisation%20-%20FarMan.pdf)
- [Guide de contribution](CONTRIBUTING.md)
- [Système de design](design/stitch/farman_design_system.md)
