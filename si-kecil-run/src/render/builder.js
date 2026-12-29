import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { cellUV } from './atlas.js';

const m4 = new THREE.Matrix4();
const q = new THREE.Quaternion();
const e = new THREE.Euler();
const v = new THREE.Vector3();
const sc = new THREE.Vector3();
const col = new THREE.Color();

/**
 * Menyusun banyak bentuk berwarna menjadi satu geometri (satu draw call).
 * Bentuk polos memakai sel putih pada atlas; papan tulisan memakai sel miliknya.
 */
export class Builder {
  constructor() { this.parts = []; this.offset = new THREE.Matrix4(); }

  at(x = 0, y = 0, z = 0, ry = 0, s = 1) {
    this.offset.compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, ry, 0)), new THREE.Vector3(s, s, s));
    return this;
  }

  add(geo, color, pos = [0, 0, 0], rot = [0, 0, 0], opt = {}) {
    const g = geo.index ? geo.toNonIndexed() : geo.clone();
    for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k);
    g.clearGroups();
    const s = opt.scale ?? [1, 1, 1];
    m4.compose(v.set(...pos), q.setFromEuler(e.set(...rot)), sc.set(...s));
    g.computeBoundingBox();
    const { min, max } = g.boundingBox;
    const n = g.attributes.position.count;
    const colors = new Float32Array(n * 3);
    const sway = new Float32Array(n);
    col.set(color);
    const shade = opt.shade ?? 0.12; // sisi bawah sedikit lebih gelap
    const uv = g.attributes.uv;
    const cell = cellUV(opt.cell);
    for (let i = 0; i < n; i++) {
      const t = (g.attributes.position.getY(i) - min.y) / (max.y - min.y || 1);
      const k = (1 - shade * (1 - t)) * (opt.glow ?? 1); // glow > 1: tampak menyala di malam hari
      if (opt.paint) col.set(opt.paint(g.attributes.position.getX(i), g.attributes.position.getY(i), g.attributes.position.getZ(i)));
      colors.set([col.r * k, col.g * k, col.b * k], i * 3);
      if (opt.sway) sway[i] = opt.sway;
      if (opt.cell) uv.setXY(i, cell.u0 + uv.getX(i) * (cell.u1 - cell.u0), cell.v0 + uv.getY(i) * (cell.v1 - cell.v0));
      else uv.setXY(i, cell.uc, cell.vc);
    }
    g.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    g.setAttribute('aSway', new THREE.BufferAttribute(sway, 1));
    g.applyMatrix4(m4).applyMatrix4(this.offset);
    this.parts.push(g);
    return this;
  }

  box(w, h, d, color, pos, rot, opt) { return this.add(new THREE.BoxGeometry(w, h, d), color, pos, rot, opt); }
  rbox(w, h, d, r, color, pos, rot, opt) { return this.add(new RoundedBoxGeometry(w, h, d, 2, r), color, pos, rot, opt); }
  cyl(r0, r1, h, color, pos, rot, opt) { return this.add(new THREE.CylinderGeometry(r0, r1, h, opt?.seg ?? 10), color, pos, rot, opt); }
  ball(r, color, pos, scale, opt) { return this.add(new THREE.SphereGeometry(r, opt?.seg ?? 10, opt?.seg2 ?? 8), color, pos, [0, 0, 0], { ...opt, scale }); }
  torus(r, t, color, pos, rot, opt) { return this.add(new THREE.TorusGeometry(r, t, opt?.tube ?? 6, opt?.seg ?? 18, opt?.arc ?? Math.PI * 2), color, pos, rot, opt); }
  sign(cell, w, h, pos, rot) { return this.add(new THREE.PlaneGeometry(w, h), '#ffffff', pos, rot, { cell, shade: 0 }); }
  tube(points, r, color, opt) {
    const c = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)));
    return this.add(new THREE.TubeGeometry(c, opt?.n ?? 8, r, opt?.seg ?? 5), color, [0, 0, 0], [0, 0, 0], opt);
  }
  /** Batang di antara dua titik. */
  rod(a, b, r, color, opt) {
    const A = new THREE.Vector3(...a); const B = new THREE.Vector3(...b);
    const g = new THREE.CylinderGeometry(r, r, A.distanceTo(B), opt?.seg ?? 7);
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize()));
    return this.add(g, color, A.add(B).multiplyScalar(0.5).toArray(), [0, 0, 0], opt);
  }

  build() {
    const g = mergeGeometries(this.parts);
    this.parts.forEach((p) => p.dispose());
    this.parts = [];
    g.computeBoundingSphere();
    return g;
  }
}
