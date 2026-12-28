import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { Spring, clamp01, lerp, smoothstep } from './motion.js';
import { createModel } from './models/index.js';
import { createDataScene } from './scenes/index.js';
import { SceneLabels } from './SceneLabels.js';
import { createField, createWheelRing, setStrokeProgress } from './strokes.js';

// La roue des sports, sans rien savoir de React.
//
// Deux états, reliés par le ressort `this.open` (0 = roue, 1 = sport ouvert) :
//   roue   : les objets sont posés sur un cercle, celui de devant est grand et net ;
//   ouvert : l'objet choisi quitte la roue et joue sa scène de données (dossier scenes/).
//
// Ordres reçus : setFront(index), setOpen(bool), destroy().
// Événements émis : onFront(index), onOpen(), onReady().

const FLOOR = -1;
const STAGE_Z = 3; // profondeur de l'objet de devant et de la scène de données
const NIGHT = '#0d0f12';
const DRAG_THRESHOLD = 6; // en pixels : en dessous, c'est un clic
const STAGE_WIDTH = 4.7; // largeur occupée par la plus grande scène de données
const MAX_TILT = 0.45; // inclinaison maximale vers le curseur, en radians

const nextFrame = () => new Promise((resolve) => setTimeout(resolve, 0));

export class SportsWheelScene {
  constructor({ container, labelsRoot, sports, reduceMotion, onFront, onOpen, onReady }) {
    this.container = container;
    this.sports = sports;
    this.reduceMotion = reduceMotion;
    this.events = { onFront, onOpen, onReady };

    this.items = []; // un par sport : objet 3D, ombre, terrain, scène de données
    this.front = 0;
    this.isOpen = false;
    this.rotation = new Spring(0, { stiffness: 90, damping: 16 }); // en nombre de crans
    this.open = new Spring(0, { stiffness: 70, damping: 17 });
    this.openedAt = 0;
    this.clock = 0;
    this.pointer = { x: 0, y: 0 };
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
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.toneMapping = THREE.NeutralToneMapping;
    this.renderer.domElement.setAttribute('aria-hidden', 'true');
    this.container.append(this.renderer.domElement);

    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.Fog(NIGHT); // assombrit les objets du fond, réglé dans updateLights
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();
    this.scene.environment = this.environment;

    this.keyLight = new THREE.DirectionalLight(0xffffff, 2);
    this.keyLight.position.set(3, 6, 6);
    this.rimLight = new THREE.DirectionalLight(0xbcd0ff, 1.6);
    this.rimLight.position.set(-5, 3, -2);
    this.scene.add(this.keyLight, this.rimLight);

    this.camera = new THREE.PerspectiveCamera(32, 1, 0.1, 60);
    this.ring = createWheelRing('#f3f1ea');
    this.ringBase = new THREE.Group(); // étire l'anneau en ellipse pendant qu'il tourne
    this.ringBase.position.y = FLOOR;
    this.ringBase.add(this.ring);
    this.scene.add(this.ringBase);

    this.stage = new THREE.Group(); // reçoit la scène de données du sport ouvert
    this.stage.position.set(0, FLOOR, STAGE_Z);
    this.scene.add(this.stage);
  }

  // Les textures sont calculées une par une, en rendant la main au navigateur entre deux sports.
  async loadItems() {
    for (const [index, sport] of this.sports.entries()) {
      await nextFrame();
      if (this.destroyed) return;
      this.items.push(this.createItem(sport, index));
      if (this.isOpen && index === this.front) this.showData();
      this.wake();
    }
    this.events.onReady?.();
  }

  createItem(sport, index) {
    const model = createModel[sport.key]();
    model.traverse((node) => (node.userData.sportIndex = index));
    const spin = new THREE.Group(); // rotation propre de l'objet
    const tilt = new THREE.Group(); // inclinaison vers le curseur
    spin.add(model);
    tilt.add(spin);

    const shadow = createShadow();
    const field = createField(sport.key, sport.colors.line);
    field.position.y = FLOOR;
    this.scene.add(tilt, shadow, field);

    return {
      sport, model, spin, tilt, shadow, field,
      data: createDataScene[sport.story.kind](sport),
      appear: new Spring(this.reduceMotion ? 1 : 0, { stiffness: 90, damping: 13 }),
      focus: new Spring(index === this.front ? 1 : 0, { stiffness: 90, damping: 18 }), // 1 = au premier plan
      fieldProgress: 0,
    };
  }

  /* ============================== Ordres de React ============================== */

  setFront(index) {
    if (index === this.front) return;
    // On tourne par le chemin le plus court.
    const count = this.sports.length;
    let delta = (index - this.front) % count;
    if (delta > count / 2) delta -= count;
    if (delta < -count / 2) delta += count;
    this.rotation.target = Math.round(this.rotation.target) + delta;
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

  showData() {
    const item = this.items[this.front];
    if (!item) return;
    this.stage.clear();
    this.stage.add(item.data.group);
    this.labels.set(item.data.labels, this.stage);
    item.data.restart();
    // Mouvement réduit : on affiche directement la fin de la scène.
    this.openedAt = this.reduceMotion ? this.clock - 10 : this.clock;
  }

  destroy() {
    this.destroyed = true;
    cancelAnimationFrame(this.frame);
    this.abort.abort();
    this.resizeObserver.disconnect();
    this.visibilityObserver.disconnect();
    const roots = [this.scene, ...this.items.map((item) => item.data.group)];
    roots.forEach((root) => root.traverse(disposeNode));
    this.environment.dispose();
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
    on(window, 'pointercancel', () => this.cancelDrag());

    this.resizeObserver = new ResizeObserver(() => this.resize());
    this.resizeObserver.observe(this.container);
    // Rien n'est calculé quand la scène n'est pas à l'écran.
    this.visibilityObserver = new IntersectionObserver(([entry]) => {
      this.isVisible = entry.isIntersecting;
      this.wake();
    });
    this.visibilityObserver.observe(this.container);
  }

  // Position du curseur, de -1 à 1 sur chaque axe.
  trackPointer(event) {
    const box = this.container.getBoundingClientRect();
    this.pointer.x = ((event.clientX - box.left) / box.width) * 2 - 1;
    this.pointer.y = -((event.clientY - box.top) / box.height) * 2 + 1;
  }

  onPointerDown(event) {
    if (event.button !== 0) return;
    this.trackPointer(event); // au doigt, aucun mouvement ne précède l'appui
    this.drag = { x: event.clientX, y: event.clientY, startX: event.clientX, from: this.rotation.value, moved: false };
  }

  onPointerMove(event) {
    this.trackPointer(event);
    this.wake();
    if (!this.drag) {
      if (this.container.contains(event.target)) this.onHover();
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
      this.rotation.value = this.drag.from - (distance / this.size.width) * 2.4;
      this.rotation.target = this.rotation.value;
      this.rotation.velocity = 0;
    }
  }

  onPointerUp(event) {
    if (!this.drag) return;
    const { moved } = this.drag;
    const isInside = this.container.contains(event.target);
    this.cancelDrag();
    if (!moved && isInside) this.onClick();
  }

  // Au lâcher, la roue s'aimante sur le sport le plus proche.
  cancelDrag() {
    if (this.drag?.moved && !this.isOpen) {
      this.rotation.target = Math.round(this.rotation.value);
      const count = this.sports.length;
      this.front = ((this.rotation.target % count) + count) % count;
      this.events.onFront(this.front);
    }
    this.drag = null;
    this.container.style.cursor = '';
    this.wake();
  }

  onHover() {
    const dataIndex = this.isOpen ? this.pickData() : null;
    const isOnSport = this.pickSport() !== null;
    this.container.style.cursor = dataIndex !== null || isOnSport ? 'pointer' : 'grab';
    if (dataIndex !== null) this.selectData(dataIndex);
  }

  onClick() {
    if (this.isOpen) {
      const dataIndex = this.pickData();
      if (dataIndex !== null) this.selectData(dataIndex);
      else if (this.pickSport() === this.front) this.showData(); // rejoue la scène
      return;
    }
    const sport = this.pickSport();
    if (sport === null) return;
    if (sport === this.front) this.events.onOpen();
    else this.events.onFront(sport);
  }

  selectData(index) {
    this.items[this.front].data.select(index, this.clock - this.openedAt);
  }

  pickSport() {
    return this.pick(this.items.map((item) => item.model))?.sportIndex ?? null;
  }

  pickData() {
    return this.pick(this.items[this.front]?.data.targets ?? [])?.index ?? null;
  }

  pick(objects) {
    this.raycaster ??= new THREE.Raycaster();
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
    this.distance = aspect < 1 ? 1.4 : 1; // sur mobile, on recule
    this.wheelRadius = { x: aspect < 1 ? 1.55 : Math.min(4.2, 2.5 * aspect), z: STAGE_Z };
    this.ringBase.scale.set(this.wheelRadius.x, 1, this.wheelRadius.z);
    this.camera.aspect = aspect;

    // La scène de données est réduite si la place manque à côté du texte.
    const depth = Math.hypot(10.6 * this.distance - STAGE_Z, 3);
    const visibleWidth = 2 * depth * Math.tan(THREE.MathUtils.degToRad(16)) * aspect;
    this.stage.scale.setScalar(Math.min(1, (visibleWidth * (this.isNarrow ? 0.94 : 0.56)) / STAGE_WIDTH));
    this.wake();
  }

  wake() {
    if (this.frame || !this.isVisible || this.destroyed) return;
    this.lastTime = performance.now();
    this.frame = requestAnimationFrame((now) => this.tick(now));
  }

  tick(now) {
    this.frame = null;
    const dt = Math.min(0.033, (now - this.lastTime) / 1000);
    this.lastTime = now;
    this.clock += dt;

    this.items.forEach((item, index) => {
      item.appear.target = 1;
      item.focus.target = index === this.front ? 1 : 0;
    });
    const springs = [this.rotation, this.open, ...this.items.flatMap((item) => [item.appear, item.focus])];
    springs.forEach((spring) => (this.reduceMotion ? spring.jump() : spring.step(dt)));

    if (this.size) {
      const open = clamp01(this.open.value);
      this.updateCamera(open);
      this.updateLights(open);
      this.updateStage(open);
      this.items.forEach((item, index) => this.updateItem(item, index, open, dt));
      this.updateRing(open);
      this.labels.update(this.camera, this.size.width, this.size.height, this.isOpen ? open : 0);
      this.renderer.render(this.scene, this.camera);
    }
    if (this.isVisible) this.frame = requestAnimationFrame((time) => this.tick(time));
  }

  updateCamera(open) {
    this.camera.position.set(0, lerp(3.9, 2.1, open) * this.distance, 10.6 * this.distance);
    this.camera.lookAt(0, lerp(-0.75, -0.5, open), 0);
    // Décale l'image pour laisser la place au texte : à droite sur grand écran, en haut sur mobile.
    const { width, height } = this.size;
    const shiftX = this.isNarrow ? 0 : -0.2 * width * open;
    const shiftY = this.isNarrow ? lerp(0.17, 0.2, open) * height : lerp(0.02, -0.06, open) * height;
    this.camera.setViewOffset(width, height, shiftX, shiftY, width, height);
    this.camera.updateMatrixWorld();
  }

  // Ouvrir un sport « allume les projecteurs ».
  updateLights(open) {
    this.scene.fog.near = lerp(9, 30, open) * this.distance;
    this.scene.fog.far = lerp(19, 60, open) * this.distance;
    this.keyLight.intensity = lerp(1.7, 2.4, open);
    this.scene.environmentIntensity = lerp(0.55, 0.95, open);
    this.renderer.toneMappingExposure = lerp(0.9, 1, open);
  }

  updateStage(open) {
    this.stage.visible = open > 0.02;
    if (this.stage.visible && this.items[this.front]) {
      this.items[this.front].data.update(this.clock - this.openedAt);
    }
    // En se fermant, la scène rentre dans le sol.
    this.stage.scale.y = this.stage.scale.x * Math.max(0.001, this.isOpen ? 1 : smoothstep(0.4, 1, open));
  }

  updateRing(open) {
    this.ring.rotation.y = (-this.rotation.value / this.sports.length) * Math.PI * 2;
    this.ring.material.opacity = 0.5 * (1 - open);
    setStrokeProgress(this.ring, this.reduceMotion ? 1 : clamp01(this.clock / 1.4));
  }

  updateItem(item, index, open, dt) {
    const isFront = index === this.front;
    const wheel = this.wheelPose(index, open);
    const actor = item.data.actor;
    const stageScale = this.stage.scale.x;
    const blend = smoothstep(0, 1, open) * clamp01(item.focus.value);

    // Position : sur la roue, dans la scène de données, ou entre les deux.
    item.tilt.position.set(
      lerp(wheel.x, this.stage.position.x + actor.position.x * stageScale, blend),
      lerp(wheel.y, FLOOR + actor.position.y * stageScale, blend) + (1 - item.appear.value) * 2.5,
      lerp(wheel.z, STAGE_Z + actor.position.z * stageScale, blend),
    );
    const others = 1 - smoothstep(0, 0.6, open) * (1 - clamp01(item.focus.value)); // les autres sports s'effacent
    const scale = lerp(wheel.scale, actor.scale * stageScale, blend) * others * clamp01(item.appear.value + 0.2);
    item.tilt.scale.setScalar(Math.max(0.0001, scale));
    item.tilt.visible = scale > 0.01;

    this.updateRotation(item, isFront, open, dt);
    this.updateShadow(item, scale);

    // Le terrain du sport de devant se trace, celui des autres s'efface.
    item.fieldProgress = isFront ? Math.min(1, item.fieldProgress + (this.reduceMotion ? 1 : dt / 1.3)) : 0;
    setStrokeProgress(item.field, item.fieldProgress);
    item.field.visible = isFront;
    item.field.material.opacity = lerp(0.16, 0.42, open);
  }

  // Place sur la roue : `turn` vaut 0 pour l'objet de devant, π pour celui du fond.
  wheelPose(index, open) {
    const turn = ((index - this.rotation.value) / this.sports.length) * Math.PI * 2;
    const nearness = (Math.cos(turn) + 1) / 2;
    const scale = lerp(0.56, this.isNarrow ? 0.8 : 0.86, nearness);
    const spread = 1 + open * 0.8; // à l'ouverture, les autres sports s'écartent
    return {
      x: Math.sin(turn) * this.wheelRadius.x * spread,
      y: FLOOR + scale,
      z: Math.cos(turn) * this.wheelRadius.z,
      scale,
    };
  }

  updateRotation(item, isFront, open, dt) {
    const isMedal = item.sport.key === 'athletisme';
    const axis = (x, y, z, angle) => item.spin.rotateOnWorldAxis(new THREE.Vector3(x, y, z), angle);

    // L'objet de devant regarde le curseur.
    const follow = isFront && !this.reduceMotion ? 1 : 0;
    const ease = 1 - Math.exp(-dt * 8);
    item.tilt.rotation.y += (this.pointer.x * MAX_TILT * follow - item.tilt.rotation.y) * ease;
    item.tilt.rotation.x += (-this.pointer.y * MAX_TILT * 0.7 * follow - item.tilt.rotation.x) * ease;

    if (isFront && open > 0.5) {
      // Rotation donnée à la main, qui ralentit après le lâcher.
      axis(0, 1, 0, this.spinInertia.y * dt);
      axis(1, 0, 0, this.spinInertia.x * dt);
      const slowdown = Math.exp(-dt * 2.2);
      this.spinInertia.x *= slowdown;
      this.spinInertia.y *= slowdown;
      if (item.data.actor.roll && !isMedal) axis(0, 0, 1, -item.data.actor.roll * dt);
    }
    if (this.reduceMotion) return;
    if (isMedal) {
      // La médaille se balance pour garder sa face visible ; après une rotation à la main, elle revient.
      if (Math.abs(this.spinInertia.y) < 0.4 || !isFront) {
        const sway = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, Math.sin(this.clock * 1.1) * 0.45, 0));
        item.spin.quaternion.slerp(sway, 1 - Math.exp(-dt * 3));
      }
    } else axis(0, 1, 0, dt * 0.35);
  }

  updateShadow(item, scale) {
    const { x, y, z } = item.tilt.position;
    const lift = Math.max(0, y - scale - FLOOR);
    item.shadow.visible = item.tilt.visible;
    item.shadow.position.set(x, FLOOR + 0.004, z);
    item.shadow.scale.setScalar(scale * 2.7 * (1 + lift * 0.25));
    item.shadow.material.opacity = 0.6 / (1 + lift * 2.2);
  }
}

/* ============================== Petites fabriques ============================== */

// Ombre de contact : un dégradé posé au sol, bien moins coûteux qu'une ombre calculée.
function createShadow() {
  const canvas = Object.assign(document.createElement('canvas'), { width: 128, height: 128 });
  const ctx = canvas.getContext('2d');
  const gradient = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  gradient.addColorStop(0, 'rgba(0,0,0,0.9)');
  gradient.addColorStop(0.45, 'rgba(0,0,0,0.4)');
  gradient.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 128, 128);
  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2),
    new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(canvas), transparent: true, depthWrite: false, fog: false }),
  );
  shadow.renderOrder = -1;
  return shadow;
}

function disposeNode(node) {
  node.geometry?.dispose();
  if (!node.material) return;
  Object.values(node.material).forEach((value) => value?.isTexture && value.dispose());
  node.material.dispose();
}
