# Styles

`index.css` importe tout, dans l'ordre. Un fichier par zone du site :

| Fichier | Contenu |
| --- | --- |
| `tokens.css` | Couleurs, polices, espacements, courbes de mouvement (variables CSS) |
| `base.css` | Balises, mise en page, typographie, icônes, mouvement réduit |
| `controls.css` | Boutons, champs, étiquettes, notifications |
| `chrome.css` | En-tête, menu du compte, pied de page |
| `cards.css` | Jaquettes et cartes d'article |
| `explore.css`, `article.css`, `charts.css`, `authors.css`, `auth.css`, `legal.css` | Pages publiques |
| `studio.css`, `editor.css` | L'outil : chargés seulement avec le studio et l'éditeur |

Les styles de l'accueil sont dans `src/home/styles/`.

## Thèmes

Les designers changent les variables du premier bloc de `tokens.css`. Leurs valeurs par défaut sont aussi dans
`src/theme/themeFields.js` ; `themeFields.test.js` vérifie que les deux restent identiques.
Les gris (`--muted`, `--control`, `--surface-alt`) sont calculés à partir du thème : ils restent lisibles sur un fond sombre.
Un élément qui reçoit un thème en `style` doit porter la classe `themed`.
Le studio et les outils de l'éditeur ne suivent pas le thème du site.

`--signal` (citron) ne s'utilise que sur fond sombre : son contraste est insuffisant sur le fond clair.
