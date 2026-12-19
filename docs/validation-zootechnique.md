# FarMan : valeurs d'élevage à valider

**Destinataire** : un zootechnicien ou un vétérinaire.
**Objet** : vérifier les durées, âges, seuils et protocoles sanitaires que l'application FarMan proposera par défaut.

## Contexte

FarMan est une application de gestion d'élevages, conçue pour des exploitations du Cameroun. Pour chaque type d'élevage, elle s'appuie sur des valeurs par défaut :
- les stades de vie et leurs bornes d'âge ou de poids ;
- les moments clés (transfert, entrée en ponte, sevrage, vente) ;
- le plan sanitaire, qui sert à calculer les soins à venir de chaque lot ;
- les seuils qui déclenchent une alerte.

L'éleveur pourra modifier toutes ces valeurs. Elles doivent néanmoins être justes au départ, car beaucoup d'utilisateurs les garderont telles quelles.

Trois élevages sont concernés : le **poulet de chair**, la **poule pondeuse** et le **porc naisseur-engraisseur**. Les valeurs proposées ci-dessous sont des ordres de grandeur courants. Celles marquées « MVP » sont déjà utilisées dans la première version de l'application.

## Comment remplir

Pour chaque ligne :
- si la valeur proposée convient, écrivez « OK » dans la colonne **Valeur validée** ;
- sinon, écrivez la bonne valeur. Une fourchette est acceptée si elle dépend de la souche ou du climat ; dans ce cas, indiquez la valeur à proposer par défaut.

La colonne **Commentaire** sert pour une précision, une condition ou une source. Les lignes vides en fin de tableau servent à ajouter ce qui manque.

---

## 1. Poulet de chair

| Paramètre | Valeur proposée | Valeur validée | Commentaire |
|---|---|---|---|
| Stade « démarrage » | 0 à 14 jours, 40 à 480 g (MVP) | | |
| Stade « croissance » | 15 à 28 jours, 400 à 1 500 g (MVP) | | |
| Stade « finition » | 29 jours à la vente, 1 300 à 3 200 g (MVP) | | |
| Âge de vente habituel | 35 à 45 jours ; l'application propose la sortie à 42 jours (MVP) | | |
| Durée minimale du vide sanitaire | 14 jours | | |
| Vaccin Marek | Au couvoir, avant livraison des poussins | | |
| J7 | Newcastle + bronchite infectieuse (HB1) (MVP) | | |
| J14 | Gumboro (MVP) | | |
| J21 | Rappel Newcastle (La Sota) (MVP) | | |
| J28 | Rappel Gumboro (MVP) | | |
| Anticoccidiens | Préventif en démarrage et croissance, selon l'aliment | | |
| Densité maximale | Quelle valeur par m² retenir ? | | |
| | | | |

## 2. Poule pondeuse

| Paramètre | Valeur proposée | Valeur validée | Commentaire |
|---|---|---|---|
| Stade « poussin » | 0 à 35 jours, 40 à 350 g (MVP) | | |
| Stade « poulette » | 36 à 125 jours, 350 à 1 500 g (MVP) | | |
| Stade « pondeuse » | 126 à 560 jours (18 à 80 semaines), 1 500 à 2 100 g (MVP) | | |
| Transfert vers le bâtiment de ponte | 16 à 18 semaines | | |
| Entrée en ponte | 18 à 20 semaines ; l'application propose le passage en production à 126 jours (MVP) | | |
| Fin de ponte, réforme | 72 à 80 semaines | | |
| Pic de ponte attendu | Environ 90 % vers 25 semaines | | |
| J7 | Newcastle + bronchite infectieuse (HB1) (MVP) | | |
| J14 | Gumboro (MVP) | | |
| J21 | Rappel Newcastle (La Sota) (MVP) | | |
| J28 | Rappel Gumboro (MVP) | | |
| J56 | Variole aviaire (MVP) | | |
| J112 | Newcastle + syndrome chute de ponte (EDS), avant la ponte (MVP) | | |
| Rappels en cours de ponte | Lesquels, et à quelle fréquence ? | | |
| | | | |

## 3. Porc naisseur-engraisseur

Ce profil est nouveau dans FarMan. Les truies et les verrats sont suivis un par un ; les porcelets sont suivis en groupes (portées, puis bandes).

| Paramètre | Valeur proposée | Valeur validée | Commentaire |
|---|---|---|---|
| Âge à la première saillie (cochette) | 7 à 8 mois | | |
| Durée de gestation | 114 jours (fourchette 112 à 116) | | |
| Taille moyenne d'une portée | 8 à 12 porcelets nés vivants | | |
| Injection de fer aux porcelets | Entre le 3e et le 5e jour | | |
| Castration, coupe des dents et de la queue | Pratiques à proposer ou non par défaut ? À quel âge ? | | |
| Âge au sevrage | 21 à 35 jours ; valeur par défaut : 28 jours | | |
| Retour en chaleur de la truie après sevrage | 5 à 7 jours | | |
| Fin du post-sevrage | Vers 25 à 30 kg, soit environ 10 semaines d'âge | | |
| Poids de vente en fin d'engraissement | 90 à 110 kg | | |
| Âge de vente | 5 à 7 mois | | |
| Durée de carrière d'une truie | Combien de portées avant la réforme ? | | |
| Déparasitage | Quels produits, à quels âges ou à quelle fréquence ? | | |
| Vaccinations recommandées au Cameroun | Lesquelles, et à quel âge ? | | |
| Peste porcine africaine | Pas de vaccin. Quelles mesures de biosécurité l'application doit-elle rappeler ? | | |
| | | | |

## 4. Seuils d'alerte communs

| Paramètre | Valeur proposée | Valeur validée | Commentaire |
|---|---|---|---|
| Mortalité journalière déclenchant une alerte critique (volaille) | Plus de 0,5 % de l'effectif en un jour (MVP) | | |
| Même seuil pour les porcs | Par stade : maternité, post-sevrage, engraissement ? | | |
| Taux de mortalité « normal » sur la durée du lot | Chair : ? Pondeuse, en élevage : ? Porc, de la naissance au sevrage : ? | | |
| | | | |

---

## Validation

| | |
|---|---|
| Nom et fonction | |
| Date | |
| Signature | |

Merci de retourner ce document complété à l'équipe FarMan.
