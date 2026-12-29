"""Merakit semua bagian di Blender (bpy) -> GLB: skeleton, skinning, morph wajah, material, animasi."""
import os, sys, pickle, time
import numpy as np, bpy
from mathutils import Matrix, Quaternion
import mh, animasi
from rangka import NAMA, IDX, INDUK

K = os.environ.get('KERJA', 'kerja'); KELUAR = sys.argv[1]
D = pickle.load(open(f'{K}/bagian.pkl', 'rb')); BAG, H, T, LT = D['BAG'], D['H'], D['T'], D['LANTAI']
S = D.get('TINGGI', 1.79) / (D.get('PUNCAK', 10.2562) - LT)                    # tinggi badan bersepatu, meter
NAMA_TOKOH = D.get('NAMA', 'Egi')
P = lambda a: np.c_[a[:, 0], -a[:, 2], a[:, 1] - LT] * S                         # ke ruang Blender (z atas)
C = np.array([[1, 0, 0], [0, 0, -1], [0, 1, 0]], float)
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; sc.render.fps = animasi.FPS

# --- armature ---
ar = bpy.data.armatures.new('Rangka'); ob = bpy.data.objects.new(NAMA_TOKOH, ar); sc.collection.objects.link(ob); bpy.context.view_layer.objects.active = ob; bpy.ops.object.mode_set(mode='EDIT')
HH, TT = P(H), P(T)
for i, n in enumerate(NAMA):
    b = ar.edit_bones.new(n); b.head = HH[i]; t = TT[i]
    if np.linalg.norm(t - HH[i]) < .01: t = HH[i] + [0, -.03, 0]
    b.tail = t
    if INDUK[i] >= 0: b.parent = ar.edit_bones[NAMA[INDUK[i]]]
bpy.ops.object.mode_set(mode='OBJECT')

# --- material ---
def mat(n, tex=None, nrm=None, warna=(1, 1, 1), kasar=.6, logam=0., alfa=None, dua=False, spek=.5):
    m = bpy.data.materials.new(n); m.use_nodes = True; nt = m.node_tree; b = nt.nodes['Principled BSDF']; b.inputs['Roughness'].default_value = kasar; b.inputs['Metallic'].default_value = logam; b.inputs['Base Color'].default_value = (*warna, 1); b.inputs['Specular IOR Level'].default_value = spek; m.use_backface_culling = not dua
    def gbr(f, data=False):
        t = nt.nodes.new('ShaderNodeTexImage')
        if os.path.exists(f'{K}/tex/{f}.png'): t.image = bpy.data.images.load(f'{K}/tex/{f}.png', check_existing=True)
        if data and t.image: t.image.colorspace_settings.name = 'Non-Color'
        return t
    if tex:
        t = gbr(tex); nt.links.new(t.outputs['Color'], b.inputs['Base Color'])
        if alfa:
            r = nt.nodes.new('ShaderNodeMath'); r.operation = 'GREATER_THAN'; r.inputs[1].default_value = .35; nt.links.new(t.outputs['Alpha'], r.inputs[0]); nt.links.new(r.outputs[0], b.inputs['Alpha'])
    if nrm:
        t = gbr(nrm, True); q = nt.nodes.new('ShaderNodeNormalMap'); nt.links.new(t.outputs['Color'], q.inputs['Color']); nt.links.new(q.outputs[0], b.inputs['Normal'])
    return m
M = {'kulit': mat('kulit', 'kulit', kasar=.56, spek=.35), 'kain_hitam': mat('kain_hitam', nrm='kain_n', warna=(.011, .0112, .015), kasar=.8, spek=.35), 'kain_celana': mat('kain_celana', nrm='kain_n', warna=(.008, .008, .010), kasar=.86, spek=.3),
     'bordir': mat('bordir', 'bordir', 'bordir_n', kasar=.48, logam=.25, alfa=True), 'kerah': mat('kerah', 'kerah', 'kerah_n', kasar=.6, logam=.1, dua=True), 'emas': mat('emas', warna=(.80, .52, .20), kasar=.27, logam=1.), 'perak': mat('perak', warna=(.7, .7, .72), kasar=.3, logam=.6),
     'hitam_kilap': mat('hitam_kilap', warna=(.007, .007, .008), kasar=.24, spek=.6), 'batik_kain': mat('batik_kain', 'batik_kain', kasar=.72, spek=.3, dua=True), 'batik_iket': mat('batik_iket', 'batik_iket', kasar=.7, spek=.3, dua=True), 'mata': mat('mata', 'mata', kasar=.08), 'gigi': mat('gigi', warna=(.72, .66, .56), kasar=.3), 'lidah': mat('lidah', warna=(.36, .09, .08), kasar=.45), 'rambut': mat('rambut', 'rambut', kasar=.85, spek=.12, alfa=True, dua=True), 'rambut_solid': mat('rambut_solid', warna=(.009, .0075, .007), kasar=.9, spek=.1, dua=True)}

if D.get('KEL'):  # busana kasual
    M |= {'jaket': mat('jaket', nrm='kain_n', warna=(.070, .082, .040), kasar=.78, spek=.3, dua=True), 'rib': mat('rib', nrm='rib_n', warna=(.040, .047, .023), kasar=.85, spek=.25, dua=True), 'kaos': mat('kaos', nrm='kain_n', warna=(.74, .73, .70), kasar=.88, spek=.25, dua=True), 'kaos_rib': mat('kaos_rib', nrm='rib_n', warna=(.70, .69, .66), kasar=.88, spek=.25, dua=True),
          'celana_pendek': mat('celana_pendek', nrm='kain_n', warna=(.40, .30, .185), kasar=.84, spek=.3, dua=True), 'jahit': mat('jahit', warna=(.24, .17, .10), kasar=.9), 'kaki': mat('kaki', 'kaki', kasar=.58, spek=.35), 'kulit_sepatu': mat('kulit_sepatu', warna=(.74, .73, .71), kasar=.42, dua=True), 'sol': mat('sol', warna=(.62, .58, .50), kasar=.7), 'aksen': mat('aksen', warna=(.055, .066, .032), kasar=.6, dua=True)}

M |= {n: mat(n, **k) for n, k in D.get('BAHAN', {}).items()}                 # bahan khusus tokoh

# --- morph wajah dari target ekspresi MakeHuman (CC0) ---
U = 'expression/units/asian/'
MORPH = {'kedip': [('eye-left-closure', 1.), ('eye-right-closure', 1.)], 'mulutBuka': [('mouth-open', .62)], 'senyum': [('mouth-corner-puller', .6)], 'monyong': [('mouth-pursing', .7)], 'mulutLebar': [('mouth-retraction', .5)], 'alisNaik': [('eyebrows-left-up', .8), ('eyebrows-right-up', .8)]}
def delta(k, asal):
    if 'MORPH' in D: return D['MORPH'][k][asal]
    d = np.zeros((len(D['V']), 3))
    for n, w in MORPH[k]:
        i, x = mh.target(U + n); d[i] += x * w
    return d[asal]


# --- gabungkan bagian per kelompok jala ---
KEL = D.get('KEL') or {'Wajah': ['kulit', 'gigi', 'lidah'], 'Mata': ['mata_L', 'mata_R'], 'Rambut': ['rambut', 'jumbai'], 'Iket': ['iket'], 'Beskap': ['beskap', 'bordir', 'kerah'], 'Aksesori': ['emas', 'jam', 'jarum'], 'Kain': ['kain', 'wiru'], 'Bawahan': ['celana', 'sepatu']}
for nk, isi in KEL.items():
    v = np.concatenate([BAG[b]['v'] for b in isi]); off = np.cumsum([0] + [len(BAG[b]['v']) for b in isi]); t = np.concatenate([BAG[b]['t'] + o for b, o in zip(isi, off)]); uv = np.concatenate([BAG[b]['uv'] for b in isi]); w = np.concatenate([BAG[b]['w'] for b in isi])
    # maksimal 4 pengaruh
    o = np.argsort(-w, 1); w = w.copy(); np.put_along_axis(w, o[:, 4:], 0, 1); w[w < .01] = 0; w /= w.sum(1, keepdims=True)
    me = bpy.data.meshes.new(nk); me.from_pydata(P(v).tolist(), [], t.tolist()); me.uv_layers.new(name='UVMap').data.foreach_set('uv', uv[t.ravel()].ravel().astype(np.float32)); nm = []
    for b in isi:
        if BAG[b]['bahan'] not in nm: nm.append(BAG[b]['bahan']); me.materials.append(M[BAG[b]['bahan']])
    me.polygons.foreach_set('material_index', np.concatenate([np.full(len(BAG[b]['t']), nm.index(BAG[b]['bahan'])) for b in isi])); me.polygons.foreach_set('use_smooth', np.ones(len(t), bool)); me.update()
    o_ = bpy.data.objects.new(nk, me); sc.collection.objects.link(o_); o_.parent = ob; md = o_.modifiers.new('Rangka', 'ARMATURE'); md.object = ob
    for i in np.nonzero(w.sum(0) > 0)[0]:
        g = o_.vertex_groups.new(name=NAMA[i]); z = np.nonzero(w[:, i])[0]
        for a in z: g.add([int(a)], float(w[a, i]), 'REPLACE')
    # normal: titik dengan posisi sama (jahitan UV) memakai normal bersama
    n = np.zeros_like(v); r = v[t]; fn = np.cross(r[:, 1] - r[:, 0], r[:, 2] - r[:, 0]); bagian = np.repeat(np.arange(len(isi)), [len(BAG[b]['v']) for b in isi]); _, inv = np.unique(np.c_[v.round(5), bagian], axis=0, return_inverse=True); inv = inv.ravel(); nn = np.zeros((inv.max() + 1, 3))
    for q in range(3): np.add.at(nn, inv[t[:, q]], fn)
    n = nn[inv]; n /= np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-12)
    if nk == 'Rambut':  # normal rambut mengikuti kepala supaya cahaya lembut
        nh = v - D.get('PUSAT_KEPALA', [0, 9.3, .28]); n = nh / np.linalg.norm(nh, axis=1, keepdims=True)
    me.normals_split_custom_set_from_vertices((n @ C.T).tolist())
    if nk == 'Wajah':
        o_.shape_key_add(name='Basis')
        for k in MORPH: o_.shape_key_add(name=k).data.foreach_set('co', P(v + np.concatenate([delta(k, BAG[b]['asal']) for b in isi])).ravel().astype(np.float32))
print('jala selesai')

# --- animasi ---
# tubuh kecil: gerak dihitung pada kerangka yang diperbesar ke ukuran dewasa, lalu geserannya dikecilkan lagi
BS = D.get('BESAR', 1.); KEC = D.get('LAJU', 1.); animasi.KEC_JALAN *= KEC; animasi.KEC_LARI *= KEC; animasi.TINGGI_BANGKU = D.get('BANGKU', animasi.TINGGI_BANGKU)
rig = animasi.Rig(H * BS, S / BS); bk = D.get('BUNGKUK', 0.); rig.sikap = dict(spine2=bk * .5, spine3=bk * .5, neck=bk * .3, head=-bk * .9) if bk else {}; bpy.context.view_layer.objects.active = ob; ad = ob.animation_data_create(); RB = [np.array(ar.bones[n].matrix_local)[:3, :3] for n in NAMA]
for pb in ob.pose.bones: pb.rotation_mode = 'QUATERNION'
for nama, (f, T_, ulang) in animasi.klip(rig).items():
    rig.maks = 0; nf = max(2, round(T_ * animasi.FPS)); ts = np.linspace(0, T_, nf + 1); qs = np.zeros((nf + 1, len(NAMA), 4)); ps = np.zeros((nf + 1, 3))
    for a, t in enumerate(ts):
        if ulang and a == nf: qs[a] = qs[0]; ps[a] = ps[0]; break
        Q, g = rig.pose(f(t)); ps[a] = RB[0].T @ (C @ g) * S / BS
        for i in range(len(NAMA)): qs[a, i] = Matrix((RB[i].T @ C @ Q[i] @ C.T @ RB[i]).tolist()).to_quaternion()
    for a in range(1, nf + 1): s_ = (qs[a] * qs[a - 1]).sum(1) < 0; qs[a, s_] *= -1
    act = bpy.data.actions.new(nama); sl = act.slots.new(id_type='OBJECT', name=NAMA_TOKOH); bg = act.layers.new('l').strips.new(type='KEYFRAME').channelbag(sl, ensure=True); fr = np.arange(nf + 1) * (T_ / nf * animasi.FPS)
    def kurva(dp, ix, y):
        c = bg.fcurves.new(dp, index=ix); c.keyframe_points.add(len(y)); c.keyframe_points.foreach_set('co', np.c_[fr, y].ravel()); c.keyframe_points.foreach_set('interpolation', np.ones(len(y), int)); c.update()
    for i, n in enumerate(NAMA):
        if n.startswith('eye'): continue
        for q in range(4): kurva(f'pose.bones["{n}"].rotation_quaternion', q, qs[:, i, q])
    for q in range(3): kurva('pose.bones["hips"].location', q, ps[:, q])
    tr = ad.nla_tracks.new(); tr.name = nama; st = tr.strips.new(nama, 0, act); st.action_slot = sl; print(f'{nama:10s} {T_:.2f}s kunci {nf+1} lebih-jangkau kaki {rig.maks:.2f} dm')

bpy.ops.export_scene.gltf(filepath=KELUAR, export_format='GLB', export_image_format='WEBP', export_image_quality=88, export_animations=True, export_animation_mode='NLA_TRACKS', export_force_sampling=False, export_optimize_animation_size=True, export_morph=True, export_morph_normal=True, export_skins=True, export_yup=True, export_apply=False, export_tangents=False)
print('GLB', os.path.getsize(KELUAR) / 1e6, 'MB')
if len(sys.argv) > 2:                                                          # berkas .blend dengan tekstur tertanam
    for t_ in ad.nla_tracks: t_.mute = t_.name != 'Idle'
    sc.frame_end = 120; bpy.ops.file.pack_all(); bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath(sys.argv[2]), compress=True); print('BLEND', os.path.getsize(sys.argv[2]) / 1e6, 'MB')
