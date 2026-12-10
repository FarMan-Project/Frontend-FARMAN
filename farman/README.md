# farman

Frontend Next.js de FarMan, la gestion d’élevage avicole lot par lot (projet ENSPY Yaoundé). Généré à partir du template Yowyob Initializr.

Le MVP tourne entièrement dans le navigateur : un serveur simulé (`src/lib/mock/server.ts`) applique les règles métier et persiste les données en IndexedDB. Aucune API ni aucun backend ne sont nécessaires pour l’instant.

## Stack

- Next.js App Router (Next 16), React 19, TypeScript strict
- Tailwind CSS v4, design system Stitch (`src/theme/globals.css`)
- Icônes lucide, graphiques recharts, animations motion et lenis (site public uniquement)
- IndexedDB (idb-keyval) pour les données et la file hors ligne, service worker en production
- Tests vitest
- Docker-ready

## Démarrer

```bash
cp .env.example .env.local
npm install
npm run dev
```

Les variables de `.env.example` concernent le Kernel. Elles ne sont pas utilisées par le MVP.

Vérifications à lancer avant une pull request :

```bash
npm run typecheck
npm run lint
npm run test
npm run build
```

## Comptes de démonstration

Mot de passe commun : `farman2026`.

| Compte | Rôle |
| --- | --- |
| `proprietaire@farman.cm` | Propriétaire de Ferme Nord et Ferme Sud |
| `superviseur@farman.cm` | Superviseur de Ferme Nord |
| `superviseur2@farman.cm` | Second superviseur (démonstration de conflit) |
| `admin@farman.cm` | Super-administrateur de la plateforme |
| `est@farman.cm` | Membre d’une ferme suspendue |

Une invitation en attente est accessible sur `/invitation/demo-superviseur`.

## Organisation du code

| Dossier | Contenu |
| --- | --- |
| `app/(public)` | Site public : accueil, fonctionnalités, tarifs, démo, contact, aide |
| `app/connexion`, `app/(auth)` | Connexion, inscription, invitation, choix de ferme, accès suspendu |
| `app/proprietaire` | Espace propriétaire |
| `app/superviseur` | Espace superviseur |
| `app/admin` | Console du super-administrateur |
| `src/lib/domain` | Types, règles métier, indicateurs |
| `src/lib/mock` | Serveur simulé, données de démonstration, alertes |
| `src/lib/sync` | File hors ligne et synchronisation |
| `src/lib/i18n` | Dictionnaires FR et EN |
| `src/components` | Composants d’interface |
| `tests` | Tests des règles et du serveur simulé |

## Kernel

Services consommés : aucun pour le MVP. Le client et le BFF du Kernel fournis par le template seront réintégrés au branchement du backend.

Ne jamais exposer une API key Kernel serveur dans le navigateur. Les variables `NEXT_PUBLIC_*` sont publiques.

## Production Yowyob

`docker-compose.prod.yml` déploie uniquement le frontend sur le réseau Traefik externe `yowyob`.
Le `.env` réel est installé sur le serveur par Ansible avec le mode `0600` et n’est jamais commité.
La clé Kernel reste côté serveur dans le BFF ; elle ne doit jamais porter le préfixe `NEXT_PUBLIC_`.

Les workflows GitHub (intégration continue, publication de l’image Docker, déploiement) sont à la racine du dépôt, dans `.github/workflows/`.
