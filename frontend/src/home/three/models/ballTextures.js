import * as THREE from 'three';
import { lerp, pause, smoothstep } from '../motion.js';

// Dessins des ballons, calculés pixel par pixel : aucun fichier image à télécharger.
// Aplats de couleur et coutures épaisses, sans grain ni relief (style arcade).
// Peindre une balle prend jusqu'à une demi-seconde : le travail est coupé en tranches de 8 ms.

const WIDTH = 1536;
const HEIGHT = 768;
const INK = [0.05, 0.06, 0.07];

// `shade(x, y, z, aa, out)` écrit la couleur [r, v, b] (0 à 1) du point (x, y, z) de la sphère.
// `aa` est la taille d'un pixel : elle sert à adoucir les bords des coutures.
async function sphereTexture(shade) {
  const canvas = Object.assign(document.createElement('canvas'), { width: WIDTH, height: HEIGHT });
  const ctx = canvas.getContext('2d');
  const image = ctx.createImageData(WIDTH, HEIGHT);
  const out = [0, 0, 0];
  const aa = Math.PI / HEIGHT;
  let sliceStart = performance.now();
  for (let py = 0; py < HEIGHT; py++) {
    if (performance.now() - sliceStart > 8) {
      await pause();
      sliceStart = performance.now();
    }
    const theta = ((py + 0.5) / HEIGHT) * Math.PI;
    const sin = Math.sin(theta);
    const cos = Math.cos(theta);
    for (let px = 0; px < WIDTH; px++) {
      const phi = ((px + 0.5) / WIDTH) * Math.PI * 2;
      shade(-Math.cos(phi) * sin, cos, Math.sin(phi) * sin, aa, out);
      const i = (py * WIDTH + px) * 4;
      for (let c = 0; c < 3; c++) image.data[i + c] = out[c] * 255;
      image.data[i + 3] = 255;
    }
  }
  ctx.putImageData(image, 0, 0);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

// Couture de demi-largeur `width`, à la distance `d` de son axe.
const line = (d, width, aa) => 1 - smoothstep(width - aa, width + aa, d);
const paint = (out, base, seam, amount) => {
  for (let c = 0; c < 3; c++) out[c] = lerp(base[c], seam[c], amount);
};

// Football : 12 pentagones noirs, 20 hexagones blancs.
export function footballTexture() {
  const position = new THREE.IcosahedronGeometry(1, 0).getAttribute('position');
  const corner = (i) => new THREE.Vector3().fromBufferAttribute(position, i);
  const pentagons = [];
  const hexagons = [];
  for (let i = 0; i < position.count; i++) {
    const v = corner(i).normalize();
    if (!pentagons.some((p) => p.distanceTo(v) < 1e-3)) pentagons.push(v);
  }
  for (let i = 0; i < position.count; i += 3) hexagons.push(corner(i).add(corner(i + 1)).add(corner(i + 2)).normalize());
  // Le point appartient à la face la plus proche ; l'écart avec la deuxième donne la distance à la couture.
  const faces = [
    ...pentagons.map((n) => ({ n, weight: 1 / 2.3277, color: INK })),
    ...hexagons.map((n) => ({ n, weight: 1 / 2.2672, color: [1, 1, 1] })),
  ];

  return sphereTexture((x, y, z, aa, out) => {
    let first = -Infinity;
    let second = -Infinity;
    let color = INK;
    for (const face of faces) {
      const score = (x * face.n.x + y * face.n.y + z * face.n.z) * face.weight;
      if (score > first) {
        second = first;
        first = score;
        color = face.color;
      } else if (score > second) second = score;
    }
    paint(out, color, INK, line((first - second) / 0.29, 0.022, aa));
  });
}

// Basket : deux grands cercles et deux coutures courbes.
export function basketballTexture() {
  return sphereTexture((x, y, z, aa, out) => {
    const ax = Math.min(1, Math.abs(x));
    const meridian = Math.asin(ax);
    const equator = Math.asin(Math.min(1, Math.abs(y)));
    const curve = Math.abs(Math.acos(ax) - (0.86 + 0.32 * y * y));
    paint(out, [1, 0.42, 0.1], INK, line(Math.min(meridian, equator, curve), 0.032, aa));
  });
}

// Tennis : une seule couture blanche fermée, qui serpente autour de la balle.
export function tennisTexture() {
  const COUNT = 256;
  const a = 0.68;
  const b = 1 - a;
  const c = 2 * Math.sqrt(a * b);
  const seam = Array.from({ length: COUNT }, (_, i) => {
    const t = (i / COUNT) * Math.PI * 2;
    return [a * Math.cos(t) + b * Math.cos(3 * t), a * Math.sin(t) - b * Math.sin(3 * t), c * Math.sin(2 * t)];
  });
  const closeness = (i, x, y, z) => {
    const p = seam[(i + COUNT) % COUNT];
    return p[0] * x + p[1] * y + p[2] * z;
  };

  return sphereTexture((x, y, z, aa, out) => {
    // Point de couture le plus proche : recherche grossière, puis affinée autour du meilleur.
    let best = -2;
    let bestIndex = 0;
    for (let i = 0; i < COUNT; i += 8) {
      const value = closeness(i, x, y, z);
      if (value > best) {
        best = value;
        bestIndex = i;
      }
    }
    for (let i = bestIndex - 8; i <= bestIndex + 8; i++) best = Math.max(best, closeness(i, x, y, z));
    paint(out, [0.82, 0.96, 0.2], [1, 1, 1], line(Math.acos(Math.min(1, best)), 0.05, aa));
  });
}
