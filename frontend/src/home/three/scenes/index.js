import { createBarsScene } from './barsScene.js';
import { createEmptyScene } from './emptyScene.js';
import { createLineScene } from './lineScene.js';
import { createScatterScene } from './scatterScene.js';

// Une scène = ce que fait l'objet quand on ouvre son sport. Toutes renvoient le même « contrat » :
//   group    éléments 3D (barres, points, courbe…), avec le sol à y = 0
//   actor    place de l'objet du sport : position, scale (rayon), roll (rotation), squash (écrasement)
//   labels   textes HTML accrochés à un point 3D : { text, detail, anchor, visible }
//   targets  éléments survolables ; userData.index identifie la valeur
//   restart(), update(time), select(index, time)   `time` : secondes depuis l'ouverture
const SCENES = { bars: createBarsScene, scatter: createScatterScene, line: createLineScene };

// `story` vient de home/stories.js ; elle est absente quand le sport n'a pas de données.
export function createDataScene({ key, colors, story }) {
  const create = SCENES[story?.kind] ?? createEmptyScene;
  return create({ key, colors, story });
}
