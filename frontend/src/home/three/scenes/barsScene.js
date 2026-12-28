import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { easeOut, lerp, squashAfter } from '../motion.js';
import { outlineMaterial, outlined, toonMaterial } from '../toon.js';

// Football : six barres sortent de la pelouse, le ballon rebondit de l'une à l'autre.
// Au survol d'une barre, le ballon saute dessus.

const SPACING = 0.66;
const BAR = 0.46;
const BALL = 0.5;
const TALLEST = 1.56; // hauteur de la plus grande barre
const FIRST_HOP = 0.55;
const HOP_DURATION = 0.34;
const JUMP_HEIGHT = 0.55;

// Le dessus est plus sombre que la face, pour lire le volume malgré les aplats.
function barMaterials(color) {
  const face = toonMaterial({ color });
  const top = toonMaterial({ color: new THREE.Color(color).multiplyScalar(0.62) });
  return [face, face, top, face, face, face];
}

export function createBarsScene({ story, colors }) {
  const group = new THREE.Group();
  const highest = Math.max(...story.values.map((v) => v.value));
  const heights = story.values.map((v) => (v.value / highest) * TALLEST);
  const xOf = (i) => (i - (heights.length - 1) / 2) * SPACING;
  const actor = { position: new THREE.Vector3(), scale: BALL, roll: 0, squash: 1 };
  const outline = outlineMaterial();

  const bars = heights.map((height, i) => {
    const isLast = i === heights.length - 1;
    const bar = outlined(
      new THREE.Mesh(
        new RoundedBoxGeometry(BAR, 1, BAR, 3, 0.05).translate(0, 0.5, 0),
        barMaterials(isLast ? colors.highlight : colors.data),
      ),
      outline,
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
      // Écrasé juste après un atterrissage : au départ du saut suivant, ou à l'arrivée du dernier.
      actor.squash = squashAfter(t < 1 ? time - hop.start : time - hop.start - hop.duration);
      actor.roll = t < 1 ? Math.sign(xOf(hop.to) - fromX) * 7 : 0;
    },
  };
  scene.restart();
  return scene;
}
