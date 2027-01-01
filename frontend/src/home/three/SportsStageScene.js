import * as THREE from 'three';
import { SceneLabels } from './SceneLabels.js';
import { createGlint, createModel } from './models/index.js';
import { Spring, clamp, clamp01, lerp, pause, smoothstep, squashAfter } from './motion.js';
import { createDataScene } from './scenes/index.js';
import { createField, setStrokeProgress } from './strokes.js';
import { CHALK, INK } from '../palette.js';
import { addToonLights, outlineMaterial } from './toon.js';

// La scène 3D de l'accueil, sans rien savoir de React.
//
// « La passe » : un seul sport au centre, ses voisins à peine visibles aux bords de l'écran.
// Changer de sport fait rouler l'objet suivant jusqu'au centre, comme une passe.
//
// Deux états, reliés par le ressort `this.open` (0 = choix du sport, 1 = sport ouvert) :
//   choix  : les objets sont posés sur une piste sans fin, de gauche à droite ;
//   ouvert : l'objet du centre joue avec les données de son sport (dossier scenes/).
//
// Ordres reçus : setFront(index), setOpen(bool), setStories(stories), destroy().
// Événements émis : onFront(index), onOpen().

const FLOOR = -1;
const FRONT_Z = 3; // profondeur de l'objet du centre et de la scène de données
const SIDE_Z = 1.2; // profondeur des voisins
const HOP_HEIGHT = 0.5; // rebond pendant une passe
const DRAG_THRESHOLD = 6; // en pixels : en dessous, c'est un clic
const MAX_TILT = 0.45; // inclinaison maximale vers le curseur, en radians
const STAGE_WIDTH = 4.7; // largeur occupée par la plus grande scène de données
const HOVER_COLOR = new THREE.Color('#c6f432');

const Z_AXIS = new THREE.Vector3(0, 0, 1);
const Y_AXIS = new THREE.Vector3(0, 1, 0);
const X_AXIS = new THREE.Vector3(1, 0, 0);

export class SportsStageScene {
  constructor({ container, labelsRoot, sports, stories, reduceMotion, onFront, onOpen }) {
    this.container = container;
    this.sports = sports;
    this.stories = stories;
    this.reduceMotion = reduceMotion;
    this.events = { onFront, onOpen };

    this.items = []; // un par sport : objet 3D, ombre, terrain, scène de données
    this.front = 0;
    this.isOpen = false;
    this.position = new Spring(0, { stiffness: 70, damping: 15 }); // place sur la piste, en nombre de sports
    this.open = new Spring(0, { stiffness: 70, damping: 17 });
    this.openedAt = 0;
    this.clock = 0;
    this.pointer = { x: 0, y: 0 };
    this.isHovering = false;
    this.drag = null;
    this.spinInertia = { x: 0, y: 0 };

    this.createStage();
    this.labels = new SceneLabels(labelsRoot);
    this.listen();
    this.loadItems();
  }

  /* ============================== Mise en place ============================== */

  createStage() {
    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    this.pixelRatio = Math.min(window.devicePixelRatio, 2);
    this.renderer.setPixelRatio(this.pixelRatio);
    this.renderer.domElement.setAttribute('aria-hidden', 'true');
    this.container.append(this.renderer.domElement);

    this.scene = new THREE.Scene();
    addToonLights(this.scene);
    this.camera = new THREE.PerspectiveCamera(32, 1, 0.1, 60);
    this.raycaster = new THREE.Raycaster();

    this.stage = new THREE.Group(); // reçoit la scène de données du sport ouvert
    this.stage.position.set(0, FLOOR, FRONT_Z);
    this.scene.add(this.stage);
  }

  // Les objets sont créés un par un, en rendant la main au navigateur entre deux sports.
  async loadItems() {
    for (const [index, sport] of this.sports.entries()) {
      const outline = outlineMaterial(CHALK, 0.05);
      const model = await createModel[sport.key](outline);
      if (this.destroyed) {
        model.traverse(disposeNode);
        return;
      }
      this.items.push(this.createItem(sport, index, model, outline));
      if (this.isOpen && index === this.front) this.showData();
      this.wake();
    }
    this.prepareData();
  }

  // Scènes de données créées et compilées d'avance : la première ouverture se fait sans à-coup.
  async prepareData() {
    for (const item of this.items) {
      await pause();
      if (this.destroyed) return;
      this.renderer.compile(this.dataOf(item).group, this.camera, this.scene);
    }
  }

  dataOf(item) {
    const { key, colors } = item.sport;
    item.data ??= createDataScene({ key, colors, story: this.stories[key] });
    return item.data;
  }

  createItem(sport, index, model, outline) {
    model.traverse((node) => (node.userData.sportIndex = index));
    const spin = new THREE.Group(); // rotation propre de l'objet
    const tilt = new THREE.Group(); // position, écrasement et inclinaison vers le curseur
    spin.add(model);
    tilt.add(spin);
    if (sport.glint) tilt.add(createGlint());

    const shadow = createShadow();
    const field = createField(sport.key, sport.colors.line);
    field.position.y = FLOOR;
    this.scene.add(tilt, shadow, field);

    return {
      sport, model, spin, tilt, shadow, field, outline,
      data: null, // scène de données, voir dataOf()
      appear: new Spring(this.reduceMotion ? 1 : 0, { stiffness: 90, damping: 13 }),
      focus: new Spring(index === this.front ? 1 : 0, { stiffness: 90, damping: 18 }), // 1 = au centre
      fieldProgress: 0,
      landedAt: -10, // dernier atterrissage, pour l'écrasement
      isAirborne: true,
    };
  }

  /* ============================== Ordres de React ============================== */

  setFront(index) {
    if (index === this.front) return;
    this.position.target = Math.round(this.position.target) + this.wrap(index - this.front);
    this.front = index;
    if (this.isOpen) this.showData();
    this.wake();
  }

  setOpen(isOpen) {
    if (isOpen === this.isOpen) return;
    this.isOpen = isOpen;
    this.open.target = isOpen ? 1 : 0;
    this.spinInertia = { x: 0, y: 0 };
    if (isOpen) this.showData();
    this.wake();
  }

  // Les données arrivent après la 3D : les scènes déjà créées sont refaites avec elles.
  setStories(stories) {
    if (stories === this.stories) return;
    this.stories = stories;
    this.items.forEach((item) => {
      item.data?.group.traverse(disposeNode);
      item.data = null;
    });
    if (this.isOpen) this.showData();
    this.prepareData();
  }

  showData() {
    const item = this.items[this.front];
    if (!item) return;
    const data = this.dataOf(item);
    this.stage.clear();
    this.stage.add(data.group);
    this.labels.set(data.labels, this.stage);
    data.restart();
    // Mouvement réduit : on affiche directement la fin de la scène.
    this.openedAt = this.reduceMotion ? this.clock - 10 : this.clock;
  }

  destroy() {
    this.destroyed = true;
    cancelAnimationFrame(this.frame);
    this.abort.abort();
    this.resizeObserver.disconnect();
    this.visibilityObserver.disconnect();
    this.scene.traverse(disposeNode);
    this.items.forEach((item) => item.data?.group.traverse(disposeNode));
    this.renderer.dispose();
    this.renderer.domElement.remove();
    this.labels.root.replaceChildren();
  }

  /* ============================== Souris et doigt ============================== */

  listen() {
    this.abort = new AbortController();
    const { signal } = this.abort;
    const on = (target, type, handler) => target.addEventListener(type, handler, { signal });
    on(this.container, 'pointerdown', (e) => this.onPointerDown(e));
    on(window, 'pointermove', (e) => this.onPointerMove(e));
    on(window, 'pointerup', (e) => this.onPointerUp(e));
    on(window, 'pointercancel', (e) => {
      this.endDrag();
      this.releasePointer(e);
    });

    this.resizeObserver = new ResizeObserver(() => this.resize());
    this.resizeObserver.observe(this.container);
    // Rien n'est calculé quand la scène n'est pas à l'écran.
    this.visibilityObserver = new IntersectionObserver(([entry]) => {
      this.isVisible = entry.isIntersecting;
      this.wake();
    });
    this.visibilityObserver.observe(this.container);
  }

  // Position du curseur, de -1 à 1 sur chaque axe, même quand il sort de la scène (page qui défile).
  trackPointer(event) {
    const box = this.container.getBoundingClientRect();
    this.pointer.x = clamp(((event.clientX - box.left) / box.width) * 2 - 1, -1, 1);
    this.pointer.y = clamp(-((event.clientY - box.top) / box.height) * 2 + 1, -1, 1);
  }

  // Un doigt levé n'est plus nulle part : sans ce retour au centre, l'objet resterait penché vers lui.
  releasePointer(event) {
    if (event.pointerType !== 'mouse') this.pointer = { x: 0, y: 0 };
  }

  onPointerDown(event) {
    if (event.button !== 0) return;
    this.trackPointer(event); // au doigt, aucun mouvement ne précède l'appui
    this.drag = { x: event.clientX, y: event.clientY, startX: event.clientX, from: this.position.value, moved: false };
  }

  onPointerMove(event) {
    if (!this.isVisible) return;
    this.trackPointer(event);
    if (!this.drag) {
      this.onHover(this.container.contains(event.target));
      return;
    }

    const distance = event.clientX - this.drag.startX;
    if (Math.abs(distance) > DRAG_THRESHOLD) this.drag.moved = true;
    if (!this.drag.moved) return;
    this.container.style.cursor = 'grabbing';
    if (this.isOpen) {
      // Sport ouvert : on fait tourner l'objet lui-même.
      this.spinInertia = { x: (event.clientY - this.drag.y) * 0.6, y: (event.clientX - this.drag.x) * 0.6 };
      this.drag.x = event.clientX;
      this.drag.y = event.clientY;
    } else {
      this.position.value = this.drag.from - (distance / this.size.width) * 1.8;
      this.position.target = this.position.value;
      this.position.velocity = 0;
    }
  }

  onPointerUp(event) {
    if (this.drag) {
      const { moved } = this.drag;
      const isInside = this.container.contains(event.target);
      this.endDrag(event.clientX);
      if (!moved && isInside) this.onClick();
    }
    this.releasePointer(event);
  }

  // Au lâcher, un geste court mais net suffit pour passer au sport voisin.
  endDrag(x = this.drag?.startX) {
    if (this.drag?.moved && !this.isOpen) {
      const direction = Math.sign(this.drag.startX - x);
      const start = Math.round(this.drag.from);
      const travelled = Math.abs(this.position.value - this.drag.from);
      this.position.target = travelled > 0.5 ? Math.round(this.position.value) : start + (travelled > 0.08 ? direction : 0);
      const count = this.sports.length;
      this.front = ((this.position.target % count) + count) % count;
      this.events.onFront(this.front);
    }
    this.drag = null;
    this.container.style.cursor = '';
  }

  onHover(isInside) {
    const dataIndex = isInside && this.isOpen ? this.pickData() : null;
    const sport = isInside ? this.pickSport() : null;
    this.isHovering = !this.isOpen && sport === this.front;
    this.container.style.cursor = dataIndex !== null || sport !== null ? 'pointer' : 'grab';
    if (dataIndex !== null) this.selectData(dataIndex);
  }

  onClick() {
    const sport = this.pickSport();
    if (this.isOpen) {
      const dataIndex = this.pickData();
      if (dataIndex !== null) this.selectData(dataIndex);
      else if (sport === this.front) this.showData(); // rejoue la scène
    } else if (sport === this.front) this.events.onOpen();
    else if (sport !== null) this.events.onFront(sport);
  }

  selectData(index) {
    this.items[this.front].data.select(index, this.clock - this.openedAt);
  }

  pickSport() {
    return this.pick(this.items.filter((item) => item.tilt.visible).map((item) => item.model))?.sportIndex ?? null;
  }

  pickData() {
    return this.pick(this.items[this.front]?.data?.targets ?? [])?.index ?? null;
  }

  pick(objects) {
    this.raycaster.setFromCamera(this.pointer, this.camera);
    return this.raycaster.intersectObjects(objects, true)[0]?.object.userData;
  }

  /* ============================== Rendu ============================== */

  resize() {
    const { clientWidth: width, clientHeight: height } = this.container;
    if (!width || !height) return;
    this.size = { width, height };
    this.isNarrow = width < 900;
    this.renderer.setSize(width, height, false);

    const aspect = width / height;
    this.camera.aspect = aspect;
    this.distance = aspect < 1 ? 1.4 : 1; // sur mobile, on recule
    const halfWidthAt = (z) => (10.6 * this.distance - z) * Math.tan(THREE.MathUtils.degToRad(16)) * aspect;
    // Les voisins sont coupés par le bord de l'écran : on devine qu'il y a une suite.
    this.spacing = halfWidthAt(SIDE_Z) * 1.04;
    // La scène de données est réduite si la place manque à côté du texte.
    this.stageScale = Math.min(1, (2 * halfWidthAt(FRONT_Z) * (this.isNarrow ? 0.94 : 0.56)) / STAGE_WIDTH);
    this.wake();
  }

  wake() {
    if (this.frame || !this.isVisible || this.destroyed) return;
    this.lastTime = performance.now();
    this.frame = requestAnimationFrame((now) => this.tick(now));
  }

  tick(now) {
    this.frame = null;
    const elapsed = (now - this.lastTime) / 1000;
    const dt = Math.min(0.033, Math.max(0, elapsed));
    this.lastTime = now;
    this.clock += dt;
    this.watchFluidity(elapsed);

    this.items.forEach((item, index) => {
      item.appear.target = 1;
      item.focus.target = index === this.front ? 1 : 0;
    });
    const springs = [this.position, this.open, ...this.items.flatMap((item) => [item.appear, item.focus])];
    springs.forEach((spring) => (this.reduceMotion ? spring.jump() : spring.step(dt)));

    if (this.size) {
      const open = clamp01(this.open.value);
      this.updateCamera(open);
      this.updateStage(open);
      this.items.forEach((item, index) => this.updateItem(item, index, open, dt));
      this.labels.update(this.camera, this.size.width, this.size.height, this.isOpen ? open : 0);
      this.renderer.render(this.scene, this.camera);
    }
    if (this.isVisible) this.frame = requestAnimationFrame((time) => this.tick(time));
  }

  // Si l'ordinateur ne suit pas (moins de 45 images par seconde), on baisse la finesse de l'image.
  watchFluidity(elapsed) {
    if (elapsed > 0.2) return; // onglet en arrière-plan : ne pas en tenir compte
    this.averageFrame = lerp(this.averageFrame ?? 0.016, elapsed, 0.03);
    if (this.clock < (this.nextCheck ?? 3)) return;
    this.nextCheck = this.clock + 1.5;
    if (this.averageFrame < 1 / 45 || this.pixelRatio <= 1) return;
    this.pixelRatio = Math.max(1, this.pixelRatio - 0.5);
    this.renderer.setPixelRatio(this.pixelRatio);
    this.renderer.setSize(this.size.width, this.size.height, false);
  }

  updateCamera(open) {
    this.camera.position.set(0, lerp(2.6, 2.1, open) * this.distance, 10.6 * this.distance);
    this.camera.lookAt(0, lerp(-0.6, -0.5, open), 0);
    // Décale l'image pour laisser la place au texte : à droite sur grand écran, en haut sur mobile.
    const { width, height } = this.size;
    const shiftX = this.isNarrow ? 0 : -0.2 * width * open;
    const shiftY = this.isNarrow ? lerp(0.19, 0.24, open) * height : lerp(0.055, -0.06, open) * height;
    this.camera.setViewOffset(width, height, shiftX, shiftY, width, height);
    this.camera.updateMatrixWorld();
  }

  updateStage(open) {
    this.stage.visible = open > 0.02;
    if (this.stage.visible) this.items[this.front]?.data?.update(this.clock - this.openedAt);
    // En se fermant, la scène rentre dans le sol.
    const height = Math.max(0.001, this.isOpen ? 1 : smoothstep(0.4, 1, open));
    this.stage.scale.set(this.stageScale, this.stageScale * height, this.stageScale);
  }

  updateItem(item, index, open, dt) {
    const isFront = index === this.front;
    const track = this.trackPose(index, open);
    const focus = clamp01(item.focus.value);
    const blend = item.data ? smoothstep(0, 1, open) * focus : 0;
    const actor = item.data?.actor ?? { position: Z_AXIS, scale: 1, squash: 1, roll: 0 };

    // Position : sur la piste, dans la scène de données, ou entre les deux.
    const before = item.tilt.position.x;
    const others = 1 - smoothstep(0, 0.6, open) * (1 - focus); // les autres sports s'effacent
    const scale = lerp(track.scale, actor.scale * this.stageScale, blend) * others * clamp01(item.appear.value + 0.2);
    const squash = lerp(this.landing(item, track), actor.squash, blend);
    item.tilt.position.set(
      lerp(track.x, actor.position.x * this.stageScale, blend),
      lerp(track.y, FLOOR + actor.position.y * this.stageScale, blend) + (1 - item.appear.value) * 2.5 - scale * (1 - squash),
      lerp(track.z, FRONT_Z + actor.position.z * this.stageScale, blend),
    );
    const width = scale / Math.sqrt(Math.max(0.4, squash)); // écrasé en hauteur, il s'élargit
    item.tilt.scale.set(width, scale * squash, width).clampScalar(0.0001, 10);
    item.tilt.visible = scale > 0.01 && Math.abs(track.offset) < 1.7;

    this.updateRotation(item, { isFront, open, blend, dt, moved: item.tilt.position.x - before, scale });
    this.updateShadow(item, scale);
    this.updateColors(item, isFront, open, dt);
  }

  // Écart avec le centre, ramené au plus court : la piste est sans fin.
  wrap(offset) {
    const count = this.sports.length;
    return offset - Math.round(offset / count) * count;
  }

  // Place sur la piste : `offset` vaut 0 au centre, -1 pour le voisin de gauche, 1 pour celui de droite.
  trackPose(index, open) {
    const offset = this.wrap(index - this.position.value);
    const distance = Math.min(1, Math.abs(offset));
    const nearness = smoothstep(1, 0, distance);
    const scale = lerp(0.62, this.isNarrow ? 0.98 : 1.12, nearness);
    const hop = Math.abs(Math.sin(distance * Math.PI)) * HOP_HEIGHT;
    return {
      offset,
      hop,
      scale,
      x: offset * this.spacing * (1 + open),
      y: FLOOR + scale + hop,
      z: lerp(SIDE_Z, FRONT_Z, nearness),
    };
  }

  // Écrasement à la fin d'une passe.
  landing(item, track) {
    if (track.hop > 0.12) item.isAirborne = true;
    else if (item.isAirborne && track.hop < 0.03) {
      item.isAirborne = false;
      item.landedAt = this.clock;
    }
    return this.reduceMotion ? 1 : squashAfter(this.clock - item.landedAt);
  }

  updateRotation(item, { isFront, open, blend, dt, moved, scale }) {
    if (this.reduceMotion) return;
    const { tilt, spin, sport } = item;

    // L'objet du centre se tourne vers le curseur.
    const follow = isFront ? MAX_TILT : 0;
    const ease = 1 - Math.exp(-dt * 8);
    tilt.rotation.y += (this.pointer.x * follow - tilt.rotation.y) * ease;
    tilt.rotation.x += (-this.pointer.y * follow * 0.7 - tilt.rotation.x) * ease;

    if (isFront && open > 0.5) {
      // Rotation donnée à la main, qui ralentit après le lâcher.
      spin.rotateOnWorldAxis(Y_AXIS, this.spinInertia.y * dt);
      // La médaille reste debout : elle ne tourne que sur elle-même.
      if (sport.rolls) spin.rotateOnWorldAxis(X_AXIS, this.spinInertia.x * dt);
      const slowdown = Math.exp(-dt * 2.2);
      this.spinInertia.x *= slowdown;
      this.spinInertia.y *= slowdown;
    }

    if (sport.rolls) {
      // Un ballon roule de la distance parcourue ; un grand saut veut dire qu'il a changé de bord.
      if (blend < 0.5 && Math.abs(moved) < this.spacing / 2) spin.rotateOnWorldAxis(Z_AXIS, -moved / Math.max(0.2, scale));
      if (blend > 0.5) spin.rotateOnWorldAxis(Z_AXIS, -item.data.actor.roll * dt);
      spin.rotateOnWorldAxis(Y_AXIS, dt * 0.3);
    } else {
      // La médaille penche dans le sens de la passe et garde sa face visible.
      const lean = clamp((moved / Math.max(dt, 0.001)) * 0.07, -0.5, 0.5);
      tilt.rotation.z += (lean - tilt.rotation.z) * ease;
      if (Math.abs(this.spinInertia.y) < 0.4 || !isFront) {
        const sway = new THREE.Quaternion().setFromAxisAngle(Y_AXIS, Math.sin(this.clock * 1.1) * 0.4);
        spin.quaternion.slerp(sway, 1 - Math.exp(-dt * 3));
      }
    }
  }

  updateShadow(item, scale) {
    const { x, y, z } = item.tilt.position;
    const lift = Math.max(0, y - scale - FLOOR);
    item.shadow.visible = item.tilt.visible;
    item.shadow.position.set(x, FLOOR + 0.004, z);
    item.shadow.scale.setScalar(Math.max(0.0001, scale * 2 * (1 - Math.min(0.75, lift * 0.45))));
  }

  // Contour : craie sur la nuit, vert signal au survol, encre sur la couleur du sport.
  updateColors(item, isFront, open, dt) {
    const target = isFront && this.isHovering ? HOVER_COLOR : NIGHT_OUTLINE.clone().lerp(INK_OUTLINE, open);
    item.outline.uniforms.color.value.lerp(target, 1 - Math.exp(-dt * 14));

    // Le terrain du sport au centre se trace, celui des autres s'efface.
    item.fieldProgress = isFront ? Math.min(1, item.fieldProgress + (this.reduceMotion ? 1 : dt / 1.1)) : 0;
    setStrokeProgress(item.field, item.fieldProgress);
    item.field.visible = isFront;
    item.field.material.opacity = lerp(0.22, 0.42, open);
  }
}

const NIGHT_OUTLINE = new THREE.Color(CHALK);
const INK_OUTLINE = new THREE.Color(INK);

/* ============================== Petites fabriques ============================== */

// Ombre nette et ronde, comme dans un jeu de plateforme.
function createShadow() {
  const shadow = new THREE.Mesh(
    new THREE.CircleGeometry(0.5, 48).rotateX(-Math.PI / 2),
    new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.34, depthWrite: false }),
  );
  shadow.renderOrder = -1;
  return shadow;
}

function disposeNode(node) {
  node.geometry?.dispose();
  [node.material ?? []].flat().forEach((material) => {
    material.map?.dispose();
    material.dispose();
  });
}
