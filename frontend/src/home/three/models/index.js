import * as THREE from 'three';
import { outlined, toonMaterial } from '../toon.js';
import { basketballTexture, footballTexture, tennisTexture } from './ballTextures.js';
import { createMedal } from './medal.js';

const createBall = (texture) => async (outline) =>
  outlined(new THREE.Mesh(new THREE.SphereGeometry(1, 64, 48), toonMaterial({ map: await texture() })), outline);

// Un objet 3D par sport, de rayon 1 et centré sur l'origine. `outline` est la matière de son contour.
// À appeler avec `await` : les dessins des ballons demandent un peu de temps.
// Pour ajouter un sport : une ligne ici, une entrée dans home/sports.js.
export const createModel = {
  football: createBall(footballTexture),
  basketball: createBall(basketballTexture),
  tennis: createBall(tennisTexture),
  athletisme: createMedal,
};

// Reflet de bande dessinée : deux taches blanches posées sur la balle, qui ne tournent pas avec elle.
export function createGlint() {
  const material = new THREE.MeshBasicMaterial({ color: 0xffffff, fog: false });
  const spot = (centerX, centerY, width, height) => {
    const geometry = new THREE.CircleGeometry(1, 32);
    const position = geometry.getAttribute('position');
    const point = new THREE.Vector3();
    for (let i = 0; i < position.count; i++) {
      const u = position.getX(i) * width;
      const v = position.getY(i) * height;
      // Tache inclinée à 45°, puis plaquée sur la sphère.
      point.set(centerX + (u - v) * 0.707, centerY + (u + v) * 0.707, 0.72).normalize().multiplyScalar(1.012);
      position.setXYZ(i, point.x, point.y, point.z);
    }
    const mesh = new THREE.Mesh(geometry, material);
    mesh.raycast = () => {};
    return mesh;
  };
  const glint = new THREE.Group();
  glint.add(spot(-0.42, 0.5, 0.2, 0.085), spot(-0.68, 0.22, 0.055, 0.055));
  return glint;
}
