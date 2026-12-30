import * as THREE from 'three';
/** Rambut berserat: permukaan rambut ditumpuk beberapa lapis tipis, tiap lapis hanya menyisakan ujung helai. Satu kali gambar. */
const LAYERS = 7, LEN = .009;
export function furGeometry(g: THREE.BufferGeometry): THREE.BufferGeometry {
  const o = new THREE.BufferGeometry(), n = g.getAttribute('position').count, ix = g.index!; const read = (a: THREE.BufferAttribute | THREE.InterleavedBufferAttribute, C: typeof Float32Array | typeof Uint16Array) => { const r = new C(n * a.itemSize * LAYERS); for (let i = 0; i < n; i++) for (let k = 0; k < a.itemSize; k++) { const v = a.getComponent(i, k); for (let l = 0; l < LAYERS; l++) r[(l * n + i) * a.itemSize + k] = v; } return new THREE.BufferAttribute(r, a.itemSize); };
  for (const k of ['position', 'normal', 'skinWeight']) o.setAttribute(k, read(g.getAttribute(k), Float32Array)); o.setAttribute('skinIndex', read(g.getAttribute('skinIndex'), Uint16Array));
  const s = new Float32Array(n * LAYERS), id = new Uint32Array(ix.count * LAYERS); for (let l = 0; l < LAYERS; l++) { s.fill(l / (LAYERS - 1), l * n, (l + 1) * n); for (let i = 0; i < ix.count; i++) id[l * ix.count + i] = ix.getX(i) + l * n; } o.setAttribute('aLapis', new THREE.BufferAttribute(s, 1)); o.setIndex(new THREE.BufferAttribute(id, 1)); return o;
}
export function furMaterial(color: THREE.ColorRepresentation) {
  const m = new THREE.MeshStandardMaterial({ color, roughness: .95, metalness: 0, envMapIntensity: .45 });
  m.onBeforeCompile = sh => {
    sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>\nattribute float aLapis; varying float vLapis; varying vec3 vHelai;`).replace('#include <begin_vertex>', `#include <begin_vertex>\nvLapis = aLapis; vHelai = position; transformed += normalize(normal + vec3(sin(position.y * 190. + position.x * 70.), -.35, sin(position.x * 170. + position.z * 90.)) * .55 * aLapis) * (aLapis - .85) * ${LEN};`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>\nvarying float vLapis; varying vec3 vHelai; float acak(vec3 p) { p = fract(p * .1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }`).replace('#include <color_fragment>', `#include <color_fragment>\nvec3 kh = vHelai * 640.; float jauh = smoothstep(.55, 1.6, length(fwidth(kh))); float hl = acak(floor(kh)); if (vLapis > .01 && hl < mix(.25 + vLapis * .7, .45 + vLapis * .62, jauh)) discard; diffuseColor.rgb *= mix(.45 + .75 * vLapis + (hl - .5) * .5, .85, jauh * .7);`);
  }; m.customProgramCacheKey = () => 'helai'; return m;
}
