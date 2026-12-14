# TD1 — Structuration du projet Touchline

Entrepreneuriat (SVIE), SAÉ 501.2. Groupe G5 : Azur Bourdin Pombo, Ewen Guillon.
État : **brouillon à relire ensemble** avant le rendu. Les passages marqués « À valider » sont des choix proposés, pas des décisions prises.

## 1. Le projet en une phrase

Touchline est un CMS de *data storytelling* sportif : les blogueurs, journalistes et clubs amateurs y publient des articles
construits autour de graphiques interactifs alimentés par des données ouvertes (CSV, API), et les lecteurs notent chaque bloc.

## 2. Équipe projet et organisation interne

| Rôle | Personne | Responsabilités |
|---|---|---|
| Chef de projet, back-end, DevOps | Azur Bourdin Pombo | API Symfony, base de données, Docker, déploiement (alwaysdata, Vercel, Docker Hub), CI |
| Direction artistique, front-end | Ewen Guillon (FlashhRed) | Maquettes Figma, identité visuelle, intégration React, accueil 3D |
| Partagé | Les deux | Rédaction du dossier, pitch en anglais, vidéo, soutenance |

Dans la future SAS : Azur serait **président** (CEO/CTO), Ewen **directeur général** (CPO/design). *À valider.*

### Outils et rituels

| Besoin | Outil | Fréquence |
|---|---|---|
| Code, versions, revue | GitHub (branches, pull requests, revue croisée avant fusion) | à chaque fonctionnalité |
| Intégration continue | GitHub Actions (tests du back, construction et publication des images Docker) | à chaque push |
| Maquettes | Figma (maquette « Touchline ») | au fil des écrans |
| Communication | Discord / messages | au quotidien |
| Point d'avancement | réunion courte (15 min) : fait, à faire, blocages | 1 fois par semaine, après la séance de SAÉ |
| Suivi des livrables | dossiers `non-code/livrables/<matière>/` du dépôt | à chaque rendu |

### Communication autour du projet

- Site en ligne : https://deepdraft.fr/touchline/ (démonstration avec comptes de test par rôle).
- Dépôt public GitHub (vitrine technique pour d'éventuels recruteurs ou investisseurs).
- Lancement envisagé : compte Instagram / X « Touchline » avec des graphiques sportifs de la semaine, produits avec l'outil lui-même.

## 3. Choix de la structure juridique

### Options comparées

| Critère | Micro-entreprise | EURL / SARL | **SAS** |
|---|---|---|---|
| Nombre d'associés | 1 seul | 1 / 2 à 100 | 1 ou plus, sans limite |
| Responsabilité | illimitée sur le patrimoine pro | limitée aux apports | limitée aux apports |
| Capital minimum | aucun | 1 € | 1 € |
| Statut du dirigeant | travailleur indépendant | gérant majoritaire = TNS | assimilé salarié (président, DG) |
| Entrée d'investisseurs | impossible | lourde (parts sociales) | **simple** (actions, BSPCE, pactes) |
| Plafond de chiffre d'affaires | oui | non | non |
| Coût de création | gratuit | ≈ 250 € | ≈ 252 € HT (voir budget) |

### Choix : SAS à deux associés

- Deux fondateurs : la micro-entreprise et l'EURL sont exclues.
- Le brief demande de penser la **revente** et le financement : la SAS est la forme attendue par les fonds d'amorçage et les business angels
  (cession d'actions libre, actions de préférence, BSPCE pour attirer de futurs développeurs).
- Statuts souples : on peut prévoir une clause d'agrément et une clause de sortie conjointe pour protéger les deux fondateurs.
- Capital proposé : 2 000 € (1 000 € chacun, 50/50), libéré à moitié à la création. *À valider.*
- Inconvénient assumé : charges sociales plus élevées sur la rémunération du président. Au début, rémunération faible ou nulle, compensée par les aides (ACRE, ARE éventuelle).

Coûts de création (sources 2026) : immatriculation 33,83 €, déclaration des bénéficiaires effectifs 19,33 €, annonce légale 199 € HT,
soit environ 252 € HT ; détail dans `03_budget_previsionnel.xlsx`, feuille « Projection réelle ».

## 4. Propriété industrielle

| Élément | Démarche | Acteur | Délai | Coût |
|---|---|---|---|---|
| **Marque** « Touchline » (nom + logo, marque semi-figurative) | Recherche d'antériorité, puis dépôt en ligne | INPI (data.inpi.fr pour la recherche) | publication au BOPI environ 6 semaines après dépôt, 2 mois d'opposition possibles, enregistrement en 5 mois environ | 190 € la 1re classe + 40 € par classe supplémentaire, valable 10 ans |
| Classes choisies | 9 (logiciels), 41 (publication en ligne, contenus éditoriaux), 42 (logiciel en ligne, SaaS) | | | 270 € |
| **Nom de domaine** | Vérifier puis réserver touchline.fr / touchline.app *(disponibilité à vérifier)* | registraire (OVHcloud, Gandi…) / AFNIC pour le .fr | immédiat | ≈ 10 à 15 € / an |
| **Logiciel** (code source) | Pas de brevet en France pour un logiciel « en tant que tel » : protégé par le **droit d'auteur** dès sa création. Preuve de date : historique Git, et si besoin dépôt du code (enveloppe e-Soleau INPI, ou APP) | INPI / APP | immédiat | redevance e-Soleau : voir inpi.fr/tarifs |
| Design, maquettes, identité | Droit d'auteur ; dessins et modèles possibles mais peu utiles ici | | | |
| Données | Les jeux de données open data gardent leur licence (Etalab, ODbL…) : citer la source sous chaque graphique (déjà fait dans l'application) | | | |

**Point de vigilance** : « Touchline » est un mot anglais courant dans le sport ; d'autres marques ou applications peuvent déjà l'utiliser
en classes 9 ou 42. La recherche d'antériorité sur data.inpi.fr et sur le registre européen (EUIPO) est à faire **avant** de figer le nom.
Plan B si le nom est pris : garder « Touchline » comme nom de produit et déposer une marque distinctive (par exemple « Touchline Data »).

**Cession des droits** : les deux fondateurs cèdent à la SAS, par écrit, leurs droits d'auteur sur le code et les maquettes créés pendant la SAÉ
(sans cela, la société ne possède pas son produit, ce qui bloque toute revente).
