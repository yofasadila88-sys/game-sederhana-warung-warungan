"""Salinan 1024 piksel untuk HP. Jalankan ulang setiap kali tekstur di atas 1024 piksel berubah.
Nama berkasnya harus ada di BESAR (src/engine/materials.ts)."""
import glob, os
from PIL import Image
A = os.path.join(os.path.dirname(__file__), '../public/textures')
os.makedirs(A + '/hp', exist_ok=True)
for f in sorted(glob.glob(A + '/*.webp')):
    i = Image.open(f)
    if max(i.size) <= 1024 or f.endswith('splat.webp'): continue
    k = 1024 / max(i.size)
    i.convert('RGBA' if i.mode == 'RGBA' else 'RGB').resize((round(i.width * k), round(i.height * k)), Image.LANCZOS).save(f'{A}/hp/{os.path.basename(f)}', quality=86, method=6)
    print(os.path.basename(f))
