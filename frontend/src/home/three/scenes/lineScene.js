import * as THREE from 'three';
import { clamp01, easeOut } from '../motion.js';
import { outlineMaterial, outlined, toonMaterial } from '../toon.js';

// Athlétisme : la médaille trace la courbe des quatre tours et s'arrête sur le dernier.
// Au survol d'un tour, la médaille y retourne.

const MEDAL = 0.42;
const SPACING = 1.05;
const START = 0.6;
const DURATION = 1.7;

export function createLineScene({ story, colors }) {
  const group = new THREE.Group();
  const actor = { position: new THREE.Vector3(), scale: MEDAL, roll: 0, squash: 1 };
  const outline = outlineMaterial();
  const seconds = story.values.map((v) => v.value);
  const slowest = Math.max(...seconds);
  const spread = slowest - Math.min(...seconds) || 1;
  // Plus le tour est rapide, plus le point est haut.
  const points = seconds.map(
    (s, i) => new THREE.Vector3((i - (seconds.length - 1) / 2) * SPACING, 0.65 + ((slowest - s) / spread) * 1.05, 0),
  );
  const lastIndex = points.length - 1;

  const lineMaterial = toonMaterial({ color: colors.data });
  const up = new THREE.Vector3(0, 1, 0);
  const segments = points.slice(0, -1).map((from, i) => {
    const to = points[i + 1];
    const length = from.distanceTo(to);
    const segment = outlined(
      new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, length, 16).translate(0, length / 2, 0), lineMaterial),
      outline,
    );
    segment.position.copy(from);
    segment.quaternion.setFromUnitVectors(up, to.clone().sub(from).normalize());
    group.add(segment);
    return segment;
  });

  const dots = points.map((point, i) => {
    const dot = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.12, 24, 16), lineMaterial), outline);
    const stem = new THREE.Mesh(
      new THREE.BoxGeometry(0.012, point.y, 0.012),
      new THREE.MeshBasicMaterial({ color: colors.line, transparent: true, opacity: 0.45, toneMapped: false }),
    );
    // Colonne invisible : survoler n'importe où au-dessus du tour suffit.
    const hit = new THREE.Mesh(new THREE.BoxGeometry(SPACING * 0.9, 2.6, 0.3), new THREE.MeshBasicMaterial({ visible: false }));
    dot.position.copy(point);
    stem.position.set(point.x, point.y / 2, 0);
    hit.position.set(point.x, 1.1, 0);
    hit.userData.index = i;
    group.add(dot, stem, hit);
    return { dot, stem, hit };
  });

  const labels = story.values.map((v, i) => ({
    text: v.display,
    detail: v.label,
    anchor: new THREE.Vector3(points[i].x, 0, 0.1),
    visible: false,
  }));

  // Position sur la courbe : 0 = premier tour, 3 = dernier tour.
  const pointAt = (progress) => {
    const i = Math.min(lastIndex - 1, Math.floor(progress));
    return new THREE.Vector3().lerpVectors(points[i], points[i + 1], progress - i);
  };

  let trip; // déplacement demandé au survol : { from, to, start }

  const scene = {
    group,
    actor,
    labels,
    targets: dots.map((d) => d.hit),

    restart() {
      trip = null;
    },

    select(index, time) {
      if (time < START + DURATION) return;
      const current = trip ? this.progress : lastIndex;
      if (trip?.to === index) return;
      trip = { from: current, to: index, start: time };
    },

    update(time) {
      const drawn = clamp01((time - START) / DURATION) * lastIndex;
      this.progress = trip
        ? trip.from + (trip.to - trip.from) * easeOut((time - trip.start) / 0.7)
        : drawn;

      segments.forEach((segment, i) => (segment.scale.y = Math.max(0.001, clamp01(drawn - i))));
      dots.forEach(({ dot, stem }, i) => {
        const shown = time > START && drawn >= i - 0.02;
        dot.visible = shown;
        stem.visible = shown;
        labels[i].visible = shown;
      });

      actor.position.copy(pointAt(this.progress));
      actor.position.z = 0.16;
    },
  };
  return scene;
}
