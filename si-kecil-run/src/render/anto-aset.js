// Aset model Anto, dimuat terpisah (lihat yofasadila-aset.js). Serat kainnya memakai gambar yang sama.
import bin from '../assets/anto/model.bin?inline';
import meta from '../assets/anto/model.json';
import kulit from '../assets/anto/kulit.webp?inline';
import logo from '../assets/anto/logo.webp?inline';
import kain from '../assets/yofasadila/kain_n.webp?inline';

export { meta };
export const gambar = { kulit, logo, kain };
export const data = Uint8Array.from(atob(bin.slice(bin.indexOf(',') + 1)), (c) => c.charCodeAt(0)).buffer;
