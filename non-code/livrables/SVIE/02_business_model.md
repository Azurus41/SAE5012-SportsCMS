# TD2 — Business model de Touchline

Entrepreneuriat (SVIE), SAÉ 501.2. Groupe G5 : Azur Bourdin Pombo, Ewen Guillon.
État : **brouillon à relire ensemble**. Les chiffres de clients et de prix sont des hypothèses de départ, reprises dans `03_budget_previsionnel.xlsx`.

## 1. Business Model Canvas

| Bloc | Contenu |
|---|---|
| **Segments de clientèle** | 1. Blogueurs et créateurs sportifs indépendants (football, basket, athlétisme…). 2. Clubs et ligues amateurs qui veulent raconter leur saison. 3. Petites rédactions sportives régionales. 4. Lecteurs passionnés (gratuits, ils font l'audience). |
| **Proposition de valeur** | Publier en quelques minutes un article où **les graphiques sont interactifs et branchés sur les données** (CSV ou API open data), sans coder. Les lecteurs notent chaque bloc : l'auteur sait quel graphique intéresse. Thème personnalisable, mobile d'abord, accessible (tableau de données sous chaque graphique). |
| **Canaux** | Site et version gratuite (bouche-à-oreille, articles partagés sur les réseaux) ; réseaux sociaux du produit ; partenariats avec des ligues et districts ; salons et événements data / sport ; écoles de journalisme. |
| **Relation client** | Libre-service et tutoriels pour Pro ; accompagnement et prise en main pour Club ; interlocuteur dédié pour Média. Communauté d'auteurs (commentaires, classement des articles les mieux notés). |
| **Sources de revenus** | Freemium : lecture et compte gratuits. **Pro** 9 €/mois (graphiques illimités, thème personnalisé, sans mention Touchline). **Club** 49 €/mois (plusieurs auteurs, pages de club, données de championnat). **Média** sur devis, environ 6 000 €/an (marque blanche, intégration, API à clé via le proxy). |
| **Ressources clés** | Le CMS (API Symfony, front React, moteur de graphiques), l'hébergement, les connecteurs open data, l'équipe de deux fondateurs. |
| **Activités clés** | Développement et maintenance, ajout de nouveaux types de graphiques et de sources de données, animation de la communauté, prospection des clubs. |
| **Partenaires clés** | Fournisseurs de données (data.gouv.fr, football-data.org, TheSportsDB), hébergeur français (alwaysdata), ligues et fédérations, écoles (IUT, écoles de journalisme), incubateurs. |
| **Structure de coûts** | Surtout des salaires (fondateurs), puis hébergement, marketing, comptabilité. Coûts variables faibles : on ne stocke que les liens vers les données, pas les données elles-mêmes. |

## 2. Pourquoi ce modèle

- **Freemium** : les lecteurs et les petits auteurs font connaître la plateforme ; chaque article publié est une publicité.
- **Revenus récurrents** (abonnements) : plus prévisibles et mieux valorisés par un acheteur qu'un revenu publicitaire.
- **Coût marginal très faible** par client : pas de stockage des jeux de données, front statique sur CDN.
- Pas de publicité intrusive : cohérent avec l'éco-conception et l'accessibilité demandées par le brief.

## 3. Concurrence

| Concurrent | Ce qu'il fait | Prix d'entrée payant | Différence de Touchline |
|---|---|---|---|
| Datawrapper | Graphiques à intégrer dans un site existant | 21 $ / utilisateur / mois (Pro) | Touchline est le site lui-même (CMS + graphiques), spécialisé sport, notation par bloc |
| Infogram | Infographies et rapports | 19 $ / mois (Pro, annuel) | Données vivantes (API) plutôt qu'images figées |
| Flourish (Canva) | Visualisations et *scrollytelling* | sur contrat | Prix lisible pour un blogueur ou un club |
| WordPress + extensions | Blog généraliste | variable | Rien à assembler : graphiques, rôles, thèmes et données intégrés |
| Sites de stats (FBref, Opta…) | Données brutes et tableaux | gratuit / B2B | Touchline raconte une histoire autour des données, écrite par la communauté |

Marché : les études situent le marché mondial de la visualisation de données autour de 11 à 12 milliards de dollars en 2025, avec une croissance de
l'ordre de 11 à 12 % par an (Mordor Intelligence, Fortune Business Insights). Touchline vise une niche : le sport amateur et indépendant francophone.

## 4. Financements envisagés

| Financement | Montant | Conditions | Usage |
|---|---|---|---|
| Apport des fondateurs (capital) | 2 000 € | 1 000 € chacun | Frais de création, marque |
| **Bourse French Tech** (Bpifrance) | jusqu'à 50 000 € de subvention, 70 % des dépenses | entreprise de moins d'un an, projet innovant validé par un incubateur | Développement du MVP commercial |
| Prêt d'honneur (Initiative France, Réseau Entreprendre) | quelques milliers à dizaines de milliers d'euros, à taux zéro | personnel au fondateur, effet de levier sur un prêt bancaire | Trésorerie des débuts |
| Incubateur (incubateur régional, programme French Tech Tremplin pour les profils éligibles) | accompagnement, parfois bourse | dossier et jury | Coaching, réseau, label pour la Bourse French Tech |
| Concours i-Lab, prix PEPITE (étudiants-entrepreneurs) | variable | dossier, jury | Visibilité et subvention |
| Financement participatif (Ulule, KissKiss) | quelques milliers d'euros | campagne auprès de la communauté sportive | Prévente d'abonnements Club, preuve d'intérêt |
| Partenariats (ligue, district, sponsor local) | en nature ou en numéraire | contrat de partenariat | Premiers clients Club |

Besoin de financement calculé dans le budget : environ 49 000 € sur deux ans avant que le résultat cumulé ne remonte (hypothèses de la feuille
« Prévisionnel 3 ans »), ce qui correspond à l'ordre de grandeur d'une Bourse French Tech complétée par des prêts d'honneur.
