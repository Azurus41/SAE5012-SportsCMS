import * as THREE from 'three';
import { outlined, toonMaterial } from '../toon.js';

// Médaille façon jeu d'arcade : disque épais, étoile en relief et ruban à rayures.

const GOLD = '#ffc629';
const DARK_GOLD = '#e08a00';
const BLUE = '#1f4bff';

const disk = (radius, depth, color) =>
  new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, depth, 64).rotateX(Math.PI / 2), toonMaterial({ color }));

function starShape(outer, inner) {
  const shape = new THREE.Shape();
  for (let i = 0; i < 10; i++) {
    const radius = i % 2 ? inner : outer;
    const angle = Math.PI / 2 + (i * Math.PI) / 5;
    shape[i ? 'lineTo' : 'moveTo'](Math.cos(angle) * radius, Math.sin(angle) * radius);
  }
  return shape.closePath();
}

// Bande de ruban : part de l'anneau et monte en biais. `side` vaut -1 (gauche) ou 1 (droite).
function ribbon(side, width, depth, color) {
  const bottom = 0.16 * side;
  const top = 0.72 * side;
  const shape = new THREE.Shape([
    new THREE.Vector2(bottom - width / 2, 0.95),
    new THREE.Vector2(bottom + width / 2, 0.95),
    new THREE.Vector2(top + width / 2, 2.1),
    new THREE.Vector2(top - width / 2, 2.1),
  ]);
  const geometry = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false }).translate(0, 0, -depth / 2);
  return new THREE.Mesh(geometry, toonMaterial({ color }));
}

export function createMedal(outline) {
  const medal = new THREE.Group();
  const star = new THREE.Mesh(
    new THREE.ExtrudeGeometry(starShape(0.52, 0.24), { depth: 0.34, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 2 })
      .translate(0, 0, -0.17),
    toonMaterial({ color: '#fff1b8' }),
  );
  medal.add(
    outlined(disk(1, 0.24, GOLD), outline),
    disk(0.8, 0.27, DARK_GOLD),
    disk(0.73, 0.29, GOLD),
    star,
    outlined(ribbon(-1, 0.46, 0.08, BLUE), outline),
    outlined(ribbon(1, 0.46, 0.08, BLUE), outline),
    ribbon(-1, 0.14, 0.11, '#ffffff'),
    ribbon(1, 0.14, 0.11, '#ffffff'),
  );
  return medal;
}
