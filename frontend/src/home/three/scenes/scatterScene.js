import * as THREE from 'three';
import { formatNumber } from '../../../data/aggregate.js';
import { clamp01, easeOut, lerp, squashAfter } from '../motion.js';
import { outlineMaterial, outlined, toonMaterial } from '../toon.js';

// Tennis : la balle frappe le court, l'impact projette les points du nuage à leur place.
// Au survol d'un point, son détail s'affiche.

const BALL = 0.5;
const IMPACT = 0.75;
const REST = new THREE.Vector3(1.25, BALL, -0.9);
const IMPACT_POINT = new THREE.Vector3(-0.9, BALL, 0);
const PLOT = { left: -1.75, right: 1.75, bottom: 0.35, top: 2.35 };

export function createScatterScene({ story, colors }) {
  const group = new THREE.Group();
  const actor = { position: new THREE.Vector3(), scale: BALL, roll: 0, squash: 1 };
  const { x: xAxis, y: yAxis } = story;
  const toX = (v) => lerp(PLOT.left, PLOT.right, (v - xAxis.min) / (xAxis.max - xAxis.min));
  const toY = (v) => lerp(PLOT.bottom, PLOT.top, (v - yAxis.min) / (yAxis.max - yAxis.min));

  // Axes : deux fines barres.
  const axisMaterial = new THREE.MeshBasicMaterial({ color: colors.line, transparent: true, opacity: 0.7, toneMapped: false });
  const width = PLOT.right - PLOT.left + 0.2;
  const height = PLOT.top - PLOT.bottom + 0.2;
  const horizontal = new THREE.Mesh(new THREE.BoxGeometry(width, 0.015, 0.015).translate(width / 2, 0, 0), axisMaterial);
  horizontal.position.set(PLOT.left - 0.1, PLOT.bottom - 0.12, 0);
  const vertical = new THREE.Mesh(new THREE.BoxGeometry(0.015, height, 0.015).translate(0, height / 2, 0), axisMaterial);
  vertical.position.set(PLOT.left - 0.1, PLOT.bottom - 0.12, 0);
  group.add(horizontal, vertical);

  const dotGeometry = new THREE.SphereGeometry(0.08, 20, 14);
  const hitGeometry = new THREE.SphereGeometry(0.15, 8, 6); // zone de survol plus large que le point visible
  const hitMaterial = new THREE.MeshBasicMaterial({ visible: false });
  const materials = Object.fromEntries(
    story.groups.map((g) => [g.name, toonMaterial({ color: g.color })]),
  );
  const outline = outlineMaterial(undefined, 0.022);
  const dots = story.points.map((point, i) => {
    const dot = outlined(new THREE.Mesh(dotGeometry, materials[point.group]), outline);
    const hit = new THREE.Mesh(hitGeometry, hitMaterial);
    hit.userData.index = i;
    dot.add(hit);
    group.add(dot);
    return { mesh: dot, hit, target: new THREE.Vector3(toX(point.x), toY(point.y), 0) };
  });

  const tooltip = { text: '', detail: '', anchor: new THREE.Vector3(), visible: false, tooltip: true };
  const axisLabels = [
    { text: `${xAxis.min} ${xAxis.unit}`, anchor: new THREE.Vector3(PLOT.left + 0.1, 0, 0.35), visible: false },
    { text: `${xAxis.max} ${xAxis.unit}`, anchor: new THREE.Vector3(PLOT.right - 0.1, 0, 0.35), visible: false },
    { text: `${yAxis.max} ${yAxis.unit}`, anchor: new THREE.Vector3(PLOT.left + 0.18, PLOT.top + 0.22, 0), visible: false },
  ];

  const scene = {
    group,
    actor,
    labels: [...axisLabels, tooltip],
    targets: dots.map((d) => d.hit),

    restart() {
      tooltip.visible = false;
    },

    select(index) {
      const point = story.points[index];
      tooltip.text = `${formatNumber(point.x)} ${xAxis.unit} · ${formatNumber(point.y)} ${yAxis.unit}`;
      tooltip.detail = `${point.name}, ${point.group.toLowerCase()}`;
      tooltip.anchor.copy(dots[index].target).add(new THREE.Vector3(0, 0.32, 0.1));
      tooltip.visible = true;
      dots.forEach((d, i) => (d.mesh.userData.selected = i === index));
    },

    update(time) {
      const settled = time > IMPACT + 1;
      axisLabels.forEach((l) => (l.visible = time > IMPACT));
      const axisProgress = Math.max(0.001, easeOut((time - IMPACT) / 0.6));
      horizontal.scale.x = axisProgress;
      vertical.scale.y = axisProgress;

      dots.forEach(({ mesh, target }, i) => {
        const p = easeOut((time - IMPACT - (i % 8) * 0.03) / 0.8);
        mesh.position.lerpVectors(IMPACT_POINT, target, p);
        mesh.position.y += Math.sin(p * Math.PI) * 0.5;
        mesh.scale.setScalar(Math.max(0.001, p) * (settled && mesh.userData.selected ? 1.6 : 1));
      });

      if (time < IMPACT) {
        const fall = clamp01(time / IMPACT);
        actor.position.set(IMPACT_POINT.x, BALL + (1 - fall * fall) * 1.8, 0);
        actor.roll = -6;
        actor.squash = 1;
      } else {
        const bounce = clamp01((time - IMPACT) / 0.8);
        actor.position.lerpVectors(IMPACT_POINT, REST, bounce);
        actor.position.y += Math.sin(bounce * Math.PI) * 1.1;
        actor.roll = bounce < 1 ? 6 : 0;
        actor.squash = squashAfter(bounce < 1 ? time - IMPACT : time - IMPACT - 0.8);
      }
    },
  };
  return scene;
}
