# Contribuer au frontend FarMan

Ce document explique comment travailler à plusieurs sur le dépôt sans casser la version en ligne.

## Les branches

| Branche | Rôle | Qui y pousse |
|---|---|---|
| `main` | Version stable, déployée en production sur Vercel. | Personne directement. Elle ne reçoit que des fusions depuis `dev`, faites par le responsable du dépôt. |
| `dev` | Branche d'intégration : on y réunit le travail de chacun avant de le passer en production. | Personne directement. Elle ne reçoit que des pull requests. |
| `feature/…`, `fix/…` | Votre branche de travail, une par tâche. | Vous. |

Le chemin d'une modification est donc toujours le suivant :

```
votre branche  ──(pull request)──▶  dev  ──(fusion après validation)──▶  main
```

## Démarrer une tâche

1. Mettez à jour `dev` :

   ```bash
   git checkout dev
   git pull origin dev
   ```

2. Créez votre branche **à partir de `dev`**, jamais à partir de `main` :

   ```bash
   git checkout -b feature/journal-saisie
   ```

### Nommer sa branche

- `feature/<sujet>` pour une nouvelle fonctionnalité (par exemple `feature/lots-liste`).
- `fix/<sujet>` pour une correction (par exemple `fix/menu-mobile`).
- `docs/<sujet>` pour la documentation.

Écrivez le nom en minuscules, avec des tirets et sans accents. Une branche correspond à une seule tâche.

## Pendant le travail

- Faites des commits petits et fréquents, avec un message clair qui dit ce que fait le changement :

  ```bash
  git add <fichiers>
  git commit -m "Ajoute la liste des lots actifs (PR-04)"
  ```

  Citez le code du workflow concerné (PR-04, SU-02…) quand il y en a un.

- Poussez votre branche régulièrement, pour qu'elle soit sauvegardée et visible par l'équipe :

  ```bash
  git push -u origin feature/journal-saisie
  ```

- Si `dev` a avancé pendant que vous travailliez, récupérez ses changements dans votre branche :

  ```bash
  git checkout dev && git pull origin dev
  git checkout feature/journal-saisie
  git merge dev
  ```

  En cas de conflit, résolvez-le, puis faites `git add` et `git commit`.

- Ne commitez jamais de secrets (`.env`, clés, mots de passe), ni les dossiers `node_modules/` ou `.next/`.

## Avant d'ouvrir une pull request

L'application se trouve dans le dossier `farman/`. Vérifiez que ces quatre commandes passent sans erreur :

```bash
cd farman
npm run typecheck  # types
npm run lint       # règles de code
npm run test       # tests
npm run build      # build de production, comme sur Vercel
```

La CI GitHub relance ces commandes sur chaque pull request.

Vérifiez aussi votre écran avec `npm run dev` : en clair et en sombre, en français et en anglais, sur ordinateur et sur mobile.

## Ouvrir la pull request

1. Sur GitHub, ouvrez une pull request de votre branche **vers `dev`**. Ne la dirigez pas vers `main`.
2. Dans la description, indiquez :
   - ce qui a changé et pourquoi ;
   - les workflows concernés (PR-xx, SU-xx…) et la maquette Stitch de référence ;
   - une capture d'écran si l'interface a changé.
3. Demandez une relecture à un membre de l'équipe.
4. Corrigez ce qui est demandé en poussant de nouveaux commits sur la même branche. La pull request se met à jour toute seule.
5. Une fois la pull request approuvée, elle est fusionnée dans `dev` et votre branche peut être supprimée.

Vercel crée un aperçu en ligne pour chaque branche poussée, si le dépôt est relié à Vercel. Le lien apparaît dans la pull request : c'est pratique pour faire tester votre écran.

## Passage en production

Quand `dev` est stable et testée, le responsable du dépôt ouvre une pull request de `dev` vers `main` et la fusionne. Vercel déploie alors automatiquement la nouvelle version.

## Règles du projet à respecter

Elles sont détaillées dans `farman/README.md` et `design/stitch/farman_design_system.md`. Les essentielles :

- Une donnée manquante s'affiche `—`, jamais `0`.
- Le superviseur ne voit aucun montant.
- Un seul bouton principal par écran.
- La couleur ne porte jamais seule un sens : ajoutez une icône ou un texte.
- Les zones tactiles font au moins 44 px.
- Aucun texte n'est écrit en dur dans les composants : tout passe par les dictionnaires `src/lib/i18n/` (FR et EN).
- Les animations restent sobres dans l'application (200 ms au plus, sans boucle). Les animations riches sont réservées au site public.

## En résumé

```bash
git checkout dev && git pull origin dev
git checkout -b feature/ma-tache
# … travail, commits …
cd farman && npm run typecheck && npm run lint && npm run test && npm run build && cd ..
git push -u origin feature/ma-tache
# → pull request vers dev sur GitHub
```
