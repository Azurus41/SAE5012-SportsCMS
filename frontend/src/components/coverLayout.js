// Composition d'une jaquette : le même article garde toujours la même, deux articles voisins diffèrent.
// x, y : centre de l'objet (en %) ; size : taille de l'objet (en % du grand côté) ; turn : rotation.
const LAYOUTS = [
  { x: 70, y: 58, size: 62, turn: -14, fieldTurn: 0 },
  { x: 34, y: 64, size: 72, turn: 22, fieldTurn: -18 },
  { x: 76, y: 34, size: 54, turn: 48, fieldTurn: 24 },
  { x: 50, y: 82, size: 84, turn: 8, fieldTurn: 90 },
  { x: 24, y: 36, size: 58, turn: -40, fieldTurn: 12 },
];

export function layoutFor(seed = '') {
  let hash = 0;
  for (const character of String(seed)) hash = (hash * 37 + character.charCodeAt(0)) >>> 0;
  return LAYOUTS[hash % LAYOUTS.length];
}
