# Accueil

Page montée dans `src/pages/HomePage.jsx`, styles dans `styles/`, sections dans l'ordre d'affichage :

| Fichier | Rôle |
| --- | --- |
| `SportsHero.jsx` | Choix du sport, puis sport ouvert. Contient `SportDial` (flèches), `SportDetails` (textes), `SportsStage` (3D) |
| `DataStory.jsx` | Section fixe au défilement : tableau → graphique → article noté |
| `TeamSheet.jsx` | Terrain : un poste par rôle du CMS, le ballon rejoint celui qu'on choisit |
| `LatestArticles.jsx` | Dernières publications |
| `AuthorCall.jsx` | Appel aux auteurs, avec `EditorDemo` |

## Données

`useStories.js` télécharge les jeux de données du CMS, `stories.js` en tire un chiffre, une phrase et des valeurs
(fonctions pures, testées dans `stories.test.js`). Rien n'est écrit en dur : si un jeu de données disparaît,
le sport affiche « Vos données ici ».

## 3D (`three/`, Three.js)

- `SportsStageScene.js` : la scène. Aucune dépendance à React ; `SportsStage.jsx` est le seul pont.
- `toon.js` : le style arcade (aplats, ombre en paliers, contour épais).
- `models/` : un objet par sport. `scenes/` : ce que fait l'objet avec les données (contrat décrit dans `scenes/index.js`).
- `strokes.js` : terrains au sol. `SceneLabels.js` : textes HTML accrochés à la 3D. `motion.js` : ressorts et courbes.

Le seul shader écrit à la main est le contour, dans `toon.js` : Three.js n'en propose pas d'épaisseur constante.

## Ajouter un sport

1. `src/constants.js` (`SPORTS`) puis `sports.js` : couleurs et nom.
2. `src/components/SportCover.jsx` : l'objet en image (`assets/sports/`) et les lignes du terrain des jaquettes.
3. `three/models/index.js` : l'objet. `three/strokes.js` : le terrain.
4. Facultatif, `stories.js` : le jeu de données et ce qu'il raconte.
