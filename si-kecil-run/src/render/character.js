import * as THREE from 'three';
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { costume } from './costumes.js';
import { faceTexture, EXPRESSIONS, FACE_W, LOOKS } from './face.js';
import { canvasTexture } from './atlas.js';
import { SHOES } from '../state/catalog.js';
import { mulberry32 } from '../sim/spawner.js';

const PI = Math.PI;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const HAIR = '#17120f';

// Bentuk badan tiap karakter. Kerangka dan animasinya sama; kotak tabrakan di sim juga sama supaya adil.
const BODIES = {
  syereyansh: {
    outfit: 'hiu', tall: 1, scale: 1, head: 1.06, headY: 0.2, legLen: 1, armY: 0.365, hairRough: 0.42, neck: 1, armX: 0.142, legX: 0.074, arm: 1, leg: 1, sleeve: [1, 1], pant: 1, foot: 1.12, armOut: 0, hip: 1, capeZ: -0.14,
    torso: [[0.166, -0.045], [0.169, 0.04], [0.168, 0.14], [0.163, 0.24], [0.158, 0.32], [0.135, 0.385], [0.085, 0.425], [0.06, 0.435]], depth: 0.9, belly: 0,
  },
  mutia: {
    outfit: 'mutia', skins: { mutia2: { line: 'panjang', torso: [[0.149, -0.1], [0.15, -0.04], [0.146, 0.04], [0.143, 0.12], [0.147, 0.2], [0.149, 0.28], [0.135, 0.355], [0.095, 0.41], [0.058, 0.437]] } }, // kemeja dimasukkan ke celana
    hair: 'cepol', long: true, native: 'pump', bracelet: true, tall: 1.12, scale: 1.05, head: 0.86, headY: 0.19, legLen: 1.3, armY: 0.35, hairRough: 0.5, neck: 0.9, armX: 0.14, legX: 0.07, arm: 0.84, leg: 0.88, sleeve: [1, 1], pant: 1, foot: 1, armOut: 0.04, hip: 0.84, capeZ: -0.16,
    torso: [[0.168, -0.1], [0.16, -0.04], [0.148, 0.04], [0.142, 0.12], [0.145, 0.2], [0.148, 0.28], [0.135, 0.355], [0.095, 0.41], [0.058, 0.437]], depth: 0.92, belly: 0,
  },
  rara: {
    outfit: 'rara', hair: 'panjang', long: true, native: 'pump', watch: true, glasses: true, badge: { name: 'RARA', head: '#22305f', skin: '#e0ab86', long: true, y: 0.142, z: 0.158, tilt: 0 }, openCollar: true, cuffLen: 0.62, tall: 1.11, scale: 1.04, head: 0.87, headY: 0.19, legLen: 1.27, armY: 0.35, hairRough: 0.42, neck: 0.95, armX: 0.153, legX: 0.076, arm: 0.95, leg: 0.95, sleeve: [1.05, 1], pant: 1.1, foot: 1, armOut: 0.07, hip: 0.95, capeZ: -0.18,
    torso: [[0.184, -0.08], [0.18, -0.02], [0.17, 0.05], [0.163, 0.12], [0.165, 0.2], [0.166, 0.28], [0.147, 0.355], [0.1, 0.41], [0.058, 0.437]], depth: 0.92, belly: 0,
  },
  oki: {
    outfit: 'oki', hair: 'topi', pants: true, cargo: true, rig: true, sportWatch: true, tall: 1.2, scale: 1.1, head: 0.83, headY: 0.185, legLen: 1.42, armY: 0.348, hairRough: 0.6, neck: 1.2, armX: 0.17, legX: 0.077, arm: 1.12, leg: 1.05, sleeve: [1.14, 1.08], pant: 1.04, foot: 1.2, armOut: 0.09, hip: 0.9, capeZ: -0.18,
    torso: [[0.172, -0.08], [0.17, 0.0], [0.172, 0.09], [0.179, 0.18], [0.184, 0.27], [0.17, 0.34], [0.135, 0.395], [0.09, 0.425], [0.066, 0.437]], depth: 0.84, belly: 0,
  },
  sriyanto: {
    outfit: 'sriyanto', hair: 'rapi', native: 'kulit', pants: true, sportWatch: true, moustache: true, openCollar: true, collarColor: '#8f9bb0',
    badge: { name: 'SRIYANTO', head: '#22305f', skin: '#b98258', y: 0.142, z: 0.253, tilt: -0.4 },
    tall: 1.16, scale: 1.12, head: 0.87, headY: 0.175, legLen: 1.24, armY: 0.342, hairRough: 0.5, neck: 1.5, armX: 0.196, legX: 0.1, arm: 1.32, leg: 1.2, sleeve: [1.38, 1.2], pant: 1.34, foot: 1.22, armOut: 0.19, hip: 1.3, capeZ: -0.21,
    torso: [[0.224, -0.085], [0.236, -0.01], [0.242, 0.08], [0.236, 0.17], [0.22, 0.26], [0.2, 0.335], [0.162, 0.39], [0.105, 0.425], [0.078, 0.437]], depth: 0.84, belly: 0.07,
  },
  muntolip: {
    outfit: 'muntolip', hair: 'sisir', native: 'kets', pants: true, cargo: true, bag: true, sportWatch: true, tall: 1.18, scale: 1.11, head: 0.84, headY: 0.18, legLen: 1.34, armY: 0.346, hairRough: 0.5, neck: 1.34, armX: 0.178, legX: 0.082, arm: 1.2, leg: 1.1, sleeve: [1.22, 1.12], pant: 1.12, foot: 1.2, armOut: 0.12, hip: 0.98, capeZ: -0.19,
    torso: [[0.186, -0.08], [0.187, 0.0], [0.188, 0.09], [0.19, 0.18], [0.191, 0.27], [0.176, 0.34], [0.142, 0.395], [0.095, 0.425], [0.071, 0.437]], depth: 0.85, belly: 0.015,
  },
  alya: {
    outfit: 'alya', hair: 'lurus', hairColor: '#211815', long: true, native: 'pump', pumpColor: '#d8b592', earrings: true, openCollar: true,
    badge: { name: 'ALYA', head: '#22305f', skin: '#cf9870', long: true, y: 0.142, z: 0.142, tilt: 0 },
    tall: 1.11, scale: 1.04, head: 0.86, headY: 0.19, legLen: 1.3, armY: 0.35, hairRough: 0.48, neck: 0.9, armX: 0.144, legX: 0.071, arm: 0.84, leg: 0.88, sleeve: [1.04, 1], pant: 1.06, foot: 1, armOut: 0.05, hip: 0.84, capeZ: -0.17,
    torso: [[0.172, -0.1], [0.164, -0.04], [0.151, 0.04], [0.145, 0.12], [0.149, 0.2], [0.152, 0.28], [0.138, 0.355], [0.096, 0.41], [0.058, 0.437]], depth: 0.92, belly: 0,
  },
  yofasadila: { tall: 1.22, photo: [1.15, 0.045] }, // modelnya di model3d.js
  anto: { tall: 1.22, photo: [1.2, 0.09] },
  manto: {
    outfit: 'manto', hair: 'ikal', native: 'sandal', bracelet: true, tall: 1.17, scale: 1.12, head: 0.85, headY: 0.175, legLen: 1.24, armY: 0.342, hairRough: 0.75, neck: 1.45, armX: 0.19, legX: 0.096, arm: 1.32, leg: 1.28, sleeve: [1.36, 1.2], pant: 1.24, foot: 1.25, armOut: 0.17, hip: 1.3, capeZ: -0.2,
    torso: [[0.222, -0.075], [0.23, 0.0], [0.234, 0.09], [0.228, 0.18], [0.214, 0.27], [0.196, 0.335], [0.16, 0.39], [0.105, 0.425], [0.078, 0.437]], depth: 0.84, belly: 0.05,
  },
};

// ---------- kepala ----------
const bump = (d, x, y, z, r) => {
  const l = Math.hypot(x, y, z);
  const c = (d.x * x + d.y * y + d.z * z) / l;
  return Math.exp(-(1 - c) / (r * r * 0.5));
};
/** Permukaan kepala balita: dahi lebar, pipi tembam rendah, dagu kecil. */
function headPoint(d, out = V(), hair) {
  if (hair === 'ikal') return manHead(d, out);
  if (hair === 'cepol' || hair === 'lurus') return womanHead(d, out);
  if (hair === 'panjang') return womanHead(d, out, 0.08);
  if (hair === 'topi') return youngHead(d, out);
  if (hair === 'rapi') return manHead(d, out, 0.05);
  if (hair === 'sisir') return manHead(d, out);
  let r = 1;
  r += 0.085 * (bump(d, 0.62, -0.42, 0.68, 0.42) + bump(d, -0.62, -0.42, 0.68, 0.42)); // pipi
  r += 0.045 * bump(d, 0, -0.86, 0.6, 0.3); // dagu
  r += 0.035 * bump(d, 0, 0.62, 0.8, 0.6); // dahi
  r += 0.05 * bump(d, 0, 0.35, -1, 0.7); // belakang kepala
  r -= 0.022 * (bump(d, 0.36, -0.04, 0.93, 0.2) + bump(d, -0.36, -0.04, 0.93, 0.2)); // rongga mata
  r += 0.105 * bump(d, 0, -0.275, 0.96, 0.13) + 0.03 * bump(d, 0, -0.1, 1, 0.12); // hidung
  r += 0.035 * (bump(d, 0.1, -0.3, 0.95, 0.08) + bump(d, -0.1, -0.3, 0.95, 0.08)); // cuping
  r += 0.05 * bump(d, 0, -0.55, 0.86, 0.16); // bibir
  return out.set(d.x * r * 0.222, d.y * r * 0.243, d.z * r * 0.215);
}
/** Wajah oval, dagu kecil, hidung mungil. */
function womanHead(d, out, pipi = 0.05) {
  let r = 1;
  r += pipi * (bump(d, 0.62, -0.36, 0.68, 0.4) + bump(d, -0.62, -0.36, 0.68, 0.4)) + 0.05 * bump(d, 0, -0.88, 0.5, 0.28);
  r += 0.05 * bump(d, 0, 0.35, -1, 0.7);
  r -= 0.022 * (bump(d, 0.36, -0.04, 0.93, 0.2) + bump(d, -0.36, -0.04, 0.93, 0.2));
  r += 0.1 * bump(d, 0, -0.275, 0.96, 0.12) + 0.035 * bump(d, 0, -0.1, 1, 0.12);
  r += 0.028 * (bump(d, 0.1, -0.3, 0.95, 0.08) + bump(d, -0.1, -0.3, 0.95, 0.08)) + 0.04 * bump(d, 0, -0.55, 0.86, 0.16);
  return out.set(d.x * r * 0.21, d.y * r * 0.255, d.z * r * 0.212);
}
/** Pemuda: wajah oval tirus, rahang tegas, hidung agak lebar. */
function youngHead(d, out) {
  let r = 1;
  r += 0.04 * (bump(d, 0.66, -0.5, 0.5, 0.4) + bump(d, -0.66, -0.5, 0.5, 0.4)) + 0.07 * bump(d, 0, -0.88, 0.5, 0.32);
  r += 0.05 * bump(d, 0, 0.35, -1, 0.7) + 0.02 * bump(d, 0, 0.3, 0.95, 0.3);
  r -= 0.028 * (bump(d, 0.36, -0.03, 0.93, 0.2) + bump(d, -0.36, -0.03, 0.93, 0.2));
  r += 0.12 * bump(d, 0, -0.27, 0.96, 0.14) + 0.05 * bump(d, 0, -0.08, 1, 0.12);
  r += 0.045 * (bump(d, 0.12, -0.3, 0.95, 0.09) + bump(d, -0.12, -0.3, 0.95, 0.09)) + 0.045 * bump(d, 0, -0.55, 0.86, 0.17);
  return out.set(d.x * r * 0.206, d.y * r * 0.262, d.z * r * 0.212);
}
/** Kepala dewasa: wajah lebih panjang, rahang lebar, hidung besar, dagu berisi. */
function manHead(d, out, gemuk = 0) {
  let r = 1 + gemuk * (bump(d, 0.7, -0.62, 0.35, 0.5) + bump(d, -0.7, -0.62, 0.35, 0.5) + bump(d, 0, -0.95, 0.3, 0.4)); // pipi dan dagu berlipat
  r += 0.075 * (bump(d, 0.66, -0.52, 0.5, 0.45) + bump(d, -0.66, -0.52, 0.5, 0.45)); // rahang dan pipi
  r += 0.06 * bump(d, 0, -0.85, 0.6, 0.35) + 0.03 * bump(d, 0, 0.3, 0.95, 0.3); // dagu, tulang alis
  r += 0.05 * bump(d, 0, 0.35, -1, 0.7);
  r -= 0.03 * (bump(d, 0.36, -0.02, 0.93, 0.2) + bump(d, -0.36, -0.02, 0.93, 0.2));
  r += 0.13 * bump(d, 0, -0.27, 0.96, 0.15) + 0.06 * bump(d, 0, -0.08, 1, 0.12);
  r += 0.055 * (bump(d, 0.13, -0.3, 0.95, 0.1) + bump(d, -0.13, -0.3, 0.95, 0.1));
  r += 0.045 * bump(d, 0, -0.55, 0.86, 0.18);
  return out.set(d.x * r * 0.207, d.y * r * 0.268, d.z * r * 0.215);
}
// Batas rambut: tinggi di dahi, turun di pelipis dan belakang telinga.
const hairline = (d, hair) => {
  const a = Math.abs(Math.atan2(d.x, d.z)); // 0 depan .. PI belakang
  const s = THREE.MathUtils.smoothstep;
  if (hair === 'panjang' || hair === 'lurus') return 0.84 - 0.72 * s(a, 0.6, 1.35) - 0.5 * s(a, 1.6, 2.4);
  if (hair === 'topi') return 0.62 - 0.62 * s(a, 0.95, 1.25) - 0.05 * s(a, 1.5, 1.75) - 0.5 * s(a, 1.75, 2.3);
  if (hair === 'rapi') return 0.58 + 0.1 * Math.exp(-(((a - 0.62) / 0.2) ** 2)) - 0.55 * s(a, 0.85, 1.2) - 0.08 * s(a, 1.5, 1.8) - 0.42 * s(a, 1.8, 2.4);
  if (hair === 'sisir') return 0.62 - 0.56 * s(a, 0.8, 1.15) - 0.08 * s(a, 1.5, 1.8) - 0.42 * s(a, 1.8, 2.4);
  if (hair === 'cepol') return 0.7 - 0.7 * s(a, 0.28, 1.2) - 0.08 * s(a, 1.4, 1.8) - 0.4 * s(a, 1.8, 2.5);
  if (hair === 'ikal') return 0.6 + 0.05 * Math.cos(a * 5) - 0.62 * s(a, 0.85, 1.2) - 0.1 * s(a, 1.5, 1.8) - 0.4 * s(a, 1.8, 2.4);
  return 0.6 - 0.5 * s(a, 0.75, 1.25) - 0.12 * s(a, 1.5, 1.9) - 0.42 * s(a, 1.9, 2.6);
};

function headGeometry(hair, SKIN, line = hair) {
  let g = new THREE.SphereGeometry(1, 96, 72);
  g.deleteAttribute('uv'); g.deleteAttribute('normal');
  g = mergeVertices(g);
  const p = g.attributes.position;
  const uv = new Float32Array(p.count * 2);
  const col = new Float32Array(p.count * 3);
  const d = V(); const o = V();
  const stub = new THREE.Color(HAIR).lerp(new THREE.Color(SKIN), hair ? 0.05 : 0.18);
  const skin = new THREE.Color(SKIN);
  for (let i = 0; i < p.count; i++) {
    d.fromBufferAttribute(p, i).normalize();
    headPoint(d, o, hair);
    p.setXYZ(i, o.x, o.y, o.z);
    const front = d.z > 0.12;
    uv[i * 2] = front ? o.x / FACE_W + 0.5 : 0.02;
    uv[i * 2 + 1] = front ? o.y / FACE_W + 0.5 : 0.02;
    // sisi kepala cukur tipis (fade): diwarnai lewat warna verteks
    const k = THREE.MathUtils.smoothstep(d.y - hairline(d, line), -0.03, 0.07);
    col[i * 3] = 1 + (stub.r / skin.r - 1) * k;
    col[i * 3 + 1] = 1 + (stub.g / skin.g - 1) * k;
    col[i * 3 + 2] = 1 + (stub.b / skin.b - 1) * k;
  }
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  g.computeVertexNormals();
  return g;
}

/** Rambut pendek jabrik: lapisan dasar + ratusan helai runcing. */
function hairGeometry() {
  const rng = mulberry32(11);
  const parts = [];
  const cap = new THREE.SphereGeometry(1, 64, 40);
  const cp = cap.attributes.position;
  const d = V(); const o = V();
  for (let i = 0; i < cp.count; i++) {
    d.fromBufferAttribute(cp, i).normalize();
    const over = d.y - hairline(d);
    headPoint(d, o).multiplyScalar(0.975 + 0.06 * THREE.MathUtils.smoothstep(over, 0.0, 0.45));
    cp.setXYZ(i, o.x, o.y, o.z);
  }
  cap.computeVertexNormals();
  parts.push(cap);
  const up = V(0, 1, 0);
  const n = 2300;
  for (let i = 0; i < n; i++) {
    // sebaran spiral merata di atas kepala
    const y = 1 - (i / n) * 1.45;
    const a = i * 2.39996;
    const r = Math.sqrt(Math.max(0, 1 - y * y));
    d.set(r * Math.sin(a), y, r * Math.cos(a));
    const over = d.y - hairline(d);
    if (over < 0.03) continue;
    const front = Math.max(0, d.z) * THREE.MathUtils.smoothstep(0.45 - over, 0, 0.4);
    const top = THREE.MathUtils.smoothstep(over, 0.05, 0.45);
    const len = 0.012 + 0.036 * top + 0.042 * front + rng() * 0.016 * (0.3 + top);
    const g = new THREE.ConeGeometry(0.0062 + 0.0022 * top, len, 4, 2, true);
    g.translate(0, len * 0.42, 0);
    const gp = g.attributes.position;
    for (let j = 0; j < gp.count; j++) { const t = gp.getY(j) / len; gp.setZ(j, gp.getZ(j) + t * t * 0.012); }
    // arah tumbuh: keluar, condong ke depan; poni turun ke dahi
    const dir = d.clone().add(V((rng() - 0.5) * 0.5, -1.25 * front - 0.9 * (1 - top) * (1 - front), 0.5 * top + 0.3 * front + 0.5 * (1 - top) * (d.z < 0.3 ? -1 : 0) * (1 - Math.abs(d.z)) + (rng() - 0.5) * 0.4)).normalize();
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(up, dir));
    headPoint(d, o).multiplyScalar(1.0 + 0.03 * top);
    g.translate(o.x, o.y, o.z);
    g.computeVertexNormals();
    parts.push(g);
  }
  return mergeGeometries(parts);
}

/** Rambut ikal tebal: lapisan dasar + gulungan kecil, dengan sehelai jatuh di dahi. */
function curlyHair() {
  const rng = mulberry32(23);
  const d = V(); const o = V();
  const cap = new THREE.SphereGeometry(1, 64, 40);
  const cp = cap.attributes.position;
  for (let i = 0; i < cp.count; i++) {
    d.fromBufferAttribute(cp, i).normalize();
    headPoint(d, o, 'ikal').multiplyScalar(0.975 + 0.105 * THREE.MathUtils.smoothstep(d.y - hairline(d, 'ikal'), 0, 0.4));
    cp.setXYZ(i, o.x, o.y, o.z);
  }
  cap.computeVertexNormals();
  const parts = [cap];
  const n = 1900; const z = V(0, 0, 1);
  for (let i = 0; i < n; i++) {
    const y = 1 - (i / n) * 1.5; const a = i * 2.39996; const r = Math.sqrt(Math.max(0, 1 - y * y));
    d.set(r * Math.sin(a), y, r * Math.cos(a));
    const over = d.y - hairline(d, 'ikal');
    if (over < 0.02) continue;
    const top = THREE.MathUtils.smoothstep(over, 0.02, 0.4);
    const g = new THREE.TorusGeometry(0.015 + 0.014 * top + rng() * 0.008, 0.0036 + 0.0012 * top, 3, 6, 2.6 + rng() * 1.8);
    g.rotateZ(rng() * 6.3); g.rotateX((rng() - 0.5) * 1.9); g.rotateY((rng() - 0.5) * 1.9);
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(z, d));
    headPoint(d, o, 'ikal').multiplyScalar(1.01 + 0.12 * top + rng() * 0.02);
    g.translate(o.x, o.y, o.z);
    parts.push(g);
  }
  for (const [x0, w, len, r] of [[0.16, 0.05, 0.5, 0.0042], [0.24, -0.04, 0.36, 0.0034]]) {
    const pts = Array.from({ length: 7 }, (_, i) => { const t = i / 6; d.set(x0 + Math.sin(t * 5) * w + t * 0.05, 0.78 - t * len, 0.75).normalize(); return headPoint(d, V(), 'ikal').multiplyScalar(1.07 - 0.05 * t); });
    parts.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 16, r, 5));
  }
  return mergeGeometries(parts);
}

/** Rambut disisir ke belakang jadi cepol, dengan helai tipis membingkai wajah. */
function bunHair() {
  const rng = mulberry32(31);
  const d = V(); const o = V();
  const cap = new THREE.SphereGeometry(1, 72, 48);
  const cp = cap.attributes.position;
  for (let i = 0; i < cp.count; i++) {
    d.fromBufferAttribute(cp, i).normalize();
    headPoint(d, o, 'cepol').multiplyScalar(0.975 + 0.085 * THREE.MathUtils.smoothstep(d.y - hairline(d, 'cepol'), 0, 0.3));
    cp.setXYZ(i, o.x, o.y, o.z);
  }
  cap.computeVertexNormals();
  const parts = [cap];
  const tube = (pts, r, n = 12) => parts.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), n, r, 5));
  const knot = V(0, 0.76, -0.65).normalize();
  const n = 150;
  for (let i = 0; i < n; i++) { // helai dari garis rambut menuju cepol
    const a = (i / n) * PI * 2 + 0.02;
    d.set(Math.sin(a), 0, Math.cos(a));
    const y = hairline(d, 'cepol') + 0.035; const r = Math.sqrt(1 - y * y);
    const from = V(Math.sin(a) * r, y, Math.cos(a) * r);
    const lift = rng() * 0.012;
    tube(Array.from({ length: 8 }, (_, k) => { const t = k / 7; d.copy(from).lerp(knot, t).normalize(); return headPoint(d, V(), 'cepol').multiplyScalar(1.0 + 0.06 * Math.min(1, t * 3.5) + lift); }), 0.0055 + rng() * 0.002);
  }
  const c = headPoint(knot, V(), 'cepol').multiplyScalar(1.24);
  parts.push(new THREE.SphereGeometry(0.06, 20, 14).translate(c.x, c.y, c.z));
  for (let i = 0; i < 16; i++) { // lilitan cepol
    const g = new THREE.TorusGeometry(0.045 + rng() * 0.014, 0.012, 5, 20);
    g.rotateX(rng() * PI); g.rotateY(rng() * PI);
    parts.push(g.translate(c.x, c.y, c.z));
  }
  for (let i = 0; i < 16; i++) { // ujung rambut yang mencuat
    const v = V((rng() - 0.5) * 0.13, 0.05 + rng() * 0.05, -0.02 - rng() * 0.08);
    tube([c.clone(), c.clone().add(v), c.clone().add(V(v.x * 1.9, v.y * 1.15 - 0.01, v.z * 1.9))], 0.0032, 8);
  }
  for (const s of [-1, 1]) for (const [x, end, r] of [[0.1, -0.42, 0.0052], [0.14, -0.3, 0.0042], [0.2, -0.12, 0.0036]]) {
    tube(Array.from({ length: 9 }, (_, k) => {
      const t = k / 8;
      d.set(s * (x + 0.62 * Math.sin(Math.min(1, t * 1.15) * PI / 2)), 0.8 + (end - 0.8) * t, 0.72 - 0.05 * t).normalize();
      return headPoint(d, V(), 'cepol').multiplyScalar(1.05 + 0.02 * Math.sin(t * PI));
    }), r, 20);
  }
  return mergeGeometries(parts);
}

/** Rambut panjang bergelombang, belah samping, jatuh melewati bahu. */
function longHair(lurus = false, samping = false) { // lurus: tanpa gelombang, terselip di belakang telinga
  const kind = lurus ? 'cepol' : 'panjang';
  const rng = mulberry32(47);
  const part = (lurus && !samping ? V(0.08, 0.88, 0.44) : V(0.24, 0.88, 0.4)).normalize(); // titik belahan
  const EDGE = 0.98; // sudut bukaan wajah
  const S = THREE.MathUtils.smoothstep;
  const d = V(); const e = V();
  // a: sudut keliling, t: 0 belahan .. 1 ujung rambut
  const at = (a, t, lift = 0, len = 1, out = V()) => {
    const back = S(Math.abs(a), EDGE, PI); // 0 dekat wajah .. 1 belakang
    const K = 0.45;
    e.set(Math.sin(a), 0.02, Math.cos(a));
    const slip = lurus ? 0.085 * (1 - S(Math.abs(a), 1.7, 2.3)) : 0; // merapat di sekitar telinga
    if (t <= K) {
      d.copy(part).lerp(e, Math.sin((t / K) * PI / 2)).normalize();
      return headPoint(d, out, kind).multiplyScalar(1.045 + 0.1 * S(t / K, 0, 0.55) - slip * S(t / K, 0.4, 1) + lift);
    }
    const u = (t - K) / (1 - K);
    headPoint(e.normalize(), out, kind).multiplyScalar(1.145 - slip * (1 - S(u, 0.1, 0.6)) + lift);
    const drop = (0.4 + (lurus ? 0.16 : 0.1) * back) * len;
    const amp = S(u, 0, 0.35) * (samping ? 0.38 : lurus ? 0.16 : 1);
    const side = (Math.sin(u * 8.5 + a * 2.2) * 0.021 + Math.sin(a * 9 + u * 6) * 0.007) * amp; // gelombang menyamping
    const puff = (Math.sin(u * 8.5 + a * 2.2 + 1.3) * 0.02 + Math.sin(a * 7) * 0.008) * amp; // gelombang keluar-masuk
    const flare = 1 + (lurus ? 0.03 : 0.12) * Math.sin(u * PI * 0.9) - 0.06 * u * (1 - back);
    out.x = out.x * flare + Math.cos(a) * side + Math.sin(a) * puff;
    out.z = out.z * (1 + 0.07 * u) - Math.sin(a) * side + Math.cos(a) * puff - 0.012 * back;
    out.y -= u * drop;
    return out;
  };
  const sheet = new THREE.PlaneGeometry(1, 1, 90, 30);
  const p = sheet.attributes.position; const uv = sheet.attributes.uv;
  for (let i = 0; i < p.count; i++) {
    const a = EDGE + uv.getX(i) * (PI * 2 - EDGE * 2);
    const q = at(a > PI ? a - PI * 2 : a, 1 - uv.getY(i), 0, 0.95);
    p.setXYZ(i, q.x, q.y, q.z);
  }
  sheet.computeVertexNormals();
  const parts = [sheet];
  const N = 150;
  for (let i = 0; i < N; i++) {
    const a = EDGE - 0.03 + ((i + rng() * 0.6) / N) * (PI * 2 - EDGE * 2 + 0.06);
    const s = a > PI ? a - PI * 2 : a;
    const len = 0.9 + rng() * 0.16; const lift = rng() * 0.022;
    const pts = Array.from({ length: 19 }, (_, k) => at(s, k / 18, lift, len, V()));
    const curve = new THREE.CatmullRomCurve3(pts); const seg = 28;
    const g = new THREE.TubeGeometry(curve, seg, 0.006 + rng() * 0.0045, 5); const q = g.attributes.position;
    for (let k = Math.floor(seg * 0.7); k <= seg; k++) { // ujung meruncing
      curve.getPointAt(k / seg, d); const f = 1 - 0.92 * ((k / seg - 0.7) / 0.3) ** 1.6 || 1;
      for (let n = 0; n < 6; n++) { const m = k * 6 + n; if (k / seg > 0.7) q.setXYZ(m, d.x + (q.getX(m) - d.x) * f, d.y + (q.getY(m) - d.y) * f, d.z + (q.getZ(m) - d.z) * f); }
    }
    parts.push(g);
  }
  return mergeGeometries(parts);
}

/** Topi yang dipakai terbalik: bukaan dan tali pengatur di dahi, lidah topi di belakang. */
function capParts() {
  const rng = mulberry32(83);
  const S = THREE.MathUtils.smoothstep; const d = V();
  const line = (a) => 0.5 - 0.3 * S(Math.abs(a), 0.5, 1.5) - 0.12 * S(Math.abs(a), 1.6, 2.7); // tepi bawah topi
  // titik di permukaan topi; a sudut keliling, y ketinggian arah
  const on = (a, y, k = 1.1) => { const r = Math.sqrt(Math.max(0, 1 - y * y)); d.set(Math.sin(a) * r, y, Math.cos(a) * r); return headPoint(d, V(), 'topi').multiplyScalar(k); };
  const dome = new THREE.PlaneGeometry(1, 1, 64, 20); const p = dome.attributes.position; const uv = dome.attributes.uv;
  for (let i = 0; i < p.count; i++) {
    const a = (uv.getX(i) - 0.5) * PI * 2; const t = uv.getY(i);
    const q = on(a, Math.sin(Math.asin(line(a)) + t * (PI / 2 - Math.asin(line(a)))), 1.07 + 0.035 * S(t, 0, 0.3));
    p.setXYZ(i, q.x, q.y, q.z);
  }
  dome.computeVertexNormals();
  const cloth = [dome]; const hair = [];
  const tube = (list, pts, r, closed = false, n = 24) => list.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, closed), n, r, 5, closed));
  tube(cloth, Array.from({ length: 40 }, (_, i) => { const a = (i / 40) * PI * 2 - PI; return on(a, line(a), 1.075); }), 0.0055, true, 80);
  for (let i = 0; i < 6; i++) { const a = PI / 6 + ((i - 3) * PI) / 3; tube(cloth, Array.from({ length: 8 }, (_, k) => on(a, line(a) + (0.999 - line(a)) * Math.sin((k / 7) * PI / 2), 1.106)), 0.0022); } // jahitan
  const top = on(0, 1, 1.11); cloth.push(new THREE.SphereGeometry(0.013, 10, 8).scale(1, 0.6, 1).translate(top.x, top.y, top.z));
  // lidah topi, melengkung dan sedikit turun
  const brim = new THREE.PlaneGeometry(1, 1, 24, 6); const b = brim.attributes.position; const bu = brim.attributes.uv;
  for (let i = 0; i < b.count; i++) {
    const s = bu.getX(i) * 2 - 1; const t = bu.getY(i); const a = PI + s * 0.95;
    const q = on(a > PI ? a - PI * 2 : a, line(PI) + 0.02, 1.075);
    b.setXYZ(i, q.x * (1 + 0.06 * t), q.y - t * 0.075 - 0.03 * s * s * t, q.z - t * 0.15 * Math.sqrt(Math.max(0, 1 - s * s * 0.96)));
  }
  brim.computeVertexNormals(); cloth.push(brim);
  // bukaan berbentuk setengah lingkaran yang memperlihatkan rambut
  const W = 0.3; const base = line(0) + 0.1; const arch = (x) => base + 0.27 * Math.sqrt(Math.max(0, 1 - x * x));
  const gap = new THREE.PlaneGeometry(1, 1, 18, 8); const g = gap.attributes.position; const gu = gap.attributes.uv;
  for (let i = 0; i < g.count; i++) { const x = gu.getX(i) * 2 - 1; const q = on(x * W, base + (arch(x) - base) * gu.getY(i), 1.116); g.setXYZ(i, q.x, q.y, q.z); }
  gap.computeVertexNormals(); hair.push(gap);
  tube(cloth, Array.from({ length: 17 }, (_, i) => { const x = -Math.cos((i / 16) * PI); return on(x * W, arch(x), 1.118); }), 0.006);
  tube(cloth, Array.from({ length: 9 }, (_, i) => on((i / 4 - 1) * W, base, 1.118)), 0.006);
  for (let i = 0; i < 26; i++) { const x = -0.85 + (i / 25) * 1.7; tube(hair, Array.from({ length: 5 }, (_, k) => on(x * W + k * 0.012, base + 0.01 + (arch(x) - base - 0.03) * (k / 4), 1.12 + rng() * 0.006)), 0.0045, false, 8); }
  // rambut pendek di pelipis dan tengkuk
  for (let i = 0; i < 150; i++) {
    const a = 1.12 + (i / 149) * (PI * 2 - 2.24); const s = a > PI ? a - PI * 2 : a;
    d.set(Math.sin(s), 0, Math.cos(s)); const ear = Math.abs(Math.abs(s) - 1.6) < 0.2; const low = ear ? 0.08 : hairline(d, 'topi') - rng() * 0.07; const hi = line(s) + 0.05;
    tube(hair, Array.from({ length: 5 }, (_, k) => on(s, hi + (low - hi) * (k / 4), 1.05 - 0.03 * (k / 4) ** 2)), 0.0062, false, 8);
  }
  const at = on(-0.2, line(0) + 0.045, 1.115);
  const buckle = new RoundedBoxGeometry(0.03, 0.024, 0.009, 2, 0.003).rotateX(-0.5).rotateY(-0.2).translate(at.x, at.y, at.z);
  return { cloth: mergeGeometries(cloth), hair: mergeGeometries(hair), buckle };
}

/** Rambut pendek rapi, disisir menyamping dari belahan. */
function neatHair(kind = 'rapi') {
  const tebal = kind === 'sisir'; // atas lebih tebal dan bertekstur, sisi tipis
  const rng = mulberry32(59); const S = THREE.MathUtils.smoothstep; const d = V(); const o = V();
  const lift = (v) => 0.97 + 0.085 * S(v.y - hairline(v, kind), 0, 0.35) + (tebal ? 0.12 * S(v.y, 0.52, 0.85) * (0.55 + 0.45 * S(v.z, -0.4, 0.5)) : 0);
  const cap = new THREE.SphereGeometry(1, 72, 48); const p = cap.attributes.position;
  for (let i = 0; i < p.count; i++) { d.fromBufferAttribute(p, i).normalize(); headPoint(d, o, kind).multiplyScalar(lift(d)); p.setXYZ(i, o.x, o.y, o.z); }
  cap.computeVertexNormals();
  const parts = [cap]; const N = 900; const flow = V(); const q = V();
  for (let i = 0; i < N; i++) { // sebaran merata di kulit kepala
    const y = 1 - (i / N) * 1.5; const a = i * 2.39996; const r = Math.sqrt(1 - y * y); d.set(Math.sin(a) * r, y, Math.cos(a) * r);
    const over = d.y - hairline(d, kind); if (over < 0.0) continue;
    const top = S(d.y, 0.35, 0.65);
    flow.set((d.x > (tebal ? 0.62 : 0.32) ? 1 : -1) * 0.8 * top * (tebal ? 0.75 + rng() * 0.5 : 1), -1 * (1 - top), -0.55).addScaledVector(d, -flow.dot(d)).normalize(); // atas menyamping, sisi ke bawah
    const len = (0.12 + 0.2 * top) * (0.8 + rng() * 0.4); const h = 0.006 + rng() * (tebal ? 0.02 + 0.07 * top : 0.02);
    const pts = Array.from({ length: 4 }, (_, k) => { q.copy(d).addScaledVector(flow, (len * k) / 3).normalize(); return headPoint(q, V(), kind).multiplyScalar(Math.max(lift(q), 0.995) + h * Math.sin((k / 3) * PI * 0.8)); });
    parts.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 5, 0.0048, 4));
  }
  return mergeGeometries(parts);
}

/** Kumis tebal: helai dari bawah hidung, menyapu ke samping dan turun di ujung. */
function moustacheGeometry() {
  const rng = mulberry32(71); const d = V(); const o = V();
  const on = (x, y, up) => { // titik permukaan wajah pada koordinat x,y
    d.set(x / 0.21, y / 0.27, 0.8);
    for (let i = 0; i < 8; i++) { d.z = Math.sqrt(Math.max(0.05, 1 - d.x * d.x - d.y * d.y)); headPoint(d, o, 'rapi'); d.x += (x - o.x) / 0.22; d.y += (y - o.y) / 0.28; }
    return V(x, y, o.z + up);
  };
  const parts = [];
  for (let i = 0; i < 170; i++) {
    const s = i % 2 ? 1 : -1; const t = rng(); const row = rng();
    const x = 0.003 + t * 0.052; const y = -0.104 - row * 0.016 - t * t * 0.012;
    const dx = 0.006 + t * 0.02; const dy = 0.017 + t * 0.012;
    const pts = [on(s * x, y, 0.001), on(s * (x + dx * 0.5), y - dy * 0.45, 0.01), on(s * (x + dx), y - dy, 0.005)];
    parts.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 5, 0.0034, 4));
  }
  return mergeGeometries(parts);
}

/** Kacamata cat-eye tipis: bingkai dan lensa terpisah. */
function glassesParts(bulat = false) {
  const z = (x) => 0.232 - x * x * 1.9;
  const rim = []; const lens = [];
  for (const s of [-1, 1]) {
    const pts = Array.from({ length: 28 }, (_, i) => {
      const a = (i / 28) * PI * 2; const c = Math.cos(a); const n = Math.sin(a);
      if (bulat) return V(s * (0.083 + c * 0.054), -0.02 + n * 0.049, z(0.083 + c * 0.054));
      const x = 0.085 + c * 0.061 + 0.006 * n * c; const y = -0.022 + n * 0.046 + 0.011 * c + 0.007 * c * n; // sudut luar atas terangkat
      return V(s * x, y, z(x));
    });
    rim.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), 56, bulat ? 0.0034 : 0.0046, 6, true));
    rim.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(s * 0.143, 0.008, z(0.143)), V(s * 0.176, 0.008, 0.15), V(s * 0.222, 0.002, 0.03)]), 12, 0.0034, 5));
    const g = new THREE.CircleGeometry(1, 28); const q = g.attributes.position;
    for (let i = 1; i < q.count; i++) { const v = pts[(s > 0 ? i - 1 : 28 - i + 1) % 28]; q.setXYZ(i, v.x, v.y, v.z); }
    q.setXYZ(0, s * 0.083, -0.02, z(0.083)); g.computeVertexNormals(); lens.push(g);
  }
  rim.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(-0.028, -0.012, z(0.028)), V(0, -0.004, z(0) + 0.002), V(0.028, -0.012, z(0.028))]), 10, 0.0036, 6));
  return { rim: mergeGeometries(rim), lens: mergeGeometries(lens) };
}

/** Kartu nama yang tergantung di tali leher. */
const badgeTexture = (B) => canvasTexture(128, 180, (c, w, h) => {
  c.fillStyle = '#eef1f7'; c.fillRect(0, 0, w, h); c.fillStyle = B.head; c.fillRect(0, 0, w, 48);
  c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#fff'; c.font = `${B.name.length > 5 ? 24 : 34}px "Lilita One", sans-serif`; c.fillText(B.name, w / 2, 26);
  c.fillStyle = '#c3cce0'; c.fillRect(36, 60, 56, 66); c.fillStyle = '#1c1715'; c.beginPath(); c.arc(64, 88, 20, 0, 7); c.fill(); if (B.long) c.fillRect(44, 88, 40, 30);
  c.fillStyle = B.skin; c.beginPath(); c.ellipse(64, 92, 12, 15, 0, 0, 7); c.fill();
  c.fillStyle = '#22305f'; c.fillRect(26, 138, 76, 8); c.fillRect(38, 154, 52, 6);
});

function earGeometry(s) {
  const a = new THREE.SphereGeometry(0.05, 16, 12); a.scale(0.36, 1, 0.68);
  const b = new THREE.TorusGeometry(0.032, 0.0095, 8, 20); b.scale(0.85, 1.2, 1); b.rotateY(PI / 2); b.translate(0.015, 0.003, 0);
  const g = mergeGeometries([a, b]);
  g.rotateY(-0.5); g.rotateZ(-0.1);
  g.translate(0.222, -0.03, -0.012);
  if (s < 0) { g.scale(-1, 1, 1); const ix = g.index.array; for (let i = 0; i < ix.length; i += 3) [ix[i], ix[i + 1]] = [ix[i + 1], ix[i]]; }
  return g;
}

// ---------- badan ----------
/** Bentuk putar dari profil [radius, y] bawah ke atas; u=0.5 menghadap depan. */
function lathe(profile, seg = 28, sz = 1) {
  const curve = new THREE.SplineCurve(profile.map(([r, y]) => new THREE.Vector2(r, y)));
  const pts = curve.getPoints(profile.length * 4);
  pts.forEach((p) => { p.x = Math.max(p.x, 0.0001); });
  const g = new THREE.LatheGeometry(pts, seg, PI);
  g.scale(1, 1, sz);
  const y0 = profile[0][1]; const y1 = profile.at(-1)[1];
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) g.attributes.uv.setY(i, (p.getY(i) - y0) / (y1 - y0));
  g.computeVertexNormals();
  return g;
}

function shoeParts() {
  const upper = new THREE.SphereGeometry(1, 24, 16);
  const p = upper.attributes.position;
  for (let i = 0; i < p.count; i++) {
    let x = p.getX(i); let y = p.getY(i); const z = p.getZ(i);
    const heel = z < 0 ? 1 + 0.45 * -z : 1 - 0.12 * z;
    y = y > 0 ? y * heel * 0.078 : y * 0.02;
    x *= 0.056 + 0.008 * z;
    p.setXYZ(i, x, y, z * 0.108);
  }
  upper.computeVertexNormals();
  upper.translate(0, 0.024, 0.03);
  const sole = new RoundedBoxGeometry(0.118, 0.03, 0.222, 3, 0.014);
  sole.translate(0, 0.012, 0.03);
  const acc = [];
  for (const s of [-1, 1]) for (const z of [0.012, 0.042]) { const b = new THREE.BoxGeometry(0.006, 0.055, 0.013); b.rotateX(-0.45); b.rotateZ(s * 0.35); b.translate(s * 0.05, 0.05, z); acc.push(b); }
  const collar = new THREE.TorusGeometry(0.041, 0.012, 8, 20); collar.rotateX(PI / 2); collar.translate(0, 0.092, -0.02); acc.push(collar);
  const strap = [];
  for (const [z, y, r] of [[0.045, 0.088, 0.5], [0.075, 0.076, 0.62]]) { const b = new RoundedBoxGeometry(0.075, 0.012, 0.022, 2, 0.005); b.rotateX(r); b.translate(0, y, z); strap.push(b); }
  return { upper, sole, accent: mergeGeometries(acc), strap: mergeGeometries(strap) };
}

/** Kaki telanjang bersandal jepit. */
function sandalParts() {
  const foot = new THREE.SphereGeometry(1, 20, 14);
  const p = foot.attributes.position;
  for (let i = 0; i < p.count; i++) { const z = p.getZ(i); p.setXYZ(i, p.getX(i) * (0.044 + 0.009 * z), p.getY(i) * (0.03 - 0.012 * z), z * 0.092); }
  foot.computeVertexNormals(); foot.translate(0, 0.042, 0.022);
  const toes = [-2, -1, 0, 1, 2].map((i) => new THREE.SphereGeometry(i === -2 ? 0.0145 : 0.0105, 10, 8).translate(i * 0.0185 + (i === -2 ? -0.001 : 0.003), 0.036, 0.118 - Math.abs(i + 1) * 0.005));
  const ankle = new THREE.CylinderGeometry(0.035, 0.04, 0.06, 14).translate(0, 0.07, -0.015);
  const sole = new RoundedBoxGeometry(0.108, 0.022, 0.232, 3, 0.01).translate(0, 0.011, 0.026);
  const strap = [-1, 1].map((s) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(-0.02, 0.026, 0.108), V(-0.014 + s * 0.014, 0.066, 0.082), V(s * 0.042, 0.052, 0.042), V(s * 0.052, 0.018, 0.0)]), 14, 0.0075, 6));
  return { foot: mergeGeometries([foot, ankle, ...toes]), sole, strap: mergeGeometries(strap) };
}
/** Sepatu pantofel hitam berhak rendah. */
function pumpParts() {
  const foot = new THREE.SphereGeometry(1, 18, 12).scale(0.04, 0.026, 0.085).translate(0, 0.045, 0.02);
  const ankle = new THREE.CylinderGeometry(0.033, 0.036, 0.08, 14).translate(0, 0.08, -0.018);
  const shell = new THREE.SphereGeometry(1, 28, 14, 0, PI * 2, PI * 0.44, PI * 0.56).scale(0.05, 0.036, 0.108).translate(0, 0.044, 0.024);
  const toe = new THREE.SphereGeometry(1, 20, 14).scale(0.046, 0.032, 0.056).translate(0, 0.038, 0.08);
  const sole = new RoundedBoxGeometry(0.072, 0.012, 0.19, 2, 0.005).translate(0, 0.006, 0.03);
  const heel = new THREE.CylinderGeometry(0.03, 0.022, 0.034, 14).translate(0, 0.017, -0.052);
  return { foot: mergeGeometries([foot, ankle]), sole, strap: mergeGeometries([shell, toe, heel]) };
}
/** Menebalkan bagian tubuh tanpa mengubah panjangnya. */
const thick = (g, k, y = 1) => (k === 1 && y === 1 ? g : g.clone().scale(k, y, k));

const joint = (parent, x = 0, y = 0, z = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g; };

/** Pose netral; setiap animasi hanya menimpa sendi yang dipakainya. */
const REST = {
  y: 0, pitch: 0, roll: 0, yaw: 0, hipY: 0.5, spineX: 0, spineY: 0, spineZ: 0, headX: 0, headY: 0, headZ: 0,
  aLx: 0, aLz: 0.16, eL: -0.25, aRx: 0, aRz: 0.16, eR: -0.25,
  lLx: 0, lLz: 0.03, kL: 0, fL: 0, lRx: 0, lRz: 0.03, kR: 0, fR: 0,
};
const { sin, cos, max, abs } = Math;

// Setiap fungsi: (t detik sejak animasi mulai, fase lari, kecepatan) -> pose. L = sisi +x.
const ANIM = {
  idle: (t) => ({
    hipY: 0.5 + sin(t * 2) * 0.004, spineX: sin(t * 2) * 0.015, spineY: sin(t * 0.7) * 0.06, spineZ: sin(t * 0.9) * 0.02,
    headX: sin(t * 1.1) * 0.03, headY: sin(t * 0.55) * 0.16, headZ: sin(t * 0.8) * 0.05,
    aLx: sin(t * 1.6) * 0.06, aRx: -sin(t * 1.6) * 0.06, aLz: 0.18, aRz: 0.18,
  }),
  sapa: (t) => ({
    ...ANIM.idle(t), aLx: -0.25, aLz: 2.55 + sin(t * 9) * 0.12, eL: -0.35 + sin(t * 9) * 0.3, spineZ: 0.07, headZ: -0.1,
  }),
  run: (t, ph, v) => {
    const s = sin(ph); const c = cos(ph); const k = 0.85 + v * 0.012;
    return {
      hipY: 0.485 + abs(c) * 0.05, spineX: 0.2 + v * 0.004, spineY: s * 0.2, spineZ: c * 0.04, headX: -0.14, headY: -s * 0.14, yaw: -s * 0.06,
      lLx: -s * k - 0.18, kL: 0.3 + 1.35 * max(0, c), fL: 0.1 + 0.35 * max(0, -s),
      lRx: s * k - 0.18, kR: 0.3 + 1.35 * max(0, -c), fR: 0.1 + 0.35 * max(0, s),
      aLx: s * 1.05, aRx: -s * 1.05, eL: -1.45 - 0.25 * s, eR: -1.45 + 0.25 * s, aLz: 0.24, aRz: 0.24,
    };
  },
  jump: (t) => {
    const k = Math.min(1, t * 6);
    return {
      hipY: 0.52, spineX: 0.12, headX: -0.2, lLx: -1.25 * k, kL: 1.3 * k, lRx: 0.35 * k, kR: 0.95 * k, fR: 0.5,
      aLx: -0.5, aRx: -0.35, aLz: 2.2 * k, aRz: 2.05 * k, eL: -0.35, eR: -0.35,
    };
  },
  fall: (t) => ({
    hipY: 0.52, spineX: -0.06, headX: 0.12, lLx: -0.55, kL: 0.75, lRx: -0.15, kR: 0.45, fL: 0.3, fR: 0.4,
    aLz: 1.65 + sin(t * 16) * 0.2, aRz: 1.65 - sin(t * 16) * 0.2, aLx: -0.2, aRx: -0.2, eL: -0.3, eR: -0.3,
  }),
  slide: (t) => ({
    hipY: 0.13, pitch: -1.02, spineX: 0.28, headX: 0.62, lLx: -0.5, kL: 0.12, lRx: -0.78, kR: 0.95, fL: -0.2,
    aLx: 0.55, aRx: 0.35, aLz: 0.75, aRz: 1.5 + sin(t * 20) * 0.06, eL: -0.2, eR: -0.4, roll: 0.04,
  }),
  stumble: (t) => ({
    ...ANIM.run(t, t * 15, 12), spineX: 0.55, headX: -0.35, aLz: 1.5, aRz: 1.4, aLx: -0.6 + sin(t * 18) * 0.5, aRx: -0.6 - sin(t * 18) * 0.5, eL: -0.4, eR: -0.4,
  }),
  // menabrak: terpental lalu jatuh terduduk
  crash: (t) => (t < 0.28
    ? { hipY: 0.5 + sin(t / 0.28 * PI) * 0.25, spineX: -0.35, headX: -0.4, aLx: -1.3, aRx: -1.3, aLz: 0.9, aRz: 0.9, lLx: -0.7, lRx: -0.9, kL: 0.4, kR: 0.5 }
    : { ...ANIM.sit(t), headZ: sin(t * 6) * 0.16 * Math.exp(-t * 0.5), headY: cos(t * 6) * 0.2 * Math.exp(-t * 0.5) }),
  sit: (t) => ({
    hipY: 0.115, spineX: 0.1 + sin(t * 1.8) * 0.015, headX: 0.2, lLx: -1.5, lRx: -1.5, lLz: 0.32, lRz: 0.32, kL: 0.12, kR: 0.12, fL: -0.1, fR: -0.1,
    aLx: -0.42, aRx: -0.42, aLz: 0.12, aRz: 0.12, eL: -0.2, eR: -0.2,
  }),
  hole: (t) => ({ ...ANIM.fall(t), aLz: 2.6, aRz: 2.6, headX: -0.35, lLx: -0.3, lRx: 0.2 }),
  naik: (t) => ({ // duduk di kendaraan, tangan di setang
    ...ANIM.sit(t), spineX: 0.12 + sin(t * 9) * 0.03, headX: -0.05, headZ: sin(t * 4) * 0.08, lLx: -1.3, lRx: -1.3, lLz: 0.4, lRz: 0.4, kL: 1.0, kR: 1.0,
    aLx: -1.25 + sin(t * 9) * 0.05, aRx: -1.25 - sin(t * 9) * 0.05, aLz: 0.22, aRz: 0.22, eL: -0.35, eR: -0.35,
  }),
  sad: (t) => ({ ...ANIM.sit(t), spineX: 0.26, headX: 0.42 + sin(t * 1.5) * 0.03, headY: sin(t * 0.8) * 0.12, aRx: -1.5 + sin(t * 5) * 0.08, eR: -2.0, aRz: -0.28 }),
  happy: (t) => {
    const j = abs(sin(t * 5));
    return {
      y: j * 0.2, hipY: 0.47 + j * 0.04, lLx: -0.3 * j, lRx: -0.3 * j, kL: 0.25 + 0.5 * j, kR: 0.25 + 0.5 * j, spineZ: sin(t * 5) * 0.08, headX: -0.12,
      aLz: 2.45 + sin(t * 10) * 0.2, aRz: 2.45 - sin(t * 10) * 0.2, aLx: -0.15, aRx: -0.15, eL: -0.3, eR: -0.3,
    };
  },
};
const FACE = { idle: 'netral', sapa: 'senyum', run: 'senyum', jump: 'ketawa', fall: 'kaget', slide: 'ketawa', stumble: 'kaget', crash: 'kaget', hole: 'kaget', sit: 'sedih', sad: 'sedih', happy: 'ketawa', naik: 'ketawa' };
const SNAP = { slide: 20, jump: 20, crash: 22, stumble: 22, run: 24 };

export class Character {
  constructor(id = 'syereyansh') {
    this.id = id;
    this.b = BODIES[id];
    this.root = new THREE.Group();
    this.pose = { ...REST };
    this.anim = 'idle';
    this.t = 0;
    this.phase = 0;
    this.grab = 0;
    this.blink = 2;
    this.override = null;
    this.build();
    this.setOutfit('hiu');
    this.setShoes('putih');
  }

  build() {
    const B = this.b; const SKIN = LOOKS[this.id].skin;
    this.faces = Object.fromEntries(EXPRESSIONS.map((e) => [e, faceTexture(e, this.id)]));
    const M = (o) => new THREE.MeshStandardMaterial({ roughness: 0.62, ...o });
    this.mat = {
      face: M({ map: this.faces.netral, vertexColors: true, roughness: 0.52 }),
      skin: M({ color: SKIN, roughness: 0.55 }),
      hair: M({ color: B.hairColor ?? HAIR, roughness: B.hairRough, side: B.hair === 'panjang' || B.hair === 'lurus' || B.skins ? THREE.DoubleSide : THREE.FrontSide }),
      shirt: M({ roughness: 0.85, side: THREE.DoubleSide }),
      ...(B.collarColor && { collar: M({ color: B.collarColor, roughness: 0.85, side: THREE.DoubleSide }) }),
      sleeve: M({ roughness: 0.85, side: THREE.DoubleSide }),
      shorts: M({ roughness: 0.9, side: THREE.DoubleSide }),
      shoe: M({ roughness: 0.45 }), sole: M({ color: '#f5f5f2', roughness: 0.6 }), accent: M({ roughness: 0.5 }),
      sandal: M({ color: B.pumpColor ?? '#26272b', roughness: B.native === 'sandal' || B.native === 'kets' ? 0.8 : 0.3 }), silver: M({ color: '#d5d9de', roughness: 0.25, metalness: 0.8 }),
      ...((B.glasses || B.skins) && { frame: M({ color: B.skins ? '#8f8a96' : '#80626f', roughness: 0.25 }), lens: M({ color: '#e9d3dc', roughness: 0.08, transparent: true, opacity: 0.16, depthWrite: false }) }),
      ...(B.badge && { badge: M({ map: badgeTexture(B.badge), roughness: 0.4 }) }),
      ...(B.hair === 'topi' && { cap: M({ color: '#1b1c20', roughness: 0.92, side: THREE.DoubleSide }), buckle: M({ color: '#d8cdb8', roughness: 0.4, metalness: 0.2 }) }),
      ...((B.rig || B.bag || B.sportWatch) && { gear: M({ color: '#33363d', roughness: 0.55 }), glass: M({ color: '#141a24', roughness: 0.12 }) }),
      ...(B.earrings && { gold: M({ color: '#e3b04b', roughness: 0.25, metalness: 0.7 }) }),
      cape: M({ side: THREE.DoubleSide, roughness: 0.8 }),
    };
    const mesh = (geo, mat, parent) => { const m = new THREE.Mesh(geo, this.mat[mat]); m.castShadow = true; m.receiveShadow = true; parent.add(m); return m; };
    const j = (this.j = {});
    j.body = joint(this.root);
    j.body.scale.setScalar(B.scale);
    j.hips = joint(j.body, 0, 0.5, 0);
    j.spine = joint(j.hips);
    // celana
    mesh(thick(lathe([[0.03, -0.11], [0.12, -0.075], [0.152, 0.0], [0.147, 0.06], [0.14, 0.1]], 28, 0.8), B.hip), 'shorts', j.hips);
    // kaos: agak menggembung di perut, bahu landai
    const torso = lathe(B.torso, 40, B.depth);
    if (B.belly) { // perut buncit ke depan
      const p = torso.attributes.position;
      for (let i = 0; i < p.count; i++) if (p.getZ(i) > 0) p.setZ(i, p.getZ(i) * (1 + (B.belly / 0.2) * Math.exp(-(((p.getY(i) - 0.07) / 0.13) ** 2))));
      torso.computeVertexNormals();
    }
    this.shirt = mesh(torso, 'shirt', j.spine);
    if (!B.openCollar) mesh(new THREE.TorusGeometry(B.torso.at(-1)[0] + 0.002, 0.011, 8, 24).rotateX(PI / 2).translate(0, 0.434, 0), 'sleeve', j.spine);
    mesh(new THREE.CylinderGeometry(0.052 * B.neck, 0.06 * B.neck * 0.92, 0.1, 18).translate(0, 0.45, 0), 'skin', j.spine);

    if (B.openCollar) { // kerah kemeja terbuka
      const k = B.neck > 1.2 ? 1.36 : 1;
      this.neckband = mesh(new THREE.CylinderGeometry(0.058 * k, 0.074 * k, 0.05, 28, 1, true, 0.62, PI * 2 - 1.24).translate(0, 0.446, 0), 'sleeve', j.spine);
    } else if (B.long) mesh(new THREE.CylinderGeometry(0.056, 0.064, 0.045, 28, 1, true, 0.4, PI * 2 - 0.8).translate(0, 0.452, 0), 'sleeve', j.spine); // kerah tegak

    j.head = joint(j.spine, 0, 0.475, 0.008);
    const head = joint(j.head, 0, B.headY, 0.012);
    head.scale.setScalar(B.head);
    this.headMesh = mesh(headGeometry(B.hair, SKIN), 'face', head);
    if (B.moustache) mesh(moustacheGeometry(), 'hair', head);
    const cap = B.hair === 'topi' && capParts();
    if (cap) { mesh(cap.cloth, 'cap', head); mesh(cap.buckle, 'buckle', head); }
    this.baseHair = mesh(cap ? cap.hair : B.hair === 'ikal' ? curlyHair() : B.hair === 'cepol' ? bunHair() : B.hair === 'panjang' ? longHair() : B.hair === 'lurus' ? longHair(true, true) : B.hair === 'rapi' || B.hair === 'sisir' ? neatHair(B.hair) : hairGeometry(), 'hair', head);
    this.baseHair.receiveShadow = false;
    this.skinG = {}; // gaya rambut dan aksesori khusus per skin
    for (const [id, k] of Object.entries(B.skins ?? {})) {
      const g = (this.skinG[id] = joint(head)); g.userData = { head: headGeometry(B.hair, SKIN, k.line), torso: lathe(k.torso, 40, B.depth) }; const gl = glassesParts(true);
      mesh(longHair(true), 'hair', g).receiveShadow = false; mesh(gl.rim, 'frame', g); mesh(gl.lens, 'lens', g).castShadow = false;
    }
    if (B.hair !== 'panjang') { mesh(earGeometry(1), 'skin', head); mesh(earGeometry(-1), 'skin', head); } // telinga tertutup rambut panjang
    if (B.earrings) for (const s of [-1, 1]) mesh(new THREE.TorusGeometry(0.0145, 0.0034, 8, 22).rotateY(PI / 2 - s * 0.35).translate(s * 0.238, -0.058, 0.006), 'gold', head);
    if (B.glasses) { const g = glassesParts(); mesh(g.rim, 'frame', head); mesh(g.lens, 'lens', head).castShadow = false; }
    if (B.bag) { // tas selempang
      const g = (this.badge = joint(j.spine, -0.075, 0.1, 0.158)); g.rotation.set(0, -0.42, 0.42); g.scale.setScalar(1.22);
      const box = (w, h, t, x, y, z, m) => mesh(new RoundedBoxGeometry(w, h, t, 3, Math.min(w, h, t) * 0.35).translate(x, y, z), m, g);
      box(0.15, 0.085, 0.045, 0, 0, 0.004, 'gear'); box(0.118, 0.052, 0.02, 0, -0.012, 0.026, 'gear');
      box(0.112, 0.0045, 0.004, 0, 0.022, 0.027, 'silver'); box(0.006, 0.016, 0.004, -0.045, 0.014, 0.03, 'silver');
      box(0.02, 0.03, 0.012, 0.08, 0.012, -0.004, 'silver'); box(0.02, 0.03, 0.012, -0.08, -0.012, -0.004, 'silver');
    }
    if (B.rig) { // dudukan ponsel di dada
      const g = (this.badge = joint(j.spine, 0, 0.262, 0.184 * B.depth - 0.005)); g.rotation.x = -0.06;
      const box = (w, h, t, x, y, z, m, r = 0) => mesh(new RoundedBoxGeometry(w, h, t, 2, Math.min(w, h, t) * 0.3).rotateZ(r).translate(x, y, z), m, g);
      box(0.075, 0.05, 0.012, 0, -0.045, 0.002, 'gear'); box(0.018, 0.05, 0.01, -0.036, -0.075, 0, 'gear', -0.5); box(0.018, 0.05, 0.01, 0.036, -0.075, 0, 'gear', 0.5);
      box(0.03, 0.03, 0.02, 0, -0.022, 0.012, 'gear');
      box(0.098, 0.052, 0.012, 0, 0.01, 0.024, 'gear'); box(0.09, 0.044, 0.004, 0, 0.01, 0.031, 'glass');
      box(0.012, 0.05, 0.02, -0.052, 0.01, 0.025, 'silver'); box(0.012, 0.05, 0.02, 0.052, 0.01, 0.025, 'silver');
    }
    if (B.badge) {
      this.badge = joint(j.spine, 0, B.badge.y, B.badge.z); this.badge.rotation.x = B.badge.tilt;
      mesh(new RoundedBoxGeometry(0.066, 0.094, 0.006, 2, 0.003), 'sole', this.badge);
      mesh(new THREE.PlaneGeometry(0.06, 0.086).translate(0, 0, 0.0036), 'badge', this.badge);
      mesh(new RoundedBoxGeometry(0.014, 0.02, 0.008, 1, 0.002).translate(0, 0.054, 0), 'silver', this.badge);
    }

    this.baseGeo = { head: this.headMesh.geometry, torso: this.shirt.geometry };
    const upperArm = lathe([[0.02, -0.19], [0.036, -0.175], [0.041, -0.1], [0.045, 0]], 16);
    const foreArm = mergeGeometries([
      lathe([[0.018, -0.155], [0.03, -0.145], [0.041, -0.07], [0.039, 0.0], [0.02, 0.028]], 16),
      ...handParts(),
    ]);
    const sleeve = lathe(B.long ? [[0.045, -0.2], [0.05, -0.12], [0.062, -0.04], [0.06, 0.03], [0.035, 0.066], [0.0, 0.075]] : [[0.074, -0.135], [0.07, -0.09], [0.066, -0.02], [0.05, 0.035], [0.022, 0.054], [0.0, 0.058]], 20);
    const thigh = lathe([[0.03, -0.235], [0.053, -0.215], [0.062, -0.12], [0.07, 0]], 18);
    const shin = lathe([[0.036, -0.2], [0.041, -0.17], [0.056, -0.09], [0.054, -0.01], [0.03, 0.035]], 18);
    const cuff = B.long && lathe([[0.044, -0.118], [0.042, -0.06], [0.046, 0], [0.034, 0.032], [0.0, 0.045]], 20);
    if (cuff) { // motif lengan menyambung: bagian atas di atas siku, manset hanya di pergelangan
      const span = (g, lo, hi) => { const u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setY(i, lo + u.getY(i) * (hi - lo)); };
      span(sleeve, 0.42, 1); span(cuff, 0, 0.42);
    }
    const trouser = B.cargo ? lathe([[0.046, -0.186], [0.05, -0.176], [0.06, -0.165], [0.063, -0.09], [0.063, 0], [0.045, 0.042], [0.0, 0.06]], 20) : (B.long || B.pants) && lathe([[0.056, -0.185], [0.055, -0.1], [0.062, 0], [0.045, 0.042], [0.0, 0.06]], 20);
    const pant = lathe(B.long || B.pants ? [[0.06, -0.23], [0.07, -0.12], [0.08, 0], [0.058, 0.06], [0.01, 0.08]] : [[0.094, -0.195], [0.092, -0.1], [0.086, 0], [0.06, 0.06], [0.01, 0.08]], 22);
    const shoe = shoeParts(); const sandal = B.native === 'sandal' ? sandalParts() : B.native === 'pump' ? pumpParts() : B.native === 'kulit' || B.native === 'kets' ? { sole: shoe.sole, strap: shoe.upper } : null;
    this.shoeG = []; this.sandalG = [];
    for (const [k, s] of [['L', 1], ['R', -1]]) {
      const arm = (j['a' + k] = joint(j.spine, s * B.armX, B.armY, 0));
      mesh(thick(sleeve, ...B.sleeve), 'sleeve', arm);
      mesh(thick(upperArm, B.arm), 'skin', arm);
      const el = (j['e' + k] = joint(arm, 0, -0.175, 0));
      mesh(thick(s < 0 ? foreArm.clone().rotateY(PI) : foreArm, B.arm), 'skin', el);
      if (B.bracelet && s > 0) mesh(new THREE.TorusGeometry(0.0326 * B.arm, 0.0045, 6, 24).rotateX(PI / 2).translate(0, -0.128, 0), 'silver', el);
      if (cuff) mesh(thick(cuff, 1, B.cuffLen ?? 1), 'sleeve', el);
      if (B.sportWatch && s > 0) {
        mesh(new THREE.TorusGeometry(0.0335 * B.arm, 0.006, 8, 24).scale(1, 1, 2).rotateX(PI / 2).translate(0, -0.128, 0), 'gear', el);
        mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.013, 20).rotateZ(PI / 2).translate(0.037 * B.arm, -0.128, 0), 'gear', el);
        mesh(new THREE.CylinderGeometry(0.017, 0.017, 0.014, 20).rotateZ(PI / 2).translate(0.0385 * B.arm, -0.128, 0), 'glass', el);
      }
      if (B.watch && s < 0) {
        mesh(new THREE.TorusGeometry(0.0335 * B.arm, 0.006, 8, 24).scale(1, 1, 1.9).rotateX(PI / 2).translate(0, -0.128, 0), 'silver', el);
        mesh(new THREE.CylinderGeometry(0.019, 0.019, 0.011, 20).rotateZ(PI / 2).translate(-0.038 * B.arm, -0.128, 0), 'silver', el);
        mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.012, 20).rotateZ(PI / 2).translate(-0.0395 * B.arm, -0.128, 0), 'sole', el);
      }
      const leg = (j['l' + k] = joint(j.hips, s * B.legX, -0.01, 0));
      mesh(thick(pant, B.pant, B.legLen), 'shorts', leg);
      mesh(thick(thigh, B.leg, B.legLen), 'skin', leg);
      if (B.cargo) { // saku kargo
        mesh(new RoundedBoxGeometry(0.022, 0.1, 0.085, 2, 0.007).translate(s * 0.075, -0.165 * B.legLen, 0), 'shorts', leg);
        mesh(new RoundedBoxGeometry(0.028, 0.026, 0.092, 2, 0.006).translate(s * 0.076, -0.165 * B.legLen + 0.045, 0), 'shorts', leg);
      }
      const kn = (j['k' + k] = joint(leg, 0, -0.22 * B.legLen, 0));
      mesh(thick(shin, B.leg, B.legLen), 'skin', kn);
      if (trouser) mesh(thick(trouser, B.pant, B.legLen), 'shorts', kn);
      const ft = (j['f' + k] = joint(kn, 0, -0.19 * B.legLen, 0));
      const sh = joint(ft, 0, -0.078, 0);
      sh.scale.setScalar(B.foot);
      this.shoeG.push(sh);
      if (sandal) {
        const sg = joint(ft, 0, -0.078, 0); sg.scale.set(s * B.foot * 1.1, B.foot, B.foot * 1.05); this.sandalG.push(sg);
        for (const [k2, m2] of [['foot', 'skin'], ['sole', B.native === 'kets' ? 'sole' : 'sandal'], ['strap', 'sandal']]) if (sandal[k2]) mesh(sandal[k2], m2, sg);
      }
      mesh(shoe.upper, 'shoe', sh); mesh(shoe.sole, 'sole', sh); mesh(shoe.accent, 'accent', sh); mesh(shoe.strap, 'shoe', sh);
    }
    const cg = new THREE.PlaneGeometry(0.34, 0.52, 8, 8).translate(0, -0.26, 0);
    this.cape = mesh(cg, 'cape', joint(j.spine, 0, 0.4, B.capeZ));
    this.capeBase = cg.attributes.position.array.slice();
  }

  setOutfit(id) {
    for (const k in this.skinG) this.skinG[k].visible = k === id;
    const skin = this.skinG[id];
    this.baseHair.visible = !skin;
    this.headMesh.geometry = skin ? skin.userData.head : this.baseGeo.head;
    this.shirt.geometry = skin ? skin.userData.torso : this.baseGeo.torso;
    if (this.mat.collar) this.neckband.material = id === 'hiu' ? this.mat.collar : this.mat.sleeve;
    if (this.badge) this.badge.visible = id === 'hiu'; // tanda pengenal hanya untuk baju kantornya
    const c = costume(id === 'hiu' ? this.b.outfit : id); // 'hiu' = baju khas karakter
    this.mat.shirt.map = c.shirt; this.mat.sleeve.map = c.sleeve;
    this.mat.shirt.metalness = this.mat.sleeve.metalness = c.metal ? 0.45 : 0;
    this.mat.shirt.roughness = this.mat.sleeve.roughness = c.metal ? 0.4 : 0.85;
    this.mat.shorts.color.set(c.shorts);
    this.cape.visible = !!c.cape;
    if (c.cape) this.mat.cape.color.set(c.cape);
    this.mat.shirt.needsUpdate = this.mat.sleeve.needsUpdate = true;
  }

  setShoes(id) {
    const s = SHOES.find((x) => x.id === id);
    const bare = !!this.b.native && id === 'putih'; // alas kaki khas karakter (sandal jepit, pantofel)
    this.shoeG.forEach((g) => { g.visible = !bare; }); this.sandalG.forEach((g) => { g.visible = bare; });
    const { shoe, accent } = this.mat;
    shoe.color.set(s.color); accent.color.set(s.accent);
    shoe.metalness = accent.metalness = s.metal ? 0.7 : 0;
    shoe.roughness = s.metal ? 0.28 : 0.45;
    accent.emissive.set(s.glow ? s.accent : '#000000');
    accent.emissiveIntensity = 0.7;
  }

  play(name) { if (this.anim !== name) { this.anim = name; this.t = 0; } }
  collect() { this.grab = 1; }

  update(dt, speed = 0) {
    this.t += dt;
    this.phase += dt * (6.5 + speed * 0.62);
    const target = { ...REST, ...ANIM[this.anim](this.t, this.phase, speed) };
    if (this.grab > 0) {
      // meraih uang: lapisan gerak lengan kanan di atas animasi apa pun
      this.grab = max(0, this.grab - dt * 3.6);
      const k = sin(this.grab * PI) * 0.9;
      target.aRx += (-1.9 - target.aRx) * k; target.eR += (-0.55 - target.eR) * k; target.aRz += (0.3 - target.aRz) * k;
    }
    const k = 1 - Math.exp(-(SNAP[this.anim] ?? 10) * dt);
    const p = this.pose;
    for (const key in p) p[key] += (target[key] - p[key]) * k;

    this.applyPose(p);

    let face = this.override ?? FACE[this.anim];
    this.blink -= dt;
    if (this.blink < 0) { if (face === 'netral') face = 'kedip'; if (this.blink < -0.13) this.blink = 1.8 + Math.random() * 3; }
    this.applyFace(face, dt);
    this.flutter(speed);
  }

  applyFace(face) { if (this.mat.face.map !== this.faces[face]) this.mat.face.map = this.faces[face]; }

  applyPose(p) {
    const j = this.j;
    j.body.position.y = p.y;
    // kaki lebih panjang -> pinggul naik saat berdiri, tetap rendah saat duduk/sliding
    j.hips.position.y = p.hipY + (this.b.legLen - 1) * 0.41 * THREE.MathUtils.clamp((p.hipY - 0.13) / 0.34, 0, 1);
    j.hips.rotation.set(p.pitch, p.yaw, p.roll);
    j.spine.rotation.set(p.spineX, p.spineY, p.spineZ);
    j.head.rotation.set(p.headX, p.headY, p.headZ);
    const out = this.b.armOut; j.aL.rotation.set(p.aLx, 0, p.aLz + out); j.aR.rotation.set(p.aRx, 0, -p.aRz - out);
    j.eL.rotation.x = p.eL; j.eR.rotation.x = p.eR;
    j.lL.rotation.set(p.lLx, 0, p.lLz); j.lR.rotation.set(p.lRx, 0, -p.lRz);
    j.kL.rotation.x = p.kL; j.kR.rotation.x = p.kR;
    j.fL.rotation.x = p.fL; j.fR.rotation.x = p.fR;
  }

  /** Jubah berkibar mengikuti kecepatan. */
  flutter(speed) {
    if (this.cape.visible) {
      const a = this.cape.geometry.attributes.position; const b = this.capeBase;
      const lift = Math.min(1, speed / 14);
      for (let i = 0; i < a.count; i++) {
        const d = -b[i * 3 + 1] / 0.52;
        a.setX(i, b[i * 3] * (0.75 + d * 0.5));
        a.setY(i, b[i * 3 + 1] * (1 - 0.45 * lift * d));
        a.setZ(i, -d * (0.05 + 0.38 * lift) + sin(this.t * (4 + speed) - d * 5 + b[i * 3] * 6) * 0.03 * d);
      }
      a.needsUpdate = true;
      this.cape.geometry.computeVertexNormals();
    }
  }
}

function handParts() {
  const palm = new THREE.SphereGeometry(0.034, 14, 10); palm.scale(0.62, 1, 0.95); palm.translate(0, -0.175, 0);
  const out = [palm];
  for (let i = 0; i < 4; i++) {
    const f = new THREE.CapsuleGeometry(0.0088, 0.026, 3, 8); f.rotateX((1.5 - i) * -0.12);
    f.translate(0, -0.215 + abs(i - 1.4) * 0.004, 0.022 - i * 0.0148); out.push(f);
  }
  const th = new THREE.CapsuleGeometry(0.0098, 0.022, 3, 8); th.rotateX(-0.85); th.translate(-0.006, -0.18, 0.038); out.push(th);
  return out;
}
