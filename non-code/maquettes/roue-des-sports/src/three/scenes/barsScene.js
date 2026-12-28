import * as THREE from 'three';
import { easeOut, lerp } from '../motion.js';

// Football : six barres sortent de la pelouse, le ballon rebondit de l'une à l'autre.
// Au survol d'une barre, le ballon saute dessus.

const SPACING = 0.66;
const BAR = 0.46;
const BALL = 0.5;
const HEIGHT_PER_UNIT = 0.15;
const FIRST_HOP = 0.55;
const HOP_DURATION = 0.34;
const JUMP_HEIGHT = 0.55;

export function createBarsScene({ story, colors }) {
  const group = new THREE.Group();
  const heights = story.values.map((v) => v.value * HEIGHT_PER_UNIT);
  const xOf = (i) => (i - (heights.length - 1) / 2) * SPACING;
  const actor = { position: new THREE.Vector3(), scale: BALL, roll: 0 };

  const bars = heights.map((height, i) => {
    const isLast = i === heights.length - 1;
    const bar = new THREE.Mesh(
      new THREE.BoxGeometry(BAR, 1, BAR).translate(0, 0.5, 0),
      new THREE.MeshStandardMaterial({ color: isLast ? colors.highlight : colors.data, roughness: 0.55 }),
    );
    bar.position.x = xOf(i);
    bar.userData.index = i;
    group.add(bar);
    return bar;
  });

  const labels = story.values.map((v, i) => ({
    text: v.display,
    detail: v.label,
    anchor: new THREE.Vector3(xOf(i), 0, BAR / 2 + 0.12),
    visible: false,
  }));

  let hop; // saut en cours : { from, to, start, duration }

  const scene = {
    group,
    actor,
    labels,
    targets: bars,

    restart() {
      hop = { from: -1, to: 0, start: FIRST_HOP - HOP_DURATION, duration: HOP_DURATION };
      labels.forEach((l) => (l.visible = false));
    },

    select(index, time) {
      const introIsOver = hop.to === heights.length - 1 || hop.manual;
      const hopIsOver = time >= hop.start + hop.duration;
      if (!introIsOver || !hopIsOver || index === hop.to) return;
      hop = { from: hop.to, to: index, start: time, duration: 0.5, manual: true };
    },

    update(time) {
      // Pendant l'introduction, un saut terminé enchaîne sur la barre suivante.
      while (!hop.manual && time > hop.start + hop.duration && hop.to < heights.length - 1) {
        hop = { from: hop.to, to: hop.to + 1, start: hop.start + hop.duration, duration: HOP_DURATION };
      }

      bars.forEach((bar, i) => {
        const landing = FIRST_HOP + i * HOP_DURATION;
        const grown = easeOut((time - landing + 0.25) / 0.3);
        bar.scale.y = Math.max(0.001, heights[i] * grown);
        labels[i].visible = time > landing - 0.1;
      });

      const t = THREE.MathUtils.clamp((time - hop.start) / hop.duration, 0, 1);
      const topOf = (i) => (i < 0 ? 1.4 : heights[i]) + BALL;
      const fromX = hop.from < 0 ? xOf(0) - SPACING : xOf(hop.from);
      actor.position.set(
        lerp(fromX, xOf(hop.to), t),
        lerp(topOf(hop.from), topOf(hop.to), t) + Math.sin(t * Math.PI) * JUMP_HEIGHT,
        0,
      );
      actor.roll = t < 1 ? Math.sign(xOf(hop.to) - fromX) * 7 : 0;
    },
  };
  scene.restart();
  return scene;
}
