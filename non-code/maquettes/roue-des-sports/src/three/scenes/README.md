# Scènes de données

Une scène = ce que fait l'objet quand on clique dessus. Toutes renvoient le même « contrat » :

| Champ | Rôle |
|---|---|
| `group` | les éléments 3D (barres, points, courbe, panier). Le sol est à `y = 0` |
| `actor` | où se place l'objet du sport : `position`, `scale` (rayon) et `roll` (vitesse de rotation) |
| `labels` | textes HTML accrochés à un point 3D : `{ text, detail, anchor, visible }` |
| `targets` | éléments survolables ; `userData.index` identifie la valeur |
| `restart()` | remet la scène au début |
| `update(time)` | fait avancer la scène, `time` en secondes depuis l'ouverture |
| `select(index, time)` | réagit au survol ou au toucher d'une valeur |

`SportsWheelScene.js` ne connaît que ce contrat : ajouter un sport ne demande pas d'y toucher.
