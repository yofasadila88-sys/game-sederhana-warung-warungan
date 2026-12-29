import { ShaderChunk, ShaderLib } from 'three';
// Lengkungan dunia: benda jauh turun mengikuti bumi, menyamarkan batas pandang.
// Di perbukitan jalan juga naik-turun dan berbelok. Semuanya hanya tampilan: simulasi tetap datar dan lurus.
// Hanya untuk kamera perspektif, jadi peta bayangan tetap tepat.
export const BEND = 0.00055;
export const HILL_K = 0.037; // satu gelombang sekitar 170 m
/** x: tinggi bukit, y: belokan pada jarak 100 m, z: fase gelombang di posisi pemain. Dipakai bersama semua material. */
export const hill = { x: 0, y: 0, z: 0, w: 0 };
export const hillY = (z) => hill.x * (Math.sin(hill.z - HILL_K * z) - Math.sin(hill.z)) - BEND * z * z;

for (const k of ['basic', 'lambert', 'standard', 'physical', 'points']) ShaderLib[k].uniforms.uHill = { value: hill };
ShaderChunk.logdepthbuf_pars_vertex = `#define HILL\nuniform vec4 uHill;\n${ShaderChunk.logdepthbuf_pars_vertex}`;
ShaderChunk.project_vertex = ShaderChunk.project_vertex.replace(
  'gl_Position = projectionMatrix * mvPosition;',
  `#ifdef HILL
if (projectionMatrix[2][3] < -0.5) {
  float wz = dot(viewMatrix[2].xyz, mvPosition.xyz - viewMatrix[3].xyz); // z dunia
  mvPosition.y += uHill.x * (sin(uHill.z - ${HILL_K} * wz) - sin(uHill.z)) - ${BEND} * mvPosition.z * mvPosition.z;
  mvPosition.x += uHill.y * wz * wz * 0.0001;
}
#endif
gl_Position = projectionMatrix * mvPosition;`,
);
