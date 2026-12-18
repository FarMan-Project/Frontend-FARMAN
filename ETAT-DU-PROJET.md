# FarMan Frontend : état du projet

*Mis à jour le 15/12/2026. Dépôt `FarMan-Project/Frontend-FARMAN`, branche de référence `dev` (identique à `main` à cette date).*

Ce document fait le point sur le MVP P0 du frontend FarMan : les fonctionnalités implémentées et ce qu'elles permettent de faire, comment chaque workflow P0 est réalisé dans le code, et ce qui reste à faire. Il s'adresse aux membres de l'équipe qui reprennent ou relisent le travail.

## En bref

- **La boucle complète fonctionne** : ouvrir une ferme, l'approvisionner, suivre un lot de l'arrivée des poussins jusqu'à la vente, saisir sans réseau et piloter avec un tableau de bord (partie 2).
- **Les 17 workflows P0 sont réalisés** dans `farman/`, une application Next.js qui tourne entièrement dans le navigateur. Un serveur simulé applique les règles métier R1 à R6 et conserve les données dans IndexedDB. Il n'y a pas encore de backend.
- **Les 17 P0 sont vérifiés** par 38 tests automatisés, 19 contrôles dans un navigateur sur l'image Docker de production, et une revue visuelle en FR/EN, clair/sombre, ordinateur/mobile.
- **Le MVP est livré** : `dev` a été fusionnée dans `main` (PR n° 6, le 11/12/2026). Un guide d'utilisation de 22 pages est à la racine.
- **Il reste à faire :**
  - quelques corrections de dépôt et de documentation (partie 5.1) ;
  - deux décisions d'équipe (partie 5.2) ;
  - les workflows P1 et P2, dont certains sont déjà amorcés (parties 5.3 et 5.4) ;
  - le branchement sur le vrai backend et le noyau Yowyob (partie 5.5).

---

## 1. Repères

### 1.1 Le périmètre P0

Un workflow est P0 quand, sans lui, la boucle « configurer, saisir, stocker, vendre, consulter » ne tourne pas. La source est le document *Workflows révisés – FarMan*, § 1.2.

| Acteur | Workflows P0 |
| --- | --- |
| Super-administrateur | SA-01 Supervision des fermes · SA-02 Provisionnement d'une ferme |
| Propriétaire | PR-01 Configuration initiale · PR-02 Équipe · PR-04 Catalogue · PR-05 Réceptions et CMP · PR-12 Vente · PR-18 Tableau de bord |
| Superviseur | SU-01 Vue du jour · SU-02 Journal de saisie · SU-03 Installation d'un lot acheté · SU-06 Fiche du lot · SU-08 Acte sanitaire · SU-09 Déclaration de perte |
| Transverse | TR-01 Authentification et contexte · TR-03 Saisie hors ligne et synchronisation |
| Système | SY-01 Réception et validation des opérations |

Six règles s'appliquent partout :

| Règle | Contenu | Où elle est appliquée |
| --- | --- | --- |
| R1 Isolation | Chaque opération vérifie la ferme, le rôle et le périmètre ; tout est refusé par défaut. | `authorize()` et `requirePenInScope()` / `requireBatchInScope()` dans `server.ts` |
| R2 Idempotence | Une opération reçue deux fois ne produit qu'un seul effet. | Déduplication sur (ferme, `operationId`, empreinte du contenu) dans `commit()` |
| R3 Faits préservés | Un fait observé n'est jamais effacé. | Les commandes de terrain ajoutent, ne suppriment pas ; la correction tracée est un P1 (TR-05) |
| R4 Aucun montant pour le superviseur | Prix, coûts, valeurs et résultats sont masqués. | `stripAmounts()` dans `src/lib/services/scope.ts`, récursif sur les objets imbriqués |
| R5 Contrôle au commit | Stock, capacité et droits sont revérifiés à la validation. | Chaque *handler* du serveur simulé |
| R6 Données insuffisantes | L'indicateur affiche « N/A », jamais 0. | `metrics.ts`, `ExplainedMetric`, fiche lot (`LotDetail.tsx`) |

### 1.2 Organisation du code

```
farman/
├── app/                    Pages (App Router) : (public), connexion, (auth), proprietaire, superviseur, admin, compte, notifications
├── src/components/         Composants : shell (navigation), ui, data (graphiques, montants), lots, landing, site
├── src/lib/domain/         Types du domaine, règles pures (CMP, capacité, transitions, catégories), formules des indicateurs
├── src/lib/mock/           Serveur simulé : base IndexedDB, données de démo, commandes, handlers, alertes
├── src/lib/sync/           Hors ligne : file d'attente par ferme et utilisateur, moteur d'envoi, détection réseau
├── src/lib/services/       Accès aux données côté écran : sélecteurs, périmètre, masquage R4, hooks de commande
├── src/lib/i18n/           Dictionnaires FR/EN typés, un fichier par domaine
├── public/sw.js            Service worker (mise en cache pour l'ouverture hors ligne)
└── tests/                  Vitest : règles, serveur, scénarios, synchronisation, dictionnaires
```

Pile technique : Next.js 16.2 (App Router), React 19.2, TypeScript strict, Tailwind 4, idb-keyval, zod, recharts, next-themes, lucide-react. Les animations (motion, lenis) sont réservées au site public.

### 1.3 Le chemin commun d'une action

Tous les P0 suivent le même chemin. Le décrire une fois évite de le répéter workflow par workflow.

```
Écran (formulaire)
   │  validation de saisie (zod ou contrôles du formulaire)
   ▼
useCommand → submit() ou call()                         src/lib/services/useCommand.ts, src/lib/sync/engine.ts
   │
   ├─ fait de terrain (journal, acte sanitaire, perte, installation de lot) :
   │     stocké d'abord dans la file locale « en attente », IndexedDB  farman:queue:<ferme>:<utilisateur>
   │     puis envoyé par flush() dans l'ordre de création, dès que le réseau est là
   │
   └─ autre commande : envoi direct, refusé hors ligne (OfflineError)
   ▼
commit()  = SY-01                                       src/lib/mock/server.ts
   1. déduplication (R2)
   2. autorisation : ferme, rôle, ferme suspendue (R1)
   3. handler de la commande : contrôles au moment de valider (R5), écriture, audit, événements de lot
   4. évaluation des alertes et notifications           src/lib/mock/alerts.ts
   5. accusé : confirmed / conflict / rejected
   ▼
Base persistée (IndexedDB « farman:server:v3 ») → les écrans abonnés (useDb / useFarmData) se mettent à jour
   └─ pour un superviseur, les données passent par stripAmounts() (R4)
```

Un écran n'affiche jamais « succès » pour une saisie qui n'a pas encore été confirmée par le serveur.

---

## 2. Ce qui a été fait

### 2.1 Ce que l'application permet de faire, de bout en bout

Mises bout à bout, les fonctionnalités implémentées (détaillées en 2.2) couvrent la boucle complète « configurer, approvisionner, saisir, vendre, piloter ». Les parcours ci-dessous se font entièrement dans l'application, sans papier ni tableur.

**1. Ouvrir une ferme et la rendre exploitable**
1. Un éleveur crée son compte et sa ferme en trois étapes. Autre possibilité : le super-administrateur crée la ferme et invite son propriétaire.
2. Le propriétaire décrit son exploitation : lignes de production, enclos avec leur capacité, races, catégories d'âge et de poids, unités, causes de perte et seuils d'alerte. Un contrôle de cohérence lui indique ce qui manque pour que la ferme soit exploitable.
3. Il invite ses superviseurs et attribue à chacun une ligne entière ou des enclos précis.
4. Le superviseur ouvre le lien reçu, crée son mot de passe et arrive directement sur « Mes enclos du jour », limités à son périmètre.

**2. Approvisionner la ferme et connaître la valeur de son stock**
1. Le propriétaire tient son catalogue d'articles (aliments, produits vétérinaires, litière…) et de fournisseurs.
2. Chaque réception met à jour le stock et recalcule le coût moyen pondéré. Un aperçu montre le CMP avant validation, et un don entre à coût 0.
3. La page Stocks donne à tout moment la valeur totale du stock et les articles sous le seuil ou épuisés. Une alerte est levée quand un article passe sous son seuil.

**3. Suivre un lot de l'arrivée des poussins jusqu'à la vente**
1. **Achat** : le propriétaire enregistre l'achat de poussins.
2. **Installation** : le superviseur voit « 1 000 poussins reçus à installer » sur son écran du jour. Il les installe dans un enclos compatible ; la capacité est contrôlée, et le lot reçoit un code (par exemple CHR-2026-012).
3. **Suivi quotidien**, au journal de saisie :
   - l'aliment distribué sort du stock à son coût ;
   - les œufs collectés, triés par classe, entrent dans le stock de sortie ;
   - la mortalité réduit l'effectif ;
   - les pesées alimentent la courbe de poids.
4. **Santé et incidents** : les vaccinations et traitements dus apparaissent à leur date et s'enregistrent en quelques gestes. Les pertes (vol, œufs cassés, intrant avarié) sont déclarées avec leur cause. Une perte importante est signalée au propriétaire.
5. **Vente** : le propriétaire vend les œufs ou les sujets, depuis le stock de sortie ou directement depuis le lot vivant.
6. **Résultat** : la fiche du lot rassemble tout. On y trouve l'effectif, l'âge, la catégorie, les indicateurs (mortalité, poids ou taux de ponte), toutes les saisies avec leur auteur, l'origine du lot, les coûts cumulés, les recettes et le résultat provisoire.

**4. Saisir sur le terrain, même sans réseau**
1. Le matin, avec du réseau, le superviseur télécharge sa journée sur son téléphone.
2. Dans un bâtiment sans couverture, il saisit normalement. Ses saisies restent « en attente » sur l'appareil, même s'il ferme l'application.
3. Au retour du réseau, elles partent seules, dans l'ordre, et le serveur ne les compte qu'une fois, même si la connexion a coupé pendant l'envoi.
4. Les refus et les conflits apparaissent dans la file de synchronisation, avec leur raison. Une saisie de terrain n'est jamais bloquée : un stock insuffisant ouvre une anomalie pour le propriétaire au lieu de refuser le fait.

**5. Piloter l'exploitation**
1. Le tableau de bord donne les chiffres clés : effectif, taux de ponte, mortalité, ration, indice de consommation et résultat estimé, avec les courbes de production et de mortalité.
2. On peut le restreindre à une ligne, un enclos, un lot ou une période. Chaque chiffre explique sa formule, et une donnée manquante s'affiche N/A au lieu d'un zéro trompeur.
3. Les alertes arrivent dans les notifications : mortalité anormale, acte sanitaire non enregistré, stock bas, perte à confirmer, anomalie de synchronisation.

**6. Protéger les données de chacun**
- Un superviseur ne voit que ses enclos et aucun montant.
- Le super-administrateur gère les fermes de la plateforme sans jamais voir leurs données d'élevage.
- Une ferme suspendue est fermée à ses membres jusqu'à sa réactivation. Ses données sont conservées.

**7. Découvrir le produit sans compte**
Le site public présente FarMan. La démo s'ouvre en un clic sur une ferme fictive avec plusieurs semaines d'historique, dans les trois rôles. Tout est disponible en français et en anglais, en thème clair ou sombre, sur téléphone comme sur ordinateur.

**Ce que la boucle ne permet pas encore** : clôturer un lot pour figer son résultat, confirmer ou contester une perte, corriger une saisie passée, transférer un lot, faire un inventaire physique. Ce sont des workflows P1, voir 5.3.

### 2.2 Fonctionnalités implémentées

#### Site public et accès

| Fonctionnalité | Détail |
| --- | --- |
| Site public | Accueil animé, Fonctionnalités, Tarifs, Démo, Aide, Contact. Les messages du formulaire de contact arrivent dans la console du super-administrateur. |
| Démonstration | Trois comptes en un clic (propriétaire, superviseur, super-admin), ferme fictive « Ferme Nord » avec son historique, réinitialisation de la démo depuis le menu utilisateur. |
| Inscription | Création du compte et de la ferme en trois étapes (Compte, Ferme, Confirmation), avec acceptation des conditions. |
| Connexion | Par email ou téléphone, option « Rester connecté sur cet appareil », blocage temporaire après 5 échecs, bouton œil pour afficher le mot de passe. |
| Invitation | Ouverture du lien, acceptation (création du compte ou rattachement à un compte existant) ou refus, messages pour un lien expiré ou déjà utilisé. |
| Contexte | Choix de la ferme quand on en a plusieurs, changement de ferme à tout moment, page « Accès suspendu ». |
| Confort | Français / anglais, thème clair / sombre, mise en page téléphone et ordinateur, pages d'erreur 404 et 500, écran « hors ligne ». |

#### Espace propriétaire

| Fonctionnalité | Détail |
| --- | --- |
| Organisation | Lignes par vocation ; enclos avec type, capacité, équipements et état (actif, vide sanitaire, hors service avec motif) ; occupation calculée et lots hébergés ; contrôle de cohérence de la ferme. |
| Référentiels | Catégories d'âge et de poids par vocation, versionnées ; races et souches ; unités ; causes de perte. |
| Paramètres | Identité de la ferme, devise unique, langue par défaut, seuil de confirmation des pertes, seuil d'alerte de mortalité journalière. |
| Équipe | Liste des membres et de leurs périmètres ; invitation par email ou téléphone avec lien à copier ; périmètre par ligne ou par enclos, daté ; réaffectation ; désactivation avec motif. |
| Catalogue | Articles uniques avec catégorie, unité et seuil d'alerte ; fournisseurs ; archivage sans perte d'historique. |
| Stocks | Valeur totale, articles sous le seuil, quantité, CMP, valeur et état de chaque article. |
| Réceptions | Réception d'intrants avec aperçu du CMP, don à coût 0, numéro de lot et péremption pour les produits vétérinaires ; réception de poussins achetés. |
| Lots | Liste avec recherche et filtres par vocation et par état ; signalement des lots dont le coût manque. |
| Fiche du lot | Onglets Synthèse (indicateurs et courbes), Journal, Santé, Pertes, Coûts (coûts, recettes, résultat provisoire) et Historique (filiation et événements) ; changer l'état, reclasser, compléter un coût d'achat manquant. |
| Ventes | Clients ; vente depuis le stock de sortie ou depuis un lot vivant, avec la quantité disponible affichée ; historique filtré par période ; onglet Règlements. |
| Tableau de bord | Six indicateurs expliqués (formule, source, période), courbes des œufs et de la mortalité, quatre filtres (ligne, enclos, lot, période) conservés dans l'adresse de la page, cadre « Pertes à confirmer ». |
| Alertes | Notifications classées par gravité, « Acquitter l'alerte », « Marquer comme lu ». |

#### Espace superviseur

| Fonctionnalité | Détail |
| --- | --- |
| Mes enclos du jour | Enclos du périmètre avec lot, âge, effectif et statut de saisie (Reçu, À saisir, En retard) ; poussins à installer ; échéances sanitaires ; rappel de préparation hors ligne. |
| Fiche d'un enclos | Occupation, lots hébergés, échéances, dernières saisies. |
| Journal de saisie | Six blocs indépendants : aliment (ration de la veille proposée), eau, œufs par classe, mortalité avec cause, pesée, observation ; date jusqu'à 7 jours en arrière ; indication « Déjà saisi pour cette date ». |
| Acte sanitaire | Rattaché à une échéance du plan ou hors plan ; produit, dose, date, observations. |
| Déclaration de perte | Sujets hors journal, œufs cassés, intrant avarié ou vol, avec quantité et cause. |
| Installation d'un lot | À partir d'une réception de poussins, dans un enclos compatible, effectif plafonné à la quantité reçue. |
| Mes lots et fiche du lot | Mêmes onglets que le propriétaire, sans aucun montant. |
| Hors ligne | Préparation de la journée, file de synchronisation (en attente, confirmées, conflits, rejetées) avec le détail des versions en conflit, envoi manuel. |
| Moi | Profil, préférences (langue, thème), accès à la file et à la préparation, déconnexion avec avertissement s'il reste des saisies en attente. |

#### Console super-administrateur

| Fonctionnalité | Détail |
| --- | --- |
| Plateforme | Compteurs (fermes actives, suspendues, en attente de propriétaire, nouvelles), créations des six derniers mois, état des services, fermes récentes, demandes de contact et de démo. |
| Fermes | Liste filtrée par statut, recherche, pagination. |
| Fiche ferme | Métadonnées seules, historique des statuts, suspension et réactivation avec motif. |
| Nouvelle ferme | Création avec invitation du propriétaire ; la ferme reste « en attente de propriétaire » si l'invitation échoue. |

#### Commun à tous les espaces

| Fonctionnalité | Détail |
| --- | --- |
| Profil | Nom, email (avec confirmation du changement), téléphone, langue, liste des fermes et rôles, droits effectifs dans la ferme active. |
| Indicateur réseau | Badge En ligne / Hors ligne / Synchronisation dans chaque en-tête, nombre de saisies en attente, mode « Simuler hors ligne » pour se former. |
| Ouverture hors ligne | Un service worker garde l'application en cache pour la rouvrir sans réseau (en production). |

---

## 3. Comment chaque P0 est réalisé

Pour chaque workflow : les écrans, la commande envoyée au serveur simulé, les contrôles appliqués, ce que l'utilisateur voit, et le test qui le couvre. Les noms de commande renvoient aux *handlers* de `farman/src/lib/mock/server.ts`.

### Super-administrateur

**SA-01 Supervision des fermes**
- **Écrans** : `/admin` (console : compteurs par statut, créations des 6 derniers mois, état des services, demandes de contact et de démo), `/admin/fermes` (liste filtrée par statut, recherche, pagination par 8), `/admin/fermes/[id]` (fiche).
- **Cheminement** : lecture seule de la table des fermes. La fiche ne montre que des métadonnées : nom, organisation, création, statut, propriétaire.
- **Contrôles** : `authorize()` refuse toute commande d'élevage au super-administrateur (R1), même s'il est connecté.
- **Test** : `scenarios.test.ts` · 1 Isolation (« refuses farming commands to the super-admin »).

**SA-02 Provisionnement d'une ferme**, par deux chemins :
1. **Par l'admin** : `/admin/fermes/nouvelle` → commande `farm.provision`.
   - Le serveur génère l'identifiant de la ferme et son code lisible, puis invite le propriétaire par email ou téléphone.
   - Si l'invitation n'est pas envoyée, la ferme reste « en attente de propriétaire » (`pending_owner`) et n'est pas utilisable.
   - Le propriétaire active son accès sur `/invitation/[jeton]` (`invitation.accept`) : la ferme devient active.
2. **Par inscription du propriétaire** : `/inscription` en trois étapes (Compte, Ferme, Confirmation) → `auth.register`.
   - Un `requestId` empêche de créer deux fois la même ferme (R2).
   - Le propriétaire est connecté sur sa nouvelle ferme.
- **Test** : `scenarios.test.ts` · 2 Onboarding.

### Propriétaire

**PR-01 Configuration initiale**
- **Écrans** :
  - `/proprietaire/organisation` : lignes et enclos, occupation calculée, contrôle de cohérence ;
  - `/proprietaire/referentiels` : catégories, races, unités, causes de perte ;
  - `/proprietaire/parametres` : identité, devise unique, langue, seuils.
- **Cheminement** : commandes `line.save`, `pen.save`, `category.save`, `breed.save`, `unit.save`, `cause.save` et `farm.settings`.
  - Une catégorie modifiée devient une nouvelle version, et l'ancienne est archivée : l'historique ne change pas.
  - Un enclos modifié par deux personnes en même temps est détecté par son numéro de version (conflit `version_conflict`).
- **Contrôles** : le contrôle de cohérence vient de `setupChecklist()` (`rules.ts`) : au moins une ligne, au moins un enclos, une catégorie par vocation utilisée. L'occupation vient de `penOccupancy()` et n'est jamais saisie.
- **Test** : `scenarios.test.ts` · 2 Onboarding ; `rules.test.ts` (conversions d'unités).

**PR-02 Équipe**
- **Écrans** : `/proprietaire/equipe` (membres, rôles, périmètres, invitations), `/proprietaire/equipe/inviter`.
- **Cheminement** :
  - `member.invite` : email ou téléphone, date de début, périmètre en lignes ou en enclos ;
  - `assignment.set` : réaffectation ;
  - `member.deactivate` : désactivation avec motif.
- **Contrôles** : `scopePenIds()` calcule le périmètre réel à une date donnée. Une affectation à une ligne couvre aussi les enclos créés ensuite (FM-018).
- **Test** : `scenarios.test.ts` · 2 Onboarding (le superviseur ne voit des enclos qu'une fois affecté).

**PR-04 Catalogue des intrants et fournisseurs**
- **Écran** : `/proprietaire/stocks/catalogue`.
- **Cheminement** : `item.save` (article unique, catégorie, unité, seuil d'alerte) et `supplier.save`. L'archivage retire l'article des formulaires sans effacer son historique.

**PR-05 Réceptions et coût moyen pondéré**
- **Écrans** :
  - `/proprietaire/stocks/reception`, onglet *Intrants* ou *Poussins achetés*, avec un aperçu du CMP avant validation ;
  - `/proprietaire/stocks` : soldes, valeur, état de chaque article.
- **Cheminement** : `receipt.create` → `applyMovement()` recalcule le CMP avec `nextCmp()` : CMP' = (Q × CMP + q × c) / (Q + q).
  - Une réception de poussins alimente ensuite SU-03.
  - Les consommations saisies au journal sortent du stock à ce CMP.
- **Contrôles** :
  - `validateReceiptCost()` exige un coût, ou un don explicite à coût 0 ;
  - le numéro de lot et la date de péremption sont demandés pour les produits vétérinaires ;
  - le CMP n'est jamais modifiable à la main.
- **Test** : `rules.test.ts` (exemple PR-05, coût manquant) ; `server.test.ts` (« values receipts at CMP ») ; `scenarios.test.ts` · 3 Stock et coût.

**PR-12 Vente**
- **Écrans** : `/proprietaire/ventes` (onglets Ventes, Clients, Règlements, filtrés par période), `/proprietaire/ventes/nouvelle`.
- **Cheminement** : `customer.save`, puis `sale.create` depuis le stock de sortie ou directement depuis un lot vivant (décision D-08). Une vente sur lot vivant réduit l'effectif du lot.
- **Contrôles** : prix obligatoire ; refus si la quantité dépasse le stock disponible (R5).
- **Test** : `server.test.ts` (« refuses a sale above stock ») ; `scenarios.test.ts` · 4 Cycle biologique (effectif réconcilié après les ventes).

**PR-18 Tableau de bord**
- **Écran** : `/proprietaire/tableau-de-bord` (`DashboardView.tsx`).
- **Cheminement** :
  - quatre filtres (ligne, enclos, lot, période) gardés dans l'adresse de la page grâce à `useUrlFilters()`, ce qui permet de partager une vue ;
  - indicateurs calculés par `src/lib/domain/metrics.ts` ;
  - chaque carte (`ExplainedMetric`) affiche sa formule et sa source ;
  - graphiques recharts ;
  - cadre « Pertes à confirmer ».
  - Quand un lot est choisi, le résultat ne compte que les ventes de ce lot.
- **Contrôles** : le résultat reste « provisoire » tant que le lot n'est pas clôturé ; une donnée manquante s'affiche N/A (R6).
- **Test** : `scenarios.test.ts` · 6 Données honnêtes ; revue visuelle (bloc E).

### Superviseur

L'espace superviseur est conçu pour le téléphone, avec une barre d'onglets en bas (Jour, Lots, Saisie, Alertes, Moi). À partir de 1024 px, il passe à une barre latérale et des grilles.

**SU-01 Vue du jour**
- **Écran** : `/superviseur`.
- **Cheminement** : la liste des enclos vient de `scopePenIds()`. Pour chaque enclos s'affichent :
  - le lot hébergé, l'âge en semaines et l'effectif ;
  - un statut de saisie : Reçu, À saisir ou En retard (à partir de la dernière saisie) ;
  - l'exclusion des enclos en vide sanitaire.
- En tête de page apparaissent les poussins reçus à installer, les échéances sanitaires et le rappel « journée non préparée ».

**SU-02 Journal de saisie**
- **Écran** : `/superviseur/journal` (`JournalView.tsx`), avec six blocs indépendants : aliment, eau, œufs par classe, mortalité avec cause, pesée, observation.
- **Cheminement** : chaque bloc envoie son propre `journal.record` par `submit()`. C'est un « fait de terrain » : il passe par la file locale et fonctionne hors ligne.
  - La ration de la veille est proposée.
  - L'aliment est valorisé au CMP du moment.
  - Les œufs collectés alimentent le stock de sortie.
- **Contrôles** :
  - date d'activité limitée à 7 jours en arrière (`withinWindow()`) ;
  - classes d'œufs équilibrées (`eggsBalanced()`) ;
  - une mortalité élevée demande une confirmation à l'écran.
  - Si le stock d'aliment est insuffisant, le fait est **quand même enregistré** et une anomalie est ouverte pour le propriétaire : un fait de terrain n'est jamais bloqué.
- **Test** : `server.test.ts` (« records a field fact even when stock is insufficient ») ; `scenarios.test.ts` · 4 et 5.

**SU-03 Installation d'un lot acheté**
- **Écran** : `/superviseur/lots/installer`.
- **Cheminement** : `batch.install` à partir d'une réception de poussins. L'effectif installé ne peut pas dépasser la quantité reçue. Le code du lot est généré par `batchCode()` (format PON-2026-014).
  - La commande est acceptée hors ligne à titre provisoire (`OFFLINE_PROVISIONAL`) ; la capacité est revérifiée au moment de valider.
- **Contrôles** : `canHost()` vérifie la capacité de l'enclos ; un dépassement demande une dérogation motivée (R5).
- **Test** : `rules.test.ts` (invariant de capacité) ; `server.test.ts` (« refuses an install above capacity without a waiver ») ; `scenarios.test.ts` · 4.

**SU-06 Fiche du lot et cycle de vie**
- **Écrans** : `/superviseur/lots/[id]` et `/proprietaire/lots/[id]`. Les deux utilisent le même composant `src/components/lots/LotDetail.tsx`, avec les onglets Synthèse, Journal, Santé, Pertes, Coûts et Historique.
- **Cheminement** :
  - `batch.changeState` : seules les transitions autorisées par `allowedTransitions()` selon la vocation sont possibles ;
  - `batch.reclassify` : changement de catégorie ;
  - `batch.completeCost` : le propriétaire complète un coût d'achat manquant.
- L'onglet Historique montre la filiation (origine et réception, éclosion, installation, transferts, situation du jour) et les événements du lot.
- **Contrôles** : coûts et résultat masqués au superviseur (R4). Un coût inconnu donne N/A et un badge « Coût à renseigner » (R6).
- **Test** : `rules.test.ts` (« lifecycle by vocation ») ; `scenarios.test.ts` · 3 (aucun montant côté superviseur).

**SU-08 Acte sanitaire**
- **Écran** : `/superviseur/sante/acte`.
- **Cheminement** : `health.act`, également un fait de terrain qui passe par la file. Il est rattaché à une échéance du plan, ou déclaré « hors plan ».
- **Contrôles** : l'acte est toujours enregistré. Une anomalie est ouverte si le stock du produit manque ou si le produit est périmé.
- **Test** : couvert par le chemin commun et les tests de la file ; pas de scénario dédié au produit périmé (voir 5.1).

**SU-09 Déclaration de perte**
- **Écran** : `/superviseur/pertes/nouvelle`. La perte est de l'un des quatre types : sujets hors journal, œufs cassés, intrant avarié, vol.
- **Cheminement** : `loss.declare`, un fait de terrain. La cause est obligatoire. La valeur de la perte est estimée côté serveur et n'est visible que du propriétaire.
- **Contrôles** : au-delà du seuil fixé dans les paramètres, la perte passe au statut « À confirmer » et le propriétaire reçoit une notification. Le bouton pour confirmer ou contester relève de PR-14, un P1.
- **Test** : `scenarios.test.ts` · 4 (« flags a big loss »).

### Transverses et système

**TR-01 Authentification et contexte**
- **Écrans** : `/connexion` (écran partagé, comptes de démonstration), `/ferme` (choix de la ferme), `/acces-suspendu`, `/compte/profil` (droits effectifs dans la ferme active).
- **Cheminement** : `src/lib/session.tsx`.
  - La session est gardée dans localStorage si « Rester connecté » est coché, sinon dans sessionStorage (par onglet).
  - Avec plusieurs fermes, l'utilisateur choisit la ferme active ; sinon elle est sélectionnée automatiquement.
  - Le propriétaire arrive sur son tableau de bord, le superviseur sur « Mes enclos du jour ».
  - `RouteGuard` renvoie vers `/acces-suspendu` si la ferme est suspendue.
- **Contrôles** : la connexion demande du réseau ; 5 échecs bloquent la connexion pendant 60 secondes ; les messages d'erreur ne révèlent rien de sensible.

**TR-03 Saisie hors ligne et synchronisation**
- **Écrans** : `/superviseur/preparation` (télécharger sa journée), `/superviseur/synchronisation` (file et statuts), badge réseau dans chaque en-tête, `/hors-ligne`.
- **Cheminement** :
  - `src/lib/sync/queue.ts` : une file par couple ferme et utilisateur, stockée dans IndexedDB ;
  - `engine.ts` : `submit()` enregistre puis envoie, `flush()` renvoie dans l'ordre de création. Une opération dépendante (`dependsOn`) attend sa dépendance, ou est rejetée si celle-ci a échoué ;
  - `network.ts` : détection du réseau, plus un mode « Simuler hors ligne » pour se former.
  - À la déconnexion, la file est verrouillée sur l'appareil.
  - En production, le service worker (`public/sw.js`) permet de rouvrir l'application sans réseau.
- **Contrôles** :
  - une opération coupée en plein envoi repart avec le même identifiant, et le serveur ne l'applique qu'une fois (R2) ;
  - un identifiant réutilisé avec un autre contenu est signalé comme conflit, avec l'heure d'enregistrement côté serveur.
- **Test** : `sync.test.ts` (6 tests) ; `scenarios.test.ts` · 5 Arbitrage hors ligne.

**SY-01 Réception et validation des opérations**
- **Cheminement** : la fonction `commit()` de `server.ts`, décrite en 1.3. Elle est simulée dans le navigateur pour le MVP. Pour brancher un vrai backend, il suffira de remplacer l'appel `send()` du moteur d'envoi, qui aujourd'hui appelle `commit()` directement (voir 5.5).
- **Test** : `server.test.ts` · « SY-01 commit pipeline » (6 tests).

---

## 4. Comment le travail a été vérifié

| Vérification | Résultat au 10/12 | Comment la relancer |
| --- | --- | --- |
| Types, lint, tests, build | Tous sans erreur ; 38 tests réussis | `cd farman && npm run typecheck && npm run lint && npm run test && npm run build` |
| CI GitHub | Mêmes commandes sur chaque PR | `.github/workflows/ci.yml` |
| Image Docker | Construite et lancée (≈ 340 Mo) | `cd farman && docker build -t farman:local . && docker run -p 3000:3000 farman:local` |
| Scénarios d'acceptation dans le navigateur | 19/19 contrôles réussis sur l'image de production | Script Puppeteer non versionné (voir 5.1) |
| Revue visuelle | 10 écrans × FR/EN × clair/sombre × ordinateur 1440 px / mobile 390 px | Manuelle, ou captures automatisées |

Les scénarios automatisés de `scenarios.test.ts` sont : 1 Isolation, 2 Onboarding, 3 Stock et coût, 4 Cycle biologique, 5 Arbitrage hors ligne, 6 Données honnêtes, 7 Suspension. Le scénario 8 (comptes de démonstration) n'est contrôlé que dans le navigateur.

Ce ne sont pas les scénarios de recette R-01 à R-08 de l'annexe B des workflows révisés. Ceux-là font intervenir des workflows P1 et P2 (transferts, clôture, réinjection, plan sanitaire, bilans) et ne peuvent pas encore être exécutés en entier.

---

## 5. Ce qui reste à faire

### 5.1 Corrections immédiates (dépôt et documentation)

| Tâche | Détail |
| --- | --- |
| Corriger le README sur `dev` | La version de `dev` mélange deux README, suite à la fusion `3bb1142`, et cite encore `farman-web` trois fois. La correction existe sur la branche `fix/vercel-workflow` (commit `b9fdb29`) mais n'a jamais été fusionnée. Il faut la reprendre dans une nouvelle branche partie de `dev`. |
| Vérifier le déploiement Vercel | Confirmer que `vercel-deploy.yml` réussit sur `dev` et `main`. S'il échoue à `vercel pull`, vérifier les secrets `VERCEL_TOKEN`, `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID` et le *Root Directory* `farman`. Si l'application Vercel GitHub est approuvée sur l'organisation, garder un seul des deux mécanismes de déploiement. |
| Mettre à jour les actions du workflow Vercel | Passer `actions/checkout` et `actions/setup-node` de v4 à v5, comme dans les autres workflows, pour supprimer l'avertissement Node.js 20. |
| Nettoyer les branches | Supprimer les branches déjà fusionnées : `feature/mvp-p0`, `fix/vercel-config`, et `fix/vercel-workflow` une fois le README repris. |
| Corriger le guide d'utilisation, § 4.5 | Le guide dit qu'en cas de conflit on « choisit » entre les deux versions. L'application affiche les deux versions mais ne propose pas encore de choix : c'est TR-04, un P1. La source HTML du guide n'est pas dans le dépôt : il faut l'y ajouter (par exemple dans `docs/guide/`) pour pouvoir le corriger et le régénérer. |
| Versionner les scénarios navigateur | Les 19 contrôles Puppeteer du bloc E ont été lancés depuis un dossier temporaire. Les ajouter au dépôt, par exemple avec Playwright, et les brancher sur la CI. |
| Compléter les tests P0 | Ajouter des scénarios dédiés pour l'acte sanitaire avec un produit périmé (SU-08) et pour l'invitation acceptée de bout en bout (SA-02, PR-02). |

### 5.2 Décisions à prendre en équipe

1. **Inscription d'un propriétaire (SA-02).** Le workflow parle de « soumettre une demande d'inscription », ce qui peut se lire comme une demande validée par le super-administrateur. La maquette Stitch `auth_02` et le cahier des charges (§ 4.2.2) décrivent une création immédiate, et c'est ce qui est réalisé. Si l'équipe préfère une validation, l'inscription devra créer une ferme « en attente », activée depuis la console.
2. **Plusieurs fermes pour un même propriétaire.** Le cahier des charges dit que le propriétaire « administre une ou plusieurs fermes ». Le sélecteur de ferme existe déjà, mais un propriétaire connecté ne peut pas créer une seconde ferme lui-même : aujourd'hui, il faut passer par le super-administrateur.

### 5.3 Workflows P1

Certains P1 sont déjà amorcés par le travail P0. Le tableau indique ce qui existe et ce qui manque.

| Workflow | État | Ce qui existe / ce qui manque |
| --- | --- | --- |
| SA-03 Suspension et réactivation | **Réalisé** | Suspension avec motif, réactivation, blocage des membres (`farm.setStatus`, testé par le scénario 7). À vérifier formellement contre le workflow. |
| PR-14 Confirmation des pertes | Amorcé | Statut « À confirmer », notification et cadre du tableau de bord existent. Il manque les actions Confirmer et Contester. |
| TR-04 Résolution des conflits | Amorcé | Les conflits sont détectés, une anomalie est ouverte, et les deux versions sont affichées. Il manque le choix de résolution et l'écran d'anomalies du propriétaire (Stitch `own_30`). |
| TR-06 Traitement des alertes | Amorcé | Alertes et notifications, « Acquitter l'alerte », « Marquer comme lu ». Il manque l'écran dédié (Stitch `own_25`, `sup_18`) et le suivi complet. |
| TR-07 Historique et audit | Amorcé | Journal d'audit côté serveur et historique par lot. Il manque l'écran d'historique et d'audit (Stitch `own_29`, `sup_19`). |
| SY-02 Évaluation périodique des alertes | Amorcé | Les alertes sont réévaluées à chaque opération et à l'ouverture de l'application, pas encore à intervalle régulier. |
| TR-05 Correction d'une saisie passée | À faire | Aujourd'hui, une nouvelle saisie s'ajoute à la précédente. Il faut une correction tracée (R3), avec Stitch `sup_20`. |
| TR-02 Session et récupération d'accès | À faire | « Mot de passe oublié » renvoie vers le futur service d'identité (Stitch `auth_03`). |
| PR-03 Évolution de l'organisation | Amorcé | La modification des lignes et des enclos de PR-01 en couvre une partie (changement d'état d'un enclos avec motif obligatoire). À comparer au workflow. |
| PR-06 Péremptions et retours fournisseur | À faire | Stitch `own_12`. |
| PR-07 Planification d'arrivée de lot | À faire | Stitch `own_16`. |
| PR-08 Validation d'un transfert inter-périmètre | À faire | Stitch `own_17`. |
| PR-09 Clôture de lot et fin de vide sanitaire | À faire | Stitch `own_18`. Indispensable pour qu'un résultat devienne définitif. |
| PR-10 Inventaire physique et ajustement | À faire | Stitch `own_13`, `sup_16`. |
| PR-11 Gestion du stock de sortie | À faire | Le stock de sortie existe et est alimenté ; il manque sa gestion (Stitch `own_19`). |
| PR-13 Règlements, soldes et corrections de vente | À faire | L'onglet Règlements existe ; les soldes et corrections manquent. |
| PR-15 Plan sanitaire | À faire | Les échéances existent dans les données ; il manque l'écran de gestion du plan (Stitch `own_23`, `sup_10`). |
| PR-16 Suivi des incidents | À faire | Stitch `own_24`. |
| PR-17 Charges de gestion et ventilation | À faire | Stitch `own_26`. |
| PR-19 Analyse économique, bilans et exports | À faire | Stitch `own_27`, `own_28`. |
| PR-20 Reprise de l'existant | À faire | Stitch `own_08`. |
| SU-04 Installation d'un lot réinjecté | À faire | Stitch `sup_05`. |
| SU-05 Transfert ou scission d'un lot | À faire | Stitch `sup_06`. |
| SU-07 Production de poussins et sorties de sujets | À faire | Stitch `sup_08`. |
| SU-10 Déclaration d'un incident | À faire | Stitch `sup_12`. |
| SU-11 Fin de lot et début de vide sanitaire | À faire | Stitch `sup_13`. |
| SU-12 Indicateurs de mes enclos | À faire | Stitch `sup_14`. |
| SY-03 Intégration avec le noyau Yowyob | À faire | Voir 5.5. |

### 5.4 Workflows P2

SA-04 Santé technique de la plateforme (l'état des services est simulé dans la console), SU-13 Incubation (conditionnel, Stitch `sup_15`), SY-04 Contrôle des invariants et sauvegardes.

### 5.5 Branchement sur le backend

Le MVP est un frontend avec un serveur simulé. Pour passer au vrai backend et au noyau Yowyob (SY-03) :

1. **Remplacer l'envoi.** Dans `src/lib/sync/engine.ts`, `send()` appelle aujourd'hui `commit()` en local. Il faudra appeler l'API, en gardant la même enveloppe `{ operationId, command }` et les mêmes statuts (`confirmed`, `conflict`, `rejected`). La file, l'ordre causal et l'idempotence restent inchangés.
2. **Remplacer les lectures.** Les écrans lisent la base locale par `useDb` et `useFarmData`. Ces sélecteurs devront être alimentés par l'API, en gardant un cache local pour le hors ligne, déjà préparé par `/superviseur/preparation`.
3. **Déplacer les contrôles.** R1, R2, R4 et R5 devront être appliqués par le serveur réel. Le masquage R4 côté client deviendra une seconde barrière, plus la seule.
4. **Brancher l'identité.** La connexion, l'invitation et la récupération d'accès (TR-02) passeront par le service d'identité du noyau. Les variables `KERNEL_*` sont déjà prévues par le template (`farman/.env.example`, `FEATURES.md`).

---

## Annexe A : historique du travail

### A.1 Chronologie

| Date | Étape | Contenu |
| --- | --- | --- |
| 08–09/12 | Initialisation | Dépôt, premier projet Next.js, test du déploiement automatique, règles de contribution (`CONTRIBUTING.md`). |
| 09/12 | Audit et plan | Comparaison des deux maquettes (`farman-web` et `farman`), couverture des 17 P0, plan de 25 tâches en 5 blocs (document *Audit et plan MVP P0*, retiré du dépôt depuis). |
| 10/12 | Bloc A, fusion technique | Base du MVP dans `farman/` avec le template Yowyob. Le bloc a apporté : le domaine, le serveur simulé, la synchronisation, les dictionnaires FR/EN, l'identité visuelle de farman-web (logos, motifs, icônes), le service worker, Dockerfile et docker-compose, la CI (`ci.yml`), la publication Docker et le déploiement Yowyob. |
| 10/12 | Bloc B, navigation et ergonomie | Barre latérale marine groupée (organisation Bolt), sélecteur de ferme, fil d'Ariane, espace superviseur adapté à l'ordinateur (barre latérale et grilles à partir de 1024 px, barre d'onglets en bas sur téléphone). |
| 10/12 | Bloc C, corrections | Coût de lot inconnu affiché en N/A et exclu du résultat (R6), graduations des graphiques lisibles, champs de pesée côte à côte sur mobile. |
| 10/12 | Bloc D, compléments P0 | Filtre par lot du tableau de bord (PR-18), filiation du lot (SU-06), détail des conflits dans la file de synchronisation, nouveaux tests (synchronisation, dictionnaires, scénarios), correctif d'une fuite de montants imbriqués vers le superviseur (R4). |
| 10/12 | Bloc E, vérification et livraison | Vérifications locales et CI, build et lancement Docker, scénarios d'acceptation dans le navigateur, revue visuelle, correctif de l'en-tête mobile, guide d'utilisation, suppression de `farman-web/`, PR n° 5 vers `dev`. |
| 10/12 | Ajustements | Retrait de la légende « Principe d'interface FarMan » et du bandeau « Démonstration · données simulées », bouton œil sur les champs de mot de passe (inscription, invitation). |
| 10–11/12 | Déploiement (Njome-David) | Workflow `vercel-deploy.yml` : `dev` en aperçu, `main` en production ; correction des chemins après la suppression de `farman-web/` ; nouvelles photos des pages publiques. |
| 11/12 | Mise en production | Fusion de `dev` dans `main` (PR n° 6). |

### A.2 Décisions prises en cours de route

Ces décisions modifient le plan d'origine de l'audit :

| Sujet | Plan d'origine | Décision retenue |
| --- | --- | --- |
| Dossier du MVP | Construire dans `farman-web/` | Construire dans `farman/`, base fonctionnelle la plus complète ; `farman-web/` est supprimé. Le *Root Directory* Vercel est `farman`. |
| Site public | Accueil de farman-web | Accueil et pages publiques de `farman` ; page de connexion en écran partagé reprise de farman-web. |
| Icônes | Passer à Material Symbols | Garder lucide-react. |
| Animations | Animations riches partout | Animations riches sur le site public seulement ; ailleurs, transitions sobres de 200 ms au plus. |
| Navigation | — | Aucun lien vers une page qui n'existe pas. |
| Template Yowyob | — | Appliqué sans le dénaturer ; les parties API et noyau sont ignorées tant qu'il n'y a pas de backend. |
| Règles de branche | PR obligatoire vers `dev` | Assouplies par l'équipe : on peut pousser directement sur `dev`, la PR devient facultative (voir `CONTRIBUTING.md`). |

---

## Annexe B : repères pratiques

- **Lancer en local** : `cd farman && npm install && npm run dev`, puis ouvrir http://localhost:3000.
- **Comptes de démonstration** (mot de passe `farman2026`) : `proprietaire@farman.cm`, `superviseur@farman.cm`, `admin@farman.cm`. Ils sont aussi accessibles en un clic depuis la page de connexion.
- **Données de démonstration** : `src/lib/mock/seed.ts`. Elles sont propres à chaque navigateur ; effacer les données du site les réinitialise.
- **Documents de référence à la racine** : *Cahier des charges – FarMan révisé*, *Workflows révisés – FarMan*, *Guide d'utilisation – FarMan*. Les maquettes Stitch et le prototype Bolt sont dans `design/`.
- **Contribuer** : voir `CONTRIBUTING.md`.
