import * as THREE from 'three';
/** Permukaan air dangkal untuk kolam dan sawah: riak halus yang bergerak, memantulkan langit. */
export const waktuAir = { value: 0 };
export function airMat(color: string, opacity: number, riak = 1) {
  const m = new THREE.MeshStandardMaterial({ color, roughness: .1, metalness: .05, transparent: true, opacity, depthWrite: false, envMapIntensity: 1.3 });
  m.onBeforeCompile = s => { s.uniforms.uA = waktuAir; s.vertexShader = 'varying vec3 vA;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvA=(modelMatrix*vec4(position,1.)).xyz;');
    s.fragmentShader = 'varying vec3 vA;uniform float uA;\n' + s.fragmentShader.replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      vec2 q=vA.xz; vec2 g=vec2(cos(q.x*2.1+q.y*.9+uA*.9)+.6*cos(q.x*5.3-q.y*3.1+uA*1.7)+.4*cos(q.x*11.+uA*2.3), cos(q.y*2.4-q.x*.7+uA*.8)+.6*cos(q.y*4.7+q.x*3.9-uA*1.5)+.4*cos(q.y*10.-uA*2.1))*${(.035 * riak).toFixed(3)};
      normal=normalize(normal+(viewMatrix*vec4(g.x,0.,g.y,0.)).xyz);`); };
  return m;
}
/** lingkaran riak yang melebar lalu hilang */
export class Riak { private l: { m: THREE.Mesh; t: number }[] = []; private g = new THREE.RingGeometry(.9, 1, 28).rotateX(-Math.PI / 2); constructor(private s: THREE.Scene) { }
  add(x: number, y: number, z: number, k = .5) { const m = new THREE.Mesh(this.g, new THREE.MeshBasicMaterial({ color: '#dfeef2', transparent: true, opacity: .5, depthWrite: false })); m.position.set(x, y, z); m.userData.k = k; m.scale.setScalar(.04); this.s.add(m); this.l.push({ m, t: 0 }); }
  update(dt: number) { this.l = this.l.filter(r => { r.t += dt / 1.5; r.m.scale.setScalar(.04 + r.t * r.m.userData.k); (r.m.material as THREE.MeshBasicMaterial).opacity = .5 * (1 - r.t); if (r.t < 1) return true; r.m.removeFromParent(); (r.m.material as THREE.Material).dispose(); return false; }); }
}
