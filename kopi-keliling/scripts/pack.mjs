// Kompres model: blender/out/*.glb + assets-src/Egi_Kasual.glb -> public/models, gabung data kolisi -> src/data/world.json
import { NodeIO } from '@gltf-transform/core'; import { ALL_EXTENSIONS, EXTMeshoptCompression } from '@gltf-transform/extensions';
import { reorder, quantize, weld, simplify, prune, dedup, textureCompress, resample } from '@gltf-transform/functions';
import { MeshoptEncoder, MeshoptDecoder, MeshoptSimplifier } from 'meshoptimizer'; import sharp from 'sharp'; import fs from 'node:fs';
await MeshoptEncoder.ready; await MeshoptDecoder.ready; await MeshoptSimplifier.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.encoder': MeshoptEncoder, 'meshopt.decoder': MeshoptDecoder });
// POSITION sengaja tidak dikuantisasi agar pivot node & bind matrix tetap apa adanya
const Q = quantize({ pattern: /^(NORMAL|TEXCOORD|TANGENT|WEIGHTS)/, quantizeTexcoord: 14, quantizeNormal: 10 });
async function save(doc, out) { await doc.transform(reorder({ encoder: MeshoptEncoder }), Q); doc.createExtension(EXTMeshoptCompression).setRequired(true).setEncoderOptions({ method: EXTMeshoptCompression.EncoderMethod.QUANTIZE }); await io.write(out, doc); console.log(out, (fs.statSync(out).size / 1024) | 0, 'KB'); }
fs.mkdirSync('public/models', { recursive: true });
const only = process.argv.find(a => a.startsWith('--hanya='))?.slice(8);
for (const f of fs.readdirSync('blender/out').filter(f => f.endsWith('.glb') && (!only || f === only + '.glb'))) { const d = await io.read('blender/out/' + f); await d.transform(weld()); if (f === 'anto.glb') await d.transform(textureCompress({ encoder: sharp, targetFormat: 'webp', quality: 88 })); await save(d, 'public/models/' + f); }
if (process.argv[2] !== '--world' && !only) for (const [name, size, ratio] of [['egi', 2048, 0], ['egi_ringan', 1024, .4]]) {
  const d = await io.read('assets-src/Egi_Kasual.glb');
  await d.transform(resample(), textureCompress({ encoder: sharp, targetFormat: 'webp', quality: 90, resize: [size, size] }));
  if (ratio) await d.transform(weld(), simplify({ simplifier: MeshoptSimplifier, ratio, error: .0012 }));
  await save(d, `public/models/${name}.glb`);
}
const W = { colliders: [], floors: [], points: {}, vehicles: { ...JSON.parse(fs.readFileSync('blender/data_kendaraan.json')), ...JSON.parse(fs.readFileSync('blender/data_crf.json')) }, groups: {} };
for (const n of ['kontrakan', 'masjid', 'toko', 'bengkel', 'warga', 'rumahku', 'tambahan', 'timur', 'barat', 'barat2']) { const j = JSON.parse(fs.readFileSync(`blender/data_${n}.json`)); W.colliders.push(...j.colliders); W.floors.push(...j.floors); Object.assign(W.points, j.points); }
{ const j = JSON.parse(fs.readFileSync('blender/data_rumahku.json')); W.groups.rumahku = { colliders: j.colliders, floors: j.floors }; }
W.isi = JSON.parse(fs.readFileSync('blender/data_isi.json'));
{ const r = v => typeof v === 'number' ? Math.round(v * 1000) / 1000 : Array.isArray(v) ? v.map(r) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([a, b]) => [a, r(b)])) : v; fs.writeFileSync('src/data/kit.json', JSON.stringify(r(Object.assign({}, ...["kit1", "kit2", "kit3", "kit4", "atm", "kit5", "kit6", "kit7", "makam"].filter(k => fs.existsSync(`blender/data_${k}.json`)).map(k => JSON.parse(fs.readFileSync(`blender/data_${k}.json`))))))); }
fs.copyFileSync('blender/data_armada.json', 'src/data/armada.json');
fs.writeFileSync('src/data/world.json', JSON.stringify(W));
