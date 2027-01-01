# Maquette « la roue des sports »

Résultat à ouvrir d'un double-clic : [`../accueil-roue-des-sports.html`](../accueil-roue-des-sports.html).
Ce dossier contient son code source, écrit comme il le sera dans le site : React pour l'interface, Three.js pour la 3D.

## Où trouver quoi

| Je veux changer… | Fichier |
|---|---|
| un texte, une couleur ou un chiffre d'un sport | `src/data/sports.js` |
| l'ordre des sections de la page | `src/HomePage.jsx` |
| le panneau d'informations d'un sport | `src/components/SportDetails.jsx` |
| le comportement de la roue (glisser, cliquer, caméra) | `src/three/SportsWheelScene.js` |
| ce que fait l'objet après le clic | `src/three/scenes/` (un fichier par animation) |
| l'apparence d'un ballon ou de la médaille | `src/three/models/` |
| les lignes de terrain et l'anneau | `src/three/strokes.js` |
| la mise en page et les couleurs communes | `src/styles/` |

## Comment les morceaux se parlent

```
SportsHero.jsx        retient le sport de devant (front) et s'il est ouvert (isOpen)
   │
   ├─ SportDial, SportDetails     boutons et textes, en HTML
   └─ SportsWheel.jsx             seul lien entre React et Three.js
          └─ SportsWheelScene.js  dessine la roue, prévient React des clics
                 └─ scenes/*.js   animation des données de chaque sport
```

Three.js ne connaît pas React, et React ne connaît pas Three.js en dehors de `SportsWheel.jsx`.

## Règles de code

- Un fichier = un rôle, avec une phrase en tête qui le dit.
- Noms de code en anglais, commentaires en français, qui expliquent le pourquoi.
- Les réglages (tailles, durées) sont des constantes nommées en haut du fichier.
- Three.js d'abord ; un shader WebGL écrit à la main seulement si Three.js ne sait pas faire (aucun ici).
- Tout ce qui se fait à la souris existe aussi en bouton HTML, et `prefers-reduced-motion` est respecté.

## Ajouter un sport

1. Ajouter son entrée dans `src/data/sports.js`, avec un `story.kind` existant.
2. Ajouter son objet 3D dans `src/three/models/index.js` et son terrain dans `src/three/strokes.js`.

## Reconstruire la page

```bash
cd frontend && npm install
node ../non-code/maquettes/roue-des-sports/build.mjs
```

Les modèles 3D reprennent ceux de l'ancien accueil (`SportsOrbit.jsx`, retiré depuis : voir l'historique Git).
