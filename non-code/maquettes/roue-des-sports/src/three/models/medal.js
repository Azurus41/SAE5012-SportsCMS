import * as THREE from 'three';

// Médaille d'or de l'athlétisme (disque, relief, anneau et ruban).
// Reprise de frontend/src/components/SportsOrbit.jsx. Rayon du disque ramené à environ 1.

const SCALE = 1 / 0.29;

function drawFaceRelief() {
  const size = 512;
  const c = size / 2;
  const canvas = Object.assign(document.createElement('canvas'), { width: size, height: size });
  const ctx = canvas.getContext('2d');
  const circle = (radius, color, width) => {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.arc(c, c, radius, 0, Math.PI * 2);
    ctx.stroke();
  };

  ctx.fillStyle = '#5a5a5a';
  ctx.fillRect(0, 0, size, size);
  circle(236, '#cfcfcf', 10);
  circle(150, '#bdbdbd', 6);

  // Couronne de laurier : des feuilles le long de deux arcs.
  ctx.fillStyle = '#e6e6e6';
  for (const side of [-1, 1]) {
    for (let i = 0; i < 9; i++) {
      const angle = Math.PI / 2 + side * (0.35 + i * 0.27);
      for (const off of [-1, 1]) {
        ctx.save();
        ctx.translate(c + Math.cos(angle) * 182, c + Math.sin(angle) * 182);
        ctx.rotate(angle + side * Math.PI / 2 + off * 0.55 * side);
        ctx.beginPath();
        ctx.ellipse(0, -18 * off, 9, 22, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }
  }

  // Étoile centrale.
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const radius = i % 2 ? 46 : 112;
    const angle = -Math.PI / 2 + (i * Math.PI) / 5;
    ctx[i ? 'lineTo' : 'moveTo'](c + Math.cos(angle) * radius, c + 4 + Math.sin(angle) * radius);
  }
  ctx.fill();
  return new THREE.CanvasTexture(canvas);
}

function drawRibbon() {
  const canvas = Object.assign(document.createElement('canvas'), { width: 64, height: 256 });
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#1f4bff';
  ctx.fillRect(0, 0, 64, 256);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(12, 0, 8, 256);
  ctx.fillRect(44, 0, 8, 256);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

export function createMedal() {
  const medal = new THREE.Group();
  const gold = new THREE.MeshPhysicalMaterial({ color: 0xe0b043, metalness: 1, roughness: 0.22, clearcoat: 0.3 });

  const profile = [
    [0, -0.032], [0.2, -0.032], [0.212, -0.046], [0.252, -0.048], [0.27, -0.034], [0.274, 0],
    [0.27, 0.034], [0.252, 0.048], [0.212, 0.046], [0.2, 0.032], [0, 0.032],
  ].map(([x, y]) => new THREE.Vector2(x, y));
  const disk = new THREE.Mesh(new THREE.LatheGeometry(profile, 96), gold);
  disk.rotation.x = Math.PI / 2;
  medal.add(disk);

  const faceMaterial = new THREE.MeshPhysicalMaterial({
    color: 0xf0c85a, metalness: 1, roughness: 0.3, bumpMap: drawFaceRelief(), bumpScale: 4,
  });
  for (const side of [1, -1]) {
    const face = new THREE.Mesh(new THREE.CircleGeometry(0.2, 96), faceMaterial);
    face.position.z = 0.0325 * side;
    if (side < 0) face.rotation.y = Math.PI;
    medal.add(face);
  }

  const loop = new THREE.Mesh(new THREE.TorusGeometry(0.04, 0.011, 12, 32), gold);
  loop.position.y = 0.305;
  medal.add(loop);

  const ribbonMaterial = new THREE.MeshPhysicalMaterial({ map: drawRibbon(), side: THREE.DoubleSide, roughness: 0.5 });
  for (const side of [-1, 1]) {
    const ribbon = new THREE.Mesh(new THREE.PlaneGeometry(0.11, 0.42), ribbonMaterial);
    ribbon.position.set(0.062 * side, 0.5, -0.01 * side);
    ribbon.rotation.z = -0.3 * side;
    medal.add(ribbon);
  }

  medal.scale.setScalar(SCALE);
  return medal;
}
