import * as THREE from 'three';

// WebGL ne sait dessiner que des lignes de 1 px : les marquages au sol sont donc de fines bandes.
// Chaque tracé est une liste de points [x, z], posée à plat sur le sol.

const arc = (cx, cz, rx, rz, from, to, steps = 64) =>
  Array.from({ length: steps + 1 }, (_, i) => {
    const a = from + ((to - from) * i) / steps;
    return [cx + Math.cos(a) * rx, cz + Math.sin(a) * rz];
  });
const rect = (x1, z1, x2, z2) => [[x1, z1], [x2, z1], [x2, z2], [x1, z2], [x1, z1]];
const TURN = Math.PI * 2;

// Couloir de piste : deux lignes droites et deux virages.
const lane = (halfLength, radius) => [
  ...arc(halfLength, 0, radius, radius, -Math.PI / 2, Math.PI / 2),
  ...arc(-halfLength, 0, radius, radius, Math.PI / 2, (3 * Math.PI) / 2),
  [halfLength, -radius],
];

const FIELD_PATHS = {
  football: [
    arc(0, 0, 1.5, 1.5, 0, TURN), [[0, -4], [0, 4]], rect(-7, -4, 7, 4),
    rect(-7, -2.2, -4.8, 2.2), rect(7, -2.2, 4.8, 2.2), rect(-7, -1, -6.2, 1), rect(7, -1, 6.2, 1),
  ],
  basketball: [
    arc(0, 0, 1.3, 1.3, 0, TURN), [[0, -4], [0, 4]], rect(-7, -4, 7, 4),
    rect(-7, -1.3, -4, 1.3), rect(7, -1.3, 4, 1.3),
    arc(-5.8, 0, 3.4, 3.4, -Math.PI / 2, Math.PI / 2), arc(5.8, 0, 3.4, 3.4, Math.PI / 2, (3 * Math.PI) / 2),
  ],
  tennis: [
    [[0, -4], [0, 4]], rect(-7, -3.6, 7, 3.6), [[-7, -2.7], [7, -2.7]], [[-7, 2.7], [7, 2.7]],
    [[-3.8, -2.7], [-3.8, 2.7]], [[3.8, -2.7], [3.8, 2.7]], [[-3.8, 0], [3.8, 0]],
  ],
  athletisme: [1.4, 1.95, 2.5, 3.05, 3.6, 4.15].map((radius) => lane(3, radius)),
};

// Transforme un tracé en bande de `width`, découpée en petits quadrilatères (2 triangles chacun).
function pushStroke(points, width, out) {
  for (let i = 0; i < points.length - 1; i++) {
    const [x1, z1] = points[i];
    const [x2, z2] = points[i + 1];
    const length = Math.hypot(x2 - x1, z2 - z1) || 1;
    const nx = (-(z2 - z1) / length) * (width / 2);
    const nz = ((x2 - x1) / length) * (width / 2);
    // Les longues lignes sont subdivisées pour que le tracé progresse régulièrement.
    const parts = Math.max(1, Math.round(length / 0.25));
    for (let k = 0; k < parts; k++) {
      const ax = x1 + ((x2 - x1) * k) / parts;
      const az = z1 + ((z2 - z1) * k) / parts;
      const bx = x1 + ((x2 - x1) * (k + 1)) / parts;
      const bz = z1 + ((z2 - z1) * (k + 1)) / parts;
      out.push(ax - nx, 0, az - nz, ax + nx, 0, az + nz, bx + nx, 0, bz + nz);
      out.push(ax - nx, 0, az - nz, bx + nx, 0, bz + nz, bx - nx, 0, bz - nz);
    }
  }
}

function strokeMesh(paths, width, color) {
  const vertices = [];
  paths.forEach((path) => pushStroke(path, width, vertices));
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
  const material = new THREE.MeshBasicMaterial({
    color, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false, fog: false, toneMapped: false,
  });
  return new THREE.Mesh(geometry, material);
}

export const createField = (key, color) => strokeMesh(FIELD_PATHS[key], 0.035, color);

// La roue : un cercle gradué, comme un cadran, qui tourne avec les objets.
export function createWheelRing(color) {
  const paths = [arc(0, 0, 1, 1, 0, TURN, 160)];
  for (let i = 0; i < 72; i++) {
    const a = (i / 72) * TURN;
    const inner = i % 18 === 0 ? 0.9 : 0.965;
    paths.push([[Math.cos(a) * inner, Math.sin(a) * inner], [Math.cos(a), Math.sin(a)]]);
  }
  return strokeMesh(paths, 0.007, color);
}

// Dessine le tracé de 0 (rien) à 1 (complet) : animation « M01, le tracé ».
export function setStrokeProgress(mesh, progress) {
  const triangles = mesh.geometry.getAttribute('position').count / 3;
  mesh.geometry.setDrawRange(0, Math.floor(triangles * progress) * 3);
}
