import { lepasGar } from './dealer'; import { hargaBekas } from './garasi'; import { isMotor, namaM } from '../data/armada'; import { D, mut, toast } from '../state/store'; import { tr, rp, type T3 } from '../data/i18n'; import { G, emit } from './ctx'; import { money, TUKAR } from './economy'; import { idx } from './pasar'; import { UPG } from '../data/items'; import { TMP } from '../data/bisnis'; import { TANAH, TAHAP, NAMAK, gambar as gambarKav } from './kavling'; import { LAND, draw as gambarKebun } from './farm'; import { HARGA as SAWAHH, draw as gambarSawah } from './sawah'; import { applyHome, applyVehicle } from './garage'; import { lepasTempat, namaUnit } from './usaha'; import { sfx } from '../engine/audio';
/** Harta milik Egi: nilainya mengikuti pasar, bisa dijual, dan bisa dijaminkan ke bank. */
export interface Aset { id: string; n: T3; ic: string; /** nilai pasar */ v: number; /** harga jual cepat */ jual: number; /** kredit yang memegang jaminannya */ kr?: number; }
const r5 = (n: number) => Math.round(n / 1e5) * 1e5; const pakai = (id: string) => D().bank.kr.find(k => k.ag.includes(id))?.id;
export function aset(): Aset[] {
  const d = D(), P = idx('properti'), o: Aset[] = []; const T = (id: string, n: T3, ic: string, v: number, pot = .92) => o.push({ id, n, ic, v: r5(v), jual: r5(v * pot), kr: pakai(id) });
  if (d.up.rumah) T('rumah', ['Rumah Pak Haji Umar', 'Imah Pak Haji Umar', 'Pak Haji Umar’s house'], '🏡', UPG.rumah.levels[1].price * P);
  d.kav.forEach((k, i) => { if (k.own) T('kav' + i, k.b >= 4 ? [`Rumah di ${NAMAK[i][0]}`, `Imah di ${NAMAK[i][1]}`, `House, ${NAMAK[i][2]}`] : NAMAK[i], k.b >= 4 ? '🏠' : '🟫', (TANAH[i] + TAHAP.slice(0, k.b).reduce((a, t) => a + t.p, 0) * .95) * P); });
  for (const u in d.biz.u) if (d.biz.u[u].own === 'milik') T('unit:' + u, [namaUnit(u), namaUnit(u), namaUnit(u)], '🏬', TMP[u].beli * P, .9);
  if (d.vehicle > 1) T('kendaraan', UPG.kendaraan.levels[d.vehicle].name, '🛻', UPG.kendaraan.levels[d.vehicle].price * .75 * idx('kendaraan'), TUKAR / .75);
  for (const g of d.gar) if (g.m !== 'crf' && !g.uji) T('gar:' + g.id, [namaM(g.m), namaM(g.m), namaM(g.m)], isMotor(g.m) ? '🏍️' : '🚗', hargaBekas(g), .95);
  const land = d.farm.land - (d.farm.sw ? 1 : 0); if (land > 0) T('kebun', [`Kebun ${land} lahan`, `Kebon ${land} lahan`, `Farmland, ${land} lots`], '🌳', LAND.slice(0, land).reduce((a, l) => a + l.price, 0) * P); d.sawah.forEach((s, i) => { if (s.own && !s.sw) T('sawah' + i, [`Sawah petak ${i + 1}`, `Sawah kotak ${i + 1}`, `Rice plot ${i + 1}`], '🌾', SAWAHH[i] * P); });
  return o;
}
export const nilaiAset = (ids: string[]) => aset().filter(a => ids.includes(a.id)).reduce((a, x) => a + x.v, 0); export const terjamin = (id: string) => pakai(id) !== undefined;
/** harta berpindah tangan: dijual sendiri atau disita bank. Tidak mengurus uangnya. */
export function lepas(id: string) {
  if (id === 'rumah') { mut(d => { d.up = { ...d.up, rumah: 0 }; if (!d.tinggal) d.rentDue = d.day + 7; }); applyHome(); }
  else if (id.startsWith('kav')) { const i = +id.slice(3); mut(d => { d.kav = d.kav.map((k, j) => j === i ? { own: false, b: 0, sisa: 0, sewa: 0 } : k); if (d.tinggal === i + 1) { d.tinggal = 0; if (!d.up.rumah) d.rentDue = d.day + 7; } }); applyHome(); gambarKav(); emit('pindah'); }
  else if (id.startsWith('gar:')) lepasGar(+id.slice(4)); else if (id.startsWith('unit:')) lepasTempat(id.slice(5), true); else if (id === 'kendaraan') { mut(d => { d.vehicle = 1; }); applyVehicle(); emit('upgrade', { id: 'kendaraan', l: 1, group: 'kendaraan' }); }
  else if (id === 'kebun') { mut(d => { d.farm = { ...d.farm, land: 0, plots: [], sw: undefined }; }); gambarKebun(); } else if (id.startsWith('sawah')) { const i = +id.slice(5); mut(d => { d.sawah = d.sawah.map((s, j) => j === i ? { ...s, own: false, s: 0, g: 0, ripe: 0 } : s); }); gambarSawah(); }
}
export function jualAset(id: string) {
  const a = aset().find(x => x.id === id); if (!a) return false; if (a.kr !== undefined) { toast(tr(['Masih dijaminkan ke bank. Lunasi kreditnya dulu.', 'Masih jadi jaminan bank. Lunasan heula kriditna.', 'It is still pledged to a bank. Pay off that loan first.']), 'bad'); sfx('salah'); return false; }
  if (id === 'kendaraan' && (G.player.mode === 'ride' || D().carrying)) { toast(tr(['Parkir dan turun dulu', 'Parkir jeung turun heula', 'Park and get off first']), 'bad'); return false; }
  const n = a.n; lepas(id); money(a.jual, [`Penjualan aset: ${n[0]}`, `Ngajual aset: ${n[1]}`, `Asset sale: ${n[2]}`], true); sfx('koin'); toast(tr(['{n} terjual {p}', '{n} kajual {p}', '{n} sold for {p}'], { n: tr(n), p: rp(a.jual) }), 'good'); emit('save'); return true;
}
