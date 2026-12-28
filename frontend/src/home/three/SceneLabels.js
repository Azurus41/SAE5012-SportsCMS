import * as THREE from 'three';

// Textes HTML posés sur des points de la scène 3D : nets et stylés en CSS.
export class SceneLabels {
  constructor(root) {
    this.root = root;
    this.entries = [];
    this.projected = new THREE.Vector3();
  }

  // `parent` est l'objet 3D dans le repère duquel les ancres sont exprimées.
  set(labels, parent) {
    this.root.replaceChildren();
    this.entries = labels.map((label) => {
      const element = document.createElement('span');
      element.className = `scene-label${label.tooltip ? ' is-tooltip' : ''}`;
      const text = document.createElement('b');
      const detail = document.createElement('small');
      element.append(text, detail);
      this.root.append(element);
      return { label, element, text, detail, parent };
    });
  }

  update(camera, width, height, opacity) {
    this.entries.forEach(({ label, element, text, detail, parent }) => {
      const shown = label.visible && opacity > 0.05;
      element.classList.toggle('is-visible', shown);
      if (!shown) return;
      if (text.textContent !== label.text) text.textContent = label.text;
      if (detail.textContent !== (label.detail ?? '')) detail.textContent = label.detail ?? '';
      this.projected.copy(label.anchor);
      parent.localToWorld(this.projected).project(camera);
      const x = (this.projected.x * 0.5 + 0.5) * width;
      const y = (-this.projected.y * 0.5 + 0.5) * height;
      element.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
    });
  }
}
