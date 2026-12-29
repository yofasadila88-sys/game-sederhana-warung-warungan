#!/usr/bin/env bash
# Membangun ulang GLB dari foto. Pakai: MH_DATA=... FACE_TASK=... ./bangun_semua.sh foto.png [x y w h]
set -euo pipefail
sini="$(cd "$(dirname "$0")" && pwd)"; model="$sini/../../assets/models"
export KERJA="${KERJA:-$sini/kerja}"; : "${MH_DATA:?isi dengan folder makehuman/data}"; : "${FACE_TASK:?isi dengan berkas face_landmarker.task}"
py="${PYTHON:-python3}"
"$py" "$sini/cocok.py" "$@"
"$py" "$sini/bangun.py"
"$py" "$sini/tekstur.py" "$1"
"$py" "$sini/ekspor.py" "$model/egi_yofasadila.glb"
npx --yes @gltf-transform/cli meshopt "$model/egi_yofasadila.glb" "$model/egi_yofasadila.web.glb" --level medium
# busana kasual: tubuh dan wajah yang sama, folder kerja terpisah
mkdir -p "$KERJA/kasual"; cp "$KERJA/fit.pkl" "$KERJA/kasual/"; export KERJA="$KERJA/kasual" BUSANA=kasual
"$py" "$sini/kasual.py"
"$py" "$sini/tekstur.py" "$1"
"$py" "$sini/ekspor.py" "$model/egi_kasual.glb"
npx --yes @gltf-transform/cli meshopt "$model/egi_kasual.glb" "$model/egi_kasual.web.glb" --level medium
