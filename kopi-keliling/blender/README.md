# Aset Blender

Semua model selain Egi dibuat oleh skrip Python di folder ini.

```bash
python3.13 -m venv .venv && .venv/bin/pip install bpy pillow
PY=.venv/bin/python npm run assets
```

| Skrip | Hasil |
|---|---|
| `build_world.py` | kontrakan, masjid, toko, bengkel, rumah warga, rumah sendiri |
| `build_vehicles.py` | lima kendaraan dan gerobaknya |
| `build_props.py` | pepohonan, properti, panda |
| `build_npc.py` | bagian tubuh, rambut, dan baju NPC |
| `textures.py`, `ground.py` | tekstur dan tanah |
| `../scripts/pack.mjs` | mengompres hasil ke `public/models`, termasuk Egi |

Egi memakai `assets-src/Egi_Kasual.glb` milik studio. Bentuk, wajah, dan bajunya tidak diubah; hanya dikompres.
