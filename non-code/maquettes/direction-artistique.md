# Touchline — direction artistique et spécification des animations

Document de référence pour la mise en place de la nouvelle identité. Il accompagne :

- `accueil-touchline.html` : maquette interactive de l'accueil (carrousel d'objets) ;
- `planche-identite.html` : planche visuelle (palettes, typographies, animations jouables, dispositions).

Chaque animation porte un code (**M01**, **M02**…). Les maquettes renvoient à ces codes : une maquette statique
montre l'état final, ce document décrit le mouvement.

---

## 1. Concept : « la ligne de touche »

La ligne de touche, c'est l'endroit d'où l'on regarde le match… et d'où l'on attend d'entrer sur le terrain.
Le site joue sur ces deux sens :

- **le lecteur** est sur la ligne de touche : il observe, il lit les données ;
- **l'auteur** est le remplaçant qui entre en jeu : le site doit lui donner envie de passer de l'autre côté.

**Trois mots pour décider** (une animation ou une couleur qui ne sert aucun des trois est retirée) :

| Mot | Traduction visuelle |
|---|---|
| **Précision** | traits fins de 1,5 px, grille, chiffres à chasse fixe, alignements stricts |
| **Tension** | titres condensés très gras, contrastes forts, mouvements rapides au départ puis qui se posent |
| **Clarté** | une seule action importante par écran, beaucoup d'air, texte courant sobre |

**Règle d'or : la vitrine bouge, l'outil travaille.** Accueil et pages publiques : animations d'identité.
Éditeur, jeux de données, paramètres : uniquement des retours d'action (survol, enregistrement, erreurs).

---

## 2. Couleurs

### 2.1 Palette recommandée : « Projecteurs » (hybride nuit / jour)

L'accueil s'ouvre **de nuit**, comme un stade sous les projecteurs (immersion). Dès qu'on descend vers les contenus,
on passe **en plein jour** (lisibilité, sérieux d'un CMS).

| Rôle | Couleur | Variable CSS | Usage |
|---|---|---|---|
| Encre | `#0D0F12` | `--ink` / `--hero-bg` | fond du hero, texte principal sur clair |
| Craie | `#F3F1EA` | `--page-bg` | fond des pages (blanc cassé, moins agressif que `#fff`) |
| Surface | `#FBFAF6` | `--surface` | cartes, blocs |
| Bleu électrique | `#1F4BFF` | `--accent` | boutons, liens, graphiques, sélection (sur fond clair) |
| Bleu sur nuit | `#5B7CFF` | `--accent-on-dark` | même rôle que l'accent, mais sur fond sombre |
| Citron « projecteur » | `#C6F432` | `--signal` | **uniquement sur fond sombre** : état actif, « nouveau », point lumineux, curseur du carrousel |
| Gris texte | `#5A5E66` | `--muted` | texte secondaire sur clair |
| Gris nuit | `#9AA0A8` | `--muted-on-dark` | texte secondaire sur sombre |

**Contrastes vérifiés (WCAG 2.2)**

| Texte / fond | Ratio | Verdict |
|---|---|---|
| Encre sur craie | 16,6:1 | AAA |
| Gris texte sur craie | 5,8:1 | AA |
| Bleu électrique sur craie | 5,3:1 | AA |
| Blanc sur bleu électrique (boutons) | 6,0:1 | AA |
| Craie sur encre | 15,9:1 | AAA |
| Citron sur encre | 15,0:1 | AAA |
| Gris nuit sur encre | 7,3:1 | AAA |
| Bleu sur nuit sur encre | 5,3:1 | AA |
| ⚠ Bleu électrique sur encre | 3,2:1 | **interdit pour du texte** → utiliser `#5B7CFF` |
| ⚠ Citron sur craie | ≈1,1:1 | **interdit** : le citron ne sort jamais du sombre |

**Couleurs de sport** (déjà présentes sur les objets) : elles « infusent » la scène quand le sport passe au premier plan
(halo derrière l'objet, voir **M07**). Jamais pour du texte.

| Sport | Couleur | Halo (opacité 18 %) |
|---|---|---|
| Football | `#F5F5F0` (ballon) + gazon `#1E7A4C` | vert |
| Basket-ball | `#EE7B30` | orange |
| Tennis | `#D6EC45` | jaune-vert |
| Athlétisme | `#F2B630` | or |

**Palette des graphiques** (catégorielle, distincte aussi en luminosité) :
`#1F4BFF` · `#0D0F12` · `#EE7B30` · `#1E7A4C` · `#9AA0A8` · `#C24A12`.

### 2.2 Alternatives

| Palette | Ambiance | Pour | Contre |
|---|---|---|---|
| **A. Craie & bleu** (maquette actuelle) | journal sportif, affiche | très lisible, simple à thémer | moins immersif, peu de « waouh » au premier écran |
| **B. Projecteurs** (recommandée) | stade de nuit → jour | immersion forte, identité marquée, garde la lisibilité | deux fonds à gérer (variables `-on-dark`) |
| **C. Gazon & craie** (`#0F3B2C`, `#F1EFE6`, orange `#FF5A1F`) | terrain, vestiaire | très « sport », chaleureux | trop football ; l'orange échoue en texte sur craie (2,7:1), usage en aplat uniquement |

### 2.3 Lien avec le moteur de thèmes

Toutes ces couleurs sont des variables CSS : les designers continuent de les surcharger.
Variables à **ajouter** à `frontend/src/theme/themeFields.js` : `--hero-bg`, `--signal`, `--accent-on-dark`, `--font-display`.

---

## 3. Typographie

| Rôle | Police | Graisse | Taille (mobile → bureau) | Règles |
|---|---|---|---|---|
| Titre d'affiche (hero, sections) | **Big Shoulders Display** | 900 | 48 → 96 px, interligne 0,88 | capitales, jamais plus de 4 lignes |
| Titres d'articles, cartes | Big Shoulders Display | 700 | 26 → 40 px, interligne 1 | capitales |
| Texte courant | **Inter** | 400 / 600 | 16 → 18 px, interligne 1,6 | bas de casse, 65 caractères max par ligne |
| Données, légendes, étiquettes | **JetBrains Mono** | 500 | 11 → 13 px | capitales, interlettrage +0,04 em, chiffres tabulaires |

Éco-conception : polices **hébergées sur le site** (pas Google Fonts en production), en `woff2`, sous-ensemble latin,
Big Shoulders en police variable unique. Budget polices : < 120 Ko.

---

## 4. Principes de mouvement

### 4.1 Jetons de mouvement

| Jeton | Valeur | Usage |
|---|---|---|
| `--ease-out` | `cubic-bezier(.2, .7, .2, 1)` | apparitions, entrées (rapide puis se pose) |
| `--ease-in-out` | `cubic-bezier(.65, 0, .35, 1)` | déplacements, transitions de scène |
| `--ease-snap` | `cubic-bezier(.3, 1.4, .5, 1)` | petit rebond (étoiles, bouton pressé) |
| ressort (JS) | raideur 170, amortissement 22 | objets 3D du carrousel |
| `--t-micro` | 150 ms | survol, focus |
| `--t-ui` | 250 ms | menus, onglets, boutons |
| `--t-reveal` | 600–900 ms | apparitions au défilement |
| `--t-scene` | 1 200–1 600 ms | changement de sport, tracé des terrains |
| décalage (stagger) | 60–80 ms | entre éléments d'une même liste |

### 4.2 Règles

1. **Un seul héros à la fois.** Quand l'objet change, le reste attend (séquençage, pas de simultané).
2. **Le texte ne bouge plus une fois lisible.** Pas de parallaxe sur du texte courant.
3. **Une apparition ne se rejoue pas** (au défilement retour, l'élément reste affiché).
4. **On anime `transform` et `opacity`** (et `stroke-dashoffset` pour les tracés), jamais `width`, `top`, `left`.
5. **`prefers-reduced-motion`** : toutes les animations deviennent des fondus de 150 ms ou disparaissent ;
   le carrousel passe d'un sport à l'autre sans rotation.
6. **Rien de bloquant** : aucune animation n'empêche de cliquer ; l'intro dure 1,2 s max et se saute au premier clic.
7. **Hors écran = en pause** (scène 3D, bandeau défilant).
8. **Pas de défilement détourné** sur les pages de contenu, pas de curseur personnalisé.

---

## 5. Animations signatures (l'identité)

Ces six mouvements reviennent partout : c'est eux qui font reconnaître le site.

| Code | Nom | Description | Où |
|---|---|---|---|
| **M01** | **Le tracé** | des lignes se dessinent (`stroke-dashoffset` 1 → 0, 1 400 ms, `--ease-out`) | terrains en fond, soulignements, séparateurs de section, courbes des graphiques |
| **M02** | **Le crampon** (ombre qui claque) | au survol, l'élément monte de 3 px en diagonale et son ombre dure noire apparaît (`translate(-3px,-3px)` + `box-shadow: 5px 5px 0`, 200 ms) ; à l'appui il s'enfonce (`translate(0)`, ombre 0, 80 ms) | boutons, cartes, fiche du hero |
| **M03** | **Le tableau de score** | les chiffres défilent comme un afficheur à rouleaux (chaque chiffre glisse verticalement, 700 ms, décalage 40 ms par chiffre) | compteurs, nombre d'articles, notes moyennes, chiffres clés des graphiques |
| **M04** | **Le masque** | les titres montent ligne par ligne depuis un masque (`translateY(105%)` → 0, 900 ms, décalage 80 ms) | titres d'affiche, titres de section |
| **M05** | **Le relais** | transition entre pages : une bande bleue balaie l'écran de gauche à droite (450 ms), la nouvelle page apparaît derrière ; via l'API View Transitions | navigation entre pages publiques |
| **M06** | **L'entrée en jeu** | un objet quitte le « banc » (petit, gris, flou) et passe au centre (grand, coloré, net) avec un ressort | carrousel du hero, choix du sport dans les filtres |

---

## 6. Page d'accueil : séquence complète

### 6.1 Disposition recommandée : « le banc de touche »

Évolution de la maquette actuelle qui pousse le concept jusqu'au bout (voir planche, disposition **B**) :

- **fond nuit** plein écran, terrain du sport actif tracé au sol en perspective légère ;
- **un objet titulaire** au centre, très grand, éclairé par un halo de la couleur du sport ;
- **les autres objets alignés en bas, sur une ligne blanche** (la ligne de touche) : ce sont les remplaçants ;
- **le titre d'affiche traverse l'écran** derrière l'objet : l'objet passe devant certaines lettres (effet de profondeur) ;
- **la fiche** (article à la une, mini-graphique, boutons) en bas à gauche, **la navigation** (01/04, flèches) en bas à droite.

Cliquer un remplaçant le fait **entrer en jeu** (M06) et le titulaire va s'asseoir sur le banc.

### 6.2 Chronologie de l'arrivée sur la page (intro)

| t (ms) | Élément | Animation | Code |
|---|---|---|---|
| 0 | fond nuit | déjà affiché (pas d'écran blanc) | — |
| 0 → 1 200 | lignes du terrain | se tracent depuis le rond central vers l'extérieur | M01 |
| 150 → 1 050 | titre « Le sport raconté par les données » | monte ligne par ligne | M04 |
| 400 → 1 100 | objets du banc | tombent sur la ligne de touche l'un après l'autre (rebond, décalage 80 ms) | M06 |
| 600 → 1 300 | objet titulaire | monte du bas avec un ressort, le halo s'allume (fondu 600 ms) | M06, M07 |
| 900 → 1 400 | fiche + navigation | apparaissent en décalé (opacité + 14 px) | — |
| 1 400 | rotation lente de l'objet titulaire | démarre (1 tour / 22 s) | — |

Visite suivante dans la même session : l'intro est raccourcie à 400 ms (fondu global), mémorisé en `sessionStorage`.

### 6.3 Interactions du hero

| Déclencheur | Réaction | Durée / courbe |
|---|---|---|
| Survol d'un remplaçant | il monte de 12 px, reprend sa couleur, son nom apparaît dessous (mono) | 250 ms, `--ease-out` |
| Clic sur un remplaçant / flèches / ← → | **changement de sport** (6.4) | 1 400 ms au total |
| Glisser (souris ou doigt) | les objets suivent le doigt, inertie au lâcher, aimantation sur le plus proche | ressort |
| Déplacement du pointeur | l'objet titulaire s'incline vers lui (±12° max), le halo suit légèrement | 250 ms, amorti |
| Clic sur le titulaire | l'objet grossit et se fond dans la page « Articles » filtrée sur ce sport | M05 + élément partagé, 600 ms |
| Défilement vers le bas | l'objet titulaire monte et rapetisse (parallaxe), le fond nuit s'éclaircit vers la craie, l'en-tête passe de transparent à plein | lié au défilement |

### 6.4 Changement de sport (séquence)

| t (ms) | Élément | Animation |
|---|---|---|
| 0 → 200 | fiche | le contenu sort (opacité 0, −10 px) |
| 0 → 200 | grand mot en contour (nom du sport) | descend et disparaît |
| 0 → 700 | objets | M06 : le nouveau titulaire entre, l'ancien rejoint le banc |
| 200 → 900 | halo | glisse vers la couleur du nouveau sport (M07) |
| 300 → 1 500 | terrain au sol | l'ancien s'efface, le nouveau se trace (M01) |
| 350 → 900 | grand mot en contour | le nouveau nom monte |
| 400 → 1 000 | fiche | nouveau contenu en décalé (méta, titre, texte, graphique, boutons) |
| 600 → 1 300 | mini-graphique | barres qui poussent / courbe qui se trace |
| 600 → 1 300 | compteur d'articles | M03 |

**M07 — Le halo** : dégradé radial derrière l'objet, couleur du sport à 18 % d'opacité, transition de couleur 700 ms.
C'est la seule « lumière » du site : elle donne l'effet projecteur sans alourdir.

### 6.5 Sections suivantes (au défilement)

| Section | Disposition | Animation | Code |
|---|---|---|---|
| Bandeau défilant | bande encre, texte craie, séparateurs citron | défilement continu 38 s, **bouton pause** (WCAG 2.2.2), pause hors écran | — |
| **Des données au récit** | **section épinglée** sur bureau : à gauche le texte des 3 étapes, à droite un écran unique qui se transforme | au défilement : un tableau CSV → ses colonnes deviennent des barres → le graphique se range dans un bloc d'article noté en étoiles. Mobile : 3 cartes empilées | M01, M03 |
| Chiffres clés | 3 grands nombres (articles, jeux de données, notes données) | M03 au premier affichage | M03 |
| À la une | 1 grande carte + 2 petites | apparition décalée ; survol : le terrain de la vignette zoome, soulignement du titre tracé | M02, M01 |
| **Appel aux auteurs** | fond bleu, à gauche « Racontez votre sport », à droite **un aperçu de l'éditeur qui se compose tout seul** (un bloc titre, un bloc texte, un graphique qui glisse en place, le bouton Publier qui se valide) | la démonstration se joue une fois à l'affichage, rejouable ; c'est elle qui donne envie d'écrire en montrant une interface pro | M02, M03 |
| Pied de page | le mot TOUCHLINE en contour géant | se remplit de bleu de gauche à droite quand on arrive en bas (une fois) | M01 |

### 6.6 Version intégrée : « la passe »

Code : `frontend/src/home/` (voir son README). Elle remplace 6.1 à 6.4. La roue de la maquette
`accueil-roue-des-sports.html` a été abandonnée : un seul objet au centre se lit mieux et tient sur mobile.

**Style arcade** : couleurs en aplat, ombre en trois paliers, contour épais (craie sur la nuit, encre sur la couleur
du sport), coutures épaisses, écrasement à l'atterrissage. Aucune image ni modèle à télécharger.

| Réf. | Nom | Ce qui se passe |
| --- | --- | --- |
| **M10** | **La passe** | un sport au centre, ses voisins coupés par les bords de l'écran. On glisse, on clique un voisin, une flèche ou ← → : les ballons roulent vraiment (rotation = distance parcourue), rebondissent, s'écrasent à l'arrivée ; la médaille se balance. Le nom géant glisse dans le même sens |
| **M11** | **Les projecteurs s'allument** | ouvrir un sport : sa couleur s'étend en cercle sur la page (800 ms), les voisins s'effacent, les informations montent |
| **M12** | **L'objet joue ses données** | football : le ballon rebondit sur les barres ; tennis : l'impact projette les points du nuage ; athlétisme : la médaille trace la courbe ; basket : panier, puis barres vides « Vos données ici » |

Références : [Dreiraum](https://dreiraum.studio) (un objet, compteur « 01 / 04 » et deux flèches),
Codrops, « 3D Infinite Carousel with Reactive Background Gradients » (piste sans fin, fond qui réagit).

**Fluidité** : Three.js chargé après le texte, ballons peints par tranches de 8 ms, scènes préparées d'avance,
rendu arrêté hors écran, finesse réduite si l'appareil passe sous 45 images par seconde.
**Mouvement réduit** : pas de roulement ni de rebond, la scène affiche directement son état final.

## 7. Micro-interactions du site

| Élément | Comportement |
|---|---|
| Liens de navigation | soulignement bleu qui se trace de gauche à droite (250 ms) |
| Boutons | M02 ; flèche → qui avance de 4 px au survol |
| Focus clavier | contour bleu 2 px décalé de 3 px, jamais retiré |
| Cartes d'article | M02 léger (2 px), vignette qui zoome (1,06, 700 ms) |
| Notes en étoiles | survol : les étoiles se remplissent jusqu'au pointeur ; validation : petit rebond (`--ease-snap`) + le compteur M03 |
| Favori | le marque-page se remplit de bas en haut (300 ms) |
| Graphiques | barres / courbes animées à l'entrée à l'écran (une fois) ; infobulle qui suit le pointeur ; clic sur la légende : la série se replie (300 ms) au lieu de disparaître d'un coup |
| Sommaire de l'article | un indicateur bleu glisse vers la section en cours |
| Barre de lecture | fine ligne bleue sous l'en-tête, liée au défilement |
| Notifications (toasts) | entrent depuis le bas à droite, sortent en fondu, 4 s |
| **Éditeur** | bloc saisi : il se soulève (ombre douce) ; ajout de bloc : glisse en place (250 ms) ; enregistrement : coche qui se trace (M01) ; **rien d'autre** |

---

## 8. Mise en œuvre technique

| Besoin | Solution | Poids |
|---|---|---|
| Apparitions au défilement | `IntersectionObserver` + classes CSS | 0 Ko de bibliothèque |
| Section épinglée liée au défilement | CSS `animation-timeline: view()` / `scroll()` avec repli `IntersectionObserver` pour les navigateurs qui ne le gèrent pas | 0 Ko |
| Séquences (changement de sport) | Web Animations API (`element.animate`) | 0 Ko |
| Transitions de page | API View Transitions (repli : pas de transition) | 0 Ko |
| Objets 3D | three.js déjà présent (`frontend/src/home/three/`) : changer la mise en scène (banc + titulaire) | existant |
| Défilement doux | **non** par défaut ; Lenis (≈ 3 Ko) seulement si besoin réel | optionnel |

**Budgets** : 60 images/s sur un portable moyen ; scène 3D en pause hors écran ; LCP < 2,5 s ;
JavaScript d'animation maison < 15 Ko ; aucune vidéo de fond.

**Où c'est dans le code** : `frontend/src/styles/` (jetons et styles par zone, voir son README),
`frontend/src/home/` (accueil et 3D, voir son README), `frontend/src/components/SportCover.jsx` (jaquettes),
`frontend/src/studio/` et `frontend/src/editor/` (l'outil, volontairement sans effets).

---

## 9. Contrôle accessibilité et consignes de la SAÉ

- [ ] L'accueil reste une page statique avec texte + visualisation 3D WebGL qui présente l'outil (brief).
- [ ] Toutes les couleurs passent par des variables CSS surchargeables par les designers (brief : thème = surcouche).
- [ ] Mobile d'abord : banc de touche sous l'objet, section épinglée remplacée par des cartes empilées.
- [ ] `prefers-reduced-motion` respecté partout ; bandeau avec bouton pause.
- [ ] Contrastes AA minimum (tableau 2.1) ; citron jamais sur fond clair.
- [ ] Carrousel utilisable au clavier (Tab, ← →) et au lecteur d'écran (boutons nommés, zone `aria-live` pour la fiche).
- [ ] Contenu visible même si le JavaScript échoue (les classes « caché avant apparition » sont posées par le script).
- [ ] Éco-conception : polices locales, pas de bibliothèque d'animation lourde, rendu 3D suspendu hors écran.
