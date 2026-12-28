import * as THREE from 'three';
import { basketballMaps, footballMaps, tennisMaps } from './sphereTextures.js';
import { createMedal } from './medal.js';

function createBall(maps, material) {
  return new THREE.Mesh(
    new THREE.SphereGeometry(1, 96, 64),
    new THREE.MeshPhysicalMaterial({ ...maps, ...material }),
  );
}

// Un objet 3D par sport, tous de rayon 1 et centrés sur l'origine.
// Pour ajouter un sport : une ligne ici, une entrée dans data/sports.js.
export const createModel = {
  football: () => createBall(footballMaps(), { roughness: 0.42, clearcoat: 0.6, clearcoatRoughness: 0.35, bumpScale: 2.5 }),
  basketball: () => createBall(basketballMaps(), { roughness: 0.66, bumpScale: 1.4 }),
  tennis: () => createBall(tennisMaps(), { roughness: 0.92, bumpScale: 2, sheen: 0.45, sheenRoughness: 0.7, sheenColor: 0xe4ff5c }),
  athletisme: createMedal,
};
