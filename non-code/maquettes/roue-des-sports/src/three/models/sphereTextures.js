import * as THREE from 'three';
import { lerp, smoothstep } from '../motion.js';

// Textures des ballons calculées pixel par pixel : aucun fichier image à charger.
// Reprise des fonctions de frontend/src/components/SportsOrbit.jsx, isolées dans leur propre fichier.

const WIDTH = 1024;
const HEIGHT = 512;

/* ---------- Bruit procédural (grain du cuir, feutre) ---------- */

function hash3(x, y, z) {
  let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 2147483647);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function noise3(x, y, z) {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const zi = Math.floor(z);
  const fade = (t) => t * t * (3 - 2 * t);
  const u = fade(x - xi);
  const v = fade(y - yi);
  const w = fade(z - zi);
  const corner = (a, b, c) => hash3(xi + a, yi + b, zi + c);
  const x00 = lerp(corner(0, 0, 0), corner(1, 0, 0), u);
  const x10 = lerp(corner(0, 1, 0), corner(1, 1, 0), u);
  const x01 = lerp(corner(0, 0, 1), corner(1, 0, 1), u);
  const x11 = lerp(corner(0, 1, 1), corner(1, 1, 1), u);
  return lerp(lerp(x00, x10, v), lerp(x01, x11, v), w);
}

/* ---------- Passage direction sur la sphère -> pixel ---------- */

// `shade(x, y, z, aa, out)` écrit [rouge, vert, bleu, relief] (0 à 1) dans `out`.
// `aa` est la taille angulaire d'un pixel, pour adoucir les bords.
function sphereMaps(shade) {
  const makeCanvas = () => Object.assign(document.createElement('canvas'), { width: WIDTH, height: HEIGHT });
  const colorCanvas = makeCanvas();
  const bumpCanvas = makeCanvas();
  const colorCtx = colorCanvas.getContext('2d');
  const bumpCtx = bumpCanvas.getContext('2d');
  const color = colorCtx.createImageData(WIDTH, HEIGHT);
  const bump = bumpCtx.createImageData(WIDTH, HEIGHT);
  const out = [0, 0, 0, 0];
  const aa = Math.PI / HEIGHT;

  for (let py = 0; py < HEIGHT; py++) {
    const theta = ((py + 0.5) / HEIGHT) * Math.PI;
    const sin = Math.sin(theta);
    const cos = Math.cos(theta);
    for (let px = 0; px < WIDTH; px++) {
      const phi = ((px + 0.5) / WIDTH) * Math.PI * 2;
      shade(-Math.cos(phi) * sin, cos, Math.sin(phi) * sin, aa, out);
      const i = (py * WIDTH + px) * 4;
      for (let c = 0; c < 3; c++) {
        color.data[i + c] = out[c] * 255;
        bump.data[i + c] = out[3] * 255;
      }
      color.data[i + 3] = 255;
      bump.data[i + 3] = 255;
    }
  }
  colorCtx.putImageData(color, 0, 0);
  bumpCtx.putImageData(bump, 0, 0);

  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;
  return { map, bumpMap: new THREE.CanvasTexture(bumpCanvas) };
}

// Ligne antialiasée de demi-largeur `width`, à la distance angulaire `d`.
const line = (d, width, aa) => 1 - smoothstep(width - aa, width + aa, d);

/* ---------- Les trois ballons ---------- */

// Football : icosaèdre tronqué (12 pentagones noirs, 20 hexagones blancs).
export function footballMaps() {
  const ico = new THREE.IcosahedronGeometry(1, 0);
  const position = ico.getAttribute('position');
  const pentagons = [];
  const hexagons = [];
  for (let i = 0; i < position.count; i++) {
    const v = new THREE.Vector3().fromBufferAttribute(position, i).normalize();
    if (!pentagons.some((p) => p.distanceTo(v) < 1e-3)) pentagons.push(v);
  }
  for (let i = 0; i < position.count; i += 3) {
    const center = new THREE.Vector3();
    for (let k = 0; k < 3; k++) center.add(new THREE.Vector3().fromBufferAttribute(position, i + k));
    hexagons.push(center.normalize());
  }
  // Distance centre-face de l'icosaèdre tronqué : le rayon touche la face qui maximise dot / distance.
  const faces = [
    ...pentagons.map((n) => ({ n, inv: 1 / 2.3277, dark: true })),
    ...hexagons.map((n) => ({ n, inv: 1 / 2.2672, dark: false })),
  ];

  return sphereMaps((x, y, z, aa, out) => {
    let first = -Infinity;
    let second = -Infinity;
    let dark = false;
    for (const f of faces) {
      const s = (x * f.n.x + y * f.n.y + z * f.n.z) * f.inv;
      if (s > first) {
        second = first;
        first = s;
        dark = f.dark;
      } else if (s > second) second = s;
    }
    const toSeam = (first - second) / 0.29;
    const seam = line(toSeam, 0.011, aa);
    const grain = noise3(x * 90, y * 90, z * 90);
    const base = dark ? [0.06, 0.07, 0.09] : [0.95, 0.95, 0.93];
    for (let c = 0; c < 3; c++) out[c] = lerp(base[c] * (0.96 + grain * 0.04), dark ? 0.03 : 0.42, seam);
    out[3] = (0.25 + 0.65 * smoothstep(0, 0.09, toSeam) + grain * 0.1) * (1 - seam * 0.85);
  });
}

// Basket : deux grands cercles, deux coutures courbes et un cuir à picots.
export function basketballMaps() {
  return sphereMaps((x, y, z, aa, out) => {
    const ax = Math.min(1, Math.abs(x));
    const meridian = Math.asin(ax);
    const equator = Math.asin(Math.min(1, Math.abs(y)));
    const curve = Math.abs(Math.acos(ax) - (0.86 + 0.32 * y * y));
    const seam = line(Math.min(meridian, equator, curve), 0.017, aa);
    const pebble = smoothstep(0.35, 0.8, noise3(x * 110, y * 110, z * 110));
    const tone = 0.9 + 0.1 * noise3(x * 6 + 7, y * 6, z * 6);
    out[0] = lerp(0.82 * tone, 0.07, seam);
    out[1] = lerp(0.33 * tone - pebble * 0.03, 0.05, seam);
    out[2] = lerp(0.1 * tone, 0.04, seam);
    out[3] = (0.55 + 0.35 * pebble) * (1 - seam * 0.9);
  });
}

// Tennis : une seule couture fermée qui serpente sur la sphère, et du feutre.
export function tennisMaps() {
  const COUNT = 256;
  const a = 0.68;
  const b = 1 - a;
  const c = 2 * Math.sqrt(a * b);
  const curve = Array.from({ length: COUNT }, (_, i) => {
    const t = (i / COUNT) * Math.PI * 2;
    return [a * Math.cos(t) + b * Math.cos(3 * t), a * Math.sin(t) - b * Math.sin(3 * t), c * Math.sin(2 * t)];
  });
  const dot = (i, x, y, z) => {
    const p = curve[(i + COUNT) % COUNT];
    return p[0] * x + p[1] * y + p[2] * z;
  };

  return sphereMaps((x, y, z, aa, out) => {
    // Point de couture le plus proche : recherche grossière, puis affinée autour du meilleur.
    let best = -2;
    let bestIndex = 0;
    for (let i = 0; i < COUNT; i += 8) {
      const d = dot(i, x, y, z);
      if (d > best) {
        best = d;
        bestIndex = i;
      }
    }
    for (let i = bestIndex - 8; i <= bestIndex + 8; i++) best = Math.max(best, dot(i, x, y, z));
    const d = Math.acos(Math.min(1, best));
    const seam = line(d, 0.026, aa);
    const fuzz = noise3(x * 140, y * 140, z * 140) * 0.6 + noise3(x * 30, y * 30, z * 30) * 0.4;
    out[0] = lerp(0.74 + fuzz * 0.1, 0.97, seam);
    out[1] = lerp(0.86 + fuzz * 0.08, 0.97, seam);
    out[2] = lerp(0.05 + fuzz * 0.06, 0.92, seam);
    out[3] = (0.5 + fuzz * 0.4) * (1 - line(d, 0.05, aa * 4) * 0.5);
  });
}
