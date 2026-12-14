import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

// Accueil 3D (WebGL / three.js) : des objets de sport orbitent autour du bouton central.
// Chaque objet a son animation au survol (ballon dans le but, panier, rebond, médaille qui tourne)
// et mène aux articles de son sport. Rendu suspendu hors écran ; pas d'orbite si l'utilisateur
// préfère réduire les animations.
//
// Les modèles sont entièrement procéduraux (aucun fichier à charger) : les textures des ballons
// sont calculées pixel par pixel à partir de la direction sur la sphère (panneaux du ballon de
// football, coutures du basket et de la balle de tennis, grain du cuir, feutre), avec une carte de
// relief ; l'éclairage d'environnement (RoomEnvironment) donne des reflets réalistes au métal.
export const ORBIT_SPORTS = [
  { key: 'football', label: 'Football', hint: 'Ballon au fond des filets' },
  { key: 'basketball', label: 'Basket-ball', hint: 'Panier !' },
  { key: 'tennis', label: 'Tennis', hint: 'Rebond' },
  { key: 'athletisme', label: 'Athlétisme', hint: 'Médaille d’or' },
];

const ANIM_MS = 1300;
const FLOOR = -0.38;
const ease = (t) => 1 - (1 - t) ** 3;
const smooth = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
const mix = (a, b, t) => a + (b - a) * t;

/* ---------- Bruit procédural (valeur 3D) ---------- */
function hash3(x, y, z) {
  let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 2147483647);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
function noise3(x, y, z) {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const zi = Math.floor(z);
  const u = x - xi;
  const v = y - yi;
  const w = z - zi;
  const fu = u * u * (3 - 2 * u);
  const fv = v * v * (3 - 2 * v);
  const fw = w * w * (3 - 2 * w);
  const c = (a, b, d) => hash3(xi + a, yi + b, zi + d);
  const x00 = mix(c(0, 0, 0), c(1, 0, 0), fu);
  const x10 = mix(c(0, 1, 0), c(1, 1, 0), fu);
  const x01 = mix(c(0, 0, 1), c(1, 0, 1), fu);
  const x11 = mix(c(0, 1, 1), c(1, 1, 1), fu);
  return mix(mix(x00, x10, fv), mix(x01, x11, fv), fw);
}

/* ---------- Textures de sphère calculées par direction ---------- */
// fn(x, y, z, aa, out) écrit [r, g, b, relief] (0..1) dans out ; aa = taille angulaire d'un pixel.
// Le placement suit les UV de THREE.SphereGeometry, la texture n'a donc aucune déformation visible.
function sphereMaps(w, h, fn) {
  const make = () => {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    return c;
  };
  const colCanvas = make();
  const bumpCanvas = make();
  const cctx = colCanvas.getContext('2d');
  const bctx = bumpCanvas.getContext('2d');
  const cimg = cctx.createImageData(w, h);
  const bimg = bctx.createImageData(w, h);
  const out = [0, 0, 0, 0];
  const aa = Math.PI / h;
  for (let py = 0; py < h; py++) {
    const theta = ((py + 0.5) / h) * Math.PI;
    const st = Math.sin(theta);
    const ct = Math.cos(theta);
    for (let px = 0; px < w; px++) {
      const phi = ((px + 0.5) / w) * Math.PI * 2;
      fn(-Math.cos(phi) * st, ct, Math.sin(phi) * st, aa, out);
      const i = (py * w + px) * 4;
      cimg.data[i] = out[0] * 255;
      cimg.data[i + 1] = out[1] * 255;
      cimg.data[i + 2] = out[2] * 255;
      cimg.data[i + 3] = 255;
      const b = out[3] * 255;
      bimg.data[i] = b;
      bimg.data[i + 1] = b;
      bimg.data[i + 2] = b;
      bimg.data[i + 3] = 255;
    }
  }
  cctx.putImageData(cimg, 0, 0);
  bctx.putImageData(bimg, 0, 0);
  const map = new THREE.CanvasTexture(colCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;
  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  return { map, bumpMap };
}

// Couverture anticrénelée d'une ligne de demi-largeur `width` à la distance angulaire d.
const line = (d, width, aa) => 1 - smooth(width - aa, width + aa, d);

// Ballon de football : icosaèdre tronqué exact (12 pentagones noirs, 20 hexagones blancs),
// coutures creusées et panneaux bombés.
function footballMaps() {
  const ico = new THREE.IcosahedronGeometry(1, 0);
  const pos = ico.getAttribute('position');
  const pent = [];
  for (let i = 0; i < pos.count; i++) {
    const v = new THREE.Vector3().fromBufferAttribute(pos, i).normalize();
    if (!pent.some((c) => c.distanceTo(v) < 1e-3)) pent.push(v);
  }
  const hex = [];
  const nonIdx = ico.index ? ico.toNonIndexed() : ico;
  const p = nonIdx.getAttribute('position');
  for (let i = 0; i < p.count; i += 3) {
    const c = new THREE.Vector3()
      .fromBufferAttribute(p, i)
      .add(new THREE.Vector3().fromBufferAttribute(p, i + 1))
      .add(new THREE.Vector3().fromBufferAttribute(p, i + 2))
      .normalize();
    hex.push(c);
  }
  // Distances centre-face de l'icosaèdre tronqué (arête 1) : le rayon touche d'abord la face
  // qui maximise dot(dir, n) / d.
  const faces = [
    ...pent.map((n) => ({ n, inv: 1 / 2.3277, dark: true })),
    ...hex.map((n) => ({ n, inv: 1 / 2.2672, dark: false })),
  ];
  return sphereMaps(512, 256, (x, y, z, aa, out) => {
    let s1 = -Infinity;
    let s2 = -Infinity;
    let dark = false;
    for (const f of faces) {
      const s = (x * f.n.x + y * f.n.y + z * f.n.z) * f.inv;
      if (s > s1) {
        s2 = s1;
        s1 = s;
        dark = f.dark;
      } else if (s > s2) s2 = s;
    }
    const d = (s1 - s2) / 0.29; // ≈ distance angulaire à la couture
    const seam = line(d, 0.011, aa);
    const grain = noise3(x * 90, y * 90, z * 90);
    const base = dark ? [0.06, 0.07, 0.09] : [0.95, 0.95, 0.93];
    const shade = 0.96 + grain * 0.04;
    const seamCol = dark ? 0.03 : 0.42;
    out[0] = mix(base[0] * shade, seamCol, seam);
    out[1] = mix(base[1] * shade, seamCol, seam);
    out[2] = mix(base[2] * shade, seamCol, seam);
    out[3] = (0.25 + 0.65 * smooth(0, 0.09, d) + grain * 0.1) * (1 - seam * 0.85);
  });
}

// Basket : deux grands cercles + deux coutures courbes, cuir grainé (picots).
function basketballMaps() {
  return sphereMaps(512, 256, (x, y, z, aa, out) => {
    const ax = Math.abs(x);
    const d1 = Math.asin(Math.min(1, ax));
    const d2 = Math.asin(Math.min(1, Math.abs(y)));
    const R = 0.86 + 0.32 * y * y;
    const d3 = Math.abs(Math.acos(Math.min(1, ax)) - R);
    const seam = line(Math.min(d1, d2, d3), 0.017, aa);
    const n = noise3(x * 110, y * 110, z * 110);
    const pebble = smooth(0.35, 0.8, n);
    const tone = 0.9 + 0.1 * noise3(x * 6 + 7, y * 6, z * 6);
    out[0] = mix(0.82 * tone, 0.07, seam);
    out[1] = mix(0.33 * tone - pebble * 0.03, 0.05, seam);
    out[2] = mix(0.1 * tone, 0.04, seam);
    out[3] = (0.55 + 0.35 * pebble) * (1 - seam * 0.9);
  });
}

// Balle de tennis : couture en « balle de base-ball » (courbe sphérique fermée) et feutre.
function tennisMaps() {
  const a = 0.68;
  const b = 1 - a;
  const c = 2 * Math.sqrt(a * b);
  const N = 256;
  const pts = [];
  for (let i = 0; i < N; i++) {
    const t = (i / N) * Math.PI * 2;
    pts.push([a * Math.cos(t) + b * Math.cos(3 * t), a * Math.sin(t) - b * Math.sin(3 * t), c * Math.sin(2 * t)]);
  }
  const dot = (i, x, y, z) => {
    const q = pts[(i + N) % N];
    return q[0] * x + q[1] * y + q[2] * z;
  };
  return sphereMaps(512, 256, (x, y, z, aa, out) => {
    // Recherche grossière puis affinée du point de couture le plus proche.
    let best = -2;
    let bi = 0;
    for (let i = 0; i < N; i += 8) {
      const d = dot(i, x, y, z);
      if (d > best) {
        best = d;
        bi = i;
      }
    }
    for (let i = bi - 8; i <= bi + 8; i++) best = Math.max(best, dot(i, x, y, z));
    const d = Math.acos(Math.min(1, best));
    const seam = line(d, 0.026, aa);
    const groove = line(d, 0.05, aa * 4);
    const fuzz = noise3(x * 140, y * 140, z * 140) * 0.6 + noise3(x * 30, y * 30, z * 30) * 0.4;
    out[0] = mix(0.74 + fuzz * 0.1, 0.97, seam);
    out[1] = mix(0.86 + fuzz * 0.08, 0.97, seam);
    out[2] = mix(0.05 + fuzz * 0.06, 0.92, seam);
    out[3] = (0.5 + fuzz * 0.4) * (1 - groove * 0.5);
  });
}

/* ---------- Petites textures 2D ---------- */
function canvasTexture(w, h, draw, srgb = true) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  draw(c.getContext('2d'), w, h);
  const tex = new THREE.CanvasTexture(c);
  if (srgb) tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function shadowTexture() {
  return canvasTexture(128, 128, (ctx, w, h) => {
    const g = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
    g.addColorStop(0, 'rgba(0,0,0,0.55)');
    g.addColorStop(0.45, 'rgba(0,0,0,0.25)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  });
}

// Avers de la médaille : couronne de laurier, étoile et cercle (relief en niveaux de gris).
function medalFaceBump() {
  return canvasTexture(
    512,
    512,
    (ctx, w) => {
      const cx = w / 2;
      ctx.fillStyle = '#5a5a5a';
      ctx.fillRect(0, 0, w, w);
      ctx.strokeStyle = '#cfcfcf';
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.arc(cx, cx, 236, 0, Math.PI * 2);
      ctx.stroke();
      // Laurier : feuilles en ellipses le long de deux arcs.
      ctx.fillStyle = '#e6e6e6';
      for (const side of [-1, 1]) {
        for (let i = 0; i < 9; i++) {
          const ang = Math.PI / 2 + side * (0.35 + i * 0.27);
          const r = 182;
          const x = cx + Math.cos(ang) * r;
          const y = cx + Math.sin(ang) * r;
          for (const off of [-1, 1]) {
            ctx.save();
            ctx.translate(x, y);
            ctx.rotate(ang + side * Math.PI / 2 + off * 0.55 * side);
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
        const r = i % 2 ? 46 : 112;
        const ang = -Math.PI / 2 + (i * Math.PI) / 5;
        ctx[i ? 'lineTo' : 'moveTo'](cx + Math.cos(ang) * r, cx + 4 + Math.sin(ang) * r);
      }
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#bdbdbd';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(cx, cx, 150, 0, Math.PI * 2);
      ctx.stroke();
    },
    false,
  );
}

function ribbonTexture(accent) {
  return canvasTexture(64, 256, (ctx, w, h) => {
    ctx.fillStyle = accent;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(w * 0.18, 0, w * 0.12, h);
    ctx.fillRect(w * 0.7, 0, w * 0.12, h);
    // Légère trame satinée.
    ctx.globalAlpha = 0.08;
    ctx.fillStyle = '#000';
    for (let y = 0; y < h; y += 3) ctx.fillRect(0, y, w, 1);
  });
}

function backboardTexture() {
  return canvasTexture(320, 200, (ctx, w, h) => {
    ctx.fillStyle = 'rgba(255,255,255,0.92)';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#d64545';
    ctx.lineWidth = 12;
    ctx.strokeRect(6, 6, w - 12, h - 12);
    ctx.lineWidth = 8;
    ctx.strokeRect(w * 0.35, h * 0.42, w * 0.3, h * 0.42);
  });
}

/* ---------- Géométries de filets ---------- */
// Quadrillage (lignes) sur un quadrilatère p00-p10-p11-p01, interpolé bilinéairement.
function gridLines(p00, p10, p01, p11, nu, nv, out) {
  const at = (u, v) => {
    const a = p00.clone().lerp(p10, u);
    const b = p01.clone().lerp(p11, u);
    return a.lerp(b, v);
  };
  for (let i = 0; i <= nu; i++) out.push(at(i / nu, 0), at(i / nu, 1));
  for (let j = 0; j <= nv; j++) out.push(at(0, j / nv), at(1, j / nv));
}

/* ---------- Ballons ---------- */
function ball(radius, maps, matOpts) {
  const mat = new THREE.MeshPhysicalMaterial({ map: maps.map, bumpMap: maps.bumpMap, ...matOpts });
  return new THREE.Mesh(new THREE.SphereGeometry(radius, 96, 64), mat);
}

function buildObjects(accent) {
  const objects = {};
  const shadowTex = shadowTexture();
  const addShadow = (group, size) => {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(size, size),
      new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false, opacity: 0.8 }),
    );
    m.rotation.x = -Math.PI / 2;
    m.position.y = FLOOR;
    m.userData.noPick = true;
    m.renderOrder = -1;
    group.add(m);
    return m;
  };

  // Football + but avec filet.
  {
    const group = new THREE.Group();
    const body = new THREE.Group();
    const spin = ball(0.29, footballMaps(), { roughness: 0.42, clearcoat: 0.6, clearcoatRoughness: 0.35, bumpScale: 2.5 });
    body.add(spin);
    group.add(body);

    const goal = new THREE.Group();
    const postMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.3, metalness: 0.1, transparent: true, opacity: 0 });
    const W = 0.62; // demi-largeur
    const H = 0.78;
    const D = 0.42;
    const cyl = (len) => new THREE.CylinderGeometry(0.024, 0.024, len, 16);
    const postL = new THREE.Mesh(cyl(H), postMat);
    postL.position.set(0, H / 2, -W);
    const postR = postL.clone();
    postR.position.z = W;
    const bar = new THREE.Mesh(cyl(W * 2 + 0.048), postMat);
    bar.rotation.x = Math.PI / 2;
    bar.position.set(0, H, 0);
    goal.add(postL, postR, bar);
    // Arceaux arrière.
    const back = new THREE.Vector3(D, 0, 0);
    const backTop = new THREE.Vector3(D * 0.55, H * 0.85, 0);
    for (const z of [-W, W]) {
      const a = new THREE.Vector3(0, H, z);
      const b = backTop.clone().setZ(z);
      const c = back.clone().setZ(z);
      for (const [p, q] of [[a, b], [b, c]]) {
        const len = p.distanceTo(q);
        const m = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, len, 8), postMat);
        m.position.copy(p).add(q).multiplyScalar(0.5);
        m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), q.clone().sub(p).normalize());
        goal.add(m);
      }
    }
    const pts = [];
    const v = (x, y, z) => new THREE.Vector3(x, y, z);
    gridLines(v(0, H, -W), v(0, H, W), v(backTop.x, backTop.y, -W), v(backTop.x, backTop.y, W), 14, 4, pts); // toit
    gridLines(v(backTop.x, backTop.y, -W), v(backTop.x, backTop.y, W), v(D, 0, -W), v(D, 0, W), 14, 9, pts); // fond
    for (const z of [-W, W]) gridLines(v(0, H, z), v(backTop.x, backTop.y, z), v(0, 0, z), v(D, 0, z), 4, 9, pts); // côtés
    const netMat = new THREE.LineBasicMaterial({ color: 0x9aa3b2, transparent: true, opacity: 0 });
    const net = new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(pts), netMat);
    goal.add(net);
    goal.position.set(0.95, FLOOR, 0);
    group.add(goal);
    const shadow = addShadow(group, 0.8);

    objects.football = {
      group,
      body,
      spin,
      shadow,
      // dir : on tire vers le centre du panneau pour que le but reste visible.
      animate(t, dir = 1) {
        const show = t > 0 ? Math.min(1, t * 4, (1 - t) * 4) : 0;
        postMat.opacity = show;
        netMat.opacity = show * 0.75;
        goal.position.x = 0.95 * dir;
        goal.scale.x = dir;
        const k = t < 0.55 ? ease(t / 0.55) : 1 - ease((t - 0.55) / 0.45);
        body.position.set(k * 1.22 * dir, Math.sin(k * Math.PI) * 0.32 - k * 0.02, 0);
        body.rotation.z = -k * 9 * dir;
        // Le filet se gonfle à l'impact.
        const hit = t > 0.4 && t < 0.8 ? Math.sin(((t - 0.4) / 0.4) * Math.PI) : 0;
        net.scale.set(1 + hit * 0.35, 1, 1 + hit * 0.05);
      },
    };
  }

  // Basket-ball + panier (cercle, filet, planche).
  {
    const group = new THREE.Group();
    const body = new THREE.Group();
    const spin = ball(0.29, basketballMaps(), { roughness: 0.66, bumpScale: 1.4, sheen: 0.2, sheenColor: 0xffb070 });
    body.add(spin);
    group.add(body);

    const fade = [];
    const rimMat = new THREE.MeshStandardMaterial({ color: 0xe0482f, metalness: 0.5, roughness: 0.35, transparent: true, opacity: 0 });
    fade.push([rimMat, 1]);
    const RIM_Y = 0.98;
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.022, 12, 64), rimMat);
    rim.rotation.x = Math.PI / 2;
    rim.position.y = RIM_Y;
    group.add(rim);
    const boardMat = new THREE.MeshPhysicalMaterial({ map: backboardTexture(), transparent: true, opacity: 0, roughness: 0.15, clearcoat: 1 });
    fade.push([boardMat, 0.95]);
    const board = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.62, 0.03), boardMat);
    board.position.set(0, RIM_Y + 0.24, -0.48);
    group.add(board);
    const bracket = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.03, 0.12), rimMat);
    bracket.position.set(0, RIM_Y, -0.42);
    group.add(bracket);
    // Filet en losanges.
    const levels = [
      [0.35, RIM_Y],
      [0.3, RIM_Y - 0.13],
      [0.26, RIM_Y - 0.26],
      [0.22, RIM_Y - 0.38],
    ];
    const N = 16;
    const ring = (lvl, i) => {
      const [r, y] = levels[lvl];
      const a = ((i + (lvl % 2) * 0.5) / N) * Math.PI * 2;
      return new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r);
    };
    const netPts = [];
    for (let l = 0; l < levels.length - 1; l++) {
      for (let i = 0; i < N; i++) {
        const top = ring(l, i);
        const off = l % 2 ? 1 : 0;
        netPts.push(top, ring(l + 1, i - 1 + off), top, ring(l + 1, i + off));
      }
    }
    const netMat = new THREE.LineBasicMaterial({ color: 0xf4f4f4, transparent: true, opacity: 0 });
    fade.push([netMat, 0.95]);
    const net = new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(netPts), netMat);
    const netPivot = new THREE.Group();
    netPivot.position.y = RIM_Y;
    net.position.y = -RIM_Y;
    netPivot.add(net);
    group.add(netPivot);
    const shadow = addShadow(group, 0.8);

    objects.basketball = {
      group,
      body,
      spin,
      shadow,
      animate(t) {
        const show = t > 0 ? Math.min(1, t * 4, (1 - t) * 4) : 0;
        fade.forEach(([m, o]) => (m.opacity = show * o));
        // Monte au-dessus du cercle puis retombe dedans.
        const y = t < 0.45 ? ease(t / 0.45) * 1.5 : 1.5 - ease((t - 0.45) / 0.55) * 1.5;
        body.position.y = y;
        body.rotation.x = t * 6;
        // « Swish » : le filet s'étire quand le ballon le traverse.
        const swish = t > 0.55 && t < 0.9 ? Math.sin(((t - 0.55) / 0.35) * Math.PI) : 0;
        netPivot.scale.set(1 - swish * 0.12, 1 + swish * 0.3, 1 - swish * 0.12);
      },
    };
  }

  // Balle de tennis (feutre avec reflet « sheen »).
  {
    const group = new THREE.Group();
    const body = new THREE.Group();
    const spin = ball(0.22, tennisMaps(), {
      roughness: 0.92,
      bumpScale: 2,
      sheen: 0.45,
      sheenRoughness: 0.7,
      sheenColor: 0xe4ff5c,
    });
    body.add(spin);
    group.add(body);
    const shadow = addShadow(group, 0.62);
    objects.tennis = {
      group,
      body,
      spin,
      shadow,
      animate(t) {
        const bounce = Math.abs(Math.sin(t * Math.PI * 3)) * 0.7 * (1 - t);
        body.position.y = bounce;
        // Écrasement progressif au contact du sol.
        const contact = t > 0 && t < 0.95 ? 1 - smooth(0, 0.08, bounce) : 0;
        const squash = 1 - contact * 0.2;
        body.scale.set(1 / Math.sqrt(squash), squash, 1 / Math.sqrt(squash));
        body.rotation.z = -t * 10;
      },
    };
  }

  // Médaille d'or (athlétisme) : disque tourné avec liseré, avers en relief, ruban satiné.
  {
    const group = new THREE.Group();
    const body = new THREE.Group();
    const spin = new THREE.Group();
    const gold = new THREE.MeshPhysicalMaterial({ color: 0xe0b043, metalness: 1, roughness: 0.22, clearcoat: 0.3 });
    const profile = [
      [0.0, -0.032],
      [0.2, -0.032],
      [0.212, -0.046],
      [0.252, -0.048],
      [0.27, -0.034],
      [0.274, 0],
      [0.27, 0.034],
      [0.252, 0.048],
      [0.212, 0.046],
      [0.2, 0.032],
      [0.0, 0.032],
    ].map(([x, y]) => new THREE.Vector2(x, y));
    const disk = new THREE.Mesh(new THREE.LatheGeometry(profile, 96), gold);
    disk.rotation.x = Math.PI / 2;
    spin.add(disk);
    const faceBump = medalFaceBump();
    const faceMat = new THREE.MeshPhysicalMaterial({
      color: 0xf0c85a,
      metalness: 1,
      roughness: 0.3,
      bumpMap: faceBump,
      bumpScale: 4,
    });
    for (const side of [1, -1]) {
      const face = new THREE.Mesh(new THREE.CircleGeometry(0.2, 96), faceMat);
      face.position.z = 0.0325 * side;
      if (side < 0) face.rotation.y = Math.PI;
      spin.add(face);
    }
    // Anneau d'attache.
    const loop = new THREE.Mesh(new THREE.TorusGeometry(0.04, 0.011, 12, 32), gold);
    loop.position.y = 0.305;
    spin.add(loop);
    // Ruban : deux bandes légèrement courbées.
    const ribbonMat = new THREE.MeshPhysicalMaterial({
      map: ribbonTexture(accent),
      side: THREE.DoubleSide,
      roughness: 0.5,
      sheen: 0.15,
      sheenColor: 0xffffff,
    });
    const ribbonGeo = new THREE.PlaneGeometry(0.11, 0.5, 1, 16);
    const rp = ribbonGeo.getAttribute('position');
    for (let i = 0; i < rp.count; i++) {
      const y = rp.getY(i);
      rp.setZ(i, -0.06 * ((y + 0.25) / 0.5) ** 2);
    }
    ribbonGeo.computeVertexNormals();
    for (const s of [-1, 1]) {
      const r = new THREE.Mesh(ribbonGeo, ribbonMat);
      r.position.set(0.075 * s, 0.53, -0.01);
      r.rotation.z = -0.3 * s;
      spin.add(r);
    }
    body.add(spin);
    group.add(body);
    const shadow = addShadow(group, 0.7);
    objects.athletisme = {
      group,
      body,
      spin,
      shadow,
      spinAxis: 'y',
      animate(t) {
        body.rotation.y = ease(t) * Math.PI * 4;
        const s = 1 + Math.sin(t * Math.PI) * 0.25;
        body.scale.set(s, s, s);
        body.position.y = Math.sin(t * Math.PI) * 0.25;
      },
    };
  }
  return objects;
}

export default function SportsOrbit({ onPick, onFail, focusKey }) {
  const mount = useRef(null);
  const api = useRef({});
  const [hovered, setHovered] = useState(null);

  useEffect(() => {
    const el = mount.current;
    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      onFail?.();
      return undefined;
    }
    const accent = getComputedStyle(el).getPropertyValue('--accent').trim() || '#2458e8';
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.domElement.setAttribute('aria-hidden', 'true');
    el.appendChild(renderer.domElement);

    renderer.toneMapping = THREE.NeutralToneMapping;
    renderer.toneMappingExposure = 0.95;

    const scene = new THREE.Scene();
    // Éclairage d'environnement (reflets du métal, du vernis des ballons) + lumière clé.
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();
    scene.environment = envTex;
    scene.environmentIntensity = 0.9;
    scene.add(new THREE.HemisphereLight(0xffffff, 0xc9ced6, 0.9));
    const sun = new THREE.DirectionalLight(0xffffff, 2.2);
    sun.position.set(3, 5, 4);
    scene.add(sun);
    const rim = new THREE.DirectionalLight(0xbcd0ff, 1.1);
    rim.position.set(-4, 2, -3);
    scene.add(rim);

    const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
    // Caméra légèrement plongeante, visée sous le centre : l'orbite remonte au-dessus de la légende du panneau.
    camera.position.set(0, 2.3, 7.6);
    camera.lookAt(0, -0.55, 0);

    // Anneau d'orbite (rappel du cercle central d'un terrain).
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(2.05, 0.006, 4, 120),
      new THREE.MeshBasicMaterial({ color: 0xb4bac4 }),
    );
    ring.rotation.x = Math.PI / 2;
    scene.add(ring);

    const objects = buildObjects(accent);
    const keys = ORBIT_SPORTS.map((s) => s.key);
    const anims = Object.fromEntries(keys.map((k) => [k, null]));
    const pickables = [];
    keys.forEach((k) => {
      scene.add(objects[k].group);
      objects[k].group.traverse((o) => {
        if (o.isMesh && !o.userData.noPick) {
          o.userData.sport = k;
          pickables.push(o);
        }
      });
    });

    let angle = 0;
    let hover = null;
    const place = () => {
      keys.forEach((k, i) => {
        const a = angle + (i / keys.length) * Math.PI * 2;
        objects[k].group.position.set(Math.cos(a) * 2.05, 0, Math.sin(a) * 2.05);
        objects[k].group.lookAt(camera.position.x, objects[k].group.position.y, camera.position.z);
      });
    };

    const start = (k) => {
      if (!anims[k]) anims[k] = performance.now();
      wake();
    };

    const raycaster = new THREE.Raycaster();
    const ndc = new THREE.Vector2();
    const sportAt = (e) => {
      const box = el.getBoundingClientRect();
      ndc.set(((e.clientX - box.left) / box.width) * 2 - 1, -((e.clientY - box.top) / box.height) * 2 + 1);
      raycaster.setFromCamera(ndc, camera);
      const hit = raycaster.intersectObjects(pickables, false)[0];
      return hit?.object.userData.sport || null;
    };
    const onMove = (e) => {
      const k = sportAt(e);
      if (k !== hover) {
        hover = k;
        setHovered(k);
        el.style.cursor = k ? 'pointer' : '';
        if (k) start(k);
      }
    };
    const onLeave = () => {
      hover = null;
      setHovered(null);
      el.style.cursor = '';
    };
    const onClick = (e) => {
      const k = sportAt(e);
      if (k) onPick?.(k);
    };
    el.addEventListener('pointermove', onMove);
    el.addEventListener('pointerleave', onLeave);
    el.addEventListener('click', onClick);

    // Animation pilotée depuis le HTML (focus clavier sur la liste des sports).
    api.current.play = (k) => {
      hover = k;
      start(k);
    };
    api.current.stop = () => {
      hover = null;
    };

    let frame = null;
    let visible = true;
    let last = performance.now();
    const tick = (now) => {
      frame = null;
      const dt = Math.min(64, now - last);
      last = now;
      if (!reduceMotion && !hover) angle += dt * 0.00018;
      place();
      let busy = false;
      keys.forEach((k) => {
        const o = objects[k];
        // Rotation lente au repos (balancement pour la médaille, qui garde son avers visible).
        if (!reduceMotion) {
          if (o.spinAxis === 'y') o.spin.rotation.y = Math.sin(now * 0.0011) * 0.6;
          else o.spin.rotation.y += dt * 0.0007;
        }
        if (anims[k] !== null) {
          const t = Math.min(1, (now - anims[k]) / ANIM_MS);
          o.animate(t, o.group.position.x > 0 ? -1 : 1);
          if (t >= 1) {
            o.animate(0);
            anims[k] = null;
          } else busy = true;
        }
        // Ombre de contact : suit l'objet et s'estompe quand il s'élève.
        const lift = Math.max(0, o.body.position.y);
        const s = 1 / (1 + lift * 1.6);
        o.shadow.position.x = o.body.position.x;
        o.shadow.scale.set(s, s, s);
        o.shadow.material.opacity = 0.8 * s;
      });
      renderer.render(scene, camera);
      if (visible && (!reduceMotion || busy)) frame = requestAnimationFrame(tick);
    };
    function wake() {
      if (frame === null && visible) {
        last = performance.now();
        frame = requestAnimationFrame(tick);
      }
    }

    const resize = () => {
      const w = el.clientWidth;
      const h = el.clientHeight;
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      // Sur mobile, on recule la caméra pour garder l'orbite entière à l'écran.
      camera.position.z = w / h < 1 ? 7.6 / (w / h) ** 0.8 : 7.6;
      camera.lookAt(0, -0.55, 0);
      camera.updateProjectionMatrix();
      wake();
    };
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) wake();
    });
    io.observe(el);
    const ro = new ResizeObserver(resize);
    ro.observe(el);
    resize();
    wake();

    return () => {
      if (frame) cancelAnimationFrame(frame);
      io.disconnect();
      ro.disconnect();
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerleave', onLeave);
      el.removeEventListener('click', onClick);
      const textures = new Set();
      scene.traverse((o) => {
        if (o.geometry) o.geometry.dispose();
        if (o.material) {
          for (const v of Object.values(o.material)) if (v?.isTexture) textures.add(v);
          o.material.dispose();
        }
      });
      textures.forEach((t) => t.dispose());
      envTex.dispose();
      renderer.dispose();
      el.removeChild(renderer.domElement);
    };
  }, [onPick, onFail]);

  useEffect(() => {
    if (focusKey) api.current.play?.(focusKey);
    else api.current.stop?.();
  }, [focusKey]);

  const label = ORBIT_SPORTS.find((s) => s.key === (hovered || focusKey));
  return (
    <div className="three-mount" ref={mount}>
      {label && (
        <span className="orbit-label" aria-hidden="true">
          {label.label} · {label.hint}
        </span>
      )}
    </div>
  );
}
