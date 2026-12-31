/** Hemat memori untuk HP. Peramban HP menutup lalu memuat ulang halaman yang memakai memori terlalu banyak.
 *  0 = PC, 1 = HP dan tablet, 2 = HP yang pernah terputus di tengah perjalanan. */
const hp = typeof matchMedia !== 'undefined' && matchMedia('(pointer:coarse)').matches; const KH = 'kks_hemat', KA = 'kks_aktif', KJ = 'kks_jalan';
const baca = (k: string) => { try { return localStorage.getItem(k); } catch { return null; } }, tulis = (k: string, v: string | null) => { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch { /* penyimpanan diblokir */ } };
/** tujuan perjalanan yang terputus karena halaman dimuat ulang */ export const putus = baca(KJ); tulis(KJ, null); if (putus && hp) tulis(KH, '1');
export const HEMAT: 0 | 1 | 2 = !hp ? 0 : baca(KH) ? 2 : 1;
/** sisi terpanjang tekstur, dan skala papan nama */ export const SISI = [4096, 1024, 512][HEMAT], SKALA = [1, .6, .5][HEMAT];
export const tandaiJalan = (b: string | null) => tulis(KJ, b);
/** sesi yang sedang dimainkan, supaya bisa langsung dilanjutkan bila halamannya termuat ulang */
export const tandaiAktif = (slot: number | null) => tulis(KA, slot == null ? null : `${slot}|${Date.now()}`);
export const sesiPutus = (): number | null => { const [s, t] = (baca(KA) ?? '').split('|').map(Number); return t && Date.now() - t < 20 * 60000 ? s : null; };
