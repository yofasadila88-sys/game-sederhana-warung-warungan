// Aset model Yofasadila, dimuat terpisah (dynamic import) supaya pembukaan game tetap ringan.
// Disisipkan sebagai data URI: jalan di hosting mana pun tanpa pengaturan jenis berkas.
import bin from '../assets/yofasadila/model.bin?inline';
import meta from '../assets/yofasadila/model.json';
import kulit from '../assets/yofasadila/kulit.webp?inline';
import kaki from '../assets/yofasadila/kaki.webp?inline';
import mata from '../assets/yofasadila/mata.webp?inline';
import rambut from '../assets/yofasadila/rambut.webp?inline';
import kain from '../assets/yofasadila/kain_n.webp?inline';
import rib from '../assets/yofasadila/rib_n.webp?inline';

export { meta };
export const gambar = { kulit, kaki, mata, rambut, kain, rib };
export const data = Uint8Array.from(atob(bin.slice(bin.indexOf(',') + 1)), (c) => c.charCodeAt(0)).buffer;
