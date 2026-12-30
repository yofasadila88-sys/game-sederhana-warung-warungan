// Ubah dist-halaman/models/*.glb menjadi .json (base64) untuk hosting yang menolak .glb
import fs from 'node:fs';
const d = 'dist-halaman/models/';
for (const f of fs.readdirSync(d).filter(f => f.endsWith('.glb'))) { fs.writeFileSync(d + f.replace('.glb', '.json'), `{"b64":"${fs.readFileSync(d + f).toString('base64')}"}`); fs.unlinkSync(d + f); }
