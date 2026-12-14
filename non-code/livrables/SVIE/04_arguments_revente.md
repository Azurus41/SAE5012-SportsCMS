# Arguments pour vendre la startup Touchline (exit)

Entrepreneuriat (SVIE), SAÉ 501.2. Brouillon à relire ensemble.
Lectures conseillées par le brief : « Vendre sa startup » (Les Échos) et « Le guide de l'Exit » (The Galion Project).

## Qui pourrait racheter Touchline

| Acheteur possible | Pourquoi |
|---|---|
| Éditeur d'outils de visualisation (Datawrapper, Flourish/Canva, Infogram) | Entrer sur le marché du sport et récupérer une communauté d'auteurs |
| Fournisseur de données sportives (Opta/Stats Perform, Sportradar…) | Un débouché éditorial grand public pour ses données |
| Groupe média sportif ou plateforme de clubs amateurs | Un outil prêt à l'emploi pour ses rédactions ou ses clubs |
| Plateforme de blog / CMS | Un module « data » différenciant |

## Les arguments

1. **Produit fonctionnel et en ligne** : site public, back-office, API documentée, comptes par rôle ; démonstration immédiate.
2. **Technologie standard et transférable** : Symfony, React, MySQL, Docker. Un acheteur trouve facilement des développeurs ; l'environnement
   se relance en une commande (`docker compose up`), les images sont publiées sur Docker Hub.
3. **Qualité vérifiable** : tests automatisés lancés à chaque modification (GitHub Actions), revue de code par pull request, documentation d'installation.
4. **Sécurité et conformité** : mots de passe hachés, limitation des tentatives de connexion, clés d'API jamais exposées au navigateur,
   hébergement en France (RGPD).
5. **Coûts d'exploitation très faibles** : seuls les liens vers les données sont stockés, le front est statique ; la marge brute par abonné est élevée.
6. **Revenus récurrents** (abonnements Pro, Club, Média) : c'est ce que les acheteurs valorisent le plus (multiple du revenu récurrent annuel).
7. **Actifs protégés et détenus par la société** : marque déposée à l'INPI, droits d'auteur sur le code et les maquettes cédés à la SAS,
   historique Git qui date chaque création.
8. **Données d'usage uniques** : la notation bloc par bloc montre quels graphiques intéressent vraiment les lecteurs ; information précieuse pour un média ou un fournisseur de données.
9. **Structure prête à la cession** : SAS, cession d'actions simple, pacte d'associés avec clauses de sortie conjointe et d'entraînement.

## Préparer la vente dès maintenant

- Tenir une comptabilité propre et des indicateurs suivis chaque mois : abonnés payants, revenu récurrent mensuel, taux de désabonnement, articles publiés.
- Documenter le produit (déjà commencé : `README.md`, `docs/api.md`) pour réduire la dépendance aux fondateurs.
- Prévoir dans le pacte d'associés ce qui se passe si l'un des deux part (rachat de ses actions, clause de bonne ou mauvaise foi).
- Constituer une *data room* : statuts, Kbis, dépôt de marque, contrats clients, cession des droits, comptes.
