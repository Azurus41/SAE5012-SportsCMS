# Refonte du front : suivi

Branche locale `refonte-front`, créée depuis `main` (PR 11 comprise). Rien n'est poussé ni déployé.
Identité : `direction-artistique.md`. Règle d'or : **la vitrine bouge, l'outil travaille.**

## Revenir en arrière

| Besoin | Commande |
| --- | --- |
| Retrouver l'état d'avant la refonte | `git switch sauvegarde-accueil-3d` (ou `dev-flashhred`, intacte) |
| Annuler une seule étape | `git revert <commit>` sur `refonte-front` |
| Abandonner la refonte | `git switch dev-flashhred` puis `git branch -D refonte-front` |

## Cadre

- React pour l'interface, Three.js pour la 3D, un rôle par fichier, code relisible.
- Ne pas toucher : back Symfony, contrat `docs/api.md`, droits (`auth/permissions.js` = `Permissions.php`).
- Les couleurs passent par des variables CSS que les designers peuvent surcharger.
- Mobile d'abord, clavier, contrastes AA, `prefers-reduced-motion`.

## Choix de conception

- **Styles** : `global.css` est découpé dans `src/styles/` (jetons, base, puis un fichier par zone).
- **Jaquettes** : le « emplacement d'image » gris devient une jaquette aux couleurs du sport (terrain + objet arcade
  rendu une fois depuis les modèles 3D). Une vraie bannière la remplace si l'auteur en choisit une.
- **Accueil** : fond craie, « Du tableau au récit » enrichi, nouvelle section « feuille de match » (qui fait quoi), pied de page.
- **Articles** : choix du sport en grand, filtres repliés, premier article mis en avant, filtre « Mes favoris ».
- **Page article** : jaquette, barre de lecture, sommaire suivi, notes discrètes, actions de modération en bandeau.
- **Studio** (`/studio`, nouveau) : tout le CMS au même endroit avec un menu selon le rôle : vue d'ensemble, articles,
  médiathèque, jeux de données, thème, comptes. `/parametres/...` y redirige.
- **Éditeur** : `EditorPage.jsx` (1 065 lignes) découpé ; feuille centrale identique à l'article publié, ajout entre deux
  blocs, glisser-déposer, liste « Prêt à publier ».

## Étapes

- [x] Sauvegarde (`sauvegarde-accueil-3d`) et branche `refonte-front`
- [ ] Système de design (jetons, base, icônes, jaquettes)
- [ ] Accueil
- [ ] En-tête, pied de page, articles, page article, auteurs, connexion
- [ ] Studio
- [ ] Éditeur
- [ ] Contrôles : rôles, mobile, clavier, thèmes, mouvement réduit, tests, build
- [ ] Documentation finale
