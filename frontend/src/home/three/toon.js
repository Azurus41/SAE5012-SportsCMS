import * as THREE from 'three';
import { INK } from '../palette.js';

// Le style « arcade » de toute la 3D : couleurs en aplat, ombre en paliers et contour épais.

// Trois paliers de lumière (ombre, demi-ton, plein) au lieu d'un dégradé réaliste.
const LIGHT_STEPS = new Uint8Array([70, 70, 70, 70, 70, 165, 255, 255]);
const ramp = new THREE.DataTexture(LIGHT_STEPS, LIGHT_STEPS.length, 1, THREE.RedFormat);
ramp.needsUpdate = true;

export const toonMaterial = (options) => new THREE.MeshToonMaterial({ gradientMap: ramp, ...options });

// Contour : une copie de l'objet, gonflée de `thickness` et vue de l'intérieur.
// Petit shader maison, car Three.js n'a pas de contour d'épaisseur constante quand l'objet est étiré.
export function outlineMaterial(color = INK, thickness = 0.035) {
  return new THREE.ShaderMaterial({
    side: THREE.BackSide,
    uniforms: { color: { value: new THREE.Color(color) }, thickness: { value: thickness } },
    vertexShader: `
      uniform float thickness;
      void main() {
        vec4 viewPosition = modelViewMatrix * vec4(position, 1.0);
        viewPosition.xyz += normalize(normalMatrix * normal) * length(normal) * thickness;
        gl_Position = projectionMatrix * viewPosition;
      }`,
    fragmentShader: `
      uniform vec3 color;
      void main() {
        gl_FragColor = vec4(color, 1.0);
        #include <colorspace_fragment>
      }`,
  });
}

// Copie de la géométrie qui sert au contour. À un angle vif, plusieurs faces partagent le même point :
// on additionne leurs directions, sinon le contour s'ouvre aux coins.
function shellOf(geometry) {
  const shell = geometry.clone();
  const position = shell.getAttribute('position');
  const normal = shell.getAttribute('normal');
  const directions = new Map(); // point de l'espace -> directions différentes des faces qui s'y touchent
  const keyOf = (i) => [position.getX(i), position.getY(i), position.getZ(i)].map((v) => Math.round(v * 1e3)).join();

  for (let i = 0; i < position.count; i++) {
    const key = keyOf(i);
    const direction = new THREE.Vector3().fromBufferAttribute(normal, i);
    const known = directions.get(key) ?? [];
    if (!known.some((other) => other.dot(direction) > 0.9)) known.push(direction);
    directions.set(key, known);
  }
  for (let i = 0; i < position.count; i++) {
    const sum = directions.get(keyOf(i)).reduce((total, direction) => total.add(direction), new THREE.Vector3());
    normal.setXYZ(i, sum.x, sum.y, sum.z);
  }
  return shell;
}

// Objet plein + contour, réunis pour être déplacés ensemble.
export function outlined(mesh, material) {
  const outline = new THREE.Mesh(shellOf(mesh.geometry), material);
  outline.raycast = () => {}; // le contour ne compte pas pour la souris
  mesh.add(outline);
  return mesh;
}

// Lumières réglées pour qu'une face éclairée ait exactement sa couleur d'origine (Three.js divise par PI).
export function addToonLights(scene) {
  const key = new THREE.DirectionalLight(0xffffff, 0.62 * Math.PI);
  key.position.set(-3, 5, 6);
  const ambient = new THREE.AmbientLight(0xffffff, 0.38 * Math.PI);
  scene.add(key, ambient);
}
