# FarMan v2 : plan de réalisation

> Ce plan traduit en étapes de travail le document de cadrage **« FarMan - Nouvelle direction du projet.pdf »** (racine du dépôt, source dans [docs/sources/nouvelle-direction/](docs/sources/nouvelle-direction/)). Il part de l'état du MVP P0 décrit dans [ETAT-DU-PROJET.md](ETAT-DU-PROJET.md).
>
> Établi le 18/12/2026. À tenir à jour : cocher les étapes terminées et noter dans la section « Décisions » toute décision nouvelle.

---

## En bref

La v2 se construit en **8 phases**, de la phase 0 à la phase 7, toutes sur le **serveur simulé**. Ce serveur est réorganisé pour suivre la structure, les formats et la logique du Kernel Yowyob. Le branchement réel au Kernel n'est pas au programme.

| Phase | Objet | Taille | Dépend de |
|---|---|---|---|
| 0 | Fondations : décisions, spécification Kernel figée, référentiels | S | — |
| 1 | Vocabulaire « organisation », niveau agence, serveur aligné sur le Kernel, **sans changement de comportement** | L | 0 |
| 2 | Demande et validation des organisations, console du super-admin | M | 1 |
| 3 | Agences, responsables d'agence, personnel et demandes de personnel | M | 2 |
| 4 | Profils d'élevage (volaille, porc) et parcours complet du lot | L | 3 |
| 5 | Stocks par agence, dépôt et transferts inter-agences | M | 3 |
| 6 | Wallet (registre interne) et coûts d'exploitation annuels, R4 révisée | M | 3, 5 |
| 7 | Localisation sur l'accueil et marketplace publique | M | 3 |

```
0 ─▶ 1 ─▶ 2 ─▶ 3 ─┬─▶ 4 ─────────┐
                  ├─▶ 5 ─▶ 6 ────┼─▶ fin de la v2
                  └─▶ 7 ─────────┘
```

Après la phase 3, **trois chantiers peuvent avancer en parallèle** : élevage (4), stocks puis finances (5 → 6), site public et marketplace (7). Les phases 1 à 3 touchent le cœur du modèle et se font l'une après l'autre.

---

## Règles de travail, valables pour toutes les phases

1. **D'abord restructurer, ensuite ajouter.** Une étape qui change la structure (renommage, nouveau niveau) ne change pas le comportement. Les tests existants le prouvent avant qu'on ajoute quoi que ce soit.
2. **Toujours vert.** Une phase n'est terminée que si `npm run typecheck`, `npm run lint`, `npm test` et `npm run build` passent dans `farman/`, et si les parcours P0 fonctionnent encore.
3. **Le serveur simulé imite le Kernel.**
   - Mêmes chemins, mêmes noms de champs, mêmes statuts, mêmes actions motivées `{ reason }`.
   - Le schéma Kernel de référence se lit dans [docs/kernel/openapi-2026-12-18.json](docs/kernel/openapi-2026-12-18.json).
   - Ce que le Kernel ne couvre pas (l'élevage) suit les mêmes conventions, sous `/farman-api`.
4. **Les règles R1 à R6 restent la base** : isolation, idempotence, faits préservés, montants, contrôle au moment de valider, N/A. Seule R4 change, en phase 6.
5. **FR et EN en même temps.** Tout nouveau texte va dans les deux dictionnaires ; le test de parité doit rester vert.
6. **Pas de lien vers une page qui n'existe pas.** Un bouton n'apparaît qu'une fois sa page construite.
7. **Animations riches seulement sur le site public.** Icônes lucide, modèle Yowyob respecté.
8. **Branches.** Une branche par phase, créée depuis `dev` (par exemple `feature/v2-phase1-organisation`), fusionnée dans `dev` à la fin de la phase.

---

## Décisions actées

### Décisions du 18/12/2026, avec le porteur du projet

| N° | Sujet | Décision |
|---|---|---|
| D1 | Wallet | Registre interne : solde, crédits, débits, historique. Pas d'argent réel. |
| D2 | Marketplace | Publique, sans compte, depuis la page d'accueil. Consultation et contact seulement : ni commande ni paiement. |
| D3 | Localisation | Bouton sur l'accueil, accord du navigateur demandé au clic. Une fois la localisation activée, l'accueil affiche « Vous êtes actuellement à … ». Sinon, choix manuel de la région puis de la ville. |
| D4 | Second élevage | Porc naisseur-engraisseur, en plus de la volaille (chair et ponte). |
| D5 | Saisies d'agence | Faites par le responsable d'agence seul. Le personnel est une ressource sans compte. |
| D6 | Kernel | Pas de connexion. Serveur simulé aligné sur le Kernel. |
| D7 | R4 | Le responsable voit les coûts d'exploitation de **son** agence. Il ne voit ni les autres agences, ni l'organisation, ni les prix de vente, les marges, les résultats ou le wallet. |

### Points tranchés (partie 12 du cadrage, propositions acceptées)

| N° | Sujet | Décision |
|---|---|---|
| D8 | Supprimer une organisation | Fermeture définitive avec motif, données archivées, pas d'effacement. Effacement des données personnelles sur demande, par une procédure séparée. |
| D9 | Réception d'un lot | Au niveau de l'organisation avec un plan de répartition, ou directement dans une agence pour un achat local. |
| D10 | Stock central | Un **dépôt** : une agence sans élevage qui stocke et transfère. |
| D11 | Responsables | Un responsable principal par agence. Une même personne peut diriger plusieurs agences. |
| D12 | Configuration | Le responsable gère les espaces de son agence. Les profils d'élevage restent à l'organisation (business owner). |
| D13 | Prix sur la marketplace | Au choix du business owner, agence par agence : affiché ou « sur demande ». |
| D14 | Référentiels | Types d'activité : volaille de chair, pondeuse, porcin, bovin, pisciculture, mixte, liste modifiable. Localités : régions et villes du Cameroun. |
| D15 | Backend élevage | Choix reporté au branchement. En attendant, l'élevage est simulé à part, avec les conventions du Kernel. |
| D16 | Wallet réel | Hors v2. |
| D17 | Conformité, KYC | Hors v2. La fiche d'organisation affiche « à venir ». |
| D18 | Valeurs zootechniques | À faire valider par un zootechnicien ou un vétérinaire avant de les livrer dans les profils. |
| D19 | Indicateur de position | La ville partout ; le quartier à Yaoundé et à Douala. |
| D20 | Rayon de la marketplace | 50 km, élargi automatiquement si aucune agence n'est trouvée. |

---

## Phase 0 : fondations

**But** : figer ce sur quoi tout le reste s'appuie.

- [x] **0.1 Spécification Kernel de référence.** La spécification du 18/12/2026 est copiée dans [docs/kernel/](docs/kernel/). Écrire un script `farman/scripts/kernel-types.mjs` qui :
  - extrait de la spécification les seuls groupes utilisés (auth, organizations, agencies, stock, payments, product-core, resources) ;
  - génère leurs types TypeScript dans `src/lib/kernel/types.gen.ts`, par exemple avec `openapi-typescript` en dépendance de développement.
- [x] **0.2 Table de correspondance.** Écrire `src/lib/kernel/routes.ts` : pour chaque commande FarMan, l'opération Kernel équivalente (méthode, chemin, schéma du corps), ou `/farman-api/...` pour ce qui relève de l'élevage. C'est le contrat que la phase 1 implémente.
- [x] **0.3 Référentiel des localités.** Écrire `src/lib/geo/localities.ts` : les 10 régions du Cameroun, leurs villes principales et les quartiers de Yaoundé et de Douala, chacun avec ses coordonnées. Y joindre une fonction `nearestLocality(lat, lng)` qui calcule la distance à vol d'oiseau (haversine).
- [x] **0.4 Référentiel des types d'activité** (D14), en données modifiables.
- [ ] **0.5 Validation zootechnique** (D18). Envoyer à un zootechnicien les durées, âges et protocoles de la partie 5 du cadrage. Cette étape ne bloque que la fin de la phase 4.
  - [x] Questionnaire prêt : [docs/validation-zootechnique.md](docs/validation-zootechnique.md).
  - [ ] Questionnaire envoyé, puis retourné rempli.

**Terminé quand** : les types générés compilent, la table de correspondance couvre toutes les commandes existantes, et `nearestLocality` est testée sur 5 points connus.

**Bilan au 19/12/2026** : 0.1 à 0.4 faits. Voir `src/lib/kernel/` (types et correspondance), `src/lib/geo/` (localités) et `src/lib/domain/activityTypes.ts`. Tests ajoutés : `tests/kernel-routes.test.ts` et `tests/geo.test.ts`. Sur les 32 commandes, 7 sont couvertes directement par le Kernel, 13 partiellement (ce qui manque est noté), 12 relèvent de `/farman-api`. Il ne reste que le retour du zootechnicien (0.5).

---

## Phase 1 : organisation, agence et serveur aligné, sans changement de comportement

**But** : passer au nouveau modèle sans rien casser. À la fin de la phase, l'application fait **exactement** ce que fait le MVP, mais avec le vocabulaire et la structure de la v2.

Point d'attention : le code contient environ 800 occurrences de `farm` / `Farm`. Le renommage se fait par étapes, en vérifiant les tests après chacune.

- [x] **1.1 Types du domaine** ([farman/src/lib/domain/types.ts](farman/src/lib/domain/types.ts)) :
  - `Farm` devient `Organization` et `farmId` devient `organizationId` ;
  - ajout d'`Agency` (code, nom, ville, latitude, longitude, `isPublic`, `agencyType` : `site` ou `depot`, `isHeadquarter`, statut) ;
  - les lignes et les enclos deviennent des `PhysicalSpace` en arbre (`parentSpaceId`, `spaceType`, `capacity`), comme les espaces physiques du Kernel ;
  - les rôles : `owner` devient `business_owner`, `supervisor` devient `agency_manager`.
- [x] **1.2 Données de démo** ([seed.ts](farman/src/lib/mock/seed.ts)) : chaque organisation reçoit une agence « Siège » (`isHeadquarter`), qui porte les espaces, les lots et les stocks existants. Passer `DB_VERSION` de 3 à 4 dans [db.ts](farman/src/lib/mock/db.ts) : les données locales du MVP sont régénérées.
- [x] **1.3 Serveur simulé par service Kernel.** Découper [server.ts](farman/src/lib/mock/server.ts) (887 lignes) en :
  - `src/lib/mock/kernel/` : auth, organizations, agencies, physical-spaces, stock, product-core ;
  - `src/lib/mock/farman/` : journal, santé, lots, pertes.

  Le point d'entrée `commit()` reste unique, avec la même chaîne : dédoublonnage (R2), autorisation (R1), revérification (R5), alertes. Chaque commande est envoyée sous la forme d'une requête Kernel (`méthode`, `chemin`, corps conforme au schéma) avec le contexte `X-Organization-Id` / `X-Agency-Id`. L'`operationId` est transmis comme `Idempotency-Key`, l'en-tête que le Kernel utilise déjà sur ses transferts de stock.
- [x] **1.4 File hors ligne** ([queue.ts](farman/src/lib/sync/queue.ts)) : la partition `farmId:userId` devient `organizationId:agencyId:userId`. Prévoir la reprise : au premier lancement de la v2, une file non vide de l'ancien format est d'abord envoyée, et effacée seulement si l'envoi réussit.
- [x] **1.5 Session** ([session.tsx](farman/src/lib/session.tsx)) : le contexte devient `{ organizationId, agencyId }`. La sélection se fait en deux temps : organisation, puis agence, comme `/api/auth/select-context`.
- [x] **1.6 Écrans et adresses** :
  - `/superviseur/*` devient `/agence/*` ;
  - `/admin/fermes/*` devient `/admin/organisations/*` ;
  - `(auth)/ferme` devient `(auth)/organisation` ;
  - `/proprietaire/*` est conservé.

  Ajouter des redirections dans `next.config.ts` depuis les anciennes adresses.
- [x] **1.7 Textes** : « ferme » devient « organisation », « superviseur » devient « responsable d'agence », « enclos » devient « espace » là où le terme est générique, dans les dictionnaires FR et EN.
- [x] **1.8 Tests** : adapter les tests existants au nouveau vocabulaire, **sans en changer les attentes**. Ajouter un test qui échoue si le mot « ferme » réapparaît dans les dictionnaires (hors exceptions listées).

**Terminé quand** : tous les tests existants passent avec les mêmes attentes, les 7 parcours de bout en bout de l'état du projet fonctionnent à l'identique, et chaque commande a son équivalent Kernel dans `routes.ts`.

**Bilan au 19/12/2026** : phase faite, avec les écarts ci-dessous. 104 tests passent (86 existants, mêmes attentes ; 18 ajoutés dans `tests/agency.test.ts` et `tests/i18n.test.ts`). Lint et build passent, et un parcours navigateur (business owner, responsable d'agence, redirections) a été vérifié.

- Renommage : `farm` devient `organization` dans tout le code, les rôles deviennent `business_owner` et `agency_manager`. Chaque organisation a son agence « Siège », créée aussi à l'inscription et au provisionnement. L'agence est portée par les lignes, enclos, lots, stocks, mouvements, réceptions et ventes.
- Serveur : `server.ts` n'est plus qu'un point d'entrée. Le code est réparti dans `src/lib/mock/kernel/` (10 modules) et `src/lib/mock/farman/` (7 modules), avec un socle commun dans `core.ts`. `commit()` résout l'agence (`X-Agency-Id`) après l'autorisation : sans agence, c'est le siège ; une agence étrangère ou inactive est refusée (`forbidden`).
- Adresses : en plus du plan, `/proprietaire/organisation` devient `/proprietaire/espaces` (page « Espaces »), pour ne pas confondre cette page avec l'entité Organisation. Le champ libre `organisation` d'une organisation s'affiche « Raison sociale ».
- Textes : « propriétaire », quand il désigne le rôle, devient « business owner ». Les noms des données de démo (« Ferme Nord ») sont gardés.

Écarts, reportés à la phase indiquée :

- **1.1** Les lignes et enclos ne sont pas encore des `PhysicalSpace` en arbre : ils reçoivent seulement `agencyId`. L'arbre arrive avec l'éditeur d'espaces (3.4), qui réécrit ces écrans.
- **1.3** Les commandes ne sont pas encore traduites en requêtes Kernel (méthode, chemin, corps). Le contexte (`Ctx`) et l'enveloppe (`operationId` comme `Idempotency-Key`) en ont déjà le sens. Plusieurs commandes partagent un même chemin Kernel : traduire les corps oblige à revoir ces commandes. Cela se fera service par service dans les phases 2, 3, 5, 6 et 7.
- **1.4** Pas de reprise des anciennes files : elles visaient des données simulées qui sont régénérées. Les nouvelles files vivent sous `farman:queue:v2:`.
- **1.5** La sélection d'agence n'a pas d'écran : il n'y a qu'une agence par organisation, et le serveur prend le siège par défaut. L'écran en deux temps arrive avec la gestion des agences (3.1).
- **1.7** « enclos » ne devient pas « espace » : ce vocabulaire viendra des profils d'élevage (phase 4).

---

## Phase 2 : demande et validation des organisations

**But** : le super-admin ne crée plus d'organisation. Il valide les demandes et gère le cycle de vie.

- [x] **2.1 Inscription.** `auth.register` crée une organisation au statut `pending`, avec les champs de `CreateOrganizationRequest` (`code`, `longName`, `shortName`, `service`, `businessActorId`) et le type d'activité. Le business owner voit un écran « demande en attente », sur le modèle de `/acces-suspendu`.
- [x] **2.2 Cycle de vie.** Commandes `organization.approve`, `organization.reject`, `organization.suspend`, `organization.reopen` et `organization.close`, sur les chemins Kernel `/api/organizations/{id}/approve` et suivants, avec un corps `{ reason }`. Le motif est obligatoire pour toutes sauf `approve`.
  - Transitions permises : `pending` vers `active` ou `rejected` ; `active` vers `suspended` ; `suspended` vers `active` ou `closed` ; `rejected` vers `pending` (nouvelle soumission) ou `closed`.
  - Toute autre transition est refusée au moment de valider (R5).
- [x] **2.3 Nouvelle soumission.** Après un refus, le business owner corrige sa demande et la soumet à nouveau. L'historique garde chaque décision et son motif.
- [x] **2.4 Console du super-admin** (`/admin/organisations`) :
  - boutons d'action sur chaque ligne : Valider, Refuser, Suspendre, Réactiver, Supprimer (fermeture, D8), Voir ;
  - une action impossible dans l'état courant reste visible, désactivée, avec sa raison ;
  - filtres par statut (en attente en premier), recherche, tri, pagination ;
  - « Supprimer » demande une confirmation renforcée : saisie du nom de l'organisation et motif.
- [x] **2.5 Retrait de la création par le super-admin** : supprimer la page `/admin/fermes/nouvelle` et la commande `farm.provision`.
- [x] **2.6 Fiche d'organisation** : métadonnées, agences, historique des décisions, mention « conformité : à venir » (D17). Jamais de données d'élevage.
- [x] **2.7 Notifications** : le business owner est prévenu de chaque décision, motif compris.

**Tests** : la matrice complète des transitions (permises et refusées) ; le motif obligatoire ; une décision envoyée deux fois n'est appliquée qu'une fois ; les membres d'une organisation suspendue ou fermée perdent l'accès ; le super-admin ne reçoit aucune donnée d'élevage.

**Terminé quand** : une organisation va de la demande à la validation, puis à la suspension, à la réactivation et à la fermeture, entièrement depuis la console, et le super-admin n'a plus aucun moyen de créer une organisation.

**Bilan au 19/12/2026** : phase faite. 150 tests passent, dont 42 nouveaux dans `tests/organization-lifecycle.test.ts` : la matrice complète (5 décisions × 5 statuts), la nouvelle soumission, le motif, la décision rejouée, la perte d'accès, les notifications et l'absence de données d'élevage. Lint et build passent. Le parcours a été vérifié dans un navigateur : inscription, demande refusée puis soumise à nouveau, validation, suspension, réactivation, suppression bloquée sans le nom, arrivée du business owner validé.

- Statuts : ceux du `governanceStatus` du Kernel (`pending`, `active`, `rejected`, `suspended`, `closed`). Les transitions sont dans une seule table, [organizationLifecycle.ts](farman/src/lib/domain/organizationLifecycle.ts), lue par le serveur (refus `transition_invalid`) et par la console (bouton désactivé, avec sa raison).
- Organisation : `longName` (raison sociale, qui remplace le champ libre `organisation`), `service`, `businessActorId`, `activityTypeCode` et `cityId` (référentiel des localités). L'inscription demande le type d'activité, puis la région et la ville.
- Accès : un membre d'une organisation non active est refusé (`organization_pending`, `_rejected`, `_suspended`, `_closed`), sauf pour ses commandes personnelles (profil, notifications) et, après un refus, pour la nouvelle soumission. Les écrans suivent : `/demande` pour une demande en attente ou refusée, `/acces-suspendu` pour une organisation suspendue ou fermée.
- Données de démo : une demande en attente (FM-004, `ouest@farman.cm`), une demande refusée (FM-006, `sanaga@farman.cm`) et une organisation fermée (FM-007). `SCHEMA_VERSION` passe à 5 : les données locales sont régénérées.
- Choix faits en route : la fermeture expire les invitations en attente ; la plateforme est notifiée à chaque demande et à chaque nouvelle soumission ; `/admin/organisations/nouvelle` redirige vers la liste.
- Nouvelle soumission : partielle côté Kernel (`PATCH /api/organizations/{id}` existe, mais pas de transition explicite `REJECTED` vers `PENDING`). C'est noté dans `routes.ts`.

---

## Phase 3 : agences, responsables et personnel

**But** : une organisation gère plusieurs sites, chacun avec son responsable et son personnel.

- [x] **3.1 Gestion des agences** (business owner, nouvelle page `/proprietaire/agences`) : créer, modifier, suspendre, réactiver, fermer. Une agence a un code, un nom, une ville, une position sur une carte ou saisie à la main, un téléphone, un WhatsApp, un type (`site` ou `depot`) et une visibilité publique. Ajouter ici la sélection en deux temps (organisation, puis agence), reportée de 1.5.
- [x] **3.2 Responsable d'agence** : le business owner nomme un responsable par agence (D11), sur le modèle des `operational-responsibilities` du Kernel. L'invitation existante est réutilisée, avec l'agence au lieu de la liste d'enclos.
- [x] **3.3 Périmètre (R1)** : le périmètre du responsable devient « toutes les agences qu'il dirige ». `scopePenIds` est remplacé par `scopeAgencyIds` ; `useFarmData` devient `useScopedData` ([scope.ts](farman/src/lib/services/scope.ts)).
- [x] **3.4 Espaces d'agence** : le responsable gère l'arbre des espaces de son agence (D12). Les écrans actuels Lignes et Enclos deviennent un éditeur d'arbre, et les lignes et enclos deviennent des `PhysicalSpace` (reporté de 1.1).
- [x] **3.5 Personnel** : une `StaffMember` comprend le nom, la fonction, le coût mensuel, l'agence d'affectation, la date de début et la date de fin. Elle n'a pas de compte (D5). Le business owner tient la liste et fait les affectations.
- [x] **3.6 Demandes de personnel** : le responsable demande du personnel (nombre, fonction, période, motif). Le business owner accepte, en choisissant les personnes affectées, ou refuse, avec un motif obligatoire. La forme suit celle du Kernel : une demande, puis une décision.
- [x] **3.7 Tableau de bord du business owner** : une vue consolidée et un filtre par agence.

**Tests** :
- un responsable de l'agence A ne lit ni n'écrit rien dans l'agence B, même par une commande forgée ;
- un responsable de deux agences voit les deux ;
- une affectation de personnel envoyée deux fois n'est appliquée qu'une fois ;
- une demande de personnel refusée sans motif est rejetée.

**Terminé quand** : un business owner crée deux agences, nomme leurs responsables, reçoit une demande de personnel et la traite, et chaque responsable ne voit que son agence.

**Bilan au 19/12/2026** : phase faite. 182 tests passent, dont 22 nouveaux dans `tests/agencies-staff.test.ts` : les quatre tests demandés, les règles des agences, de l'arbre des espaces et du personnel, et le critère de fin rejoué sur le serveur simulé. Les tests existants gardent leurs attentes, sauf trois adaptés au nouveau modèle (détaillés plus bas). Lint et build passent. Le parcours a été vérifié dans un navigateur : choix de l'organisation puis de l'agence ; filtre par agence du tableau de bord ; création d'une agence et nomination de son responsable ; responsable de deux agences, avec arbre des espaces et demande de personnel ; refus sans motif bloqué ; acceptation avec choix des personnes ; responsable d'une seule agence, qui ne voit rien de l'autre.

- Agences : statut `active`, `suspended` ou `closed` (le `governanceStatus` du Kernel), ville du référentiel des localités, position par défaut au centre de la ville. Elle se corrige à la main ou avec « Utiliser ma position ». Le code est unique dans l'organisation. Le siège ne peut être ni suspendu ni fermé, si bien que le business owner a toujours une agence de travail. On ne ferme pas une agence qui a encore des lots actifs ou du stock. La fermeture met fin à la nomination et aux affectations du personnel. Un site qui a des enclos ne devient pas un dépôt, et un dépôt n'a pas d'enclos (D10).
- Sélection en deux temps : `/organisation`, puis `/organisation/agence` dès que plus d'une agence est accessible. La dernière agence utilisée est retenue. L'agence courante et « Changer d'agence » apparaissent dans la barre latérale et, sur téléphone, dans le sélecteur d'organisation.
- Responsables (D11) : `OperationalResponsibility` (`AGENCY_MANAGER`, `primaryResponsibility`, `validFrom`, `validTo`). Une nomination clôt la précédente la veille de sa date. L'invitation coche des agences ; tant qu'elle n'est pas acceptée, la nomination porte le jeton (`pending:<jeton>`), et elle passe au compte créé à l'acceptation. La page Équipe montre les agences dirigées et répond à « qui dirigeait l'agence X à telle date ».
- Périmètre (R1) : `scopeAgencyIds` (agences actives dirigées à une date) remplace les affectations par enclos. `scopeFor` en tire le périmètre de lecture, sans React, et `useScopedData` l'applique aux écrans. Le serveur refait le contrôle sur l'agence du lot, de l'espace ou de la demande, quel que soit l'`X-Agency-Id` envoyé.
- Espaces (D12) : une seule collection `spaces` (`SpaceGroup` bâtiment ou ligne, `Pen` en feuille), avec `parentSpaceId`, `levelNumber` et un code `<agence>-E<n>`. La vocation se pose sur un bâtiment, une ligne ou un enclos et s'hérite du plus proche ancêtre. Sont refusés : un cycle, un enfant sous un enclos, un changement de type ou d'agence, l'archivage d'un espace qui héberge un lot actif. Un même éditeur d'arbre sert au business owner (`/proprietaire/espaces`, toutes les agences) et au responsable (`/agence/espaces`, ses agences).
- Personnel (D5) : `/proprietaire/personnel`, avec un onglet Personnes (coût mensuel, agence, période, filtre par agence, masse salariale affectée) et un onglet Demandes (accepter en choisissant de 1 à N personnes, ou refuser avec un motif). `/agence/personnel` montre au responsable ses demandes, les décisions, le formulaire et le personnel de ses agences, sans les coûts (R4 : `monthlyCost` est retiré des données d'un responsable). Chaque demande et chaque décision donnent lieu à une notification.
- Tableau de bord (3.7) : filtre « Toutes les agences » ou une agence, gardé dans l'adresse. Il restreint les lignes, les enclos, les lots, les ventes, les consommations, les alertes et les pertes.
- Données de démo : la Ferme Nord a trois agences. Le siège garde l'historique, sous Jean-Pierre. Le site de Soa est dirigé par Fatima : un hangar, une ligne, deux enclos, une bande de chair de 10 jours avec son propre stock d'aliment et un rappel de vaccin à faire. Le dépôt de Yaoundé attend le responsable invité. S'y ajoutent cinq personnes, dont deux non affectées, et une demande en attente. `SCHEMA_VERSION` passe à 6.

Écarts et choix à connaître :

- **3.1** La carte n'est pas une carte : la position se saisit à la main ou vient de l'appareil. Une vraie carte demande une bibliothèque et des tuiles, à décider avec la phase 7 (marketplace localisée).
- **3.3** `scopePenIds` n'a pas disparu : il est maintenant dérivé de `scopeAgencyIds` (les enclos des agences dirigées) et sert encore aux écrans de saisie.
- **3.4** `batch.penId` garde son nom : il désigne l'espace qui héberge le lot. Le renommage viendra avec les profils d'élevage (phase 4).
- **3.5** Côté Kernel, le personnel correspond aux employés de paie (`/api/v1/payroll/employees`), mais sans affectation à une agence : `staff.assign` est donc partiel dans `routes.ts`. Les demandes de personnel n'existent pas dans le Kernel : elles vivent sous `/farman-api/staff-requests`.
- Tests adaptés : le scénario 5 (deux consommations concurrentes du même stock) oppose désormais le responsable et le business owner, puisqu'une agence n'a plus qu'un responsable. `tests/server.test.ts` compte 7 lots au lieu de 6 et attend le code `CHR-…-016`, à cause de la bande ajoutée à Soa.

---

## Phase 4 : profils d'élevage et parcours complet du lot

**But** : passer d'une application avicole à une plateforme générique, et suivre un groupe d'animaux de son arrivée à sa sortie. C'est la phase la plus lourde ; elle se découpe en trois sous-phases.

### 4a. Profils d'élevage

- [x] **4a.1 Modèle** (`src/lib/domain/profiles.ts`) : un `BreedingProfile` versionné contient l'espèce, le mode de production, l'unité de comptage, le mode de suivi (collectif, individuel, mixte), les stades, les mesures du journal, les événements actifs, les produits de sortie, les indicateurs, le protocole sanitaire, le vocabulaire FR et EN, et le préfixe des codes de lot.
- [x] **4a.2 Trois profils livrés** :
  - volaille de chair et poule pondeuse, qui reprennent exactement le comportement du MVP ;
  - porc naisseur-engraisseur, dont les valeurs sont validées en 0.5.
- [x] **4a.3 Journal piloté par le profil** : l'écran du journal et les contrôles de `recordJournal` se construisent à partir des mesures du profil, à la place des six blocs codés en dur (`feed`, `water`, `eggs`, `mortality`, `weighing`, `observation`).
- [x] **4a.4 Indicateurs** : [metrics.ts](farman/src/lib/domain/metrics.ts) devient un registre de formules, chacune avec sa formule, sa source, son unité et ses profils. R6 (N/A) s'applique à tous.
- [x] **4a.5 Vocation** : `Vocation` est remplacée par `profileId` sur les lots, les espaces, les races et les catégories. Les textes suivent : « enclos » devient le terme d'espace fourni par le profil (reporté de 1.7).
- [x] **4a.6 Écran de profil** : le business owner consulte les profils et les adapte (ajouter une mesure, renommer un terme, modifier un protocole). Il ne peut pas supprimer ce que des lots ont déjà utilisé : la modification crée une nouvelle version.

**Test clé** : un test « de référence » rejoue les données de démo avec les profils volaille et vérifie que le journal, les alertes et les indicateurs donnent **les mêmes résultats** que le MVP.

**Bilan 4a au 19/12/2026** : sous-phase faite. 199 tests passent. Parmi les nouveaux : le test de référence (`tests/mvp-reference.test.ts`) et 13 tests dans `tests/profiles.test.ts`. Le test de référence a figé les résultats du MVP dans `tests/fixtures/mvp-reference.json` avant tout changement : 8 lots (état, effectif, catégorie, mortalité, poids, indice de consommation, ration, ponte, transitions, proposition, saisies par type), les alertes, la liste de contrôle et 17 saisies rejouées. Il passe sans que le fichier ait été régénéré. Lint et build passent. Parcours vérifié dans un navigateur :

- liste des profils et activation du porc ;
- ajout d'une mesure « Température » (version 2, historique) ;
- indicateurs avec formule et source ;
- protocole du porc ;
- indice de consommation sur un lot de chair ;
- journal du responsable : œufs et température pour les pondeuses en production, ni l'un ni l'autre pour la chair ; saisie de la température ;
- écrans sur téléphone.

- Modèle (4a.1) : `src/lib/domain/profiles.ts`. Les modèles livrés (`PROFILE_TEMPLATES`) sont copiés dans chaque organisation, à l'inscription et dans la démo, dans `db.profiles`. Un profil est activé quand le type d'activité de l'organisation le prévoit. Chaque version entre dans `db.profileHistory`. Un lot garde `profileId` et `profileVersion`.
- Journal (4a.3) : l'écran affiche les mesures actives du profil pour l'état du lot. Une mesure ajoutée (`kind: "number"`) devient une saisie de type `measure`, avec `measureCode` et `value`. Le serveur refuse :
  - une mesure absente du profil ou désactivée (`measure_not_in_profile`) ;
  - une mesure hors de ses états (`measure_not_available`, par exemple les œufs hors production) ;
  - une valeur hors bornes (`value_out_of_range`).
- Indicateurs (4a.4) : le registre `INDICATORS` réunit la mortalité, le taux de ponte, la ration, le poids moyen, l'indice de consommation (calculé avec le poids d'entrée du profil) et le gain moyen quotidien. Chaque indicateur a sa formule, sa source et son unité. `indicator(code, …)` vaut null hors du profil ou sans données. La fiche du lot affiche les indicateurs suivis en plus de ceux du MVP.
- Vocation (4a.5) : `Vocation` a disparu. Les espaces, les catégories, les races, les réceptions de poussins et les lots portent `profileId`, et un espace hérite du profil de son plus proche ancêtre (`profileIdOf`). Le code d'un lot vient du préfixe du profil, avec la séquence `<org>:<préfixe>:<année>`. Le vocabulaire du profil apparaît :
  - « Loge » sur les cartes d'enclos et la page enclos ;
  - « têtes » dans le journal ;
  - le nom par défaut d'une bande.
- Écran (4a.6) : `/proprietaire/profils` et `/proprietaire/profils/[id]`, avec les onglets Général, Mesures, Vocabulaire, Protocole sanitaire, Indicateurs et Historique. La commande `breedingProfile.save` (`PUT /farman-api/breeding-profiles/{profileId}`) refuse :
  - une version périmée (`version_conflict`) ;
  - la suppression d'une mesure intégrée ou déjà saisie (`profile_item_in_use`) : on peut la désactiver ;
  - la désactivation d'un profil qui a des lots en cours (`profile_in_use`) ;
  - un code en double, une mesure ajoutée sans unité, un acte incomplet.

  Un enregistrement sans changement ne crée pas de version.
- Données de démo : la Ferme Nord a ses quatre profils volaille activés ; le porc reste désactivé et le business owner peut l'activer. `SCHEMA_VERSION` passe à 7. Les lignes de stock de sortie couvrent les trois produits porcins.

Écarts et choix à connaître :

- **4a.2** Cinq profils au lieu de trois. Le MVP avait quatre vocations avicoles ; garder les reproducteurs ponte et chair était la seule façon de reproduire exactement son comportement. Le profil porc porte des valeurs usuelles de la littérature, signalées « Valeurs à valider » dans l'application et `validated: false` dans le code (D18), en attendant le retour du zootechnicien (0.5).
- **4a.3** Les œufs se saisissent désormais seulement pour un lot de ponte en production. Le MVP les acceptait pour n'importe quel lot ; aucun résultat de référence ne change. Un enclos rattaché à un profil refuse les lots d'un autre profil (`pen_profile_mismatch`).
- **4a.6** Le protocole sanitaire ne connaît que des actes à un âge donné ; les délais après un événement (mise bas, sevrage) arrivent en 4c. Nouveauté : l'installation d'un lot crée les échéances encore à venir de son protocole. Dans le MVP, seules les données de démo en avaient. Les stades du profil servent de référence ; les catégories des lots restent dans Référentiels (avec `profileId`), sans synchronisation automatique.
- **4a.5** Le vocabulaire du profil ne remplace pas encore les titres de navigation (« Lots », « Enclos »). `batch.penId` garde son nom. Les événements du profil (`events`) sont décrits mais ne serviront qu'en 4b (mouvements du lot).
- Hors plan, à la demande du porteur du projet : la taille des polices de l'application a été augmentée d'un cran dans `src/theme/globals.css` (corps, petits corps et étiquettes). Les en-têtes des sections du journal passent désormais à la ligne sur téléphone.

### 4b. Parcours du lot

- [x] **4b.1 Entrée** : par achat (réception) ou par naissance interne. Le lot garde son origine.
- [x] **4b.2 Répartition entre agences** (D9) : le business owner reçoit un lot au niveau de l'organisation et prépare un plan de répartition. Chaque responsable confirme sa part et l'installe dans ses espaces, avec un contrôle de capacité au moment de valider (R5). Chaque part devient un **sous-lot** lié à son lot d'origine. La réception directe dans une agence reste possible.
- [x] **4b.3 Mouvements** : transfert d'espace ou d'agence, scission, fusion, reclassement, chacun tracé comme un événement.
- [x] **4b.4 Naissances (porc)** : une mise bas crée un lot de porcelets lié à la truie. Le sevrage peut regrouper plusieurs portées en une bande.
- [x] **4b.5 Suivi individuel** : un `Animal` a un numéro de boucle et appartient à un lot. Il sert aux reproducteurs (profils en suivi individuel ou mixte).
- [x] **4b.6 Sorties** : vente, abattage, réforme, mort, vol, perte. Une sortie de vente rejoint le stock de sortie ou la vente.
- [x] **4b.7 Clôture** : effectif nul, bilan figé, vide sanitaire de l'espace.
- [x] **4b.8 Effectif calculé** : l'effectif est la somme des événements (initial + naissances + entrées − sorties − morts − pertes − ventes), et non plus une valeur stockée. Chaque terme est consultable.
- [x] **4b.9 Traçabilité** : remonter d'un sous-lot jusqu'à la réception, ou descendre d'une réception jusqu'à toutes ses parts et leurs ventes, sur le modèle `lots` / `genealogy` / `trace-forward` / `trace-backward` du Kernel. La filiation existante (SU-06) en est le point de départ.


**Bilan 4b au 19/12/2026** : sous-phase faite. 221 tests passent, dont 11 nouveaux dans `tests/lineage.test.ts`. Le test de référence volaille de 4a passe sans que sa fixture ait été régénérée. Lint, tsc et build passent. Les deux parcours « Terminé quand » ont été vérifiés dans un navigateur, sur ordinateur (1 400 px) et sur téléphone (390 px) :

- **poussins** : le business owner répartit 1 000 poussins (600 au siège, 400 au site de Soa). Chaque responsable installe sa part ; la capacité est contrôlée et Fatima n'a que la part de Soa. Le business owner scinde 150 sujets du siège vers Soa, puis vend 100 sujets de la part de Soa. La traçabilité descend de la réception jusqu'aux sous-lots et à la vente ;
- **porcelets** : mise bas de T-01 dans l'onglet Animaux, puis la fiche santé de la portée de T-03 (fer reçu, mycoplasme dû). Sevrage des deux portées en une bande au post-sevrage, transfert en engraissement, vente de 15 porcs charcutiers par le business owner, abattage des 6 restants. Clôture avec vide sanitaire et bilan figé ; la traçabilité remonte jusqu'à la bande des truies.

Ce qui a été fait :

- Registre de l'effectif (4b.8) : chaque variation est un mouvement de `db.headcount`, signé : entrée, naissances, reçus et partis par scission ou fusion, morts, pertes, vols, ventes, abattages, réformes, ajustements. Le journal (mortalité), les pertes, les ventes et les mouvements du lot l'alimentent. Seul `moveHeadcount` (core.ts) écrit dans le registre : il refuse une quantité non entière (`invalid_quantity`) ou un résultat négatif (`exceeds_headcount`). Lib : `src/lib/domain/lineage.ts` (`headcountOf`, `headcountTerms`). Fiche du lot : onglet **Effectif** (termes, total, liste des mouvements, actions du parcours).
- Répartition (4b.2, D9) : `receipt.plan` (business owner seul). La réception reçoit un numéro de lot (`CHR-2026-016`) et des parts par agence (`db.allocations`) ; les responsables sont prévenus. Le plan est refusé dans un dépôt (`depot_no_pens`) et au-delà de la quantité reçue (`exceeds_received`), en comptant les parts déjà installées. Il se refait tant que les parts ne sont pas installées. Chaque responsable installe sa part avec `batch.install` + `allocationId`. Les contrôles portent sur la capacité (R5), l'agence de la part (`allocation_other_agency`) et une part déjà prise (`allocation_unavailable`). Les sous-lots sont numérotés dans l'ordre d'installation (`CHR-2026-016-1`, `-2`). Une réception répartie ne s'installe plus directement (`receipt_planned`) ; une réception sans plan s'installe comme avant. Écrans : bouton « Répartir entre agences » et état des parts dans Stocks › Réception ; bloc « Parts à installer » dans l'installation du responsable.
- Mouvements (4b.3) :
  - `batch.transfer` : lot entier, même agence ou autre, sans changer l'effectif ;
  - `batch.split` : chaque part devient un sous-lot `code-n`, avec le coût d'achat au prorata ; une part unique vaut transfert partiel ;
  - `batch.merge` : même profil exigé (`profile_mismatch`), lots sources clôturés.
  Le reclassement existait déjà. Chaque mouvement est un événement de l'historique.
- Naissances (4b.4) : `batch.farrow` crée une portée (origine `birth`, coût 0, `motherAnimalId`), avec le protocole sanitaire du profil. `batch.wean` regroupe une ou plusieurs portées en une bande ; sa date de naissance est la moyenne pondérée, marquée estimée si les dates diffèrent, et les portées sont clôturées. Les deux exigent l'événement dans le profil (`event_not_in_profile`).
- Suivi individuel (4b.5) : `Animal` (`db.animals`) avec numéro de boucle unique dans l'organisation (mis en majuscules), sexe et statut. `animal.register` refuse les profils en suivi collectif (`tracking_collective`) et ne dépasse pas l'effectif. Onglet **Animaux** pour les profils en suivi individuel ou mixte, avec « Mise bas » par truie présente.
- Sorties (4b.6) : `batch.exit` couvre l'abattage et la réforme, qui alimentent le stock de sortie avec un produit du profil (`invalid_product`), et la mort, qui demande une cause et entre aussi au journal. On peut désigner les animaux identifiés concernés (`invalid_animals`). Ventes, vols et pertes gardent leurs écrans ; une vente sur un lot clôturé est refusée (`already_closed`).
- Clôture (4b.7) : `batch.close` à effectif nul seulement (`headcount_not_zero`). Le bilan est figé (`batch.closing` : termes, aliment, ventes, vendus, durée) et les actes encore attendus passent « reportés ». Vide sanitaire de l'espace au choix, s'il n'y reste aucun lot. Le montant des ventes du bilan est masqué aux responsables (R4).
- Traçabilité (4b.9) : liens de généalogie `db.lotLinks` (réception → part, lot → sous-lot, fusion, naissance, sevrage). `traceBackward` et `traceForward`, sur le modèle du Kernel. Onglet **Traçabilité** : à gauche on remonte jusqu'à la réception ou la mère, à droite on descend de l'origine vers toutes les parts, leurs effectifs et leurs ventes.
- Kernel : 9 commandes ajoutées à `routes.ts`. `receipt.plan`, `batch.split`, `batch.merge`, `batch.farrow` et `batch.wean` sont partielles : `traceability/lots` et `traceability/genealogy` du Kernel, avec l'écart documenté (pas de plan de répartition, `productionOrderId` exigé).
- Données de démo (`SCHEMA_VERSION` 8) : chaque lot a son registre d'effectif, et les effectifs volaille sont identiques. La Ferme Nord active le profil porc et a une porcherie au siège (Maternité, Post-sevrage, Engraissement) :
  - la bande de six truies identifiées T-01 à T-06 (PRC-2026-001) ;
  - la portée de T-03 (PRC-2026-002), née il y a 20 jours, avec 12 nés vivants et un écrasé ;
  - son journal, ses stocks d'aliment et de produits vétérinaires, ses stades et races (Large White, Landrace).
  La réception de 1 000 poussins reste à répartir pour la démonstration.
- Hors plan, à la demande du porteur du projet : le business owner n'a plus de page de choix d'agence ni de « Changer d'agence ». Il arrive directement sur le tableau de bord, avec la vue de toute l'organisation, et `/organisation/agence` le renvoie au tableau de bord. Techniquement, son contexte reste le siège, comme un appel au Kernel sans `X-Agency-Id`. Le choix d'agence reste pour les responsables qui dirigent plusieurs agences.

Écarts et choix à connaître :

- **4b.8** `batch.currentCount` reste dans le modèle, mais comme une projection du registre : seul `moveHeadcount` l'écrit, et un test vérifie pour chaque lot qu'il égale la somme des mouvements. Les écrans et les indicateurs existants continuent de le lire. Dans la démo, les pertes antérieures au suivi sont regroupées en un ajustement daté de l'installation. À l'installation, l'écart entre la quantité reçue et l'effectif installé (morts ou manquants au déballage) devient aussi un ajustement, pour que chaque réception reste entièrement justifiée.
- **4b.2** La réception elle-même sert de lot d'origine : elle prend le numéro de lot au premier plan, et ses parts en sont les sous-lots. Un transfert partiel est une scission en une part.
- **4b.4** Une portée est reliée au lot des truies par un lien « naissance ». L'invariant « sous-lots + sorties = lot d'origine » exclut ces liens : une portée n'est pas une part de la truie. L'invariant est testé sur 150 mouvements aléatoires (mortalité, ventes, scissions, fusions, réformes), avec des quantités parfois supérieures à l'effectif.
- **Test de référence** : il ne porte plus que sur la volaille. Les lots, enclos et alertes porcins de la nouvelle démo en sont écartés, sans régénérer la fixture.
- **Santé** : la fiche du lot montre les soins reçus et dus calculés par âge, comme en 4a. Les délais après un événement (fer 3 jours après la mise bas) et le test du calcul des échéances porc relèvent de 4c.

### 4c. Santé

- [ ] **4c.1 Protocole par profil** : un acte, un produit, et un âge ou un délai après un événement (par exemple « fer au porcelet, 3 jours après la naissance »).
- [ ] **4c.2 Échéances calculées** à partir du protocole, de l'âge et des événements du lot. Une échéance dépassée devient une alerte, comme dans le MVP.
- [ ] **4c.3 Fiche santé du lot** : soins reçus et soins à recevoir, et la même fiche par animal en suivi individuel.

**Tests** :
- **invariant d'effectif** : l'effectif n'est jamais négatif ; la somme des sous-lots plus les sorties égale toujours le lot d'origine, même avec des transferts croisés ;
- la traçabilité dans les deux sens ;
- le calcul des échéances pour le porc ;
- le test de référence volaille de 4a.

**Terminé quand** : on suit, dans l'application, un lot de porcelets de la mise bas à la vente en engraissement, et un lot de poussins réparti sur deux agences jusqu'à la vente, avec à tout moment l'effectif, les soins reçus et les soins dus.

---

## Phase 5 : stocks par agence et transferts

**But** : chaque agence a son stock, et les agences s'échangent des articles.

- [ ] **5.1 Stock par agence** : soldes, lots de stock, mouvements et stock de sortie sont rattachés à une agence. Le CMP est calculé par agence. Les seuils d'alerte sont définis par agence.
- [ ] **5.2 Dépôt** (D10) : une agence de type `depot` n'a ni espaces ni lots ; elle reçoit et transfère.
- [ ] **5.3 Transferts** : chemins Kernel `/api/stock/transfers`, puis `/ship`, `/receive`, `/cancel` et `/amend`.
  - Demande (agence source, agence cible, article, quantité, référence).
  - Expédition : sortie au CMP de la source, quantité « en transit ».
  - Réception : l'écart éventuel est enregistré comme une perte motivée ; le CMP de la destination est recalculé.
- [ ] **5.4 Droits** : le responsable de la destination demande ; le responsable de la source expédie ; le business owner voit et fait tout.
- [ ] **5.5 Vue consolidée** de l'organisation : stock total, transferts en cours, valeur pour le business owner.

**Tests** :
- une expédition envoyée deux fois ne sort qu'une fois du stock (R2) ;
- le stock source est revérifié au moment d'expédier (R5) ;
- le CMP de la destination est correct après la réception ;
- un écart à la réception produit une perte ;
- l'annulation n'est possible qu'avant l'expédition.

**Terminé quand** : un dépôt approvisionne deux agences, avec un écart à la réception, et les CMP comme la vue consolidée sont justes.

---

## Phase 6 : wallet et coûts d'exploitation

**But** : le business owner pilote l'argent de l'organisation, et chacun voit les coûts qui le concernent.

- [ ] **6.1 Wallet** (D1), page `/proprietaire/wallet`. Les mouvements comprennent :
  - des crédits automatiques à chaque vente et des débits automatiques à chaque réception payée ;
  - des mouvements manuels motivés.

  Pour chaque mouvement : montant, date, motif, référence et agence. Le solde se calcule à partir des mouvements ; un débit qui le rendrait négatif est refusé (R5). Une correction se fait par contre-écriture (R3). Un filtre par agence est disponible. Les formes suivent `/api/payments/wallets` du Kernel.
- [ ] **6.2 Charges** : saisie des charges qui ne viennent pas du stock (énergie, transport, autres), rattachées à une agence ou communes à l'organisation.
- [ ] **6.3 Coût d'exploitation annuel**, par catégorie (aliments, soins, énergie, main-d'œuvre, transport, autres) :
  - les consommations de stock sont valorisées au CMP ;
  - le personnel est compté au coût de ses affectations (phase 3) ;
  - les charges saisies s'ajoutent.

  Le calcul se fait par agence et pour l'organisation (somme des agences plus les charges communes). L'exercice est l'année civile par défaut. Un montant inconnu est signalé et exclu du total (R6). Pas d'amortissements.
- [ ] **6.4 R4 révisée** (D7) : [scope.ts](farman/src/lib/services/scope.ts) masque aujourd'hui tous les montants (`MONEY_KEYS`). Le masquage devient **par nature de montant et par périmètre** : coûts d'exploitation de ses agences visibles ; prix de vente, marges, résultats, wallet et coûts des autres agences masqués. Le filtrage se fait côté serveur simulé, `stripAmounts` restant une seconde barrière.

**Tests** :
- solde jamais négatif ;
- contre-écriture ;
- double envoi ignoré ;
- coût annuel juste sur un jeu de données connu ;
- **réécriture des tests R4** : un responsable voit le coût de son agence, et ne reçoit à aucune profondeur un prix de vente, une marge, un mouvement du wallet ou le coût d'une autre agence.

**Terminé quand** : le business owner lit le coût annuel de chaque agence et de l'organisation, et suit le wallet ; un responsable ne voit que le coût de son agence.

---

## Phase 7 : localisation et marketplace publique

**But** : tout visiteur trouve les produits des agences proches de lui, sans compte.

- [ ] **7.1 Publication** (business owner, par agence) : rendre l'agence visible ou non (`isPublic`) ; choisir les produits publiés à partir du stock de sortie ; afficher le prix ou « sur demande » (D13). Le catalogue public est une vue choisie, jamais le stock lui-même. Les formes suivent `/api/product-core/catalogs` et `/publish` du Kernel.
- [ ] **7.2 Localisation du visiteur** : un hook `useVisitorLocation` gère :
  - l'accord du navigateur, demandé au clic ;
  - la conservation dans le navigateur ;
  - la désactivation ;
  - le choix manuel de la région puis de la ville.

  Le nom du lieu vient de `nearestLocality` (0.3) : aucun service extérieur.
- [ ] **7.3 Page d'accueil** ([farman/app/(public)/page.tsx](farman/app/(public)/page.tsx)) :
  - un bouton *Marketplace* et un bouton *Me localiser* ;
  - une fois la localisation activée, un indicateur avec une icône : « Vous êtes actuellement à Yaoundé, Bastos » (D19) ;
  - un clic sur l'indicateur pour changer de lieu ou désactiver.
- [ ] **7.4 Page `/marketplace`** (site public, sans compte) :
  - catalogues des agences publiques, classés par distance puis par disponibilité, dans un rayon de 50 km élargi si rien n'est trouvé (D20) ;
  - filtres par type d'activité et par région ;
  - fiche d'agence avec boutons *Appeler* et *WhatsApp* ;
  - la recherche reprend les paramètres Kernel (`latitude`, `longitude`, `radiusMeters`).
- [ ] **7.5 Étanchéité** : la réponse publique ne contient que les champs publiés.

**Tests** :
- la réponse publique ne contient aucun champ interne (effectif, coût, CMP, soin, stock réel), à aucune profondeur ;
- le classement par distance et l'élargissement du rayon ;
- `nearestLocality` ;
- une agence non publique n'apparaît jamais.

**Terminé quand** : un visiteur non connecté, localisé à Yaoundé, voit les agences publiques proches classées par distance, et contacte l'une d'elles. Sans localisation, le même parcours fonctionne après le choix d'une ville.

---

## Fin de la v2

- [ ] Mettre à jour [ETAT-DU-PROJET.md](ETAT-DU-PROJET.md) et le guide d'utilisation. Le guide est à régénérer, car sa source est perdue ; corriger au passage son §4.5 sur les conflits.
- [ ] Corriger le README de `dev` : il mélange deux versions et cite encore `farman-web`.
- [ ] Rédiger un `CHANGELOG.md` résumant la v2 phase par phase.
- [ ] Fusionner `dev` dans `main`.

## Plus tard (hors v2)

- **Branchement au Kernel**, service par service :
  - réintégrer le client et le BFF du modèle Yowyob ; la clé d'API reste côté serveur ;
  - restreindre les chemins autorisés ;
  - remplacer le serveur simulé service par service.
- **Backend élevage** généré avec Dev Starter (D15).
- **Wallet réel** (D16), **KYC** (D17), compte client sur la marketplace, commandes.

---

## Risques et parades

| Risque | Parade |
|---|---|
| Le renommage de `farm` (environ 800 occurrences) casse des parcours sans qu'on le voie. | Phase 1 en petites étapes, tests après chacune, aucune attente de test modifiée. |
| L'abstraction des profils dégrade la volaille. | Test de référence (4a) qui compare les résultats au MVP. |
| La spécification Kernel (`SNAPSHOT`) change avant un branchement. | Version figée dans `docs/kernel/` ; types générés ; écarts relevés au branchement. |
| Le Kernel n'offre `Idempotency-Key` que sur 9 opérations (transferts de stock, livraisons). | Le serveur simulé l'applique partout (R2). À signaler à l'équipe Yowyob avant un branchement : sans cet en-tête, la file hors ligne pourrait créer des doublons. |
| Les données locales du MVP sont perdues au passage à la v2. | Accepté pour le serveur simulé : ses données sont régénérées, et les anciennes files sont laissées de côté (bilan de la phase 1). À revoir avant un branchement sur le Kernel, où la reprise sera nécessaire. |
| Les valeurs zootechniques sont fausses. | Validation par un spécialiste (0.5) avant la fin de la phase 4. |
| Phases 4 à 7 menées en parallèle par plusieurs personnes : conflits dans `types.ts` et dans le serveur. | Le découpage du serveur par service (1.3) réduit les zones communes. Fusionner souvent dans `dev`. |
