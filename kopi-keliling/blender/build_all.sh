#!/usr/bin/env bash
# Bangun ulang semua aset. Perlu Python 3.13 + `pip install bpy pillow` (lihat blender/README.md)
set -e; cd "$(dirname "$0")/.."; PY=${PY:-python3}
$PY blender/textures.py
for n in ${1:-kontrakan masjid toko bengkel warga rumahku tambahan}; do $PY blender/build_world.py $n | grep EXPORT; done
$PY blender/build_vehicles.py | grep EXPORT
$PY blender/crf_tekstur.py; $PY blender/build_crf.py | grep EXPORT
for n in nature props panda; do $PY blender/build_props.py $n | grep EXPORT; done
$PY blender/build_npc.py | grep EXPORT
node scripts/pack.mjs
$PY blender/ground.py
