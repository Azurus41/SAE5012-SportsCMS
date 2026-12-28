import * as THREE from 'three';
import { clamp01, easeOut, lerp, smoothstep } from '../motion.js';

// Basket : le ballon marque un panier, puis s'arrête à côté de barres vides.
// Le site n'a pas encore de données basket : les contours invitent à en apporter.

const BALL = 0.46;
const HOOP = { x: 0.95, y: 1.95, z: -0.35, radius: 0.6 };
const GHOST_HEIGHTS = [0.5, 0.85, 0.65, 1.15];
const RELEASE = 0.35;
const THROUGH = 1.15; // instant où le ballon traverse le cercle
const FLOOR_HIT = 1.6;

export function createHoopScene({ story, colors }) {
  const group = new THREE.Group();
  const actor = { position: new THREE.Vector3(), scale: BALL, roll: 0 };

  /* ---------- Panier ---------- */
  const hoop = new THREE.Group();
  hoop.position.set(HOOP.x, HOOP.y, HOOP.z);
  const metal = new THREE.MeshStandardMaterial({ color: 0xd8401f, metalness: 0.4, roughness: 0.4 });
  const rim = new THREE.Mesh(new THREE.TorusGeometry(HOOP.radius, 0.03, 12, 64), metal);
  rim.rotation.x = Math.PI / 2;
  const board = new THREE.Mesh(
    new THREE.BoxGeometry(1.7, 1, 0.05),
    new THREE.MeshPhysicalMaterial({ color: 0xf3f1ea, roughness: 0.25, clearcoat: 1 }),
  );
  board.position.set(0, 0.42, -HOOP.radius - 0.16);
  const target = new THREE.LineSegments(
    new THREE.EdgesGeometry(new THREE.PlaneGeometry(0.6, 0.42)),
    new THREE.LineBasicMaterial({ color: 0x0d0f12 }),
  );
  target.position.set(0, 0.3, -HOOP.radius - 0.13);
  const net = createNet();
  hoop.add(rim, board, target, net);
  group.add(hoop);

  /* ---------- Emplacements vides ---------- */
  const ghostMaterial = new THREE.LineBasicMaterial({ color: colors.line, transparent: true, opacity: 0 });
  GHOST_HEIGHTS.forEach((height, i) => {
    const box = new THREE.BoxGeometry(0.4, height, 0.4);
    const ghost = new THREE.LineSegments(new THREE.EdgesGeometry(box), ghostMaterial);
    ghost.position.set(-1.75 + i * 0.52, height / 2, 0);
    group.add(ghost);
  });

  const label = { text: story.emptyTitle, detail: story.emptyDetail, anchor: new THREE.Vector3(-0.97, 0, 0.35), visible: false };

  return {
    group,
    actor,
    labels: [label],
    targets: [],
    restart() {},
    select() {},

    update(time) {
      hoop.scale.setScalar(Math.max(0.001, easeOut(time / 0.45)));
      ghostMaterial.opacity = smoothstep(1.7, 2.3, time);
      label.visible = time > 2;

      // Le filet s'étire quand le ballon passe.
      const swish = Math.sin(clamp01((time - THROUGH) / 0.4) * Math.PI);
      net.scale.set(1 - swish * 0.12, 1 + swish * 0.35, 1 - swish * 0.12);

      const start = new THREE.Vector3(-1.2, 0.9, 1);
      if (time < THROUGH) {
        const t = clamp01((time - RELEASE) / (THROUGH - RELEASE));
        actor.position.set(
          lerp(start.x, HOOP.x, t),
          lerp(start.y, HOOP.y, t) + Math.sin(t * Math.PI) * 0.85,
          lerp(start.z, HOOP.z, t),
        );
      } else if (time < FLOOR_HIT) {
        const t = clamp01((time - THROUGH) / (FLOOR_HIT - THROUGH));
        actor.position.set(HOOP.x, lerp(HOOP.y, BALL, t * t), HOOP.z);
      } else {
        const t = clamp01((time - FLOOR_HIT) / 1.1);
        const bounce = Math.abs(Math.sin(t * Math.PI * 2)) * 0.5 * (1 - t);
        actor.position.set(HOOP.x, BALL + bounce, lerp(HOOP.z, 0.35, easeOut(t)));
      }
      actor.roll = time < FLOOR_HIT + 1.1 ? -4 : 0;
    },
  };
}

// Filet en losanges, suspendu au cercle (origine en haut).
function createNet() {
  const KNOTS = 16;
  const levels = [[HOOP.radius, 0], [0.52, -0.2], [0.46, -0.4], [0.42, -0.6]];
  const knot = (level, i) => {
    const [radius, y] = levels[level];
    const a = ((i + (level % 2) * 0.5) / KNOTS) * Math.PI * 2;
    return new THREE.Vector3(Math.cos(a) * radius, y, Math.sin(a) * radius);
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
    new THREE.LineBasicMaterial({ color: 0xf3f1ea }),
  );
}
