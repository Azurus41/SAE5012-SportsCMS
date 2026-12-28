import * as THREE from 'three';
import { clamp01, easeOut, lerp, smoothstep, squashAfter } from '../motion.js';
import { outlineMaterial, outlined, toonMaterial } from '../toon.js';

// Sport sans jeu de données : l'objet s'arrête à côté de barres vides, qui invitent à en apporter.
// Au basket, le ballon marque d'abord un panier.

const OBJECT = 0.46;
const HOOP = { x: 0.95, y: 1.95, z: -0.35, radius: 0.6 };
const GHOST_HEIGHTS = [0.5, 0.85, 0.65, 1.15];
const RELEASE = 0.35;
const THROUGH = 1.15; // instant où le ballon traverse le cercle
const FLOOR_HIT = 1.6;

export function createEmptyScene({ key, colors }) {
  const group = new THREE.Group();
  const actor = { position: new THREE.Vector3(), scale: OBJECT, roll: 0, squash: 1 };
  const hoop = key === 'basketball' ? createHoop() : null;
  if (hoop) group.add(hoop.root);

  const ghostMaterial = new THREE.LineBasicMaterial({ color: colors.line, transparent: true, opacity: 0 });
  GHOST_HEIGHTS.forEach((height, i) => {
    const edges = new THREE.EdgesGeometry(new THREE.BoxGeometry(0.4, height, 0.4));
    const ghost = new THREE.LineSegments(edges, ghostMaterial);
    ghost.position.set(-1.75 + i * 0.52, height / 2, 0);
    group.add(ghost);
  });

  const label = { text: 'Vos données ici', detail: 'CSV, JSON ou API', anchor: new THREE.Vector3(-0.97, 0, 0.35), visible: false };
  const start = new THREE.Vector3(-1.2, 0.9, 1);

  return {
    group,
    actor,
    labels: [label],
    targets: [],
    restart() {},
    select() {},

    update(time) {
      hoop?.update(time);
      ghostMaterial.opacity = smoothstep(1.7, 2.3, time);
      label.visible = time > 2;

      if (time < THROUGH) {
        // Tir en cloche.
        const t = clamp01((time - RELEASE) / (THROUGH - RELEASE));
        actor.position.set(
          lerp(start.x, HOOP.x, t),
          lerp(start.y, HOOP.y, t) + Math.sin(t * Math.PI) * 0.85,
          lerp(start.z, HOOP.z, t),
        );
      } else if (time < FLOOR_HIT) {
        const t = clamp01((time - THROUGH) / (FLOOR_HIT - THROUGH));
        actor.position.set(HOOP.x, lerp(HOOP.y, OBJECT, t * t), HOOP.z);
      } else {
        const t = clamp01((time - FLOOR_HIT) / 1.1);
        const bounce = Math.abs(Math.sin(t * Math.PI * 2)) * 0.5 * (1 - t);
        actor.position.set(HOOP.x, OBJECT + bounce, lerp(HOOP.z, 0.35, easeOut(t)));
      }
      actor.squash = squashAfter(time - FLOOR_HIT);
      actor.roll = time < FLOOR_HIT + 1.1 ? -4 : 0;
    },
  };
}

function createHoop() {
  const root = new THREE.Group();
  root.position.set(HOOP.x, HOOP.y, HOOP.z);
  const outline = outlineMaterial();
  const back = -HOOP.radius - 0.16;

  const rim = outlined(
    new THREE.Mesh(new THREE.TorusGeometry(HOOP.radius, 0.045, 12, 64), toonMaterial({ color: '#ff3d1f' })),
    outline,
  );
  rim.rotation.x = Math.PI / 2;
  const board = outlined(new THREE.Mesh(new THREE.BoxGeometry(1.7, 1, 0.06), toonMaterial({ color: '#ffffff' })), outline);
  board.position.set(0, 0.42, back);
  const target = new THREE.LineSegments(
    new THREE.EdgesGeometry(new THREE.PlaneGeometry(0.6, 0.42)),
    new THREE.LineBasicMaterial({ color: '#0d0f12' }),
  );
  target.position.set(0, 0.3, back + 0.04);
  const net = createNet();
  root.add(rim, board, target, net);

  return {
    root,
    update(time) {
      root.scale.setScalar(Math.max(0.001, easeOut(time / 0.45)));
      // Le filet s'étire quand le ballon passe.
      const swish = Math.sin(clamp01((time - THROUGH) / 0.4) * Math.PI);
      net.scale.set(1 - swish * 0.12, 1 + swish * 0.35, 1 - swish * 0.12);
    },
  };
}

// Filet en losanges, suspendu au cercle (origine en haut).
function createNet() {
  const KNOTS = 12;
  const levels = [[HOOP.radius, 0], [0.52, -0.2], [0.46, -0.4], [0.42, -0.6]];
  const knot = (level, i) => {
    const [radius, y] = levels[level];
    const angle = ((i + (level % 2) * 0.5) / KNOTS) * Math.PI * 2;
    return new THREE.Vector3(Math.cos(angle) * radius, y, Math.sin(angle) * radius);
  };
  const points = [];
  for (let level = 0; level < levels.length - 1; level++) {
    const shift = level % 2;
    for (let i = 0; i < KNOTS; i++) {
      points.push(knot(level, i), knot(level + 1, i - 1 + shift), knot(level, i), knot(level + 1, i + shift));
    }
  }
  return new THREE.LineSegments(
    new THREE.BufferGeometry().setFromPoints(points),
    new THREE.LineBasicMaterial({ color: '#ffffff' }),
  );
}
