import { ShaderChunk } from 'three';
// Lengkungan dunia: benda jauh turun mengikuti bumi, menyamarkan batas pandang.
// Hanya untuk kamera perspektif, jadi peta bayangan tetap tepat.
export const BEND = 0.00055;
ShaderChunk.project_vertex = ShaderChunk.project_vertex.replace(
  'gl_Position = projectionMatrix * mvPosition;',
  `if (projectionMatrix[2][3] < -0.5) mvPosition.y -= ${BEND} * mvPosition.z * mvPosition.z;
gl_Position = projectionMatrix * mvPosition;`,
);
